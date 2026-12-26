import { describe, expect, it } from 'vitest'
import { emptyScene } from '../src/core/model'
import { SB } from '../src/content/builder'
import type { SimWorld } from '../src/core/sim/world'
import { PILE } from '../src/core/sim/settle'
import { MIN_CONTACTS } from '../src/core/sim/planckSolve'
import { body, pile, rand, same } from './planckSame'
/** 确认物体所在的接触岛确实走了紧凑求解，而不是退回原版 */
const packed = (w: SimWorld, id: string) => (w.bodies.get(id)!.body as any).m_pileIndex !== undefined
const rubble = (s: SB, n: number, r: () => number, y0 = 0.3) => { for (let i = 0; i < n; i++) i % 3 ? s.box(-2 + r() * 4, y0 + i * 0.12, 0.2 + r() * 0.3, 0.3, { a: r() * 6 }) : s.circle(-2 + r() * 4, y0 + i * 0.12, 0.14 + r() * 0.1, { mat: 'rubber' }) }
const walls = (s: SB) => { s.box(-3, 10, 1, 20, { fixed: true }); s.box(3, 10, 1, 20, { fixed: true }) }
describe('紧凑求解与原版逐位一致', () => {
  it('堆里混着各种关节', () => {
    const s = new SB('关节'), r = rand(11); walls(s)
    const car = s.box(0, 0.8, 1.6, 0.2), w1 = s.circle(-0.6, 0.5, 0.25), w2 = s.circle(0.6, 0.5, 0.25); s.motor(car, w1, 90, 60); s.wheel(car, w2, 4000, 60)
    const p = s.box(-1.5, 2, 0.8, 0.1), q = s.box(-0.7, 2, 0.8, 0.1); s.weld(p, q, -1.1, 2); s.rope(null, { x: 1, y: 6 }, q, { x: -0.4, y: 2 }, 5)
    const lift = s.box(1.6, 1, 0.8, 0.2); s.slide(null, lift, { x: 0, y: 1 }, { motor: { on: true, speed: 0.4, torque: 3000, dir: -1, accel: 0 }, limit: { on: true, lo: -0.5, hi: 2 } })
    const g1 = s.circle(-1, 3.4, 0.2), g2 = s.circle(0.4, 3.4, 0.2), j1 = s.motor(null, g1, 40, 50), j2 = s.pin(null, g2); s.belt(g1, g2, j1, j2, 2)
    s.spring(p, { x: -1.8, y: 2 }, lift, { x: 1.6, y: 1 }, 300, 5)
    rubble(s, 110, r, 1); const w = same(s.d, 360); for (const b of [car, w1, q, lift]) expect(packed(w, b.id), b.name).toBe(true)
  }, 60000)
  it('传送带、偏心多边形、凹形和曲线轨道', () => {
    const s = new SB('异形'), r = rand(23); walls(s); s.box(0, 0.6, 4, 0.3, { fixed: true, surface: 1.4, friction: 0.9 }); s.path([{ x: -2.4, y: 4 }, { x: -1, y: 3 }, { x: 0.4, y: 2.8 }], 0.1)
    for (let i = 0; i < 24; i++) { const x = -1.6 + r() * 3.2, y = 1.2 + i * 0.4; s.poly([{ x, y }, { x: x + 0.5, y }, { x: x + 0.5, y: y + 0.15 }, { x: x + 0.15, y: y + 0.15 }, { x: x + 0.15, y: y + 0.5 }, { x, y: y + 0.5 }], { restitution: 0.5 }) }
    rubble(s, 60, r, 3); const w = same(s.d, 360); expect([...w.bodies.keys()].filter(id => packed(w, id)).length).toBeGreaterThan(MIN_CONTACTS)
  }, 60000)
  it('超过 300 个物体、提高迭代直到休眠', () => {
    const w = same({ ...emptyScene(), bodies: Array.from({ length: PILE + 60 }, (_, i) => body('b' + i, (i % 20) * 0.401, 0.2 + Math.floor(i / 20) * 0.4)) }, 600)
    expect(packed(w, 'b0')).toBe(true); expect([...w.bodies.values()].some(r => r.body.isAwake() && r.body.isDynamic())).toBe(false)
  }, 60000)
  it('接触点重合的薄片（联立求解退化为单点）', () => { const r = rand(7); same(pile(Array.from({ length: 90 }, (_, i) => body('b' + i, -1.8 + r() * 3.6, 0.3 + i * 0.1, { a: r() * 3, shape: { kind: 'box', w: 0.5, h: 0.012 + r() * 0.02 } }))), 300) }, 60000)
  it('尖角碎片：多边形的碰撞范围在角上比包围盒略大', () => {
    const s = new SB('碎片'), r = rand(41); walls(s)
    for (let i = 0; i < 150; i++) { const x = -2 + r() * 4, y = 0.4 + i * 0.07, a = r() * 6.28, L = 0.2 + r() * 0.3, b = 0.15 + r() * 0.5; s.poly([{ x, y }, { x: x + L * Math.cos(a), y: y + L * Math.sin(a) }, { x: x + L * Math.cos(a + b), y: y + L * Math.sin(a + b) }]) }
    same(s.d, 300)
  }, 60000)
  it('运行中增删、拖动、传送、固定和改过滤', () => {
    const r0 = rand(3), d = pile(Array.from({ length: 130 }, (_, i) => body('b' + i, -2 + r0() * 4, 0.4 + i * 0.13, { a: r0() * 6, shape: i % 2 ? { kind: 'circle', r: 0.18 } : { kind: 'box', w: 0.4, h: 0.3 } })))
    same(d, 420, (w, i) => {
      if (i % 15 === 7) w.despawn('b' + (i * 7) % 130)
      if (i % 9 === 4) w.spawn(body('n' + i, -1.5 + (i % 7) * 0.5, 9 + (i % 5), { vy: -6, shape: { kind: 'circle', r: 0.15 } }))
      if (i === 100) w.grab('b3', 0, 1); if (i > 100 && i < 180) w.grabMove(Math.sin(i / 9), 1 + (i - 100) / 30); if (i === 180) w.release()
      if (i % 60 === 50) w.teleport([{ id: 'b' + (i % 120 + 1), x: 0.3, y: 12, a: 1 }].filter(q => w.bodies.has(q.id)))
      if (i % 40 === 20) { const q = w.bodies.get('b' + (i % 100 + 2)); if (q) w.apply({ bodies: [{ ...q.doc, fixed: !q.doc.fixed, x: q.body.getPosition().x, y: q.body.getPosition().y, a: q.body.getAngle() }] }) }
      if (i % 40 === 30) { const q = w.bodies.get('b' + (i % 90 + 5)); if (q) w.apply({ bodies: [{ ...q.doc, collide: !q.doc.collide }] }) }
    })
  }, 60000)
})
