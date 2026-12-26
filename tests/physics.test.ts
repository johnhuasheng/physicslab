import { describe, expect, it } from 'vitest'
import { emptyScene, type BodyDoc, type JointDoc, type SceneDoc, type Shape } from '../src/core/model'
import { SimWorld } from '../src/core/sim/world'
import { circlePts, polySecondMoment, shapeArea } from '../src/core/geometry/shape'
import { gearGeo, gearOutline, meshAngle } from '../src/core/geometry/gear'

let k = 0
const B = (shape: Shape, x: number, y: number, o: Partial<BodyDoc> = {}): BodyDoc => ({ id: 'b' + ++k, name: 'b', shape, x, y, a: 0, vx: 0, vy: 0, w: 0, material: 'wood', density: 1000, friction: 0.5, restitution: 0, drag: 0, fixed: false, collide: true, layer: 'L1', ...o })
const J = (o: Partial<JointDoc> & Pick<JointDoc, 'type' | 'a' | 'b'>): JointDoc => ({ id: 'j' + ++k, la: { x: 0, y: 0 }, lb: { x: 0, y: 0 }, ref: 0, ...o })
const S = (bodies: BodyDoc[], joints: JointDoc[] = [], st: Partial<SceneDoc['settings']> = {}): SceneDoc => { const e = emptyScene(); return { ...e, bodies, joints, settings: { ...e.settings, airDensity: 0, ...st } } }
const run = (w: SimWorld, t: number, f?: () => void) => { const n = Math.round(t / w.dt); for (let i = 0; i < n; i++) { w.step(); f?.() } }
const pos = (w: SimWorld, b: BodyDoc) => w.bodies.get(b.id)!.body.getPosition()
const vel = (w: SimWorld, b: BodyDoc) => w.bodies.get(b.id)!.body.getLinearVelocity()

