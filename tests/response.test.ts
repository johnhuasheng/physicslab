import { describe, expect, it } from 'vitest'
import { analyse } from '../src/core/logic/response'
const plant = (z: number, wn: number, T: number) => { const o: number[][] = [], w = wn * Math.sqrt(1 - z * z); for (let t = -0.5; t < T; t += 1 / 120) { const y = t < 0 ? 0 : 1 - Math.exp(-z * wn * t) * (Math.cos(w * t) + z * wn / w * Math.sin(w * t)), sp = t < -1e-9 ? 0 : 1; o.push([t, 3 * sp, 3 * y, 0, 3 * (sp - y)]) } return o }
describe('控制响应分析', () => {
  it('二阶系统：超调、峰值时间与公式一致', () => { for (const z of [0.2, 0.4, 0.6]) { const wn = 5, q = analyse(plant(z, wn, 12))!; expect(q.kind).toBe('step'); expect(q.overshoot).toBeCloseTo(Math.exp(-Math.PI * z / Math.sqrt(1 - z * z)), 2); expect(q.peakT!).toBeCloseTo(Math.PI / (wn * Math.sqrt(1 - z * z)), 1); expect(q.settle!).toBeGreaterThan(2.5 / (z * wn)); expect(q.settle!).toBeLessThan(4.6 / (z * wn)); expect(Math.abs(q.steady)).toBeLessThan(0.01) } })
  it('向下阶跃同样适用；未稳定时调节时间为空', () => { const r = plant(0.4, 5, 12).map(q => [q[0], -q[1], -q[2], 0, -q[4]]), q = analyse(r)!; expect(q.overshoot).toBeCloseTo(0.254, 2); expect(q.rise!).toBeGreaterThan(0.1); expect(analyse(plant(0.05, 5, 3))!.settle).toBeNull() })
  it('区分保持与跟踪', () => { const h = Array.from({ length: 300 }, (_, i) => [i / 60, 0, Math.sin(i / 10) * 0.1, 0, 0]), t = Array.from({ length: 300 }, (_, i) => [i / 60, Math.sin(i / 30), Math.sin(i / 30 - 0.1), 0, 0]); expect(analyse(h)!.kind).toBe('hold'); expect(analyse(h)!.maxErr).toBeCloseTo(0.1, 2); expect(analyse(t)!.kind).toBe('track'); expect(analyse(t.slice(0, 5))).toBeNull() })
})
