/** 三维信号流引擎：与二维共用信号源、逻辑运算和示波器，这里实现三维世界的传感器与执行器。只在物理线程中运行。 */
import type { LogicDoc } from '../../core/model'
import { LogicCore, hi, type In, type RT } from '../../core/logic/core'
import { LOGIC3 } from './nodes3'
import type { Sim3 } from './phys3'
import { MATS, body3, dot, id3, qRot, type Joint3, type Mat3, type V3 } from './kin3'
const G = 180 / Math.PI, A6: Record<string, V3> = { '+X': [1, 0, 0], '-X': [-1, 0, 0], '+Y': [0, 1, 0], '-Y': [0, -1, 0], '+Z': [0, 0, 1], '-Z': [0, 0, -1] }
const v3 = (p: { x: number; y: number; z: number }): V3 => [p.x, p.y, p.z]
export class Logic3 extends LogicCore {
  private orig = new Map<string, Joint3>()
  constructor(private s: Sim3) { super(LOGIC3); for (const j of s.doc.joints) this.orig.set(j.id, j); this.load() }
  protected graph(): LogicDoc { return this.s.doc.logic ?? { nodes: [], wires: [] } }
  load() { super.load(); this.s.wantJf = this.nodes.some(r => r.n.type === 'jforce') }
  protected drop(r: RT) { if (r.n.type === 'magnet') this.mag(r, false); if (r.n.type === 'motor' && r.st.on) { const d = this.orig.get(r.n.p.joint); if (d) this.s.motor(d) } }
  step(dt: number) { this.run(dt, this.s.t, this.s.rn) }
  /** 场景自带的吸盘与节点指向同一物体时，直接控制场景自带的那个 */
  private mag(r: RT, on: boolean) { const b = r.n.p.body, own = this.s.doc.magnets?.find(m => m.b === b); if (own) own.on = on; else if (b) this.s.mags.set(b, { b, on, range: +r.n.p.range || 0.05 }) }
  protected io(r: RT, I: In, wired: (i: number) => boolean, dt: number) {
    const s = this.s, p = r.n.p, o = r.out, st = r.st, R = p.body ? s.m.get(p.body) : undefined, b = R?.b, jr = p.joint ? s.j.get(p.joint) : undefined, ax = (v: V3): V3 => { const q = b!.rotation(); return qRot([q.x, q.y, q.z, q.w], v) }, at: V3 = [+p.lx || 0, +p.ly || 0, +p.lz || 0]
    switch (r.n.type) {
      // —— 传感器
      case 'pos': if (b) [o[0], o[1], o[2]] = v3(b.translation()); break
      case 'vel': if (b) { const v = b.linvel(), f = ax([1, 0, 0]), l = Math.hypot(f[0], f[2]); o[0] = v.x; o[1] = v.y; o[2] = v.z; o[3] = Math.hypot(v.x, v.y, v.z); o[4] = l > 1e-6 ? (v.x * f[0] + v.z * f[2]) / l : 0 } break
      case 'tilt': if (b) { const f = ax([1, 0, 0]), z = ax([0, 0, 1]), c = (v: number) => Math.max(-1, Math.min(1, v)); o[0] = Math.asin(c(f[1])) * G; o[1] = -Math.asin(c(z[1])) * G; o[2] = Math.atan2(-f[2], f[0]) * G } break
      case 'gyro': if (b) { const w = v3(b.angvel()); o[0] = dot(w, ax([0, 0, 1])) * G; o[1] = dot(w, ax([1, 0, 0])) * G; o[2] = dot(w, ax([0, 1, 0])) * G } break
      case 'jangle': if (jr) { const a = jr.d.type === 'revolute'; o[0] = s.jval(p.joint) * (a ? G : 1); o[1] = s.jspeed(p.joint) * (a ? 30 / Math.PI : 1) } break
      case 'range': if (b) { const h = s.ray(p.body, at, A6[p.dir] ?? A6['+X'], Math.max(0.01, +p.max || 5)), d = h.id ? s.m.get(h.id)?.d : undefined, ok = h.hit && (!p.filter || (!!d && (d.name.includes(p.filter) || MATS[d.mat].n === p.filter))); o[0] = h.d; o[1] = ok ? 1 : 0 } break
      case 'touch': o[0] = R && s.touch(p.body, p.other || undefined) ? 1 : 0; break
      case 'force': if (R) { const f = Math.hypot(...s.contactForce(p.body)); o[0] = f; o[1] = f > 0 ? 1 : 0 } break
      case 'jforce': o[0] = jr ? s.jf.get(p.joint) ?? 0 : 0; break
      case 'zone': { let n = 0; for (const x of s.m.values()) { if (x.d.fixed || (p.filter && !x.d.name.includes(p.filter) && MATS[x.d.mat].n !== p.filter)) continue; const c = x.b.translation(); if (Math.abs(c.x - p.x) < p.w / 2 && Math.abs(c.y - p.y) < p.h / 2 && Math.abs(c.z - p.z) < p.d / 2) n++ } o[0] = n ? 1 : 0; o[1] = n; break }
      // —— 执行器
      case 'motor': {
        const d = this.orig.get(p.joint); if (!jr || !d || (!wired(0) && !wired(1))) break; st.on = true
        if (wired(1) && !hi(I(1))) { s.motor({ ...d, mode: 'off', c: undefined }); break }
        const u = I(0) * (+p.gain || 0), rot = d.type === 'revolute', mx = d.max ?? 200, same = d.mode === p.mode
        if (p.mode === 'torque') s.motor({ ...d, mode: 'speed', target: Math.sign(u) * 1e4, max: Math.min(Math.abs(u), mx), c: Math.abs(u) }) // 目标速度远高于实际速度，因此输出始终等于给定力矩
        else if (p.mode === 'pos') s.motor({ ...d, mode: 'pos', target: rot ? u / G : u, max: mx, k: same ? d.k : undefined, c: same ? d.c : undefined })
        else s.motor({ ...d, mode: 'speed', target: rot ? u * Math.PI / 30 : u, max: mx, c: same ? d.c : undefined }); break
      }
      case 'thrust': if (b && !R!.d.fixed) { const u = I(0) * (+p.F || 0); if (u) { const f = ax(A6[p.dir] ?? A6['+Y']), q = s.wl(p.body, at); b.applyImpulseAtPoint({ x: f[0] * u * dt, y: f[1] * u * dt, z: f[2] * u * dt }, { x: q[0], y: q[1], z: q[2] }, true) } } break
      case 'magnet': this.mag(r, hi(I(0))); o[0] = p.body && s.holding(p.body) ? 1 : 0; break
      case 'release': if (hi(I(0)) && jr) s.breakJoint(p.joint); break
      case 'spawner': { const x = hi(I(0)); if (x && !st.p && (st.n ?? 0) < (+p.max || 0) && s.m.size < 900) { const q = Math.max(0.02, +p.size || 0.3); s.add(body3(p.shape === '球' ? { k: 'sphere', r: q / 2 } : p.shape === '圆柱' ? { k: 'cyl', r: q / 2, h: q } : { k: 'box', d: [q, q, q] }, [+p.x || 0, +p.y || 0, +p.z || 0], { id: id3('sp'), name: '料件', mat: (Object.keys(MATS) as Mat3[]).find(m => MATS[m].n === p.mat) ?? 'wood' })); st.n = (st.n ?? 0) + 1 } st.p = x; o[0] = st.n ?? 0; break }
    }
  }
}
