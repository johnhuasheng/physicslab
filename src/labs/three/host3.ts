/** 物理线程一侧：持有 Rapier 世界，执行界面发来的命令，返回位姿快照。不依赖 Worker，可直接在测试中运行。 */
import { Sim3, type Body3, type Doc3, type V3 } from './phys3'
import { armProgram } from './scenes3'
import { Logic3 } from './logic3'
import type { LogicDoc } from '../../core/model'
import { brainDrive, evalBrain, type Brain } from './creature3'
export type Auto = null | { k: 'arm' } | { k: 'brain'; g: Brain }
export interface Ctl { keys?: string[]; slider?: number[] | null; auto?: Auto; mag?: boolean; watch?: string | null; grab?: { id: string; lp: V3; to: V3 } | null; /** 滑块与按钮节点的当前值 */ ui?: Record<string, number>; /** 运行中修改逻辑图，不重置物理世界 */ logic?: LogicDoc }
export type Cmd = { k: 'load'; gen: number; doc: Doc3 } | ({ k: 'set' } & Ctl) | { k: 'tick'; dt: number } | { k: 'step' } | { k: 'add'; b: Body3 } | { k: 'eval'; i: number; doc: Doc3; g: Brain; T: number }
export interface Rec { t: number; v: number; ek: number; ep: number; n: number; f: number }
/** P 每个刚体 13 个数：位置 3、四元数 4、速度 3、角速度 3，顺序与 ids 一致。ids、add、js 只在结构变化时发送 */
export interface Snap3 { gen: number; t: number; steps: number; broken: number; cut: number; ms: number; mag: boolean; P: Float32Array; jf: Float32Array; ids?: string[]; add?: Body3[]; js?: string[]; rec: Rec[]; lag: boolean; /** 逻辑节点输出 */ lv?: Record<string, number[]>; /** 示波器新增采样 */ sc?: Record<string, number[][]> }
export const STRIDE = 13
export class Runner {
  sim: Sim3 | null = null; private doc: Doc3 | null = null; private gen = 0; private lg: Logic3 | null = null; private c: Required<Omit<Ctl, 'logic'>> = { keys: [], slider: null, auto: null, mag: false, watch: null, grab: null, ui: {} }; private acc = 0; private sent = new Set<string>(); private ver = -1; private st = 0; private fn: ((s: Sim3) => void) | null = null; private ms = 0; private rec: Rec[] = []
  handle(m: Cmd): Snap3 | { i: number; f: number } | null {
    if (m.k === 'eval') return { i: m.i, f: evalBrain(Sim3, m.doc, m.g, m.T) }
    if (m.k === 'load') { this.free(); this.doc = m.doc; this.gen = m.gen; this.acc = this.st = this.ms = 0; this.ver = -1; this.fn = null; this.rec = []; this.sent = new Set(m.doc.bodies.map(b => b.id)); this.c = { ...this.c, slider: null, auto: null, mag: !!m.doc.magnets?.[0]?.on, grab: null, ui: {} }; return null }
    if (m.k === 'set') { const { k, logic, ...q } = m; Object.assign(this.c, q); if (logic && this.doc) { this.doc.logic = logic; if (this.lg) this.lg.load(); else if (this.sim && logic.nodes.length) this.lg = new Logic3(this.sim) } if (q.mag !== undefined && this.doc?.magnets?.[0]) this.doc.magnets[0].on = q.mag; if (q.auto !== undefined) this.fn = q.auto && this.ensure() ? q.auto.k === 'arm' ? armProgram(this.sim!) : brainDrive(this.sim!, q.auto.g) : null; return null }
    const s = this.ensure(); if (!s) return null; if (m.k === 'add') { s.add(m.b); return this.snap(0, false) } if (m.k === 'step') { this.one(s, true); return this.snap(1, false) }
    const h = s.world.timestep, t0 = performance.now(); let n = 0; const cap = Math.max(40, m.dt * 700); this.acc = Math.min(this.acc + m.dt, 0.5); while (this.acc >= h * 0.999 && performance.now() - t0 < cap) { this.one(s, false); n++; this.acc -= h } if (n) { const q = (performance.now() - t0) / n; this.ms += (q - this.ms) * (this.ms ? 0.1 : 1) } const lag = this.acc > h * 4; if (lag) this.acc = 0; return this.snap(n, lag)
  }
  free() { this.sim?.free(); this.sim = null; this.lg = null }
  private ensure() { if (!this.sim && this.doc) { this.sim = new Sim3(this.doc); if (this.doc.logic?.nodes.length) this.lg = new Logic3(this.sim); this.sim.sub.push(s => this.input(s)) } return this.sim }
  private one(s: Sim3, force: boolean) { this.pull(s); s.step(); if (++s.rn % Math.max(1, Math.round(s.doc.hz / 20)) === 0 || force) this.record(s) }
  /** 每个物理步的控制输入：键盘驾驶、机械臂滑块、自动程序或神经网络 */
  private input(s: Sim3) {
    const k = this.c.keys, f = (k.includes('w') ? 1 : 0) - (k.includes('s') ? 1 : 0), t = (k.includes('a') ? 1 : 0) - (k.includes('d') ? 1 : 0), br = k.includes(' '), sl = this.c.slider; this.st += (t - this.st) * 0.06; const st = this.st; let i = 0
    for (const o of s.doc.joints) { const d = s.j.get(o.id)?.d; if (!d) { if (o.role === 'arm') i++; continue }
      if (o.key === 'drive') s.motor({ ...d, mode: 'speed', target: br ? 0 : -f * Math.abs(o.target || 12), max: f || br ? o.max ?? 200 : (o.max ?? 200) * 0.06 }); else if (o.key === 'steer') s.motor({ ...d, mode: 'pos', target: 0.5 * st, max: o.max ?? 200 }); else if (o.key) continue
      else if (d.role === 'steer') s.motor({ ...d, target: 0.5 * st }); else if (d.role === 'drive') s.motor({ ...d, target: br ? 0 : -f * 22, max: br ? 900 : f ? 420 : 25 }); else if (d.role === 'trackL' || d.role === 'trackR') { const q = d.role === 'trackL' ? 1 : -1, u = f - q * t * (f < 0 ? -1 : 1) * (f ? 0.75 : 1); s.motor({ ...d, target: br ? 0 : -u * 10, max: f || t || br ? 1500 : 200 }) }
      else if (d.role === 'arm') { if (sl && i < sl.length) { const c = d.target ?? 0; s.motor({ ...d, target: c + Math.max(-0.008, Math.min(0.008, sl[i] - c)) }) } i++ } }
    this.fn?.(s)
    /* 逻辑图最后执行：它驱动的关节以它的给定为准 */ const g = this.lg; if (g) { g.keys = new Set(k.map(q => q === ' ' ? '空格' : q)); g.ui = new Map(Object.entries(this.c.ui)); g.step(s.world.timestep) }
  }
  /** 鼠标拖动：把抓取点拉向目标的弹簧阻尼力 */
  private pull(s: Sim3) { const g = this.c.grab; if (!g) return; const r = s.m.get(g.id); if (!r || r.d.fixed) return; const p0 = s.wl(g.id, g.lp), p = { x: p0[0], y: p0[1], z: p0[2] }, v = r.b.velocityAtPoint(p), m = Math.min(r.b.mass(), 400) * s.world.timestep, f = (a: number, b: number, c: number) => Math.max(-80, Math.min(80, 90 * (a - b) - 14 * c)) * m; r.b.applyImpulseAtPoint({ x: f(g.to[0], p.x, v.x), y: f(g.to[1], p.y, v.y) + s.doc.g * m, z: f(g.to[2], p.z, v.z) }, p, true) }
  private record(s: Sim3) { const w = this.c.watch, r = (w && s.m.get(w)) || [...s.m.values()].find(r => !r.d.fixed), v = r ? r.b.linvel() : { x: 0, y: 0, z: 0 }, e = s.energy(); this.rec.push({ t: s.t, v: Math.hypot(v.x, v.y, v.z), ek: e.k, ep: e.u, n: s.m.size, f: s.maxForce }); s.maxForce = 0 }
  private snap(steps: number, lag: boolean): Snap3 {
    const s = this.sim!, P = new Float32Array(s.m.size * STRIDE), jf = new Float32Array(s.j.size); let i = 0; for (const { b } of s.m.values()) { const p = b.translation(), q = b.rotation(), v = b.linvel(), w = b.angvel(); P.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w, v.x, v.y, v.z, w.x, w.y, w.z], i); i += STRIDE } i = 0; for (const k of s.j.keys()) jf[i++] = s.jf.get(k) ?? NaN
    const o: Snap3 = { gen: this.gen, t: s.t, steps, broken: s.broken, cut: s.cut, ms: this.ms, mag: !!s.doc.magnets?.[0]?.on, P, jf, rec: this.rec, lag }; this.rec = []; if (this.lg) { o.lv = structuredClone(this.lg.values()); o.sc = this.lg.scope; this.lg.scope = {} } if (this.ver !== s.version) { this.ver = s.version; o.ids = [...s.m.keys()]; o.js = [...s.j.keys()]; o.add = []; for (const [k, r] of s.m) if (!this.sent.has(k)) { this.sent.add(k); o.add.push(r.d) } } return o
  }
}
