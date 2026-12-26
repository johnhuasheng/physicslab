import { expect, it, describe } from 'vitest'
import { PRESETS } from '../src/labs/optics/presets'
import { oel, trace, lensFocal, measureFocal, focus, nOf, type Env } from '../src/labs/optics/trace'
const E: Env = { medium: 'vac', fresnel: false, bounces: 40 }, D = Math.PI / 180
describe('光学', () => {
  it('挑战 07 与反射迷宫均可解', () => {
    const lit = (id: string, add: ReturnType<typeof oel>[], drop = 0) => { const d = PRESETS.find(p => p.id === id)!.make(), t = trace([...d.els.slice(0, d.els.length - drop), ...add], d.env); return [...t.det.values()].map(q => +q.P.toFixed(3)) }
    const a = lit('duel', [oel('block', -9, 8, { w: 0.6, h: 7, a: 45 * D }), oel('mirror', 2, 8, { h: 6, a: 45 * D }), oel('mirror', 2, -8, { h: 6, a: 45 * D })]); console.log(a); expect(Math.min(...a)).toBeGreaterThan(0.05)
    const b = lit('maze', [oel('mirror', 2, 9, { h: 5, a: 45 * D }), oel('mirror', 2, -10, { h: 5, a: 45 * D })], 3); expect(b[0]).toBeGreaterThan(0.5)
  })
  it('反射定律：各入射角误差 < 1e-9', () => { for (const a of [5, 30, 60, 80]) { const t = trace([oel('laser', -20 * Math.cos(a * D), 20 * Math.sin(a * D), { a: -a * D }), oel('mirror', 0, 0, { a: 0, h: 30 })], E), h = t.paths[0].hits[0]; expect(h.i).toBeCloseTo(a * D, 9); expect(h.r).toBeCloseTo(h.i, 9) } })
  it('斯涅尔定律：进出玻璃砖', () => { for (const a of [10, 35, 70]) { const t = trace([oel('laser', -20 * Math.cos(a * D), 20 * Math.sin(a * D), { a: -a * D }), oel('block', 5, 0, { w: 10, h: 60, glass: 'custom', n: 1.5 })], E), [p, q] = t.paths[0].hits; expect(1 * Math.sin(p.i)).toBeCloseTo(1.5 * Math.sin(p.t!), 9); expect(q.t).toBeCloseTo(a * D, 9) } })
  it('全反射临界角 arcsin(1/n)', () => { const c = Math.asin(1 / 1.5); for (const [a, ev] of [[c - 0.002, '折射'], [c + 0.002, '全反射']] as const) { const t = trace([oel('laser', -20 * Math.cos(a), 20 * Math.sin(a), { a: -a }), oel('half', 0, 0, { a: Math.PI, h: 12, glass: 'custom', n: 1.5 })], E); expect(t.paths[0].hits[1].ev).toBe(ev) } })
  it('透镜实测焦距与造镜者公式', () => { for (const [k, R] of [['lens', 14], ['lens', 40], ['dlens', 20]] as const) { const e = oel(k, 0, 0, { R }), f = lensFocal(e, E), m = measureFocal(e, E); expect(Math.abs(m / f - 1)).toBeLessThan(0.001) } })
  it('球面镜焦距 R/2', () => { expect(measureFocal(oel('concave', 0, 0, { R: 30 }), E)).toBeCloseTo(15, 2) })
  it('薄透镜成像 1/u+1/v=1/f 与放大率', () => { const L = oel('lens', 0, 0, { R: 30, h: 3, w: 0 }), f = lensFocal(L, E), u = 2.5 * f, o = oel('object', -u, 0, { h: 0.5, rays: 7, spread: 0.02 }), F = focus(trace([o, L], E).paths)!; expect(F.p.x).toBeCloseTo(1 / (1 / f - 1 / u), 0); expect(F.p.y / 0.5).toBeCloseTo(-F.p.x / u, 1); expect(F.virtual).toBe(false) })
  it('物在焦点内成正立虚像', () => { const L = oel('lens', 0, 0, { R: 30, h: 3, w: 0 }), f = lensFocal(L, E), F = focus(trace([oel('object', -f / 2, 0, { h: 0.5, rays: 7, spread: 0.05 }), L], E).paths)!; expect(F.virtual).toBe(true); expect(F.p.x).toBeCloseTo(-f, 0); expect(F.p.y).toBeGreaterThan(0.8) })
  it('棱镜最小偏向角', () => { const n = 1.6, A = 60 * D, dm = 2 * Math.asin(n * Math.sin(A / 2)) - A; let best = 9; for (let i = 30; i < 85; i += 0.25) { const e = oel('prism', 0, 0, { h: 10, w: 10, glass: 'custom', n }), nm = Math.PI - 30 * D, dir = nm + Math.PI + i * D, p = { x: -10 * Math.tan(30 * D) / 2, y: 10 / 6 }, t = trace([oel('laser', p.x - 15 * Math.cos(dir), p.y - 15 * Math.sin(dir), { a: dir }), e], E), P = t.paths[0]; if (P.hits.length === 2 && P.hits[1].ev === '折射') { const a = P.pts[2], b = P.pts[3], d = Math.atan2(Math.sin(Math.atan2(b.y - a.y, b.x - a.x) - dir), Math.cos(Math.atan2(b.y - a.y, b.x - a.x) - dir)); best = Math.min(best, Math.abs(d)) } } expect(best).toBeCloseTo(dm, 3) })
  it('色散：紫光折射率更大，能量守恒', () => { expect(nOf('sf10', 400)).toBeGreaterThan(nOf('sf10', 700)); const d = oel('detector', 0, 0, { w: 60, h: 1, y: -30 } as any), t = trace([oel('beam', -20, 0, { rays: 5 }), oel('disc', 0, 0), d], { ...E, fresnel: true, bounces: 60 }); const s = t.paths.reduce((q, p) => q + p.I, 0); expect(s).toBeGreaterThan(0.95) })
})
