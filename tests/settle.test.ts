import { describe, expect, it } from 'vitest'
import { emptyScene, type BodyDoc, type JointDoc } from '../src/core/model'
import { SimWorld } from '../src/core/sim/world'

const body = (o: Partial<BodyDoc> & Pick<BodyDoc, 'id' | 'shape' | 'x' | 'y'>): BodyDoc => ({ name: 'b', a: 0, vx: 0, vy: 0, w: 0, material: 'wood', density: 650, friction: 0.4, restitution: 0.2, drag: 0, fixed: false, collide: true, layer: 'L1', ...o })
/** 20 列的方块阵，已经整齐码好，只需轻微沉降 */
const wall = (n: number, extra: BodyDoc[] = [], joints: JointDoc[] = []) => {
  const e = emptyScene(), W = 20
  const bodies = Array.from({ length: n }, (_, i) => body({ id: 'b' + i, shape: { kind: 'box', w: 0.4, h: 0.4 }, x: (i % W) * 0.401, y: 0.2 + Math.floor(i / W) * 0.4 }))
  return new SimWorld({ ...e, bodies: [...bodies, ...extra], joints, settings: { ...e.settings, destruct: false } })
}
const run = (w: SimWorld, t: number) => { for (let i = 0; i < Math.round(t / w.dt); i++) w.step() }
const awake = (w: SimWorld) => [...w.bodies.values()].filter(r => r.body.isDynamic() && r.body.isAwake()).length
const until = (w: SimWorld, t: number, ok: () => boolean) => { for (let i = 0; i < Math.round(t / w.dt); i++) { w.step(); if (ok()) return true } return false }

describe('大堆休眠', () => {
  it('360 个物体的堆会休眠，被撞后能醒来', () => {
    const w = wall(360); expect(until(w, 15, () => awake(w) === 0)).toBe(true)
    const y = w.bodies.get('b350')!.body.getPosition().y; expect(y).toBeGreaterThan(17 * 0.4 + 0.1)
    w.spawn(body({ id: 'hit', shape: { kind: 'circle', r: 0.4 }, x: 4, y: 10, density: 4000, vy: -8 })); let peak = 0
    for (let i = 0; i < 60; i++) { w.step(); peak = Math.max(peak, awake(w)) }
    expect(peak).toBeGreaterThan(300)
  }, 60000)
  it('抽走支撑后会塌下来', () => {
    const w = wall(360); expect(until(w, 15, () => awake(w) === 0)).toBe(true)
    const p = w.bodies.get('b190')!.body, y = p.getPosition().y
    for (let i = 0; i < 20; i++) w.despawn('b' + i)
    run(w, 1); expect(p.getPosition().y).toBeLessThan(y - 0.3)
  }, 60000)
  it('仍在明显运动的堆不会被强制停下', () => {
    const w = wall(360); for (const r of w.bodies.values()) r.body.setLinearVelocity({ x: 2, y: 0 } as any)
    run(w, 0.3); expect(awake(w)).toBe(360)
  }, 60000)
  it('300 个以内的场景不受影响', () => {
    const w = wall(300) as any; run(w, 1); expect(w.settler.minIter).toBe(0)
  }, 60000)
  it('传送带上和连着关节的堆不会被强制休眠', () => {
    for (const w of [
      wall(360, [body({ id: 'belt', shape: { kind: 'box', w: 12, h: 0.2 }, x: 4, y: -0.1, fixed: true, surface: 0.02 })]),
      wall(360, [body({ id: 'wheel', shape: { kind: 'circle', r: 0.2 }, x: 3.8, y: 7.45 })], [{ id: 'j', type: 'revolute', a: 'b349', b: 'wheel', la: { x: 0, y: 0.25 }, lb: { x: 0, y: 0 }, ref: 0 } as JointDoc]),
    ] as any[]) {
      const S = w.settler, held = new Set<string>(); for (const { doc: d } of w.joints.values()) { held.add(d.a); held.add(d.b) }
      run(w, 0.3); for (const r of w.bodies.values()) if (r.body.isDynamic()) { r.body.setLinearVelocity({ x: 0, y: 0 }); r.body.setAngularVelocity(0); r.body.m_sleepTime = 1 }
      const all = [...w.bodies.values()].map((r: any) => r.body).filter((b: any) => b.isDynamic() && b.isAwake())
      expect(all.length).toBeGreaterThan(300)
      const free = S.collect(all[0], new Set(), () => false); if (w.joints.size) expect(free?.length).toBeGreaterThan(300) // 去掉关节限制时可以休眠，说明限制确实起作用
      expect(S.collect(all[0], new Set(), (b: any) => held.has(b.getUserData()))).toBeNull()
    }
  }, 60000)
  it('休眠后改变重力方向会醒来并移动', () => {
    const w = wall(360); expect(until(w, 15, () => awake(w) === 0)).toBe(true)
    const x = w.bodies.get('b350')!.body.getPosition().x
    w.apply({ settings: { ...w.doc.settings, gravityAngle: 0 } } as any); run(w, 0.5)
    expect(awake(w)).toBeGreaterThan(300); expect(w.bodies.get('b350')!.body.getPosition().x).toBeGreaterThan(x + 0.3)
  }, 60000)
  it('光滑斜面上缓慢加速的大堆不会被冻住', () => {
    const w = wall(360) as any; w.apply({ settings: { ...w.doc.settings, gravityAngle: -60, frictionScale: 0.05 } }); const x = w.bodies.get('b5').body.getPosition().x
    run(w, 1); expect(awake(w)).toBeGreaterThan(300); expect(w.bodies.get('b5').body.getPosition().x).toBeGreaterThan(x + 0.5)
  }, 60000)
})