describe('刚体与已知公式', () => {
  it('自由落体 y = y0 - gt²/2', () => {
    const b = B({ kind: 'circle', r: 0.2 }, 0, 50), w = new SimWorld(S([b])); run(w, 2)
    expect(pos(w, b).y).toBeCloseTo(50 - 0.5 * 9.81 * 4, 0); expect(vel(w, b).y).toBeCloseTo(-19.62, 3)
  })
  it('抛体射程 v²sin2θ/g', () => {
    const b = B({ kind: 'circle', r: 0.1 }, 0, 10, { vx: 7.07107, vy: 7.07107 }), w = new SimWorld(S([b])); while (vel(w, b).y > -7.07107) w.step()
    expect(pos(w, b).x).toBeCloseTo(100 / 9.81, 0)
  })
  it('质量与转动惯量等于理论值', () => {
    for (const s of [{ kind: 'circle', r: 0.5 }, { kind: 'box', w: 2, h: 0.5 }, { kind: 'gear', module: 0.1, teeth: 20, pressure: 0.349, contact: true }] as Shape[]) {
      const b = B(s, 0, 5), w = new SimWorld(S([b])), m = 1000 * 0.1 * shapeArea(s); expect(w.bodies.get(b.id)!.body.getMass()).toBeCloseTo(m, 2)
      if (s.kind === 'box') expect(w.inertia(w.bodies.get(b.id)!)).toBeCloseTo(m * (4 + 0.25) / 12, 2)
      if (s.kind === 'circle') expect(w.inertia(w.bodies.get(b.id)!)).toBeCloseTo(m * 0.25 / 2, 2)
    }
    expect(polySecondMoment(circlePts(1, 1, 400))).toBeCloseTo(Math.PI / 2, 2)
  })
  it('单摆小角度周期 2π√(L/g)', () => {
    const L = 2, th = 0.1, b = B({ kind: 'circle', r: 0.02 }, L * Math.sin(th), 5 - L * Math.cos(th))
    const w = new SimWorld(S([b], [J({ type: 'revolute', a: null, b: b.id, la: { x: 0, y: 5 }, lb: { x: -L * Math.sin(th), y: L * Math.cos(th) } })]))
    const T: number[] = []; let p = pos(w, b).x; run(w, 12, () => { const x = pos(w, b).x; if (p < 0 && x >= 0) T.push(w.t); p = x })
    expect((T[3] - T[0]) / 3 / (2 * Math.PI * Math.sqrt(L / 9.81))).toBeCloseTo(1, 2)
  })
  it('弹簧振子周期 2π√(m/k)，10 个周期后振幅保持', () => {
    const b = B({ kind: 'box', w: 0.5, h: 0.5 }, 3, 5), k0 = 200, m = 25
    const w = new SimWorld(S([b], [J({ type: 'spring', a: null, b: b.id, la: { x: 0, y: 5 }, k: k0, c: 0, rest: 2 })], { gravity: 0 }))
    const T: number[] = []; let p = 1, mx = 0; const T0 = 2 * Math.PI * Math.sqrt(m / k0)
    run(w, T0 * 10.5, () => { const x = pos(w, b).x - 2; if (p < 0 && x >= 0) T.push(w.t); if (w.t > T0 * 9.4) mx = Math.max(mx, x); p = x })
    expect((T[5] - T[0]) / 5 / T0).toBeCloseTo(1, 2); expect(mx).toBeGreaterThan(0.97)
  })
  it('阻尼振动对数衰减率', () => {
    const b = B({ kind: 'box', w: 0.5, h: 0.5 }, 3, 5), w = new SimWorld(S([b], [J({ type: 'spring', a: null, b: b.id, la: { x: 0, y: 5 }, k: 200, c: 10, rest: 2 })], { gravity: 0 }))
    const pk: number[] = []; let a = 1, c = 1; run(w, 8, () => { const x = pos(w, b).x - 2; if (c > a && c > x && c > 0) pk.push(c); a = c; c = x })
    const z = 10 / (2 * Math.sqrt(200 * 25)); expect(Math.log(pk[0] / pk[1])).toBeCloseTo(2 * Math.PI * z / Math.sqrt(1 - z * z), 1)
  })
  it('碰撞动量守恒，弹性碰撞能量守恒', () => {
    const a = B({ kind: 'circle', r: 0.3 }, -2, 5, { vx: 3, restitution: 1 }), b = B({ kind: 'circle', r: 0.3 }, 0, 5, { restitution: 1, density: 2000 })
    const w = new SimWorld(S([a, b], [], { gravity: 0 })), m = w.bodies.get(a.id)!.body.getMass(); run(w, 2)
    expect(m * vel(w, a).x + 2 * m * vel(w, b).x).toBeCloseTo(3 * m, 3); expect(vel(w, a).x).toBeCloseTo(-1, 1); expect(vel(w, b).x).toBeCloseTo(2, 1)
  })
  it('斜面：μ<tanθ 时 a=g(sinθ-μcosθ)，μ>tanθ 时静止', () => {
    for (const mu of [0.2, 0.8]) {
      const th = Math.PI / 6, r = B({ kind: 'box', w: 60, h: 1 }, 0, 20, { a: -th, fixed: true, friction: mu }), n = 0.5 + 0.25
      const b = B({ kind: 'box', w: 0.5, h: 0.5 }, n * Math.sin(th), 20 + n * Math.cos(th), { a: -th, friction: mu }), w = new SimWorld(S([r, b])); run(w, 2)
      const v = vel(w, b).length(); if (mu === 0.2) expect(v).toBeCloseTo(2 * 9.81 * (0.5 - 0.2 * Math.cos(th)), 0); else expect(v).toBeLessThan(0.02)
    }
  })
  it('空气阻力终端速度 √(2mg/ρCdA)', () => {
    const b = B({ kind: 'circle', r: 0.5 }, 0, 900, { density: 20, drag: 0.47 }), w = new SimWorld(S([b], [], { airDensity: 1.225 })); run(w, 20)
    const m = 20 * 0.1 * Math.PI * 0.25; expect(-vel(w, b).y / Math.sqrt(2 * m * 9.81 / (1.225 * 0.47 * 0.1))).toBeCloseTo(1, 1)
  })
  it('角动量守恒（零重力自由体）', () => {
    const b = B({ kind: 'box', w: 2, h: 0.3 }, 0, 5, { w: 4 }), w = new SimWorld(S([b], [], { gravity: 0 })); run(w, 5); expect(w.bodies.get(b.id)!.body.getAngularVelocity()).toBeCloseTo(4, 5)
  })
  it('接触反力等于重力', () => {
    const b = B({ kind: 'box', w: 1, h: 1 }, 0, 0.5), w = new SimWorld(S([b])); w.probes = [b.id]; run(w, 1); expect(w.samples.at(-1)![16]).toBeCloseTo(981, -1)
  })
})
describe('机构', () => {
  const pin = (b: BodyDoc, o: Partial<JointDoc> = {}) => J({ type: 'revolute', a: null, b: b.id, la: { x: b.x, y: b.y }, ...o })
  const G = (z: number, x: number, contact: boolean, a = 0) => B({ kind: 'gear', module: 0.1, teeth: z, pressure: 20 * Math.PI / 180, contact }, x, 5, { a, friction: 0.05 })
  it('渐开线齿轮几何', () => { const g = gearGeo(0.1, 20, 20 * Math.PI / 180), o = gearOutline(0.1, 20, 20 * Math.PI / 180).map(p => Math.hypot(p.x, p.y)); expect(g.rp).toBeCloseTo(1); expect(Math.max(...o)).toBeCloseTo(1.1); expect(Math.min(...o)).toBeCloseTo(0.875) })
  for (const contact of [false, true]) it(`齿轮传动比 z1/z2（${contact ? '接触' : '约束'}模式）`, () => {
    const a = G(16, 0, contact), b = G(32, 2.4, contact); b.a = meshAngle(a, a.a, 16, b, 32)
    const j1 = pin(a, { motor: { on: true, speed: 30, torque: 2000, dir: -1, accel: 60 } }), j2 = pin(b)
    const w = new SimWorld(S([a, b], contact ? [j1, j2] : [j1, j2, J({ type: 'gear', a: a.id, b: b.id, j1: j1.id, j2: j2.id, ratio: 2 })], { gravity: 0 })); run(w, 2)
    const a0 = w.jointAngle(j1.id), b0 = w.jointAngle(j2.id); run(w, 4); expect((w.jointAngle(j2.id) - b0) / (w.jointAngle(j1.id) - a0)).toBeCloseTo(-0.5, contact ? 1 : 3)
    expect(w.jointAngle(j1.id) - a0).toBeCloseTo(4 * Math.PI, 0)
  })
  it('皮带传动同向且比值 r1/r2；万向节不等速', () => {
    const a = B({ kind: 'circle', r: 0.5 }, 0, 5), b = B({ kind: 'circle', r: 1 }, 3, 5), j1 = pin(a, { motor: { on: true, speed: 60, torque: 2000, dir: -1, accel: 0 } }), j2 = pin(b)
    let w = new SimWorld(S([a, b], [j1, j2, J({ type: 'belt', a: a.id, b: b.id, j1: j1.id, j2: j2.id, ratio: 0.5, slip: 5000 })], { gravity: 0 })); run(w, 3); expect(w.jointSpeed(j2.id) / w.jointSpeed(j1.id)).toBeCloseTo(0.5, 2)
    w = new SimWorld(S([a, b], [j1, j2, J({ type: 'cardan', a: a.id, b: b.id, j1: j1.id, j2: j2.id, beta: 0.6 })], { gravity: 0 })); run(w, 2); let lo = 9, hi = 0; run(w, 2, () => { const r = w.jointSpeed(j2.id) / w.jointSpeed(j1.id); lo = Math.min(lo, r); hi = Math.max(hi, r) })
    expect(lo).toBeCloseTo(Math.cos(0.6), 1); expect(hi).toBeCloseTo(1 / Math.cos(0.6), 1)
  })
  it('滑轮 1:1 阿特伍德机加速度 g(m2-m1)/(m1+m2)', () => {
    const a = B({ kind: 'box', w: 0.5, h: 0.5 }, -1, 5), b = B({ kind: 'box', w: 0.5, h: 0.5 }, 1, 5, { density: 2000 })
    const w = new SimWorld(S([a, b], [J({ type: 'pulley', a: a.id, b: b.id, ga: { x: -1, y: 9 }, gb: { x: 1, y: 9 }, ratio: 1 })])); run(w, 1); expect(vel(w, a).y).toBeCloseTo(9.81 / 3, 1)
  })
  it('液压缸在限力内举升到位，超载则举不动', () => {
    for (const [F, ok] of [[4000, true], [500, false]] as const) {
      const b = B({ kind: 'box', w: 1, h: 1 }, 0, 2), g = J({ type: 'prismatic', a: null, b: b.id, la: { x: 0, y: 2 }, axis: { x: 0, y: 1 } }), h = J({ type: 'hydraulic', a: null, b: b.id, la: { x: 0, y: 0.5 }, lb: { x: 0, y: -0.5 }, cyl: { lo: 1, hi: 3, speed: 1, force: F, target: 1 } })
      const w = new SimWorld(S([b], [g, h])); run(w, 4); if (ok) expect(pos(w, b).y).toBeCloseTo(4, 1); else expect(pos(w, b).y).toBeLessThan(2)
    }
  })
  it('可断裂连接超载后断开；玻璃受冲击碎裂且质量守恒', () => {
    const b = B({ kind: 'box', w: 1, h: 1 }, 0, 5), w = new SimWorld(S([b], [J({ type: 'weld', a: null, b: b.id, la: { x: 0, y: 5 }, breakable: true, maxForce: 500 })])); run(w, 1); expect(w.joints.size).toBe(0)
    const g = B({ kind: 'box', w: 1, h: 0.2 }, 0, 4, { breakable: true, toughness: 900, density: 2500 }), u = new SimWorld(S([g])); const m = u.bodies.get(g.id)!.body.getMass(); run(u, 2); expect(u.bodies.size).toBeGreaterThan(2)
    const tot = [...u.bodies.values()].reduce((s, r) => s + r.body.getMass(), 0); expect(tot / m).toBeGreaterThan(0.93); expect(tot / m).toBeLessThan(1.001)
  })
  it('电机驱动小车依靠摩擦前进', () => {
    const c = B({ kind: 'box', w: 3, h: 0.5 }, 0, 1), a = B({ kind: 'circle', r: 0.5 }, -1, 0.5, { friction: 1 }), d = B({ kind: 'circle', r: 0.5 }, 1, 0.5, { friction: 1 })
    const j = (q: BodyDoc) => J({ type: 'revolute', a: c.id, b: q.id, la: { x: q.x, y: -0.5 }, motor: { on: true, speed: 60, torque: 300, dir: 1, accel: 120 } }), w = new SimWorld(S([c, a, d], [j(a), j(d)])); run(w, 6)
    expect(pos(w, c).x).toBeGreaterThan(8); expect(vel(w, c).x).toBeCloseTo(2 * Math.PI * 0.5, 0)
  })
})
describe('流体', () => {
  it('静水：质量守恒、不泄漏；浮力符合阿基米德', () => {
    const wall = (x: number) => B({ kind: 'box', w: 0.4, h: 4 }, x, 2, { fixed: true }), s = S([wall(-1.7), wall(1.7), B({ kind: 'box', w: 0.8, h: 0.8 }, 0, 2.1, { density: 500 })])
    s.fluid.radius = 0.05; s.fluid.blocks = [{ id: 'f', fluid: 'water', x: 0, y: 0.8, w: 3, h: 1.5 }]
    const w = new SimWorld(s), n = w.fluid.n; run(w, 8); expect(w.fluid.n).toBe(n)
    const ys = Array.from(w.fluid.y.slice(0, n)).sort((a, b) => a - b), top = ys[Math.floor(n * 0.985)] + 0.05, b = [...w.bodies.values()][2].body, sub = Math.max(0, Math.min(1, (top - (b.getPosition().y - 0.4)) / 0.8))
    console.log('粒子', n, '水面', top.toFixed(3), '方块y', b.getPosition().y.toFixed(3), '浸没比', sub.toFixed(3), '角', b.getAngle().toFixed(2)); expect(sub).toBeGreaterThan(0.35); expect(sub).toBeLessThan(0.65)
  })
})
