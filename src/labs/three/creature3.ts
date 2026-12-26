/** 3D 机械生物：参数化身体、神经网络控制器与遗传算法。任何标记为“肌肉”的旋转关节都能由网络驱动，因此用户自建的结构同样可以训练。 */
import { body3, joint3, qRot, type Body3, type Doc3, type Joint3, type V3 } from './kin3'
import type { Sim3 } from './phys3'
import { Net } from '../evolution/net'
import { relink } from './nodes3'

/* ---------- 身体 ---------- */
export interface Plan3 { /** 腿的对数 1–4 */ pairs: number; tl: number; th: number; tw: number; thigh: number; shin: number; thick: number; /** 髋部侧摆关节 */ abd: boolean; /** 肌肉最大扭矩 N·m */ tq: number; head: boolean }
export const PLANS: Record<string, { n: string; p: Plan3 }> = {
  quad: { n: '四足', p: { pairs: 2, tl: 1, th: 0.22, tw: 0.5, thigh: 0.38, shin: 0.36, thick: 0.1, abd: false, tq: 60, head: true } },
  spider: { n: '宽步四足（髋部可侧摆）', p: { pairs: 2, tl: 0.8, th: 0.2, tw: 0.6, thigh: 0.34, shin: 0.34, thick: 0.09, abd: true, tq: 60, head: false } },
  hexa: { n: '六足', p: { pairs: 3, tl: 1.3, th: 0.2, tw: 0.5, thigh: 0.3, shin: 0.3, thick: 0.09, abd: false, tq: 60, head: true } },
  long: { n: '长腿', p: { pairs: 2, tl: 1, th: 0.18, tw: 0.55, thigh: 0.46, shin: 0.44, thick: 0.09, abd: false, tq: 80, head: true } },
}
export const RANGE: Record<'tl' | 'th' | 'tw' | 'thigh' | 'shin' | 'thick' | 'tq', { n: string; u: string; lo: number; hi: number; st: number }> = { tl: { n: '躯干长', u: 'm', lo: 0.4, hi: 2.4, st: 0.05 }, th: { n: '躯干高', u: 'm', lo: 0.1, hi: 0.6, st: 0.02 }, tw: { n: '躯干宽', u: 'm', lo: 0.25, hi: 1.2, st: 0.05 }, thigh: { n: '大腿长', u: 'm', lo: 0.15, hi: 0.8, st: 0.02 }, shin: { n: '小腿长', u: 'm', lo: 0.15, hi: 0.8, st: 0.02 }, thick: { n: '腿粗', u: 'm', lo: 0.05, hi: 0.2, st: 0.01 }, tq: { n: '肌肉扭矩', u: 'N·m', lo: 10, hi: 300, st: 5 } }
export function buildCreature(c: Plan3, name = '3D 机械生物'): Doc3 {
  const g = 6, foot = 0.06, hip = foot + c.shin + c.thigh, y = hip + c.th * 0.2, B: Body3[] = [], J: Joint3[] = [], M = (lim: [number, number]): Partial<Joint3> => ({ mode: 'pos', target: 0, max: c.tq, k: c.tq * 4.3, c: c.tq * 0.23, lim, key: 'muscle' })
  const box = (d: V3, p: V3, o: Partial<Body3>) => { const b = body3({ k: 'box', d }, p, { g, ...o }); B.push(b); return b }, t = box([c.tl, c.th, c.tw], [0, y, 0], { mat: 'plastic', density: 350, name: '躯干', color: '#d2432c' })
  if (c.head) { const h = box([0.24, 0.2, 0.28], [c.tl / 2 + 0.1, y + 0.14, 0], { mat: 'plastic', density: 200, name: '头', color: '#33393d' }); J.push(joint3('weld', t, h, [c.tl / 2, y + 0.07, 0], [0, 1, 0])) }
  for (let i = 0; i < c.pairs; i++) for (const s of [1, -1]) {
    const x = c.pairs === 1 ? 0 : (0.5 - i / (c.pairs - 1)) * (c.tl - 0.2), z = s * (c.tw / 2 + c.thick / 2), n = `${s > 0 ? '右' : '左'}${i + 1}`; let up = t
    if (c.abd) { const h = box([c.thick, c.thick, c.thick], [x, hip, z], { mat: 'steel', density: 1500, name: n + ' 髋', color: '#33393d' }); J.push(joint3('revolute', t, h, [x, hip, z], [1, 0, 0], { ...M([-0.5, 0.5]), name: n + ' 侧摆' })); up = h }
    const u = box([c.thick, c.thigh, c.thick], [x, hip - c.thigh / 2, z], { mat: 'aluminum', density: 700, name: n + ' 大腿', color: '#c3cacd' }), l = box([c.thick * 0.8, c.shin, c.thick * 0.8], [x, foot + c.shin / 2, z], { mat: 'aluminum', density: 700, name: n + ' 小腿', color: '#8f989e' }), f = body3({ k: 'sphere', r: foot }, [x, foot, z], { mat: 'rubber', name: n + ' 脚', g, mu: 1.2, e: 0 }); B.push(f)
    J.push(joint3('revolute', up, u, [x, hip, z], [0, 0, 1], { ...M([-1, 1]), name: n + ' 髋' }), joint3('revolute', u, l, [x, foot + c.shin, z], [0, 0, 1], { ...M([-1.3, 1.3]), name: n + ' 膝' }), joint3('weld', l, f, [x, foot, z], [0, 1, 0]))
  }
  return { name, bodies: B, joints: J, g: 9.81, hz: 120, iters: 8, plan: c }
}

