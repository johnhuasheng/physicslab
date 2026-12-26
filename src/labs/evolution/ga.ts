import { esInit, esSample, esUpdate, type EsState } from './es'
/** 训练主循环。遗传算法：精英保留、锦标赛选择、按神经元交叉、高斯变异、少量随机新个体 */
import { CFG, crossover, evaluate, mutate, randomBody, randomGenome, rng, verify, type EvoCfg, type Genome, type Result, type Seg } from './creature'
export interface Ind { g: Genome; r: Result }
export interface Hist { best: number; mean: number; med: number; dq: number; ms: number }
export interface RunState { cfg: EvoCfg; body: Seg[]; gen: number; pop: Genome[]; hist: Hist[]; champs: Ind[]; best: Ind | null; bestGen: number; rs: number; /** 进化策略的分布状态 */ es?: EsState }
export interface Pool { size: number; eval: (g: Genome, c: EvoCfg, v?: Result) => Promise<Result>; close: () => void }
export const mainPool = (): Pool => ({ size: 1, close() { }, eval: async (g, c, v) => { await new Promise(r => setTimeout(r)); return v ? verify(g, c, v) : evaluate(g, c) } })
export function workerPool(make: () => Worker, n: number): Pool {
  const ws: Worker[] = [], free: Worker[] = [], q: { g: Genome; c: EvoCfg; v?: Result; ok: (r: Result) => void }[] = [], wait = new Map<number, (r: Result) => void>(); let id = 0, broken = false
  const next = () => { while (free.length && q.length) { const w = free.pop()!, j = q.shift()!, k = ++id; wait.set(k, j.ok); w.postMessage({ id: k, g: j.g, c: j.c, v: j.v }) } }, fb = mainPool()
  for (let i = 0; i < n; i++) { const w = make(); w.onmessage = e => { free.push(w); const f = wait.get(e.data.id); wait.delete(e.data.id); next(); f?.(e.data.r) }; w.onerror = () => { broken = true; const l = q.splice(0); for (const j of l) void fb.eval(j.g, j.c, j.v).then(j.ok) }; ws.push(w); free.push(w) }
  return { size: n, eval: (g, c, v) => broken ? fb.eval(g, c, v) : new Promise(ok => { q.push({ g, c, v, ok }); next() }), close() { ws.forEach(w => w.terminate()); q.length = 0; wait.clear() } }
}
export function newRun(cfg: EvoCfg, body: Seg[]): RunState { const r = rng(cfg.seed * 7919 + 13), es = cfg.algo === 'es' ? esInit(body, cfg.hid, cfg.sigma, r) : undefined; const pop = es ? esSample(es, body, cfg.hid, cfg.pop, r) : Array.from({ length: cfg.pop }, () => randomGenome(cfg.mixed ? randomBody(r) : body, cfg.hid, r)); return { cfg: { ...cfg }, body, gen: 0, pop, hist: [], champs: [], best: null, bestGen: 0, rs: Math.floor(r() * 2 ** 31), es } }
export async function generation(s: RunState, pool: Pool, prog?: (k: number) => void): Promise<Ind[]> {
  const t0 = performance.now(), c = s.cfg; let k = 0; const R = await Promise.all(s.pop.map(g => pool.eval(g, c).then(r => { prog?.(++k); return r }))), all: Ind[] = s.pop.map((g, i) => ({ g, r: R[i] })).sort((a, b) => b.r.fit - a.r.fit)
  // 成绩最好的几名用不同步长复核后再排名，防止利用数值漏洞的个体成为精英
  if (c.verify) { const n = Math.min(all.length, Math.max(4, c.elite)); (await Promise.all(all.slice(0, n).map(i => pool.eval(i.g, c, i.r)))).forEach((r, i) => { all[i].r = r }); all.sort((a, b) => b.r.fit - a.r.fit) }
  const f = all.map(i => i.r.fit), r = rng(s.rs); s.gen++; s.champs.push(all[0]); if (!s.best || all[0].r.fit > s.best.r.fit) { s.best = all[0]; s.bestGen = s.gen }
  let nx: Genome[]
  if (s.es) { s.es = esUpdate(s.es, all.map(i => i.g)); nx = esSample(s.es, s.body, c.hid, c.pop, r) } else {
  nx = all.slice(0, Math.min(c.elite, c.pop)).map(i => i.g); const pick = () => { let b = all.length; for (let i = 0; i < 3; i++) b = Math.min(b, Math.floor(r() * all.length)); return all[b].g }, fresh = Math.floor(c.pop * 0.04)
  while (nx.length < c.pop - fresh) { const a = pick(); nx.push(mutate(r() < c.cross ? crossover(a, pick(), r) : a, c, r)) } while (nx.length < c.pop) nx.push(randomGenome(c.mixed ? randomBody(r) : s.body, c.hid, r))
  }
  s.pop = nx; s.rs = Math.floor(r() * 2 ** 31); s.hist.push({ best: f[0], mean: f.reduce((a, b) => a + b, 0) / f.length, med: f[f.length >> 1], dq: all.filter(i => i.r.dq).length, ms: performance.now() - t0 }); return all
}
void CFG
