/**
 * 进化策略：对角协方差的 CMA-ES（sep-CMA-ES，Ros 与 Hansen 2008）。
 * 群体不再两两交叉，而是从一个正态分布里抽样；每代用排名靠前的一半个体更新分布的中心、步长和各维尺度。
 * 只优化神经网络权重与步频，身体保持不变。
 */
import { nW, type Genome, type Seg } from './creature'
export interface EsState { m: number[]; C: number[]; ps: number[]; pc: number[]; sigma: number; g: number }
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r()), LF = 0.25
const vec = (g: Genome) => [...g.w, Math.log(g.f) / LF], gen = (x: number[], b: Seg[], hid: number): Genome => ({ body: b.map(s => ({ ...s })), hid, w: x.slice(0, -1).map(v => Math.max(-8, Math.min(8, v))), f: Math.max(0.3, Math.min(4, Math.exp(x[x.length - 1] * LF))) })
export const esInit = (b: Seg[], hid: number, sigma: number, r: () => number): EsState => { const n = nW(b, hid) + 1, z = () => Array(n).fill(0); const m = Array.from({ length: n }, () => gauss(r) * 0.3); m[n - 1] = Math.log(1.6) / LF; return { m, C: Array(n).fill(1), ps: z(), pc: z(), sigma, g: 0 } }
/** 第一个个体是分布中心本身，其余为抽样 */
export const esSample = (e: EsState, b: Seg[], hid: number, N: number, r: () => number): Genome[] => [gen(e.m, b, hid), ...Array.from({ length: N - 1 }, () => gen(e.m.map((v, i) => v + e.sigma * Math.sqrt(e.C[i]) * gauss(r)), b, hid))]
/** ranked 按成绩从好到坏排列 */
export function esUpdate(e: EsState, ranked: Genome[]): EsState {
  const n = e.m.length, l = ranked.length, mu = Math.max(1, l >> 1), w0 = Array.from({ length: mu }, (_, i) => Math.log(mu + 0.5) - Math.log(i + 1)), sw = w0.reduce((a, b) => a + b, 0), w = w0.map(v => v / sw), me = 1 / w.reduce((a, b) => a + b * b, 0)
  const cs = (me + 2) / (n + me + 5), ds = 1 + 2 * Math.max(0, Math.sqrt((me - 1) / (n + 1)) - 1) + cs, cc = (4 + me / n) / (n + 4 + 2 * me / n), k = (n + 2) / 3, c1 = Math.min(0.5, k * 2 / ((n + 1.3) ** 2 + me)), cm = Math.min(1 - c1, k * 2 * (me - 2 + 1 / me) / ((n + 2) ** 2 + me)), chi = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n))
  const X = ranked.slice(0, mu).map(vec), m = e.m.map((_, i) => X.reduce((a, x, j) => a + w[j] * x[i], 0)), y = m.map((v, i) => (v - e.m[i]) / e.sigma), ps = e.ps.map((v, i) => (1 - cs) * v + Math.sqrt(cs * (2 - cs) * me) * y[i] / Math.sqrt(e.C[i])), np = Math.sqrt(ps.reduce((a, v) => a + v * v, 0)), g = e.g + 1, hs = np / Math.sqrt(1 - (1 - cs) ** (2 * g)) < (1.4 + 2 / (n + 1)) * chi ? 1 : 0
  const pc = e.pc.map((v, i) => (1 - cc) * v + hs * Math.sqrt(cc * (2 - cc) * me) * y[i]), C = e.C.map((v, i) => Math.max(1e-6, (1 - c1 - cm) * v + c1 * (pc[i] ** 2 + (1 - hs) * cc * (2 - cc) * v) + cm * X.reduce((a, x, j) => a + w[j] * ((x[i] - e.m[i]) / e.sigma) ** 2, 0)))
  return { m, C, ps, pc, sigma: Math.max(1e-4, Math.min(3, e.sigma * Math.exp(cs / ds * (np / chi - 1)))), g }
}