/* ---------- 大脑 ---------- */
export interface Brain { /** 肌肉数 */ n: number; h: number; f: number; w: number[]; /** 身体比例的对数偏移，依次为 躯干长、大腿、小腿、腿粗、躯干宽 */ b?: number[]; /** 触地输入个数，缺省为 0（早期训练的大脑没有触地输入） */ c?: number }
export const muscles = (d: Doc3) => d.joints.filter(j => j.key === 'muscle' && j.type === 'revolute')
/** 躯干：第一块肌肉所在的基体 */
export const torso = (d: Doc3) => { const id = muscles(d)[0]?.a; return d.bodies.find(b => b.id === id && b.name === '躯干') ?? d.bodies.find(b => b.name === '躯干') ?? d.bodies.find(b => b.id === id) }
/** 脚：从躯干出发、经过至少一块肌肉到达的末端物体。内置体型是脚球，自建结构是腿的最后一节 */
export const feet = (d: Doc3): string[] => {
  const t = torso(d); if (!t) return []; const mus = new Set(muscles(d).map(j => j.id)), seen = new Set([t.id]), out: string[] = []
  const go = (id: string, m: boolean) => { let leaf = true; for (const j of d.joints) { const o = j.a === id ? j.b : j.b === id ? j.a : null; if (!o || seen.has(o)) continue; seen.add(o); leaf = false; go(o, m || mus.has(j.id)) } if (leaf && m) out.push(id) }
  go(t.id, false); const at = new Map(d.bodies.map((b, i) => [b.id, i])); return out.sort((a, b) => at.get(a)! - at.get(b)!)
}
/** n 块肌肉、c 个触地输入。触地输入排在最后，因此旧大脑的权重布局不变 */
export const HID = 10, nIn3 = (n: number, c = 0) => 9 + 2 * n + c, nW3 = (n: number, h = HID, c = 0) => h * (nIn3(n, c) + 1) + n * (h + 1)
export const IN3 = (d: Doc3) => ['节拍 sin', '节拍 cos', '俯仰', '侧倾', '偏航', '前进速度', '竖直速度', '离地高度', '侧偏', ...muscles(d).flatMap((j, i) => { const n = j.name ?? `关节 ${i + 1}`; return [n + ' 角度', n + ' 角速度'] }), ...feet(d).map(i => d.bodies.find(b => b.id === i)!.name + ' 触地')]
const ga = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r() + 1e-12)) * Math.cos(2 * Math.PI * r()), cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
/** 初始权重：节拍输入给较大权重，使随机个体就会摆动；反馈输入较小，避免一开始就饱和 */
export const rndBrain = (n: number, r: () => number, c = 0): Brain => { const ni = nIn3(n, c) + 1, w: number[] = []; for (let i = 0; i < HID; i++) for (let k = 0; k < ni; k++) w.push(ga(r) * (k === 1 || k === 2 ? 1.2 : 0.25)); for (let i = 0; i < n * (HID + 1); i++) w.push(ga(r) * 0.4); return { n, h: HID, f: 0.8 + r() * 1.6, w, ...(c ? { c } : {}) } }
/** 把大脑改成 c 个触地输入。新增输入的权重为 0，动作与原来完全相同，之后由训练学会使用 */
export const withTouch = (b: Brain, c: number): Brain => { const c0 = b.c ?? 0; if (c0 === c) return b; const m = nIn3(b.n) + 1, w: number[] = []; for (let i = 0; i < b.h; i++) { const k = i * (m + c0); w.push(...b.w.slice(k, k + m)); for (let q = 0; q < c; q++) w.push(q < c0 ? b.w[k + m + q] : 0) } w.push(...b.w.slice(b.h * (m + c0))); return { ...b, w, c } }
/** 每个后代抽取自己的变异幅度与比例，兼顾微调与大步探索 */
export const mutBrain = (b: Brain, r: () => number, s = 1): Brain => { const q = s * 0.03 * Math.pow(15, r()), p = 0.05 * Math.pow(20, r()); return { ...b, b: b.b?.map(v => r() < 0.4 ? cl(v + ga(r) * (0.02 + q * 0.3), -0.5, 0.5) : v), f: r() < 0.3 ? cl(b.f * (1 + ga(r) * q), 0.4, 3.5) : b.f, w: b.w.map(v => r() < p ? cl(v + ga(r) * q, -6, 6) : v) } }
/** 以神经元为单位交叉，保留成组的权重 */
export const crossBrain = (a: Brain, b: Brain, r: () => number): Brain => { const w = a.w.slice(), ni = nIn3(a.n, a.c) + 1; let k = 0; const take = (m: number) => { if (r() < 0.5) for (let i = 0; i < m; i++) w[k + i] = b.w[k + i]; k += m }; for (let i = 0; i < a.h; i++) take(ni); for (let i = 0; i < a.n; i++) take(a.h + 1); return { ...a, b: a.b && b.b ? a.b.map((v, i) => r() < 0.5 ? v : b.b![i]) : a.b, f: r() < 0.5 ? a.f : b.f, w } }
const GENE = ['tl', 'thigh', 'shin', 'thick', 'tw'] as const
/** 按大脑携带的比例调整体型，限制在界面允许的范围内 */
export const shaped = (p: Plan3, b?: number[]): Plan3 => { const q = { ...p }; if (b) GENE.forEach((k, i) => { q[k] = +cl(p[k] * Math.exp(b[i] ?? 0), RANGE[k].lo, RANGE[k].hi).toFixed(3) }); return q }
/** 个体实际使用的场景：带身体基因时重建身体 */
export const docOf = (d: Doc3, g: Brain): Doc3 => { if (!g.b || !d.plan) return d; const q = buildCreature(shaped(d.plan, g.b), d.name); return { ...q, g: d.g, hz: d.hz, iters: d.iters, logic: relink(d.logic, d, q) } }
/** 训练开始前站稳的时间 */
export const SETTLE = 0.5
/** 返回每个物理步调用的控制器。网络以 60 Hz 决策，输出为各肌肉的目标角，由有限扭矩的伺服执行 */
export function brainDrive(s: Sim3, b: Brain) {
  const J = muscles(s.doc), T = torso(s.doc), G = b.c ? feet(s.doc) : [], net = new Net(b.w, nIn3(b.n, b.c), b.h, b.n), y0 = T ? T.p[1] : 1, ev = Math.max(1, Math.round(1 / s.world.timestep / 60)), act = new Float64Array(b.n); let c = 0
  return (s: Sim3) => { if (c++ % ev || !T || J.length !== b.n) return; const R = s.m.get(T.id); if (!R) return; const t = Math.max(0, s.t - SETTLE), p = R.b.translation(), q = R.b.rotation(), v = R.b.linvel(), F = qRot([q.x, q.y, q.z, q.w], [1, 0, 0]), S = qRot([q.x, q.y, q.z, q.w], [0, 0, 1]), a = 2 * Math.PI * b.f * t, I = net.inp
    I[0] = Math.sin(a); I[1] = Math.cos(a); I[2] = F[1] * 2; I[3] = S[1] * 2; I[4] = Math.atan2(F[2], F[0]); I[5] = v.x * 0.5; I[6] = v.y * 0.5; I[7] = (p.y / y0 - 1) * 3; I[8] = cl(p.z - T.p[2], -2, 2); J.forEach((j, i) => { const ok = s.j.has(j.id); I[9 + 2 * i] = ok ? s.jval(j.id) : 0; I[10 + 2 * i] = ok ? cl(s.jspeed(j.id) * 0.1, -2, 2) : 0 }); for (let i = 0, o = 9 + 2 * b.n; i < (b.c ?? 0); i++) I[o + i] = G[i] && s.touch(G[i]) ? 1 : 0; net.run(); const r = Math.min(1, t * 2)
    J.forEach((j, i) => { const k = s.j.get(j.id); if (!k) return; const L = j.lim ?? [-0.8, 0.8], o = act[i] += (net.out[i] - act[i]) * 0.3; /* 肌肉响应约 50 毫秒，不能瞬间换向 */ s.motor({ ...k.d, mode: 'pos', target: r * (o > 0 ? o * L[1] : -o * L[0]) }) }) }
}
/** 无画面评估：姿态端正时的前进距离，减去侧偏。倾倒、趴地、飞起或速度异常立即终止，只保留少量得分。计时结束后再观察 1 秒，这时摔倒得分减半，避免学会“最后一刻向前扑”。得分折算为每 6 秒前进的米数再加 0.3 的站立分 */
export function evalBrain(Sim: typeof Sim3, d0: Doc3, b: Brain, T = 6): number {
  const d = docOf(d0, b)
  const s = new Sim(d), t = torso(d), B = t && s.m.get(t.id)?.b; if (!B) { s.free(); return 0 } let bad = false, dist = 0, x = t!.p[0], z = 0; const y0 = t!.p[1]; s.sub.push(brainDrive(s, b))
  while (s.t < T + 1) { s.step(); const p = B.translation(), v = B.linvel(), q = B.rotation(), up = 1 - 2 * (q.x * q.x + q.z * q.z); if (s.t > SETTLE && s.t <= T) { dist += (p.x - x) * cl((up - 0.75) / 0.2, 0, 1); z = Math.abs(p.z - t!.p[2]) } x = p.x; if (up < 0.6 || (s.t > SETTLE && p.y < y0 * 0.5) || p.y > y0 * 2 + 0.3 || Math.hypot(v.x, v.y, v.z) > 12) { bad = true; break } if (s.t > 3 && dist < 0.12 && T > 3.5) break }
  const k = Math.min(1, s.t / T), full = Math.max(0.2, 0.3 + (dist - 0.3 * z) * 6 / T), f = !bad ? s.t < T ? 0.2 + 0.8 * cl(dist, -0.12, 0.12) : full : s.t > T ? Math.max(0.2, full * 0.6) : 0.15 * k + 0.3 * cl(dist, 0, 1.5) * k; s.free(); return Number.isFinite(f) ? f : 0
}
/**
 * 分岛遗传算法。每个岛独立进化；落后的岛停滞后整岛换成新的随机个体，领先的岛停滞时先加大变异幅度，仍无进展也重来，历史最佳个体另外保存。
 * 考核时长随水平逐步延长（先 6 秒，再 14 秒），先快速筛选会迈步的个体，再要求走得久。
 * 用法：用时长 T 评估 pop 中全部个体后调用 next(得分)。
 */
