/** 电磁实验室计算核心。全部使用国际单位制：米、秒、千克、库仑、特斯拉。
 *  模型：点电荷按三维空间库仑定律计算，但所有电荷与粒子都限制在 z = 0 平面内运动，画面显示的是该平面上的场。
 *  匀强区域忽略边缘效应；粒子不计重力、相对论效应与辐射。 */
export const KE = 8.9875517923e9, MU0_4PI = 1e-7, QE = 1.602176634e-19, ME = 9.1093837e-31, MP = 1.67262192e-27, U = 1.66053907e-27, C0 = 299792458
interface B0 { id: string; x: number; y: number; name?: string }
export interface Charge extends B0 { kind: 'charge'; q: number; m: number; fixed: boolean; /** 是否产生电场（试探粒子设为 false） */ src: boolean; vx: number; vy: number }
export interface ERegion extends B0 { kind: 'E'; w: number; h: number; Ex: number; Ey: number; /** 交变频率 Hz，0 为恒定 */ f: number }
export interface BRegion extends B0 { kind: 'B'; w: number; h: number; B: number; /** 圆形区域 */ round?: boolean }
export interface Magnet extends B0 { kind: 'magnet'; a: number; w: number; h: number; /** 磁矩 A·m² */ mu: number }
export interface Wire extends B0 { kind: 'wire'; I: number }
export interface Screen extends B0 { kind: 'screen'; w: number; h: number }
export interface Probe extends B0 { kind: 'probe' }
export type EEl = Charge | ERegion | BRegion | Magnet | Wire | Screen | Probe
export type EKind = EEl['kind']
export interface V { x: number; y: number }
const inR = (e: { x: number; y: number; w: number; h: number }, x: number, y: number) => Math.abs(x - e.x) <= e.w / 2 && Math.abs(y - e.y) <= e.h / 2
export class Field {
  ch: Charge[]; er: ERegion[]; br: BRegion[]; mg: { x: number; y: number; p: number }[] = []; wi: Wire[]
  constructor(els: EEl[]) {
    this.ch = els.filter((e): e is Charge => e.kind === 'charge' && e.src && e.q !== 0); this.er = els.filter((e): e is ERegion => e.kind === 'E'); this.br = els.filter((e): e is BRegion => e.kind === 'B'); this.wi = els.filter((e): e is Wire => e.kind === 'wire')
    // 条形磁铁：等效磁荷模型，两端面各均布 7 个点磁极，p = μ / L
    for (const m of els) if (m.kind === 'magnet') { const c = Math.cos(m.a), s = Math.sin(m.a); for (let i = 0; i < 7; i++) { const t = ((i + 0.5) / 7 - 0.5) * m.h; for (const g of [1, -1]) { const u = g * m.w / 2; this.mg.push({ x: m.x + c * u - s * t, y: m.y + s * u + c * t, p: g * m.mu / m.w / 7 }) } } }
  }
  E(x: number, y: number, t = 0, skip?: string): V {
    let ex = 0, ey = 0; for (const c of this.ch) { if (c.id === skip) continue; const dx = x - c.x, dy = y - c.y, r2 = dx * dx + dy * dy; if (r2 < 1e-12) continue; const k = KE * c.q / (r2 * Math.sqrt(r2)); ex += k * dx; ey += k * dy }
    for (const e of this.er) if (inR(e, x, y)) { const g = e.f ? Math.cos(2 * Math.PI * e.f * t) : 1; ex += e.Ex * g; ey += e.Ey * g } return { x: ex, y: ey }
  }
  /** 电势，无穷远（或匀强区中心）为零 */
  V(x: number, y: number, t = 0, skip?: string) {
    let v = 0; for (const c of this.ch) { if (c.id === skip) continue; v += KE * c.q / Math.max(1e-6, Math.hypot(x - c.x, y - c.y)) }
    for (const e of this.er) { const g = e.f ? Math.cos(2 * Math.PI * e.f * t) : 1, cx = Math.max(-e.w / 2, Math.min(e.w / 2, x - e.x)), cy = Math.max(-e.h / 2, Math.min(e.h / 2, y - e.y)); if (inR(e, x, y)) v -= g * (e.Ex * cx + e.Ey * cy) } return v
  }
  /** 垂直纸面的磁感应强度（向外为正），决定平面内粒子的偏转 */
  Bz(x: number, y: number) { let b = 0; for (const e of this.br) if (e.round ? Math.hypot(x - e.x, y - e.y) <= e.w / 2 : inR(e, x, y)) b += e.B; return b }
  /** 纸面内的磁场（条形磁铁、垂直纸面的长直导线），只用于显示与测量 */
  Bp(x: number, y: number): V { let bx = 0, by = 0; for (const m of this.mg) { const dx = x - m.x, dy = y - m.y, r2 = Math.max(1e-8, dx * dx + dy * dy), k = MU0_4PI * m.p / (r2 * Math.sqrt(r2)); bx += k * dx; by += k * dy } for (const w of this.wi) { const dx = x - w.x, dy = y - w.y, r2 = Math.max(1e-8, dx * dx + dy * dy), k = 2 * MU0_4PI * w.I / r2; bx -= k * dy; by += k * dx } return { x: bx, y: by } }
}
export interface Particle { id: string; el: Charge; x: number; y: number; vx: number; vy: number; ax: number; ay: number; trail: number[]; hit: string | null; hx: number; hy: number; log: number[] }
/** 记录列：t x y v 动能 电势能 加速度 */
export const LOG = ['时间 s', 'x m', 'y m', '速度 m/s', '动能 J', '电势能 J', '加速度 m/s²'], LW = LOG.length
export class EmSim {
  t = 0; ps: Particle[] = []; els: EEl[]; f: Field; scr: Screen[]; steps = 0; private lt = 0; every: number
  constructor(els: EEl[], every: number) { this.els = els.map(e => ({ ...e })); this.every = every; this.f = new Field(this.els); this.scr = this.els.filter((e): e is Screen => e.kind === 'screen'); for (const e of this.els) if (e.kind === 'charge' && !e.fixed) this.ps.push({ id: e.id, el: e, x: e.x, y: e.y, vx: e.vx, vy: e.vy, ax: 0, ay: 0, trail: [e.x, e.y], hit: null, hx: 0, hy: 0, log: [] }); this.record() }
  /** 运行中改参数：保留粒子当前状态 */
  live(els: EEl[]) { this.els = els.map(e => ({ ...e })); for (const p of this.ps) { const e = this.els.find(q => q.id === p.id) as Charge | undefined; if (e) { p.el = e; e.x = p.x; e.y = p.y } } this.ps = this.ps.filter(p => this.els.includes(p.el) && !p.el.fixed); this.f = new Field(this.els); this.scr = this.els.filter((e): e is Screen => e.kind === 'screen') }
  acc(p: Particle) { const E = this.f.E(p.x, p.y, this.t, p.id), k = p.el.q / p.el.m; return { x: E.x * k, y: E.y * k } }
  private dtFor(max: number) {
    let h = max; for (const p of this.ps) { if (p.hit) continue; const v = Math.hypot(p.vx, p.vy), k = Math.abs(p.el.q / p.el.m), B = Math.abs(this.f.Bz(p.x, p.y)); if (v) h = Math.min(h, 2e-4 / v); if (B) h = Math.min(h, 0.03 / (k * B)); const a = Math.hypot(p.ax, p.ay); if (a) h = Math.min(h, Math.sqrt(1e-4 / a)); for (const c of this.f.ch) if (c.id !== p.id) { const r = Math.hypot(p.x - c.x, p.y - c.y); h = Math.min(h, 0.01 * Math.sqrt(r * r * r * p.el.m / (KE * Math.abs(c.q * p.el.q) || 1e-300)), v ? 0.02 * r / v : h) } } return h
  }
  /** 推进 T 秒：电场半步加速 + 磁场精确旋转 + 漂移（Boris 型辛格式），自适应步长 */
  run(T: number, budget = 4000) {
    let left = T, n = 0; for (const p of this.ps) if (!p.hit) { const a = this.acc(p); p.ax = a.x; p.ay = a.y }
    while (left > 1e-30 && n++ < budget) {
      const h = Math.min(left, this.dtFor(T)); left -= h; this.steps++
      for (const p of this.ps) { if (p.hit) continue; const w = -p.el.q / p.el.m * this.f.Bz(p.x, p.y) * h / 2, c = Math.cos(w), s = Math.sin(w); let x = p.vx, y = p.vy; p.vx = c * x - s * y + p.ax * h / 2; p.vy = s * x + c * y + p.ay * h / 2; const ox = p.x, oy = p.y; p.x += p.vx * h; p.y += p.vy * h; p.el.x = p.x; p.el.y = p.y
        for (const q of this.scr) if (!p.hit) { const u = clip(ox, oy, p.x, p.y, q); if (u !== null) { p.hit = '屏幕'; p.x = p.hx = ox + (p.x - ox) * u; p.y = p.hy = oy + (p.y - oy) * u } }
        for (const q of this.f.ch) if (q.id !== p.id && !p.hit && Math.hypot(p.x - q.x, p.y - q.y) < 0.0025) { p.hit = '电荷'; p.hx = p.x; p.hy = p.y } }
      this.t += h
      for (const p of this.ps) { if (p.hit) continue; const a = this.acc(p); p.ax = a.x; p.ay = a.y; p.vx += a.x * h / 2; p.vy += a.y * h / 2; const w = -p.el.q / p.el.m * this.f.Bz(p.x, p.y) * h / 2, c = Math.cos(w), s = Math.sin(w), x = p.vx, y = p.vy; p.vx = c * x - s * y; p.vy = s * x + c * y }
      if (this.t - this.lt >= this.every) this.record()
    } if (left > 1e-30) this.t += 0; return T - left
  }
  record() { this.lt = this.t; for (const p of this.ps) { if (p.hit) { const n = p.trail.length; if (p.trail[n - 2] !== p.x || p.trail[n - 1] !== p.y) p.trail.push(p.x, p.y); continue } p.trail.push(p.x, p.y); if (p.trail.length > 8000) p.trail.splice(0, 2); const v = Math.hypot(p.vx, p.vy), bz = this.f.Bz(p.x, p.y), k = p.el.q / p.el.m, a = this.acc(p); p.log.push(this.t, p.x, p.y, v, 0.5 * p.el.m * v * v, p.el.q * this.f.V(p.x, p.y, this.t, p.id), Math.hypot(a.x + k * p.vy * bz, a.y - k * p.vx * bz)); if (p.log.length > 6000 * LW) p.log.splice(0, LW) } }
}
function clip(x0: number, y0: number, x1: number, y1: number, e: Screen): number | null { let a = 0, b = 1; const dx = x1 - x0, dy = y1 - y0; for (const [o, d, c, h] of [[x0, dx, e.x, e.w / 2], [y0, dy, e.y, e.h / 2]]) { if (Math.abs(d) < 1e-300) { if (Math.abs(o - c) > h) return null; continue } let p = (c - h - o) / d, q = (c + h - o) / d; if (p > q) [p, q] = [q, p]; a = Math.max(a, p); b = Math.min(b, q); if (a > b) return null } return a }
/** 用最近一段轨迹的三点求圆，得到实测曲率半径 */
export function radius(tr: number[]) { const n = tr.length / 2; if (n < 9) return NaN; const g = (i: number) => [tr[2 * i], tr[2 * i + 1]], m = Math.min(24, n - 1), [ax, ay] = g(n - 1), [bx, by] = g(n - 1 - (m >> 1)), [cx, cy] = g(n - 1 - 2 * (m >> 1)), A = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax), l = Math.hypot(bx - ax, by - ay) * Math.hypot(cx - bx, cy - by) * Math.hypot(cx - ax, cy - ay); return Math.abs(A) < 1e-4 * l ** (2 / 3) * 0.01 ? Infinity : l / (2 * Math.abs(A)) }
/** 从起点沿场方向积分一条场线（RK4，单位弧长） */
export function line(fn: (x: number, y: number) => V, x: number, y: number, dir: 1 | -1, ds: number, stop: (x: number, y: number) => boolean, max = 1500): number[] {
  const o = [x, y], u = (x: number, y: number) => { const f = fn(x, y), l = Math.hypot(f.x, f.y); return l > 0 ? { x: f.x / l * dir, y: f.y / l * dir } : null }
  for (let i = 0; i < max; i++) { const a = u(x, y); if (!a) break; const b = u(x + a.x * ds / 2, y + a.y * ds / 2); if (!b) break; const c = u(x + b.x * ds / 2, y + b.y * ds / 2); if (!c) break; const d = u(x + c.x * ds, y + c.y * ds); if (!d) break; x += ds * (a.x + 2 * b.x + 2 * c.x + d.x) / 6; y += ds * (a.y + 2 * b.y + 2 * c.y + d.y) / 6; o.push(x, y); if (stop(x, y) || (i > 12 && Math.hypot(x - o[0], y - o[1]) < ds * 0.7)) break } return o
}
/** 等值线（行进方格，线性插值），返回线段坐标 */
export function contour(v: Float64Array, nx: number, ny: number, x0: number, y0: number, dx: number, dy: number, L: number): number[] {
  const o: number[] = []; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = v[j * nx + i] - L, b = v[j * nx + i + 1] - L, c = v[(j + 1) * nx + i + 1] - L, d = v[(j + 1) * nx + i] - L, p: number[] = []; if (a > 0 !== b > 0) p.push(i + a / (a - b), j); if (b > 0 !== c > 0) p.push(i + 1, j + b / (b - c)); if (d > 0 !== c > 0) p.push(i + d / (d - c), j + 1); if (a > 0 !== d > 0) p.push(i, j + a / (a - d)); for (let k = 0; k + 3 < p.length; k += 4) o.push(x0 + p[k] * dx, y0 + p[k + 1] * dy, x0 + p[k + 2] * dx, y0 + p[k + 3] * dy) } return o
}
