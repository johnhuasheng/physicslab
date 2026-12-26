/** 三维物理核心（Rapier3D）。刚体坐标系在创建时与世界坐标对齐，形状自身的初始朝向放在碰撞体上，因此关节轴可以直接使用世界方向。 */
import RAPIER, { type Collider, type RevoluteImpulseJoint, type PrismaticImpulseJoint, type ImpulseJoint, type RigidBody, type World } from '@dimforge/rapier3d-compat'
import { Kin3, O, fracture, id3, qInv, qMul, qRot, sub, volume, type Body3, type Doc3, type Joint3, type V3 } from './kin3'
export * from './kin3'
export let ready = false; export async function init3() { if (!ready) { await RAPIER.init(); ready = true } }
export interface R3 { d: Body3; b: RigidBody; c: Collider }
export class Sim3 extends Kin3 {
  world: World; m = new Map<string, R3>(); j = new Map<string, { d: Joint3; j: ImpulseJoint }>(); private eq = new RAPIER.EventQueue(true); doc: Doc3; rn = 0; private byC = new Map<number, string>(); private rnd: () => number; private hold = new Map<string, ImpulseJoint>(); private driven = new Set<string>(); sub: ((s: Sim3) => void)[] = []; /** 逻辑节点控制的电磁铁 */ mags = new Map<string, { b: string; on: boolean; range: number }>(); /** 没有可断关节时也计算约束力 */ wantJf = false
  constructor(doc: Doc3, seed = 7) { super(); this.doc = doc; let a = seed; this.rnd = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 }; this.world = new RAPIER.World({ x: 0, y: -doc.g, z: 0 }); this.world.timestep = 1 / doc.hz; this.world.numSolverIterations = doc.iters; const g = this.world.createCollider(RAPIER.ColliderDesc.cuboid(200, 0.5, 200).setTranslation(0, -0.5, 0).setFriction(0.9)); this.byC.set(g.handle, ''); for (const b of doc.bodies) this.add(b); for (const j of doc.joints) this.addJ(j) }
  add(d: Body3) {
    const R = d.fixed ? RAPIER.RigidBodyDesc.fixed() : RAPIER.RigidBodyDesc.dynamic(), b = this.world.createRigidBody(R.setTranslation(...d.p).setCcdEnabled(!d.fixed && volume(d.s) < 0.02)); if (d.v) b.setLinvel(O(d.v), true); if (d.w) b.setAngvel(O(d.w), true)
    const s = d.s, C = s.k === 'box' ? RAPIER.ColliderDesc.cuboid(s.d[0] / 2, s.d[1] / 2, s.d[2] / 2) : s.k === 'sphere' ? RAPIER.ColliderDesc.ball(s.r) : s.k === 'cyl' ? RAPIER.ColliderDesc.cylinder(s.h / 2, s.r) : RAPIER.ColliderDesc.convexHull(new Float32Array(s.p)) ?? RAPIER.ColliderDesc.ball(0.02)
    C.setRotation({ x: d.q[0], y: d.q[1], z: d.q[2], w: d.q[3] }).setDensity(d.density).setFriction(d.mu).setRestitution(d.e); if (d.g) { const k = 1 << ((d.g - 1) % 14 + 1); C.setCollisionGroups(((k << 16) | (0xffff & ~k)) >>> 0) } else C.setCollisionGroups(0x0001ffff)
    if (d.brk > 0) C.setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(d.brk); const c = this.world.createCollider(C, b); this.m.set(d.id, { d, b, c }); this.byC.set(c.handle, d.id); this.version++
  }
  addJ(d: Joint3) {
    const A = d.a ? this.m.get(d.a) : null, B = this.m.get(d.b); if (!B || (d.a && !A)) return; const g = A?.b ?? this.world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(...d.at)), la = this.local(g, d.at), lb = this.local(B.b, d.at), ra = this.dir(g, d.ax), rb = this.dir(B.b, d.ax), I = { x: 0, y: 0, z: 0, w: 1 }
    const D = d.type === 'revolute' ? RAPIER.JointData.revoluteWithAxes(O(la), O(lb), O(ra), O(rb)) : d.type === 'ball' ? RAPIER.JointData.spherical(O(la), O(lb)) : d.type === 'weld' ? RAPIER.JointData.fixed(O(la), g.rotation() ? conj(g.rotation()) : I, O(lb), conj(B.b.rotation())) : RAPIER.JointData.prismatic(O(la), O(lb), O(ra)), j = this.world.createImpulseJoint(D, g, B.b, true); j.setContactsEnabled(false); this.j.set(d.id, { d, j }); this.motor(d)
  }
  private local(b: RigidBody, p: V3): V3 { const t = b.translation(), r = b.rotation(); return qRot([-r.x, -r.y, -r.z, r.w], [p[0] - t.x, p[1] - t.y, p[2] - t.z]) }
  private dir(b: RigidBody, v: V3): V3 { const r = b.rotation(), q = qRot([-r.x, -r.y, -r.z, r.w], v), l = Math.hypot(...q) || 1; return [q[0] / l, q[1] / l, q[2] / l] }
  /** 应用马达与限位参数。扭矩（推力）受 max 限制 */
  motor(d: Joint3) { const r = this.j.get(d.id); if (!r) return; r.d = d; if (d.type === 'ball' || d.type === 'weld') return; const j = r.j as RevoluteImpulseJoint | PrismaticImpulseJoint; if (d.lim) j.setLimits(d.lim[0], d.lim[1]); /* 阻尼系数为 0 的马达在 Rapier 中等于刹车，因此“自由”状态不启用马达 */ if (d.type !== 'suspension' && (d.mode ?? 'off') === 'off' && !d.c) { if (this.driven.has(d.id)) j.setMotorMaxForce(0); return } this.driven.add(d.id); j.configureMotorModel(RAPIER.MotorModel.ForceBased); const mx = d.max ?? 1e6; j.setMotorMaxForce(mx); if (d.type === 'suspension') j.configureMotorPosition(d.target ?? 0, d.k ?? 2e4, d.c ?? 1500); else if (d.mode === 'speed') j.configureMotorVelocity(d.target ?? 0, d.c ?? mx * 0.5); else if (d.mode === 'pos') j.configureMotorPosition(d.target ?? 0, d.k ?? mx * 4, d.c ?? mx * 0.4); else j.configureMotorVelocity(0, d.c ?? 0) }
  remove(id: string) { const r = this.m.get(id); if (!r) return; for (const [k, j] of this.j) if (j.d.a === id || j.d.b === id) { this.j.delete(k); this.jf.delete(k) } this.hold.delete(id); this.byC.delete(r.c.handle); this.world.removeRigidBody(r.b); this.m.delete(id); this.version++ }
  step() {
    for (const f of this.sub) f(this); const jb = this.wantJf || [...this.j.values()].some(j => (j.d.brk ?? 0) > 0), v0 = jb ? this.vels() : null; this.world.step(this.eq); this.t += this.world.timestep; if (v0) this.reactions(v0); const br: [string, number][] = []
    this.eq.drainContactForceEvents(e => { const f = e.totalForceMagnitude(); this.maxForce = Math.max(this.maxForce, f); for (const h of [e.collider1(), e.collider2()]) { const i = this.byC.get(h), r = i ? this.m.get(i) : null; if (r && r.d.brk > 0 && f > r.d.brk && this.t > 0.3) br.push([i!, f]) } }); for (const [i, f] of br.slice(0, 12)) this.shatter(i, f); this.magnets()
  }
  shatter(id: string, f: number) {
    const r = this.m.get(id); if (!r) return; const v = volume(r.d.s); if (v < 4e-5 || this.m.size > 900) { r.c.setActiveEvents(0); r.d = { ...r.d, brk: 0 }; return } const t = r.b.translation(), q0 = r.b.rotation(), q = qMul([q0.x, q0.y, q0.z, q0.w], r.d.q), lv = r.b.linvel(), av = r.b.angvel(), n = Math.min(12, Math.max(3, Math.round(3 + 2 * Math.log2(Math.max(1, f / r.d.brk)) + (r.d.mat === 'glass' ? 5 : 1)))), P = fracture(r.d.s, n, this.rnd)
    if (r.d.s.k === 'hull') { r.c.setActiveEvents(0); return } const tot = P.reduce((a, b) => a + b.v, 0), k = v / tot, d = r.d; this.remove(id); this.broken++
    for (const x of P) { const o = qRot(q, x.c), V: V3 = [lv.x + av.y * o[2] - av.z * o[1], lv.y + av.z * o[0] - av.x * o[2], lv.z + av.x * o[1] - av.y * o[0]]; this.add({ ...d, id: id3('f'), name: d.name + ' 碎片', s: { k: 'hull', p: x.p }, p: [t.x + o[0], t.y + o[1], t.z + o[2]], q, density: d.density * (d.s.k === 'box' || d.s.k === 'cyl' ? Math.min(1.3, k) : 1), v: V, w: [av.x, av.y, av.z], brk: 0, fixed: false, g: undefined }) }
  }
  /** 电磁铁：接触或靠近时以固定约束吸住，断电释放 */
  private magnets() { for (const m of [...this.doc.magnets ?? [], ...this.mags.values()]) { const M = this.m.get(m.b); if (!M) continue; const h = this.hold.get(m.b); if (!m.on) { if (h) { this.world.removeImpulseJoint(h, true); this.hold.delete(m.b) } continue } if (h) continue; const p = M.b.translation(); let best: R3 | null = null, bd = m.range; for (const r of this.m.values()) { if (r === M || r.d.fixed || (M.d.g && r.d.g === M.d.g) || r.d.mat !== 'steel') continue; const pr = r.c.projectPoint(p, true), d = pr ? Math.hypot(pr.point.x - p.x, pr.point.y - p.y, pr.point.z - p.z) : 9; if (d < bd) { bd = d; best = r } } if (best) { const at: V3 = [p.x, p.y, p.z], j = this.world.createImpulseJoint(RAPIER.JointData.fixed(O(this.local(M.b, at)), conj(M.b.rotation()), O(this.local(best.b, at)), conj(best.b.rotation())), M.b, best.b, true); this.hold.set(m.b, j) } } }
  private vels() { const o = new Map<string, V3>(); for (const [i, r] of this.m) { const v = r.b.linvel(); o.set(i, [v.x, v.y, v.z]) } return o }
  /**
   * 关节约束力。Rapier 的 JS 接口不提供约束冲量，这里由牛顿第二定律反求：
   * 每个刚体上的关节力之和 = m·a − 重力 − 接触法向力。树状连接有唯一解，闭环取最小范数解（共轭梯度）。接触摩擦未计入。
   */
  private reactions(v0: Map<string, V3>) {
    const dt = this.world.timestep, E: { k: string; a: number; b: number }[] = [], idx = new Map<string, number>(), R: V3[] = [], node = (i: string | null) => { if (!i) return -1; const r = this.m.get(i); if (!r || r.d.fixed) return -1; let n = idx.get(i); if (n === undefined) { idx.set(i, n = R.length); const m = r.b.mass(), v = r.b.linvel(), u = v0.get(i) ?? [v.x, v.y, v.z], c = this.contact(r, dt); R.push([m * (v.x - u[0]) / dt - c[0], m * ((v.y - u[1]) / dt + this.doc.g) - c[1], m * (v.z - u[2]) / dt - c[2]]) } return n }
    for (const [k, j] of this.j) E.push({ k, a: node(j.d.a), b: node(j.d.b) }); for (const [k, h] of this.hold) { const o = [...this.m.values()].find(r => r.b.handle === h.body2().handle); if (o) E.push({ k: '', a: node(k), b: node(o.d.id) }) }
    const n = R.length, F: V3[] = E.map(() => [0, 0, 0]); for (let c = 0; c < 3; c++) {
      const A = (p: Float64Array) => { const o = new Float64Array(n); for (const e of E) { const d = (e.b >= 0 ? p[e.b] : 0) - (e.a >= 0 ? p[e.a] : 0); if (e.b >= 0) o[e.b] += d; if (e.a >= 0) o[e.a] -= d } return o }, x = new Float64Array(n), r = Float64Array.from(R, q => q[c]), p = r.slice(); let s = r.reduce((q, v) => q + v * v, 0); const s0 = s
      for (let it = 0; it < n * 2 && s > 1e-8 * s0 + 1e-6; it++) { const q = A(p), pq = q.reduce((a, v, i) => a + v * p[i], 0); if (pq <= 1e-12) break; const al = s / pq; for (let i = 0; i < n; i++) { x[i] += al * p[i]; r[i] -= al * q[i] } const z = r.reduce((q, v) => q + v * v, 0), be = z / s; s = z; for (let i = 0; i < n; i++) p[i] = r[i] + be * p[i] }
      E.forEach((e, i) => { F[i][c] = (e.b >= 0 ? x[e.b] : 0) - (e.a >= 0 ? x[e.a] : 0) }) }
    /* 每步只断开超载最严重的一个，断开后其余关节立即卸载 */ let br = '', top = 1; E.forEach((e, i) => { if (!e.k) return; const f = Math.hypot(...F[i]); this.jf.set(e.k, f); const q = this.j.get(e.k)!.d.brk ?? 0; if (q > 0 && f / q > top && this.t > 0.3) { top = f / q; br = e.k } }); if (br) this.breakJoint(br)
  }
  private contact(r: R3, dt: number): V3 { const o: V3 = [0, 0, 0]; this.world.contactPairsWith(r.c, c => this.world.contactPair(r.c, c, (m, fl) => { const n = m.normal(), s = fl ? 1 : -1; let q = 0; for (let i = 0; i < m.numContacts(); i++) q += m.contactImpulse(i); q *= s / dt; o[0] += n.x * q; o[1] += n.y * q; o[2] += n.z * q })); return o }
  /** 是否受到其他物体或地面的支撑。只看有实际接触冲量的接触点，同组零件之间不碰撞，不会计入 */
  touch(id: string, other?: string): boolean { const r = this.m.get(id); if (!r) return false; let y = false; this.world.contactPairsWith(r.c, c => { if (!y && (!other || this.byC.get(c.handle) === other)) this.world.contactPair(r.c, c, m => { for (let i = 0; i < m.numContacts(); i++) if (m.contactImpulse(i) > 0) y = true }) }); return y }
  /** 接触法向合力 N */
  contactForce(id: string): V3 { const r = this.m.get(id); return r ? this.contact(r, this.world.timestep) : [0, 0, 0] }
  /** 从物体上的安装点沿随体方向测距，忽略自身与同组零件 */
  ray(id: string, lp: V3, dir: V3, max: number): { d: number; hit: boolean; id: string } { const r = this.m.get(id)!, q = r.b.rotation(), h = this.world.castRay(new RAPIER.Ray(O(this.wl(id, lp)), O(qRot([q.x, q.y, q.z, q.w], dir))), max, true, undefined, undefined, undefined, r.b, c => { const x = this.m.get(this.byC.get(c.handle) ?? ''); return !x || !r.d.g || x.d.g !== r.d.g }); return h ? { d: h.timeOfImpact, hit: true, id: this.byC.get(h.collider.handle) ?? '' } : { d: max, hit: false, id: '' } }
  breakJoint(k: string) { const j = this.j.get(k); if (!j) return; this.world.removeImpulseJoint(j.j, true); this.j.delete(k); this.jf.delete(k); this.cut++; this.version++ }
  holding(b: string) { return this.hold.has(b) }
  energy() { let k = 0, u = 0; for (const r of this.m.values()) if (!r.d.fixed) { const v = r.b.linvel(), m = r.b.mass(), w = r.b.angvel(), I = r.b.principalInertia(), q = r.b.principalInertiaLocalFrame(), R = r.b.rotation(), wl = qRot(qInv(qMul([R.x, R.y, R.z, R.w], [q.x, q.y, q.z, q.w])), [w.x, w.y, w.z]); k += 0.5 * m * (v.x ** 2 + v.y ** 2 + v.z ** 2) + 0.5 * (I.x * wl[0] ** 2 + I.y * wl[1] ** 2 + I.z * wl[2] ** 2); u += m * this.doc.g * r.b.worldCom().y } return { k, u } }
  free() { this.world.free(); this.eq.free() }
}
const conj = (r: { x: number; y: number; z: number; w: number }) => ({ x: -r.x, y: -r.y, z: -r.z, w: r.w })
