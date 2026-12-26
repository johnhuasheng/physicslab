import { describe, expect, it } from 'vitest'
import { EmSim, Field, KE, ME, MP, QE, line, radius } from '../src/labs/em/field'
import { EMP, bR, charge, eR, proton } from '../src/labs/em/presets'
const sim = (id: string) => { const p = EMP.find(q => q.id === id)!; return { p, s: new EmSim(p.els(), p.ts / 60) } }
describe('电磁', () => {
  it('库仑定律与叠加', () => { const f = new Field([charge(0, 0, { q: 2e-9 }), charge(0.1, 0, { q: -3e-9 })]); expect(f.E(0.05, 0).x).toBeCloseTo(KE * 5e-9 / 0.0025, 3) })
  it('E = −∇V', () => { const f = new Field([charge(0, 0), charge(0.07, 0.02, { q: -8e-9 })]), h = 1e-6, E = f.E(0.03, 0.05); expect(-(f.V(0.03 + h, 0.05) - f.V(0.03 - h, 0.05)) / 2 / h / E.x).toBeCloseTo(1, 5); expect(-(f.V(0.03, 0.05 + h) - f.V(0.03, 0.05 - h)) / 2 / h / E.y).toBeCloseTo(1, 5) })
  for (const [id, T, tol] of [['cyclo', 24, 0.003], ['mass', 10, 0.004], ['crt', 4, 0.004], ['dipole', 0, 1e-6], ['magnet', 0, 0.01]] as const) it('公式对照：' + EMP.find(p => p.id === id)!.name, () => { const { p, s } = sim(id); for (let i = 0; i < T * 60; i++) s.run(p.ts / 60); for (const [n, a, b] of p.check!(s)) { console.log(`${n}: 实测 ${a.toPrecision(5)} 理论 ${b.toPrecision(5)}`); expect(Math.abs(a / b - 1)).toBeLessThan(tol) } })
  it('速度选择器只放行 v = E/B', () => { const { p, s } = sim('selector'); for (let i = 0; i < 600; i++) s.run(p.ts / 60); expect(s.ps.map(q => q.hit)).toEqual(['屏幕', null, '屏幕']); expect(Math.abs(s.ps[1].y)).toBeLessThan(1e-5) })
  it('卢瑟福散射角', () => { const { p, s } = sim('scatter'); const D: number[] = s.ps.map(q => q.y); for (let i = 0; i < 1500; i++) s.run(p.ts / 60); s.ps.forEach((q, i) => { if (Math.abs(D[i]) < 0.01) return; const a = Math.abs(Math.atan2(q.vy, q.vx)), t = 2 * Math.atan(KE * 1e-16 / (1e-6 * 81 * Math.abs(D[i]))); expect(Math.abs(a - t)).toBeLessThan(0.09) }) })
  it('磁场不做功，电场中总能量守恒', () => { const s = new EmSim([bR(0, 0, 1, 1, 0.2), proton(0, 0, 1e6)], 1e-9); s.run(1e-6, 1e6); expect(Math.hypot(s.ps[0].vx, s.ps[0].vy) / 1e6).toBeCloseTo(1, 10); const r = new EmSim([charge(0, 0, { q: -5e-8 }), charge(0.06, 0, { q: 1e-8, fixed: false, vy: 0.2 })], 1e-3); const e = () => { const p = r.ps[0]; return 0.5 * 1e-3 * (p.vx ** 2 + p.vy ** 2) + 1e-8 * r.f.V(p.x, p.y, 0, p.id) }; const e0 = e(); for (let i = 0; i < 300; i++) r.run(1 / 60, 1e5); expect(Math.abs(e() / e0 - 1)).toBeLessThan(1e-3) })
  it('回旋加速器能量持续增大', () => { const { p, s } = sim('cyclotron'); for (let i = 0; i < 60 * 8; i++) s.run(p.ts / 60); const q = s.ps[0]; console.log('末速度', Math.hypot(q.vx, q.vy)); expect(Math.hypot(q.vx, q.vy)).toBeGreaterThan(3e6) })
  it('E×B 漂移速度', () => { const { p, s } = sim('drift'); const T = 2 * Math.PI * MP / QE / 0.2 * 3; const x0 = s.ps[0].x; s.run(T, 1e6); expect(Math.abs((s.ps[0].x - x0) / T) / 2e5).toBeCloseTo(1, 2) })
  it('曲率半径读数', () => { const s = new EmSim([bR(0, 0, 1, 1, 0.2), proton(0, 0, 1e6)], 1e-9); s.run(5e-8, 1e6); expect(radius(s.ps[0].trail) / (MP * 1e6 / QE / 0.2)).toBeCloseTo(1, 2) })
  it('电场线从正电荷到负电荷', () => { const f = new Field([charge(-0.03, 0), charge(0.03, 0, { q: -5e-9 })]), l = line((x, y) => f.E(x, y), -0.028, 0.001, 1, 0.001, (x, y) => Math.hypot(x - 0.03, y) < 0.002); expect(l[l.length - 2]).toBeGreaterThan(0.026) })
})
void ME; void eR
