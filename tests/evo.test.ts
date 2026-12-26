import { expect, it, describe } from 'vitest'
import { appendFileSync } from 'node:fs'
import { BODIES, CFG, GOALS, Trial, evaluate, randomBody, randomGenome, rng, type Goal } from '../src/labs/evolution/creature'
import { generation, mainPool, newRun } from '../src/labs/evolution/ga'
import { esInit, esSample, esUpdate } from '../src/labs/evolution/es'
const log = (s: string) => { if (process.env.V) appendFileSync('tr.log', s + '\n') }
describe('进化', () => {
  it('同一基因结果可重复', () => { const g = randomGenome(BODIES[0][2](), 10, rng(3)); expect(evaluate(g, CFG).fit).toBe(evaluate(g, CFG).fit) })
  it('不动的生物得分接近零（无出生位置收益）', () => { for (const [id, , b] of BODIES) { const g = randomGenome(b(), 10, rng(1)); g.w.fill(0); const r = evaluate(g, CFG); log(`${id} 静止 ${r.dist.toFixed(3)} ${r.dq}`); expect(r.dq).toBe(''); expect(r.dist).toBeLessThan(0.3) } })
  it('随机身体都能稳定模拟', () => { const r = rng(5); let dq = 0; for (let i = 0; i < 30; i++) { const x = evaluate(randomGenome(randomBody(r), 8, r), { ...CFG, T: 5 }); if (x.dq) { dq++; log('dq ' + x.dq) } } expect(dq).toBeLessThan(6) })
  it('异常检测：人为加速会被取消成绩', () => { const t = new Trial(randomGenome(BODIES[0][2](), 10, rng(3)), CFG); for (let i = 0; i < 30; i++) t.step(); t.segs[0].setLinearVelocity({ x: 80, y: 0 }); while (!t.done) t.step(); expect(t.result().dq).not.toBe(''); expect(t.result().fit).toBe(0) })
  const G = (process.env.GOAL ?? 'dist').split(',') as Goal[]
  for (const goal of G) it('训练使成绩提高：' + goal, async () => { const s = newRun({ ...CFG, goal, pop: 40, T: goal === 'finish' ? 15 : 8, hid: 8 }, BODIES.find(b => b[0] === (process.env.BODY ?? 'quad'))![2]()), p = mainPool(), n = +(process.env.N ?? 12), t = Date.now(); for (let i = 0; i < n; i++) await generation(s, p); log(goal + ' ' + s.hist.map(h => h.best.toFixed(2)).join(' ') + ` | ${s.best!.r.dist.toFixed(2)}m E${s.best!.r.energy.toFixed(0)} h${s.best!.r.height.toFixed(2)} dq ${s.hist.map(h => h.dq).join(',')} ${((Date.now() - t) / n).toFixed(0)}ms/代 v${s.best!.r.verified?.toFixed(2)}`); expect(s.hist[n - 1].best).toBeGreaterThan(s.hist[0].best * 1.2) }, 170000)
  void GOALS
})
describe('进化策略', () => {
  it('sep-CMA-ES 在已知最优点的函数上收敛', () => { const b = BODIES[0][2](), r = rng(4); let e = esInit(b, 2, 0.5, r); const n = e.m.length, goal = Array.from({ length: n }, (_, i) => Math.sin(i)), f = (g: { w: number[] }) => g.w.reduce((a, v, i) => a + (1 + i % 5) * (v - goal[i]) ** 2, 0); const f0 = f(esSample(e, b, 2, 1, r)[0]); for (let i = 0; i < 400; i++) e = esUpdate(e, esSample(e, b, 2, 24, r).sort((x, y) => f(x) - f(y))); const f1 = f(esSample(e, b, 2, 1, r)[0]); log(`CMA ${n} 维 ${f0.toFixed(2)} → ${f1.toExponential(1)} 步长 ${e.sigma.toExponential(1)}`); expect(f1).toBeLessThan(f0 * 1e-4) })
  it('进化策略训练使成绩提高，身体不变', async () => { const b = BODIES[0][2](), s = newRun({ ...CFG, algo: 'es', pop: 40, T: 8, hid: 8 }, b), p = mainPool(); for (let i = 0; i < 14; i++) await generation(s, p); log('ES ' + s.hist.map(h => h.best.toFixed(2)).join(' ')); expect(s.best!.r.fit).toBeGreaterThan(s.hist[0].best * 1.5); expect(s.best!.g.body.map(q => q.len)).toEqual(b.map(q => q.len)) }, 170000)
})
