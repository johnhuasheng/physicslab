/** 机械生物：身体结构、神经网络控制器、无界面物理评估与反作弊。步态完全由网络输出驱动关节马达产生，没有任何预设动作。 */
import { Box, Chain, Circle, RevoluteJoint, Vec2, World, type Body } from 'planck'
/** 一节肢体。p 为父节下标（躯干为 -1），t 为在父节上的连接位置（-0.5 到 0.5），a 为静止时的世界角度，lo/hi 为相对静止角的活动范围 */
export interface Seg { p: number; t: number; a: number; len: number; w: number; lo: number; hi: number; tq: number }
export interface Genome { body: Seg[]; w: number[]; hid: number; f: number }
export type Goal = 'dist' | 'finish' | 'balance' | 'obst' | 'stairs' | 'jump' | 'carry' | 'eco'
export const GOALS: [Goal, string, string][] = [['dist', '移动距离', '规定时间内最后端前进的距离'], ['finish', '最快到达终点', '到达 10 米终点线用时越短越高'], ['balance', '保持平衡', '受到逐渐增大的侧推力时不倒下的时间'], ['obst', '跨越障碍', '在逐渐变高的障碍上前进的距离'], ['stairs', '爬楼梯', '沿台阶上升前进的距离'], ['jump', '跳跃高度', '身体最低点离地的最大高度'], ['carry', '搬运物体', '背上的箱子不掉落时前进的距离'], ['eco', '低能耗移动', '前进距离除以（1 + 运输能耗系数）']]
export interface EvoCfg { /** ga 遗传算法，es 进化策略 */ algo?: 'ga' | 'es'; goal: Goal; T: number; pop: number; elite: number; cross: number; mut: number; sigma: number; energy: number; tilt: number; noTorso: boolean; evoBody: boolean; mixed: boolean; hid: number; g: number; mu: number; verify: boolean; seed: number }
export const CFG: EvoCfg = { algo: 'ga', goal: 'dist', T: 10, pop: 64, elite: 4, cross: 0.6, mut: 0.12, sigma: 0.35, energy: 0, tilt: 0, noTorso: false, evoBody: true, mixed: false, hid: 10, g: 9.81, mu: 0.9, verify: true, seed: 1 }
export const DENS = 60, HZ = 120, FINISH = 10
export function rng(a: number) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r()), clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), D = Math.PI / 180
/* ---------- 地形 ---------- */
export function terrain(goal: Goal): { x: number; y: number }[] {
  const o = [{ x: -12, y: 3 }, { x: -12, y: 0 }]
  if (goal === 'obst') for (let k = 0; k < 14; k++) { const x = 3 + k * 2.4, h = 0.08 + 0.035 * k; o.push({ x, y: 0 }, { x: x + 0.12, y: h }, { x: x + 0.42, y: h }, { x: x + 0.54, y: 0 }) }
  if (goal === 'stairs') { let y = 0; for (let k = 0; k < 30; k++) { const x = 3 + k * 0.75; o.push({ x, y }); y += 0.1 + 0.004 * k; o.push({ x: x + 0.02, y }) } o.push({ x: 60, y }); return o }
  o.push({ x: 160, y: 0 }); return o
}
export function heightAt(t: { x: number; y: number }[], x: number) { let lo = 1, hi = t.length - 1; if (x <= t[1].x) return t[1].y; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (t[m].x <= x) lo = m; else hi = m } const a = t[lo], b = t[hi]; return a.y + (b.y - a.y) * clamp((x - a.x) / (b.x - a.x || 1), 0, 1) }
/* ---------- 网络 ---------- */
import { Net } from './net'
export const nIn = (b: Seg[]) => 11 + (b.length - 1) * 2 + b.length
export const nW = (b: Seg[], h: number) => h * (nIn(b) + 1) + (b.length - 1) * (h + 1)
export const IN_NAMES = (b: Seg[]) => ['躯干 sin', '躯干 cos', '躯干角速度', '水平速度', '竖直速度', '离地高度', '节拍 sin', '节拍 cos', '前方 0.4 m', '前方 0.9 m', '前方 1.5 m', ...b.slice(1).flatMap((_, i) => [`关节${i + 1} 角度`, `关节${i + 1} 角速度`]), ...b.map((_, i) => i ? `肢体${i} 触地` : '躯干触地')]
export { Net } from './net'
/* ---------- 身体 ---------- */
const seg = (p: number, t: number, a: number, len: number, w: number, lo = -50, hi = 50, tq = 70): Seg => ({ p, t, a: a * D, len, w, lo: lo * D, hi: hi * D, tq })
export const BODIES: [string, string, () => Seg[]][] = [
  ['quad', '四足', () => [seg(-1, 0, 0, 1.1, 0.26), seg(0, -0.42, -105, 0.42, 0.11), seg(1, 0.5, -75, 0.42, 0.09), seg(0, 0.42, -105, 0.42, 0.11), seg(3, 0.5, -75, 0.42, 0.09)]],
  ['biped', '双足', () => [seg(-1, 0, 90, 0.7, 0.28), seg(0, -0.45, -80, 0.45, 0.13, -60, 60, 90), seg(1, 0.5, -100, 0.45, 0.11, -70, 10, 80), seg(2, 0.5, 0, 0.24, 0.08, -35, 35, 40), seg(0, -0.45, -80, 0.45, 0.13, -60, 60, 90), seg(4, 0.5, -100, 0.45, 0.11, -70, 10, 80), seg(5, 0.5, 0, 0.24, 0.08, -35, 35, 40)]],
  ['worm', '蠕虫', () => [seg(-1, 0, 0, 0.42, 0.16), seg(0, 0.5, 0, 0.42, 0.16), seg(1, 0.5, 0, 0.42, 0.16), seg(0, -0.5, 180, 0.42, 0.16), seg(3, 0.5, 180, 0.42, 0.16)]],
  ['crab', '六足', () => [seg(-1, 0, 0, 1.3, 0.24), ...[-0.46, 0, 0.46].flatMap((t, i) => [seg(0, t, -120 + i * 30, 0.38, 0.1), seg(1 + i * 2, 0.5, -90, 0.36, 0.08)])]],
  ['hopper', '单腿跳跃', () => [seg(-1, 0, 90, 0.5, 0.3), seg(0, -0.5, -55, 0.45, 0.13, -60, 60, 120), seg(1, 0.5, -125, 0.45, 0.11, -60, 60, 120), seg(2, 0.5, 0, 0.42, 0.09, -45, 45, 70)]],
]
export function randomBody(r: () => number): Seg[] { const b: Seg[] = [seg(-1, 0, 0, 0.6 + r() * 0.8, 0.18 + r() * 0.16)], n = 2 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const t = n > 1 ? (i / (n - 1) - 0.5) * 0.9 + (r() - 0.5) * 0.1 : 0; let p = b.push(seg(0, t, -90 + (r() - 0.5) * 90, 0.25 + r() * 0.35, 0.08 + r() * 0.06, -30 - r() * 40, 30 + r() * 40, 50 + r() * 50)) - 1; if (r() < 0.75) { p = b.push(seg(p, 0.5, -90 + (r() - 0.5) * 80, 0.22 + r() * 0.3, 0.07 + r() * 0.05, -30 - r() * 40, 30 + r() * 40, 40 + r() * 50)) - 1; if (r() < 0.25) b.push(seg(p, 0.5, (r() - 0.5) * 60, 0.15 + r() * 0.15, 0.07, -30, 30, 35)) } } return b }
/** 静止姿态下每节的中心位置与角度，最低点贴地 */
export function layout(b: Seg[]) { const o: { x: number; y: number; a: number }[] = []; for (const [i, s] of b.entries()) { if (i === 0) { o.push({ x: 0, y: 0, a: s.a }); continue } const q = b[s.p], P = o[s.p], jx = P.x + Math.cos(P.a) * s.t * q.len, jy = P.y + Math.sin(P.a) * s.t * q.len; o.push({ x: jx + Math.cos(s.a) * s.len / 2, y: jy + Math.sin(s.a) * s.len / 2, a: s.a }) } let m = Infinity; b.forEach((s, i) => { m = Math.min(m, o[i].y - Math.abs(Math.sin(s.a)) * s.len / 2 - s.w / 2 - Math.abs(Math.cos(s.a)) * 0) }); for (const p of o) p.y -= m - 0.01; return o }
export const sig = (g: Genome) => g.hid + ':' + g.body.map(s => s.p).join(',')
export const randomGenome = (body: Seg[], hid: number, r: () => number): Genome => ({ body: body.map(s => ({ ...s })), hid, f: 0.8 + r() * 1.8, w: Array.from({ length: nW(body, hid) }, () => gauss(r) * 0.6) })
export function mutate(g: Genome, c: EvoCfg, r: () => number): Genome {
  const w = g.w.map(v => r() < c.mut ? r() < 0.04 ? gauss(r) : clamp(v + gauss(r) * c.sigma, -6, 6) : v), body = g.body.map(s => ({ ...s }))
  if (c.evoBody) for (const s of body) if (r() < c.mut * 1.2) { s.len = clamp(s.len * (1 + gauss(r) * 0.12), 0.15, 1.6); s.w = clamp(s.w * (1 + gauss(r) * 0.1), 0.06, 0.45); if (s.p >= 0) { s.lo = clamp(s.lo + gauss(r) * 0.12, -1.9, -0.1); s.hi = clamp(s.hi + gauss(r) * 0.12, 0.1, 1.9); s.a += gauss(r) * 0.08 } }
  return { body, w, hid: g.hid, f: r() < c.mut * 2 ? clamp(g.f * (1 + gauss(r) * 0.15), 0.3, 4) : g.f }
}
export function crossover(a: Genome, b: Genome, r: () => number): Genome {
  if (sig(a) !== sig(b)) return a; const ni = nIn(a.body) + 1, h = a.hid, w = a.w.slice()
  // 按神经元整体交换，保持每个隐藏单元的输入权重组合完整
  for (let j = 0; j < h; j++) if (r() < 0.5) { for (let i = 0; i < ni; i++) w[j * ni + i] = b.w[j * ni + i]; for (let o = 0; o < a.body.length - 1; o++) w[h * ni + o * (h + 1) + 1 + j] = b.w[h * ni + o * (h + 1) + 1 + j] }
  return { body: a.body.map((s, i) => ({ ...(r() < 0.5 ? s : b.body[i]), p: s.p })), w, hid: h, f: r() < 0.5 ? a.f : b.f }
}
/* ---------- 模拟 ---------- */
export interface Result { fit: number; dist: number; time: number; energy: number; height: number; fell: boolean; /** 作弊或数值异常原因 */ dq: string; verified?: number }
export class Trial {
  world: World; segs: Body[] = []; joints: RevoluteJoint[] = []; net: Net; t = 0; ter: { x: number; y: number }[]; box: Body | null = null; done = false; dq = ''; fell = false
  energy = 0; dist = 0; height = 0; tiltSum = 0; steps = 0; finishT = 0; mass = 0; private touch: Int32Array; private x0 = 0; private inv: number; private air = 0; private y0 = 0; comH = 0; pushX = 0; upT = 0
  constructor(public g: Genome, public c: EvoCfg, public hz = HZ) {
    this.inv = 1 / hz; this.world = new World({ gravity: new Vec2(0, -c.g), allowSleep: false }); this.ter = terrain(c.goal); this.world.createBody().createFixture({ shape: new Chain(this.ter.map(p => new Vec2(p.x, p.y)), false), friction: c.mu })
    const L = layout(g.body); this.touch = new Int32Array(g.body.length)
    g.body.forEach((s, i) => { const b = this.world.createBody({ type: 'dynamic', position: new Vec2(L[i].x, L[i].y), angle: L[i].a, bullet: true, userData: i }), f = { density: DENS, friction: c.mu, filterGroupIndex: -1 }; b.createFixture({ shape: new Box(s.len / 2, s.w / 2), ...f }); if (i) b.createFixture({ shape: new Circle(new Vec2(s.len / 2, 0), s.w / 2), ...f }); else for (const k of [-1, 1]) b.createFixture({ shape: new Circle(new Vec2(k * s.len / 2, 0), s.w / 2), ...f }); this.segs.push(b); this.mass += b.getMass() })
    g.body.forEach((s, i) => { if (!i) return; const P = this.segs[s.p], q = P.getWorldPoint(new Vec2(s.t * g.body[s.p].len, 0)); this.joints.push(this.world.createJoint(new RevoluteJoint({ enableLimit: true, lowerAngle: s.lo, upperAngle: s.hi, enableMotor: true, maxMotorTorque: s.tq, motorSpeed: 0 }, P, this.segs[i], q))!) })
    if (c.goal === 'carry') { const b = L[0], top = Math.max(Math.abs(Math.cos(g.body[0].a)) * g.body[0].w / 2, Math.abs(Math.sin(g.body[0].a)) * g.body[0].len / 2 + g.body[0].w / 2) + 0.14; this.box = this.world.createBody({ type: 'dynamic', position: new Vec2(b.x, b.y + top), bullet: true, userData: -2 }); this.box.createFixture({ shape: new Box(0.17, 0.13), density: DENS * 0.7, friction: 1 }) }
    this.world.on('begin-contact', k => { for (const [a, b] of [[k.getFixtureA(), k.getFixtureB()], [k.getFixtureB(), k.getFixtureA()]]) { const u = a.getBody().getUserData() as number | null, v = b.getBody().getUserData() as number | null; if (typeof u === 'number' && u >= 0 && v === null) this.touch[u]++; if (u === -2 && v === null) this.fell = true } })
    this.world.on('end-contact', k => { for (const [a, b] of [[k.getFixtureA(), k.getFixtureB()], [k.getFixtureB(), k.getFixtureA()]]) { const u = a.getBody().getUserData() as number | null; if (typeof u === 'number' && u >= 0 && b.getBody().getUserData() === null) this.touch[u]-- } })
    this.net = new Net(g.w, nIn(g.body), g.hid, g.body.length - 1)
    // 防止利用出生位置得分：先保持静止姿态沉降 0.8 秒，再以沉降后的最后端作为零点
    for (let i = 0; i < 0.8 * hz; i++) { this.joints.forEach(j => j.setMotorSpeed(clamp(-8 * j.getJointAngle(), -8, 8))); this.world.step(this.inv, 8, 4) } this.x0 = this.rear(); this.y0 = this.com().y; this.fell = false
  }
  com() { let x = 0, y = 0; for (const b of this.segs) { const p = b.getPosition(), m = b.getMass(); x += p.x * m; y += p.y * m } return { x: x / this.mass, y: y / this.mass } }
  /** 整个身体的最后端（向前倒下不会增加它） */
  rear() { let m = Infinity; this.segs.forEach((b, i) => { const p = b.getPosition(), a = b.getAngle(), s = this.g.body[i]; m = Math.min(m, p.x - Math.abs(Math.cos(a)) * s.len / 2 - s.w / 2) }); return m }
  low() { let m = Infinity; this.segs.forEach((b, i) => { const p = b.getPosition(), a = b.getAngle(), s = this.g.body[i]; for (const k of [-1, 1]) { const x = p.x + k * Math.cos(a) * s.len / 2, y = p.y + k * Math.sin(a) * s.len / 2 - s.w / 2; m = Math.min(m, y - heightAt(this.ter, x)) } }); return m }
  step() {
    if (this.done) return; const { net, c, inv } = this, T = this.segs[0], p = T.getPosition(), v = T.getLinearVelocity(), a = T.getAngle() - this.g.body[0].a, I = net.inp, w = 2 * Math.PI * this.g.f * this.t, h = heightAt(this.ter, p.x)
    if (this.steps % 2 === 0) { let k = 0; I[k++] = Math.sin(a); I[k++] = Math.cos(a); I[k++] = T.getAngularVelocity() / 5; I[k++] = v.x / 3; I[k++] = v.y / 3; I[k++] = p.y - h; I[k++] = Math.sin(w); I[k++] = Math.cos(w); for (const d of [0.4, 0.9, 1.5]) I[k++] = (heightAt(this.ter, p.x + d) - h) * 3; this.joints.forEach((j, i) => { const s = this.g.body[i + 1], q = j.getJointAngle(); I[k++] = q >= 0 ? q / s.hi : -q / s.lo; I[k++] = j.getJointSpeed() / 8 }); for (const n of this.touch) I[k++] = n > 0 ? 1 : 0; net.run() }
    this.joints.forEach((j, i) => { const s = this.g.body[i + 1], o = net.out[i], q = o >= 0 ? o * s.hi : -o * s.lo; j.setMotorSpeed(clamp(10 * (q - j.getJointAngle()), -8, 8)) })
    this.pushX = 0; if (c.goal === 'balance') { const n = Math.floor(this.t / 1.5); if (n > 0 && this.t - n * 1.5 < 0.1) { this.pushX = (n % 2 ? 1 : -1) * this.mass * (0.9 + 0.65 * n) / 0.1; T.applyForceToCenter(new Vec2(this.pushX, 0), true) } }
    this.world.step(inv, 8, 4); this.t += inv; this.steps++
    for (const j of this.joints) this.energy += Math.abs(j.getMotorTorque(1 / inv) * j.getJointSpeed()) * inv
    const cm = this.com(); this.comH = Math.max(this.comH, cm.y - this.y0); this.tiltSum += Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); this.dist = this.rear() - this.x0
    if (this.steps % 4 === 0) this.guard()
    if (c.goal === 'finish' && this.dist >= FINISH) { this.finishT = this.t; this.done = true }
    const torso = this.touch[0] > 0, over = Math.cos(a) < 0.35; if (c.goal === 'balance') { if (torso || over) { this.fell = true; this.done = true } else this.upT = this.t } else if (c.noTorso && torso) { this.fell = true; this.done = true } if (c.goal === 'carry' && this.fell) this.done = true
    if (this.t >= c.T) this.done = true
  }
  /** 反作弊：数值爆炸、关节撕开、穿透地面、不合理的飞行都会取消成绩 */
  private guard() {
    let bad = ''; const lo = this.low(); for (const b of this.segs) { const v = b.getLinearVelocity(), s = Math.hypot(v.x, v.y); if (!Number.isFinite(s)) bad = '数值异常'; else if (s > 30) bad = '速度爆炸' } for (const j of this.joints) { const a = j.getAnchorA(), b = j.getAnchorB(); if (Math.hypot(a.x - b.x, a.y - b.y) > 0.12) bad ||= '关节撕开' }
    for (const b of this.segs) { const p = b.getPosition(); if (p.y < heightAt(this.ter, p.x) - 0.12) bad ||= '穿透地面' } if (lo > 0.02) { this.air += 4 * this.inv; this.height = Math.max(this.height, lo) } else this.air = 0; if (this.air > 2) bad ||= '长时间悬空'
    if (bad) { this.dq = bad; this.done = true }
  }
  result(): Result {
    const c = this.c, tm = Math.max(this.t, 0.1), d = this.dist, cot = this.energy / (this.mass * c.g * Math.max(0.05, d)); let f = 0
    if (!this.dq) { f = c.goal === 'finish' ? this.finishT ? FINISH + 20 * (1 - this.finishT / c.T) + 2 : Math.max(0, d) : c.goal === 'balance' ? this.upT + (this.upT >= c.T - 0.05 ? 2 / (1 + this.tiltSum / this.steps) : 0) : c.goal === 'jump' ? this.height * 10 + this.comH * 2 : c.goal === 'eco' ? Math.max(0, d) / (1 + cot) : c.goal === 'carry' ? Math.max(0, d) + (this.fell ? 0 : 1) + 0.05 * tm : Math.max(0, d); f = Math.max(0, f - c.energy * this.energy / 1000 - c.tilt * this.tiltSum / Math.max(1, this.steps)) }
    return { fit: f, dist: d, time: this.finishT || this.t, energy: this.energy, height: this.height, fell: this.fell, dq: this.dq }
  }
}
export function evaluate(g: Genome, c: EvoCfg, hz = HZ): Result { const t = new Trial(g, c, hz); while (!t.done) t.step(); return t.result() }
/** 用另一组时间步长复核：依赖求解器误差的动作在这里拿不到成绩，按较低者计分 */
export function verify(g: Genome, c: EvoCfg, r: Result): Result { const v = evaluate(g, c, 200); if (v.dq) return { ...r, fit: 0, dq: '复核：' + v.dq, verified: 0 }; return { ...r, verified: v.fit, fit: v.fit < r.fit * 0.5 ? v.fit : r.fit } }
