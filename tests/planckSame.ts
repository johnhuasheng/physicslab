import { expect } from 'vitest'
import { emptyScene, type BodyDoc, type SceneDoc } from '../src/core/model'
import { SimWorld } from '../src/core/sim/world'
import { planckFast } from '../src/core/sim/planckFast'
import { EXAMPLES, defaults } from '../src/content/examples'
/** 加速必须与原版 Planck 逐位一致：位置、速度、关节力、碰撞事件、接触链表的次序都相同 */
export const body = (id: string, x: number, y: number, o: Partial<BodyDoc> = {}) => ({ id, name: id, shape: { kind: 'box', w: 0.4, h: 0.4 }, x, y, a: 0, vx: 0, vy: 0, w: 0, material: 'wood', density: 650, friction: 0.4, restitution: 0.2, drag: 1, fixed: false, collide: true, layer: 'L1', ...o }) as BodyDoc
export const rand = (a: number) => () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 }
export const pile = (bodies: BodyDoc[], half = 3): SceneDoc => ({ ...emptyScene(), bodies: [body('l', -half, 10, { fixed: true, shape: { kind: 'box', w: 1, h: 20 } }), body('r', half, 10, { fixed: true, shape: { kind: 'box', w: 1, h: 20 } }), ...bodies] })
const trace = (fast: boolean, d: SceneDoc, n: number, act?: (w: SimWorld, i: number) => void) => {
  planckFast(fast)
  try {
    const w = new SimWorld(structuredClone(d)), out: string[] = []
    for (let i = 0; i < n; i++) {
      act?.(w, i); w.step(); if (i % 20 !== 19) continue
      const L: string[] = []; let prev: any = null
      for (let c = w.world.getContactList() as any; c; c = c.m_next) { expect(c.m_prev).toBe(prev); prev = c; const m = c.m_manifold; L.push(c.m_fixtureA.m_body.getUserData() + '>' + c.m_fixtureB.m_body.getUserData() + ':' + c.isTouching() + m.points.slice(0, m.pointCount).map((p: any) => `${p.id.key},${p.normalImpulse},${p.tangentImpulse}`).join('/')) }
      expect(L.length).toBe(w.world.getContactCount()); out.push(Buffer.from(w.poses().buffer).toString('base64') + L.join() + JSON.stringify(w.jointForces()) + JSON.stringify(w.events))
    }
    return { out, w }
  } finally { planckFast(true) }
}
/** act 在每步之前执行，用来在运行中改动场景 */
export const same = (d: SceneDoc, n = 300, act?: (w: SimWorld, i: number) => void) => { const a = trace(false, d, n, act), b = trace(true, d, n, act); expect(a.out.length).toBeGreaterThan(0); for (let i = 0; i < a.out.length; i++) expect(a.out[i] === b.out[i], `第 ${(i + 1) * 20} 步`).toBe(true); return b.w }
/** 二维力学示例分两份，各占一个测试文件，以便并行 */
export const examples = (part: 0 | 1) => { let n = 0; EXAMPLES.forEach((e, i) => { if (i % 2 !== part) return; const d = e.build?.(defaults(e)); if (!d?.bodies.length || d.fluid.blocks.length || d.fluid.emitters.length) return; same(d, 200); n++ }); return n }
