import { it } from 'vitest'
import { emptyScene, type BodyDoc } from '../src/core/model'
import { SimWorld } from '../src/core/sim/world'
import { appendFileSync } from 'node:fs'
it.runIf(process.env.BENCH)('大量刚体堆积耗时', () => {
  for (const n of [500, 1000, 2000, 4000]) {
    const s = emptyScene(); const W = 40
    s.bodies = [{ x: -11, w: 1 }, { x: 11, w: 1 }].map((q, i) => ({ id: 'w' + i, name: 'w', shape: { kind: 'box', w: 1, h: 60 }, x: q.x, y: 30, a: 0, vx: 0, vy: 0, w: 0, material: 'wood', density: 650, friction: .4, restitution: .2, drag: 1, fixed: true, collide: true, layer: 'L1' } as BodyDoc))
    for (let i = 0; i < n; i++) s.bodies.push({ id: 'b' + i, name: 'b', shape: i % 2 ? { kind: 'circle', r: .22 } : { kind: 'box', w: .4, h: .4 }, x: -10 + (i % W) * .5, y: .5 + Math.floor(i / W) * .5, a: 0, vx: 0, vy: 0, w: 0, material: 'wood', density: 650, friction: .4, restitution: .2, drag: 1, fixed: false, collide: true, layer: 'L1' })
    const w = new SimWorld(s); for (let i = 0; i < 60; i++) w.step(); const t = performance.now(); for (let i = 0; i < 60; i++) w.step()
    appendFileSync('bench.log', `${n} bodies: ${((performance.now() - t) / 60).toFixed(2)} ms/step\n`)
  }
}, 120000)
