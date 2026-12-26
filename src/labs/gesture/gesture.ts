/** 手势判定与状态机（纯逻辑，不依赖摄像头）。输入为 21 个手部关键点，输出为光标、按下、松开、缩放等动作。 */
export interface L { x: number; y: number; z?: number }
export type Pose = 'none' | 'point' | 'two' | 'three' | 'pinch' | 'open' | 'fist'
export const POSE: Record<Pose, string> = { none: '未识别', point: '食指', two: '双指', three: '三指', pinch: '捏合', open: '张开', fist: '握拳' }
export interface GCfg { sens: number; smooth: number; debounce: number; dwell: number; hold: number; pinch: number; indexDraw: boolean }
export const GCFG: GCfg = { sens: 1.4, smooth: 0.5, debounce: 90, dwell: 420, hold: 650, pinch: 0.3, indexDraw: true }
const d = (a: L, b: L, k: number) => Math.hypot(a.x - b.x, (a.y - b.y) * k)
/** k 为画面高宽比，用来把归一化坐标还原为等比例距离 */
export function features(p: L[], k: number) { const palm = (d(p[0], p[9], k) + d(p[0], p[5], k) + d(p[0], p[17], k)) / 3 || 1e-6, ext = [8, 12, 16, 20].map(t => d(p[t], p[0], k) > 1.12 * d(p[t - 2], p[0], k) && d(p[t], p[0], k) > 1.35 * palm); return { palm, ext, pinch: d(p[4], p[8], k) / palm, reach: d(p[8], p[0], k) / palm } }
export function classify(p: L[], k: number, on: number, was: boolean): Pose {
  const f = features(p, k), n = f.ext.filter(Boolean).length
  // 捏合使用迟滞阈值，避免临界处反复触发；握拳时食指尖贴近手掌，不算捏合
  if (f.pinch < (was ? on * 1.45 : on) && f.reach > 1.12) return 'pinch'
  if (n === 0) return f.reach < 1.45 ? 'fist' : 'none'; if (n === 1 && f.ext[0]) return 'point'; if (n === 2 && f.ext[0] && f.ext[1]) return 'two'; if (n === 3 && f.ext[0] && f.ext[1] && f.ext[2]) return 'three'; if (n === 4) return 'open'; return 'none'
}
/** One Euro 滤波：慢速时强平滑去抖，快速时低延迟 */
export class OneEuro { private x = NaN; private dx = 0; private t = 0; constructor(public minCut: number, public beta: number) { } reset() { this.x = NaN; this.dx = 0 } f(v: number, t: number) { if (Number.isNaN(this.x)) { this.x = v; this.t = t; return v } const dt = Math.max(1e-3, t - this.t), a = (c: number) => 1 / (1 + 1 / (2 * Math.PI * c * dt)), r = (v - this.x) / dt; this.dx += a(1) * (r - this.dx); this.x += a(this.minCut + this.beta * Math.abs(this.dx)) * (v - this.x); this.t = t; return this.x } }
export interface Sink { size: () => { w: number; h: number }; move: (x: number, y: number) => void; down: (k: 'draw' | 'grab', x: number, y: number) => void; up: (x: number, y: number) => void; toggleRun: () => void; nextTool: () => void; pinch2: (zoom: number, dAngle: number, dx: number, dy: number, x: number, y: number) => void; drawing: () => boolean }
interface HandS { fx: OneEuro; fy: OneEuro; pose: Pose; cand: Pose; since: number; x: number; y: number }
export class Gestures {
  hands: HandS[] = []; pressed: 'draw' | 'grab' | null = null; x = 0; y = 0; state = '等待手部'; prog = 0; private still = { x: 0, y: 0, t: 0 }; private poseAt = 0; private fired = false; private lost = 0; private two: { d: number; a: number; x: number; y: number } | null = null; private lastPose: Pose = 'none'; private t = 0
  constructor(public c: GCfg, private s: Sink) { }
  private mk(): HandS { const m = 0.6 + (1 - this.c.smooth) * 6; return { fx: new OneEuro(m, 0.012), fy: new OneEuro(m, 0.012), pose: 'none', cand: 'none', since: 0, x: 0, y: 0 } }
  release() { if (this.pressed) { this.s.up(this.x, this.y); this.pressed = null } }
  /** hs：已镜像、按画面从左到右排序的手；t 为毫秒 */
  update(hs: L[][], k: number, t: number) {
    const { w, h } = this.s.size(); this.t = t; this.prog = 0
    if (!hs.length) { if (this.lost === 0) this.lost = t; if (t - this.lost > 250) { this.release(); this.hands = []; this.two = null; this.state = '等待手部'; this.lastPose = 'none' } return } this.lost = 0
    if (hs.length !== this.hands.length) { if (hs.length === 2) this.release(); this.hands = hs.map(() => this.mk()); this.two = null; this.lastPose = 'none' }
    hs.forEach((p, i) => { const H = this.hands[i], q = classify(p, k, this.c.pinch, H.pose === 'pinch'); if (q !== H.cand) { H.cand = q; H.since = t } if (H.cand !== H.pose && t - H.since >= this.c.debounce) H.pose = H.cand; const px = H.pose === 'pinch' || this.pressed === 'grab' ? { x: (p[4].x + p[8].x) / 2, y: (p[4].y + p[8].y) / 2 } : H.pose === 'point' || H.pose === 'two' || H.pose === 'three' ? p[8] : p[9], m = (v: number) => Math.max(0, Math.min(1, (v - 0.5) * this.c.sens + 0.5)); H.x = H.fx.f(m(px.x) * w, t / 1000); H.y = H.fy.f(m(px.y) * h, t / 1000) })
    if (hs.length === 2) { const [a, b] = this.hands; this.state = `双手 ${POSE[a.pose]} ${POSE[b.pose]}`; if (a.pose === b.pose && (a.pose === 'pinch' || a.pose === 'open')) { if (this.lastPose !== a.pose) { this.two = null; this.lastPose = a.pose } const n = { d: Math.hypot(b.x - a.x, b.y - a.y), a: Math.atan2(-(b.y - a.y), b.x - a.x), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; if (this.two && n.d > 20) this.s.pinch2(n.d / this.two.d, Math.atan2(Math.sin(n.a - this.two.a), Math.cos(n.a - this.two.a)), n.x - this.two.x, n.y - this.two.y, n.x, n.y); this.two = n; this.state = '双手缩放与旋转' } else this.two = null; return }
    const H = this.hands[0], p = H.pose; this.x = H.x; this.y = H.y; this.state = POSE[p]; if (p !== this.lastPose) { this.poseAt = t; this.fired = false; this.still = { x: H.x, y: H.y, t }; this.lastPose = p }
    this.s.move(H.x, H.y); const held = t - this.poseAt
    if (p === 'pinch') { if (this.pressed === 'draw') this.release(); if (!this.pressed) { this.pressed = 'grab'; this.s.down('grab', H.x, H.y) } this.state = '捏合抓取'; return }
    if (this.pressed === 'grab') { if (p === 'none') return; this.release() }
    if (p === 'point' && this.c.indexDraw && this.s.drawing()) { if (this.pressed) { this.state = '食指绘制'; return } if (Math.hypot(H.x - this.still.x, H.y - this.still.y) > 16) this.still = { x: H.x, y: H.y, t }; this.prog = Math.min(1, (t - this.still.t) / this.c.dwell); this.state = '停留后落笔'; if (this.prog >= 1) { this.pressed = 'draw'; this.s.down('draw', H.x, H.y); this.prog = 0 } return }
    if (this.pressed === 'draw' && p !== 'none') this.release()
    if (p === 'fist' || p === 'three') { this.prog = this.fired ? 0 : Math.min(1, held / this.c.hold); this.state = p === 'fist' ? '保持握拳以运行或暂停' : '保持三指以切换工具'; if (!this.fired && held >= this.c.hold) { this.fired = true; if (p === 'fist') this.s.toggleRun(); else this.s.nextTool() } }
  }
}
export const BONES: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]]
/** 生成指定手势的合成关键点（测试与界面示意图使用） */
export function synth(p: Pose, cx: number, cy: number, s = 0.12): L[] {
  const ext = { none: [0, 0, 1, 1], point: [1, 0, 0, 0], two: [1, 1, 0, 0], three: [1, 1, 1, 0], pinch: [0, 1, 1, 1], open: [1, 1, 1, 1], fist: [0, 0, 0, 0] }[p], o: L[] = [{ x: cx, y: cy + s }], th = p === 'open' ? [[-0.4, 0.75], [-0.7, 0.45], [-0.95, 0.2], [-1.15, 0]] : p === 'pinch' ? [[-0.4, 0.75], [-0.6, 0.4], [-0.66, 0.0], [-0.62, -0.35]] : [[-0.4, 0.75], [-0.5, 0.45], [-0.3, 0.3], [-0.05, 0.25]]
  for (const [x, y] of th) o.push({ x: cx + x * s, y: cy + y * s }); [-0.4, -0.13, 0.13, 0.38].forEach((x, i) => { const b = i === 3 ? 0.12 : 0, f = p === 'pinch' && i === 0 ? [[x, 0], [x - 0.1, -0.45], [x - 0.18, -0.5], [-0.57, -0.42]] : ext[i] ? [[x, b], [x * 1.1, b - 0.5], [x * 1.18, b - 0.8], [x * 1.25, b - 1.05]] : [[x, b], [x, b - 0.35], [x, b - 0.05], [x, b + 0.2]]; for (const [u, v] of f) o.push({ x: cx + u * s, y: cy + v * s }) }); return o
}