export class Evo3 {
  pop: Brain[] = []; gen = 0; stage = 0; get T() { return [6, 14][this.stage] } best: { g: Brain; f: number } | null = null; /** 本代最佳 */ top: { g: Brain; f: number } | null = null; private I: { b: number; since: number; age: number }[]
  private rnd: () => Brain
  constructor(public n: number, private r: () => number, seed: Brain | null = null, public isl = 3, public size = 16, body = false, c = 0) { this.rnd = () => ({ ...rndBrain(n, r, c), ...(body ? { b: GENE.map(() => ga(r) * 0.12) } : {}) }); if (seed) seed = { ...withTouch(seed, c), b: body ? seed.b ?? GENE.map(() => 0) : undefined }; if (seed) this.stage = 1; this.I = Array.from({ length: isl }, () => ({ b: -1, since: 0, age: 0 })); for (let i = 0; i < isl * size; i++) this.pop.push(seed && i < size ? i ? mutBrain(seed, r) : seed : this.rnd()) }
  next(F: number[]) {
    const { r, size: S } = this, lead = F.indexOf(Math.max(...F)); this.gen++; this.top = { g: this.pop[lead], f: F[lead] }; if (!this.best || F[lead] >= this.best.f) this.best = { g: this.pop[lead], f: F[lead] }; const L = Math.floor(lead / S), out: Brain[] = []
    this.I.forEach((q, k) => { const o = this.pop.slice(k * S, (k + 1) * S).map((g, i) => ({ g, f: F[k * S + i] })).sort((a, b) => b.f - a.f); q.age++; if (o[0].f > q.b + 0.05) { q.b = o[0].f; q.since = 0 } else q.since++
      if (q.age > 12 && q.since > (k === L ? 25 : 8)) { this.I[k] = { b: -1, since: 0, age: 0 }; for (let i = 0; i < S; i++) out.push(this.rnd()); return }
      const E = o.slice(0, 5), pick = () => E[Math.floor(r() * r() * 5)].g; out.push(o[0].g, o[1].g); for (let i = 2; i < S; i++) out.push(mutBrain(r() < 0.35 ? crossBrain(pick(), pick(), r) : pick(), r, q.since > 8 ? 2 : 1)) }); this.pop = out
    if (this.stage < 1 && F[lead] > 1.4) { this.stage++; this.best = null; for (const q of this.I) { q.b = -1; q.since = 0 } }
  }
}
