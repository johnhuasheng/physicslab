import { expect, it } from 'vitest'
import { appendFileSync } from 'node:fs'
import { EXAMPLES, defaults } from '../src/content/examples'
import { SimWorld } from '../src/core/sim/world'
it('油水分层：初始水在油上，运行后油升到上层', () => {
  const e = EXAMPLES.find(e => e.id === '35')!, w = new SimWorld(e.build!(defaults(e))) as any, F = w.fluid, frac = () => { const id = [...Array(F.n).keys()].filter(i => F.x[i] > 0), ys = id.map(i => F.y[i]).sort((a, b) => a - b), oil = id.filter(i => F.kind[i] !== 0), cut = ys[ys.length - oil.length]; return oil.filter(i => F.y[i] < cut).length / oil.length }, n0 = F.n, k0 = F.kind.slice(0, n0).reduce((a: number, b: number) => a + b, 0), o = [frac()]
  for (let i = 1; i <= 1200; i++) { w.step(); if (i % 240 === 0) o.push(frac()) } if (process.env.V) appendFileSync('tr.log', o.map(v => v.toFixed(2)).join(' ') + '\n')
  expect(o[0]).toBeGreaterThan(0.95); expect(o[5]).toBeLessThan(0.12); expect(F.n).toBe(n0); expect(F.kind.slice(0, n0).reduce((a: number, b: number) => a + b, 0)).toBe(k0)
}, 60000)
