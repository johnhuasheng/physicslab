/** 信号流核心：节点图、拓扑排序、信号源、逻辑运算与示波器采样，二维与三维共用。传感器和执行器由各自的引擎实现 io()。每个物理步求值一次，环路自动引入一步延迟。 */
import type { LogicDoc, LogicNode, Wire } from '../model'
import type { NodeType } from './nodes'

export interface RT { n: LogicNode; out: number[]; st: any; ins: ({ r: RT; p: number } | null)[] }
/** 读取第 i 个输入，未连接时返回 d */
export type In = (i: number, d?: number) => number
export const hi = (v: number) => v > 0.5

export abstract class LogicCore {
  nodes: RT[] = []; protected map = new Map<string, RT>()
  keys = new Set<string>(); ui = new Map<string, number>()
  /** 示波器采样：节点 → [t, ch1..ch4] 环形缓冲增量 */
  scope: Record<string, number[][]> = {}
  constructor(private types: Record<string, NodeType>) {}
  /** 当前节点图 */
  protected abstract graph(): LogicDoc
  /** 传感器与执行器 */
  protected abstract io(r: RT, I: In, wired: (i: number) => boolean, dt: number): void
  /** 节点被删除时释放它占用的东西 */
  protected drop(_: RT) {}
  /** 读取节点图。已有节点保留内部状态，因此可以在运行中修改 */
  load() {
    const old = this.map; this.map = new Map()
    const { nodes, wires } = this.graph()
    for (const n of nodes) { const T = this.types[n.type]; if (!T) continue; const o = old.get(n.id); this.map.set(n.id, { n, out: o?.out ?? T.outs.map(() => 0), st: o?.st ?? {}, ins: T.ins.map(() => null) }) }
    for (const w of wires as Wire[]) { const a = this.map.get(w.from), b = this.map.get(w.to); if (a && b && w.tp < b.ins.length) b.ins[w.tp] = { r: a, p: w.fp } }
    for (const [id, r] of old) if (!this.map.has(id)) this.drop(r)
    // 拓扑排序
    const seen = new Set<RT>(), out: RT[] = [], act = new Set<RT>()
    const visit = (r: RT) => { if (seen.has(r) || act.has(r)) return; act.add(r); r.ins.forEach(i => i && visit(i.r)); act.delete(r); seen.add(r); out.push(r) }
    for (const r of this.map.values()) visit(r)
    this.nodes = out
  }
  values() { const o: Record<string, number[]> = {}; for (const r of this.nodes) o[r.n.id] = r.out.length ? r.out : r.ins.map(i => i ? i.r.out[i.p] : 0); return o }
  protected run(dt: number, t: number, steps: number) {
    for (const r of this.nodes) {
      const I: In = (i, d = 0) => { const q = r.ins[i]; return q ? q.r.out[q.p] : d }, wired = (i: number) => !!r.ins[i], o = r.out
      if (!this.signal(r, I, wired, dt, t, steps)) this.io(r, I, wired, dt)
      for (let i = 0; i < o.length; i++) if (!Number.isFinite(o[i])) o[i] = 0
    }
  }
  /** 与物理世界无关的节点。不认识的类型返回 false */
  private signal(r: RT, I: In, wired: (i: number) => boolean, dt: number, t: number, steps: number): boolean {
    const p = r.n.p, s = r.st, o = r.out
      switch (r.n.type) {
        // —— 信号源
        case 'const': o[0] = +p.v || 0; break
        case 'slider': o[0] = this.ui.get(r.n.id) ?? (+p.v || 0); break
        case 'button': o[0] = (this.ui.get(r.n.id) ?? (p.v ? 1 : 0)) ? 1 : 0; break
        case 'key': o[0] = this.keys.has(p.key) ? 1 : 0; break
        case 'wave': { const T = 1 / (+p.f || 1), u = ((t + (+p.ph || 0) * T) / T) % 1; const k = p.kind === 'square' ? (u < (p.duty ?? 0.5) ? 1 : -1) : p.kind === 'saw' ? 2 * u - 1 : p.kind === 'tri' ? 1 - 4 * Math.abs(u - 0.5) : Math.sin(2 * Math.PI * u); o[0] = (+p.off || 0) + (+p.amp || 0) * k; break }
        case 'seq': {
          if (s.src !== p.pts) { s.src = p.pts; s.k = String(p.pts).split(/[,，;]/).map(q => q.split(/[:：]/).map(Number)).filter(q => q.length === 2 && q.every(Number.isFinite)) }
          const K = s.k as number[][]; if (!K.length) break; const T = K[K.length - 1][0], u = p.loop && T > 0 ? t % T : t; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= u) i++
          const a = K[i], c = K[i + 1]; o[0] = !c || u <= a[0] ? a[1] : a[1] + (c[1] - a[1]) * (u - a[0]) / (c[0] - a[0]); break
        }
        case 'time': o[0] = t; break
        // —— 逻辑
        case 'and': o[0] = r.ins.some(Boolean) && r.ins.every((q, i) => !q || hi(I(i))) ? 1 : 0; break
        case 'or': o[0] = r.ins.some((_, i) => hi(I(i))) ? 1 : 0; break
        case 'not': o[0] = hi(I(0)) ? 0 : 1; break
        case 'xor': o[0] = hi(I(0)) !== hi(I(1)) ? 1 : 0; break
        case 'cmp': { const a = I(0), c = wired(1) ? I(1) : +p.v || 0, h = +p.hys || 0; const q = p.op === '<' ? a < c + (s.q ? h : -h) : p.op === '=' ? Math.abs(a - c) <= Math.max(h, 1e-6) : a > c + (s.q ? -h : h); s.q = q; o[0] = q ? 1 : 0; break }
        case 'timer': { const x = hi(I(0)); if (p.mode === 'pulse') { if (x && !s.p) s.t = 0; s.t = (s.t ?? 1e9) + dt; o[0] = s.t <= p.T ? 1 : 0 } else if (p.mode === 'off') { if (x) s.t = 0; else s.t = (s.t ?? 1e9) + dt; o[0] = x || s.t < p.T ? 1 : 0 } else { s.t = x ? (s.t ?? 0) + dt : 0; o[0] = x && s.t >= p.T ? 1 : 0 } s.p = x; break }
        case 'counter': { const x = hi(I(0)); if (hi(I(1))) s.c = 0; else if (x && !s.p) s.c = (s.c ?? 0) + 1; s.p = x; if (p.wrap && (s.c ?? 0) >= p.n && p.n > 0) { o[1] = 1; if (p.wrap) s.c = 0 } else o[1] = (s.c ?? 0) >= p.n ? 1 : 0; o[0] = s.c ?? 0; break }
        case 'latch': if (hi(I(1))) s.q = 0; else if (hi(I(0))) s.q = 1; o[0] = s.q ?? 0; o[1] = o[0] ? 0 : 1; break
        case 'pid': {
          const sp = wired(0) ? I(0) : +p.sp || 0, pv = I(1), e = sp - pv, rec = (u: number) => { if (steps % 2) return; const L = this.scope[r.n.id] ??= []; if (L.length < 4000) L.push([t, sp, pv, u, e]) }, en = wired(2) ? hi(I(2)) : true, lim = +p.lim || 1e9
          if (!en) { s.i = 0; s.d = 0; s.pv = pv; o[0] = 0; o[1] = e; rec(0); break }
          const N = 150, dr = s.pv === undefined ? 0 : -(pv - s.pv) / dt; s.d = (s.d ?? 0) + (dr - (s.d ?? 0)) * Math.min(1, N * dt); s.pv = pv
          const u0 = p.kp * e + (s.i ?? 0) + p.kd * s.d, u = Math.max(-lim, Math.min(lim, u0))
          if (u === u0 || Math.sign(e * p.ki) !== Math.sign(u0)) s.i = (s.i ?? 0) + p.ki * e * dt // 条件积分抗饱和
          o[0] = u; o[1] = e; rec(u); break
        }
        case 'math': {
          const a = I(0), c = wired(1) ? I(1) : +p.v || 0
          switch (p.op) { case '+': o[0] = a + c; break; case '-': o[0] = a - c; break; case '×': o[0] = a * c; break; case '÷': o[0] = c ? a / c : 0; break; case 'min': o[0] = Math.min(a, c); break; case 'max': o[0] = Math.max(a, c); break; case 'abs': o[0] = Math.abs(a); break; case 'sin': o[0] = Math.sin(a); break; case 'clamp': o[0] = Math.max(-c, Math.min(c, a)); break; case 'mod': o[0] = c ? ((a % c) + c) % c : 0; break; case '∫': s.v = (s.v ?? 0) + a * dt; o[0] = s.v; break; case 'd/dt': o[0] = s.v === undefined ? 0 : (a - s.v) / dt; s.v = a; break }
          break
        }
        case 'mix': o[0] = (hi(I(0)) ? I(1, +p.a || 0) : I(2, +p.b || 0)); break
        case 'scope': if (steps % 2 === 0) { const L = this.scope[r.n.id] ??= []; if (L.length < 4000) L.push([t, I(0), I(1), I(2), I(3)]) } break
        default: return false
      }
    return true
  }
}
