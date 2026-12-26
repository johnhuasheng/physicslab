import { appendFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { recognize, type Kind } from '../src/core/geometry/recognize'
import type { P } from '../src/core/model'
import { decompose, area, selfIntersects } from '../src/core/geometry/poly'
let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5 }
const poly = (v: number[][], n = 24): P[] => v.flatMap((a, i) => { const b = v[(i + 1) % v.length]; return Array.from({ length: n }, (_, k) => ({ x: a[0] + (b[0] - a[0]) * k / n, y: a[1] + (b[1] - a[1]) * k / n })) })
const ell = (rx: number, ry: number, a = 0, gap = 0): P[] => Array.from({ length: 80 }, (_, i) => { const t = (2 * Math.PI - gap) * i / 79, x = rx * Math.cos(t), y = ry * Math.sin(t); return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) } })
/** 低频手抖 + 高频噪声 */
const shake = (p: P[], k: number): P[] => { const f = [rnd() * 6, rnd() * 6, rnd() * 6, rnd() * 6]; return p.map((q, i) => { const t = i / p.length * 6.283; return { x: q.x + k * (Math.sin(2 * t + f[0]) * 0.5 + Math.sin(5 * t + f[1]) * 0.3 + rnd() * 0.4), y: q.y + k * (Math.sin(3 * t + f[2]) * 0.5 + Math.sin(4 * t + f[3]) * 0.3 + rnd() * 0.4) } }) }
const O = { smart: true, thick: 0.1, min: 0.1 }
const cases: [string, Kind, () => P[]][] = [
  ['圆', 'circle', () => ell(1, 1, 0, 0.15)], ['椭圆', 'ellipse', () => ell(1.6, 0.8, 0.4, 0.1)],
  ['矩形', 'rect', () => poly([[0, 0], [3, 0], [3, 1], [0, 1]])], ['正方形', 'rect', () => poly([[0, 0], [2, 0], [2, 2], [0, 2]])],
  ['车身矩形 4:1', 'rect', () => poly([[0, 0], [3.2, 0], [3.2, .8], [0, .8]])], ['细长木板 12:1', 'rect', () => poly([[0, 0], [4.8, 0], [4.8, .4], [0, .4]])], ['细长椭圆', 'ellipse', () => ell(2, .45, 0.3)], ['梯形', 'polygon', () => poly([[0, 0], [3, 0], [2, 1.4], [1, 1.4]])],
  ['三角形', 'triangle', () => poly([[0, 0], [2, 0], [1, 1.8]])], ['五边形', 'polygon', () => poly([0, 1, 2, 3, 4].map(i => [Math.cos(i * 1.2566), Math.sin(i * 1.2566)]))],
  ['直线', 'line', () => Array.from({ length: 40 }, (_, i) => ({ x: i / 13, y: i / 60 }))], ['曲线', 'curve', () => Array.from({ length: 60 }, (_, i) => ({ x: i / 15, y: Math.sin(i / 8) }))],
]
describe('手绘识别（每类 200 次带抖动样本）', () => {
  for (const [name, kind, gen] of cases) it(name, () => {
    let ok = 0; const miss: Record<string, number> = {}
    for (let i = 0; i < 200; i++) { const size = 1; const r = recognize(shake(gen(), 0.045 * size), O); const q = 'error' in r ? r.error : r.kind; if (q === kind) ok++; else miss[q] = (miss[q] ?? 0) + 1 }
    if (process.env.LOG) appendFileSync('recognize.log', `${name} ${ok / 2}% ${JSON.stringify(miss)}\n`); expect(ok).toBeGreaterThanOrEqual(184)
  })
  it('凹多边形分解面积守恒', () => { const L = [[0, 0], [3, 0], [3, 1], [1, 1], [1, 3], [0, 3]].map(([x, y]) => ({ x, y })), d = decompose(L); expect(d.length).toBeGreaterThan(1); expect(d.reduce((q, p) => q + area(p), 0)).toBeCloseTo(5) })
  it('自相交被拒绝或修复', () => { expect(selfIntersects([{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 0 }, { x: 0, y: 1 }])).toBe(true); expect('error' in recognize([{ x: 0, y: 0 }, { x: 0.001, y: 0 }], O)).toBe(true) })
})
