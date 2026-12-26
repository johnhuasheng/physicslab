/**
 * SimWorld —— 二维物理核心。不依赖 DOM，可在 Worker、主线程和 Node 测试中运行。
 * 刚体与约束求解：Planck（Box2D 的 TypeScript 实现）。固定步长。弹簧、阻尼、空气阻力为显式力。
 */
import { World, Vec2, Circle, Polygon, Settings as PS, RevoluteJoint, PrismaticJoint, WeldJoint, WheelJoint, RopeJoint, PulleyJoint, GearJoint, MouseJoint, type Body, type Joint, type Contact } from 'planck'
import type { BodyDoc, JointDoc, P, SceneDoc, Shape } from '../model'
import { material } from '../materials'
import { outline, shapeArea, circlePts } from '../geometry/shape'
import { area, centroid, decompose, shatter, strokeSafe } from './polyutil'
import { gearGeo, tooth, rackTeeth, rackBase } from '../geometry/gear'
import { AngleCoupling, LinearActuator, cardanDf, cardanF } from './joints'
import { LogicEngine } from '../logic/engine'
import { Fluid } from '../fluid/pbf'
import { PILE, PileSettler } from './settle'
import type { GpuFluid } from '../fluid/gpu'
import { planckFast } from './planckFast'

planckFast()
/** 撞击使相对速度变化超过它（m/s）才算一次碰撞事件 */
const HIT = 0.6
PS.velocityThreshold = 0.25
PS.maxTranslation = 4
PS.linearSlop = 0.002

export type SimEvent =
  | { type: 'joint-break'; id: string; force: number }
  | { type: 'shatter'; id: string; parts: BodyDoc[] }
  | { type: 'spawn'; body: BodyDoc }
  | { type: 'remove'; id: string }
  | { type: 'hit'; a: string; b: string; j: number; x: number; y: number }
  | { type: 'error'; msg: string }
export interface Patch {
  settings?: SceneDoc['settings']; layers?: SceneDoc['layers']; fluid?: SceneDoc['fluid']; logic?: SceneDoc['logic']
  bodies?: BodyDoc[]; joints?: JointDoc[]; delBodies?: string[]; delJoints?: string[]
}
/** 每个物理步记录一次的探针样本 */
export const SAMPLE = ['t', 'x', 'y', 'vx', 'vy', 'ax', 'ay', 'angle', 'omega', 'alpha', 'ke', 'pe', 'px', 'py', 'fnet', 'fcontact', 'fjoint', 'fdrag', 'epot'] as const
export const STRIDE = 8

export interface RB { doc: BodyDoc; body: Body; hull: P[]; ax: number; ay: number; al: number; lvx: number; lvy: number; lw: number; dragF: number; hp: number }
export interface RJ { doc: JointDoc; joint: Joint | null; cur: number; cmd?: number; torqueCmd?: number; brake?: boolean; fx: number; fy: number; torque: number; enabled: boolean }

const mulberry = (a: number) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }

export class SimWorld {
  world: World; ground: Body; doc: SceneDoc
  bodies = new Map<string, RB>(); joints = new Map<string, RJ>()
  order: string[] = []; version = 0
  t = 0; steps = 0; events: SimEvent[] = []
  logic: LogicEngine; fluid: Fluid
  probes: string[] = []; samples: number[][] = []
  private rnd = mulberry(20260101); private grabJ: MouseJoint | null = null
  private smash = new Map<string, { e: number; x: number; y: number }>(); private hits = 0; private spawnSeq = 0
  iterScale = 1; private settler = new PileSettler()
  /** 场景里有传送带时才需要逐个接触检查 */
  private belts = false

  constructor(doc: SceneDoc) {
    this.doc = { ...doc, bodies: [...doc.bodies], joints: [...doc.joints] }
    this.world = new World({ gravity: this.gvec(), allowSleep: true })
    this.ground = this.world.createBody()
    this.buildGround()
    this.world.on('pre-solve', c => { if (this.belts) this.preSolve(c) });(this.world as any).m_hitSpeed = HIT
    this.world.on('post-solve', (c, imp) => this.postSolve(c, imp))
    for (const b of doc.bodies) this.addBody(b)
    const later = ['gear', 'belt', 'cardan']
    for (const j of doc.joints) if (!later.includes(j.type)) this.addJoint(j)
    for (const j of doc.joints) if (later.includes(j.type)) this.addJoint(j)
    this.fluid = new Fluid(this)
    this.logic = new LogicEngine(this)
  }
  get dt() { return 1 / this.doc.settings.hz }
  gvec() { const s = this.doc.settings, a = s.gravityAngle * Math.PI / 180; return new Vec2(s.gravity * Math.cos(a), s.gravity * Math.sin(a)) }
  private buildGround() {
    for (let f = this.ground.getFixtureList(); f;) { const n = f.getNext(); this.ground.destroyFixture(f); f = n }
    if (this.doc.settings.ground) this.ground.createFixture({ shape: new Polygon([new Vec2(-2000, -20), new Vec2(2000, -20), new Vec2(2000, 0), new Vec2(-2000, 0)]), friction: 0.8 * this.doc.settings.frictionScale, restitution: 0 })
  }
  private filter(d: BodyDoc) {
    const i = Math.max(0, this.doc.layers.findIndex(l => l.id === d.layer)) % 15, bit = 1 << i
    let mask = 0; this.doc.layers.forEach((l, k) => { if (!l.isolated) mask |= 1 << (k % 15) })
    const iso = this.doc.layers[i]?.isolated
    return d.collide ? { filterCategoryBits: bit, filterMaskBits: iso ? bit | 0x8000 : mask | 0x8000, filterGroupIndex: d.cgroup ?? 0 } : { filterCategoryBits: 0, filterMaskBits: 0, filterGroupIndex: 0 }
  }
  private fixtures(b: Body, d: BodyDoc) {
    const s = d.shape, A = shapeArea(s), base = { friction: d.friction * this.doc.settings.frictionScale, restitution: d.restitution, ...this.filter(d) }
    const list: { shape: Circle | Polygon; area: number }[] = []
    const poly = (p: P[]) => { if (p.length < 3) return; const g = new Polygon(p.map(q => new Vec2(q.x, q.y))), md: any = { mass: 0, center: new Vec2(0, 0), I: 0 }; g.computeMass(md, 1); list.push({ shape: g, area: md.mass }) }
    switch (s.kind) {
      case 'circle': list.push({ shape: new Circle(new Vec2(0, 0), s.r), area: A }); break
      case 'box': poly(outline(s)); break
      case 'ellipse': decompose(circlePts(s.rx, s.ry, 28), 10).forEach(poly); break
      case 'poly': decompose(s.pts).forEach(poly); break
      case 'path': strokeSafe(s.pts, s.thick).forEach(poly); break
      case 'gear': {
        const g = gearGeo(s.module, s.teeth, s.pressure)
        if (s.contact) {
          list.push({ shape: new Circle(new Vec2(0, 0), g.rf * 1.002), area: Math.PI * (g.rf * 1.002) ** 2 })
          const t = tooth(s.module, s.teeth, s.pressure, 3, 0.03 + 0.008 / s.module) // 预留多边形碰撞外皮厚度
          const inner = [{ x: g.rf * 0.9, y: t[t.length - 1].y * 0.9 }, { x: g.rf * 0.9, y: t[0].y * 0.9 }]
          for (let i = 0; i < s.teeth; i++) { const a = 2 * Math.PI * i / s.teeth, c = Math.cos(a), n = Math.sin(a); poly([...inner, ...t].map(p => ({ x: c * p.x - n * p.y, y: n * p.x + c * p.y }))) }
        } else { list.push({ shape: new Circle(new Vec2(0, 0), g.ra), area: Math.PI * g.ra ** 2 }); base.filterGroupIndex = base.filterGroupIndex || -77 }
        break
      }
      case 'rack': {
        const k = rackBase(s.module, s.teeth); poly([{ x: -k.w / 2, y: k.cy - k.h / 2 }, { x: k.w / 2, y: k.cy - k.h / 2 }, { x: k.w / 2, y: k.cy + k.h / 2 }, { x: -k.w / 2, y: k.cy + k.h / 2 }])
        if (s.contact) rackTeeth(s.module, s.teeth, s.pressure).forEach(poly); else base.filterGroupIndex = base.filterGroupIndex || -77
      }
    }
    // 凸分解后的碎块可能重叠，用密度系数保证总质量严格等于 密度×面积×厚度
    const tot = list.reduce((q, l) => q + l.area, 0), rho = d.density * this.doc.settings.depth * (tot > 0 ? A / tot : 1)
    for (const l of list) b.createFixture({ shape: l.shape, density: Math.max(rho, 1e-4), ...base })
  }
  addBody(d: BodyDoc) {
    const b = this.world.createBody({ type: d.fixed ? 'static' : 'dynamic', position: new Vec2(d.x, d.y), angle: d.a, linearVelocity: new Vec2(d.vx, d.vy), angularVelocity: d.w, fixedRotation: !!d.noRotate, bullet: Math.hypot(d.vx, d.vy) > 20 })
    try { this.fixtures(b, d) } catch (e) { this.events.push({ type: 'error', msg: `「${d.name}」碰撞体创建失败：${(e as Error).message}` }) }
    b.setUserData(d.id); this.place(b, d.x, d.y, d.a)
    const o = outline(d.shape), st = Math.max(1, Math.ceil(o.length / 14))
    const r: RB = { doc: d, body: b, hull: o.filter((_, i) => i % st === 0), ax: 0, ay: 0, al: 0, lvx: d.vx, lvy: d.vy, lw: d.w, dragF: 0, hp: 1 }
    this.bodies.set(d.id, r); (b as any).rb = r
    this.order.push(d.id); this.version++
  }
  /** Planck 会把初始角折回 (−π, π]，而铰链参考角与齿轮约束需要连续角度，这里写回原值 */
  private place(b: Body, x: number, y: number, a: number) { b.setTransform(new Vec2(x, y), a); const w = (b as any).m_sweep; w.a = w.a0 = a }
  removeBody(id: string) {
    const r = this.bodies.get(id); if (!r) return
    if (this.grabJ?.getBodyB() === r.body) this.release()
    for (const [jid, j] of [...this.joints]) if (j.doc.a === id || j.doc.b === id) this.removeJoint(jid)
    this.world.destroyBody(r.body); this.bodies.delete(id); this.order = this.order.filter(x => x !== id); this.version++
  }
  private mk<T extends Joint>(j: T) { return this.world.createJoint(j) as T | null }
  addJoint(d: JointDoc) {
    const A = d.a ? this.bodies.get(d.a)?.body : this.ground, B = this.bodies.get(d.b)?.body
    const rj: RJ = { doc: d, joint: null, cur: 0, fx: 0, fy: 0, torque: 0, enabled: true }
    const la = new Vec2(d.la.x, d.la.y), lb = new Vec2(d.lb.x, d.lb.y)
    if (A && B && A !== B) {
      const base = { bodyA: A, bodyB: B, localAnchorA: la, localAnchorB: lb, collideConnected: !!d.collide }
      const lim = d.limit?.on ? d.limit : null, m = d.motor
      switch (d.type) {
        case 'weld': rj.joint = this.mk(new WeldJoint({ ...base, referenceAngle: d.ref })); break
        case 'revolute': {
          rj.joint = this.mk(new RevoluteJoint({ ...base, referenceAngle: d.ref, enableLimit: !!lim, lowerAngle: lim?.lo ?? 0, upperAngle: lim?.hi ?? 0, enableMotor: !!m?.on || !!d.bearing, maxMotorTorque: m?.on ? m.torque : d.bearing ?? 0, motorSpeed: 0 }))
          break
        }
        case 'prismatic': rj.joint = this.mk(new PrismaticJoint({ ...base, localAxisA: new Vec2(d.axis!.x, d.axis!.y), referenceAngle: d.ref, enableLimit: !!lim, lowerTranslation: lim?.lo ?? 0, upperTranslation: lim?.hi ?? 0, enableMotor: !!m?.on || !!d.bearing, maxMotorForce: m?.on ? m.torque : d.bearing ?? 0, motorSpeed: 0 })); break
        case 'wheel': {
          const ax = d.axis ?? { x: 0, y: 1 }, q = Math.cos(A.getAngle()), s = Math.sin(A.getAngle()), wx = q * ax.x - s * ax.y, wy = s * ax.x + q * ax.y
          const pb = B.getWorldPoint(lb), ca = A.getWorldCenter(), sA = (pb.x - ca.x) * wy - (pb.y - ca.y) * wx
          const iv = (A.isDynamic() ? 1 / A.getMass() + sA * sA / (A.getInertia() - A.getMass() * A.getLocalCenter().lengthSquared()) : 0) + (B.isDynamic() ? 1 / B.getMass() : 0), me = iv > 0 ? 1 / iv : 1
          const w0 = Math.sqrt((d.k ?? 20000) / me)
          rj.joint = this.mk(new WheelJoint({ ...base, localAxisA: new Vec2(ax.x, ax.y), enableMotor: !!m?.on, maxMotorTorque: m?.torque ?? 0, motorSpeed: 0, frequencyHz: w0 / (2 * Math.PI), dampingRatio: (d.c ?? 1500) / (2 * me * w0) }))
          break
        }
        case 'rope': rj.joint = this.mk(new RopeJoint({ ...base, maxLength: d.len ?? 1 })); break
        case 'pulley': if (d.a) rj.joint = this.mk(new PulleyJoint({ ...base, collideConnected: true, groundAnchorA: new Vec2(d.ga!.x, d.ga!.y), groundAnchorB: new Vec2(d.gb!.x, d.gb!.y), lengthA: Vec2.distance(A.getWorldPoint(la), new Vec2(d.ga!.x, d.ga!.y)), lengthB: Vec2.distance(B.getWorldPoint(lb), new Vec2(d.gb!.x, d.gb!.y)), ratio: d.ratio ?? 1 } as any)); break
        case 'hydraulic': { const c = d.cyl!; rj.joint = this.mk(new LinearActuator({ la, lb, speed: c.speed, force: c.force, target: c.lo + (c.hi - c.lo) * c.target, collideConnected: !!d.collide }, A, B) as any); break }
        case 'gear': case 'belt': case 'cardan': {
          const a = this.joints.get(d.j1!)?.joint as any, b = this.joints.get(d.j2!)?.joint as any; if (!a || !b) break
          if (d.type === 'gear') rj.joint = this.mk(new GearJoint({ bodyA: a.getBodyB(), bodyB: b.getBodyB(), joint1: a, joint2: b, ratio: d.ratio ?? 1 }))
          else {
            const k = d.ratio ?? 1, beta = Math.min(1.3, Math.abs(d.beta ?? 0.5))
            rj.joint = this.mk(new AngleCoupling(d.type === 'belt' ? { f: x => k * x, df: () => k, maxTorque: d.slip ?? 1e9 } : { f: cardanF(beta), df: cardanDf(beta), maxTorque: 1e9 }, a, b) as any)
          }
          break
        }
        case 'spring': break
      }
    }
    this.joints.set(d.id, rj)
  }
  /** 依赖此铰链的齿轮/皮带约束必须先销毁 */
  removeJoint(id: string) {
    const r = this.joints.get(id); if (!r) return
    for (const [k, o] of [...this.joints]) if (o.doc.j1 === id || o.doc.j2 === id) this.removeJoint(k)
    if (r.joint) this.world.destroyJoint(r.joint); this.joints.delete(id)
  }
  setJointEnabled(id: string, on: boolean) {
    const r = this.joints.get(id); if (!r || r.enabled === on) return
    if (!on) { if (r.joint) { this.world.destroyJoint(r.joint); r.joint = null } r.enabled = false }
    else { const d = r.doc; this.joints.delete(id); this.addJoint(d) }
  }

  apply(p: Patch) {
    if (p.settings) {
      const o = this.doc.settings; this.doc.settings = p.settings; this.world.setGravity(this.gvec())
      if (o.ground !== p.settings.ground || o.frictionScale !== p.settings.frictionScale) { this.buildGround(); for (const r of this.bodies.values()) for (let f = r.body.getFixtureList(); f; f = f.getNext()) f.setFriction(r.doc.friction * p.settings.frictionScale) }
      if (o.gravity !== p.settings.gravity || o.gravityAngle !== p.settings.gravityAngle || o.ground !== p.settings.ground) for (const r of this.bodies.values()) r.body.setAwake(true)
      if (o.depth !== p.settings.depth) for (const r of this.bodies.values()) this.refit(r)
    }
    if (p.layers) { this.doc.layers = p.layers; for (const r of this.bodies.values()) this.refit(r) }
    p.delJoints?.forEach(id => this.removeJoint(id)); p.delBodies?.forEach(id => this.removeBody(id))
    for (const d of p.bodies ?? []) {
      const r = this.bodies.get(d.id); if (!r) { this.addBody(d); continue }
      const o = r.doc; r.doc = d
      if (o.x !== d.x || o.y !== d.y || o.a !== d.a) this.place(r.body, d.x, d.y, d.a)
      if (o.vx !== d.vx || o.vy !== d.vy) r.body.setLinearVelocity(new Vec2(d.vx, d.vy))
      if (o.w !== d.w) r.body.setAngularVelocity(d.w)
      if (o.fixed !== d.fixed) r.body.setType(d.fixed ? 'static' : 'dynamic')
      if (o.noRotate !== d.noRotate) r.body.setFixedRotation(!!d.noRotate)
      this.refit(r, o.shape !== d.shape); r.body.setAwake(true)
    }
    if (p.joints) {
      const chg = p.joints.filter(j => { const r = this.joints.get(j.id); return !r || r.joint || r.enabled })
      for (const j of chg) {
        const r = this.joints.get(j.id)
        // 仅电机/液压目标变化时原位更新，避免打断约束的热启动
        if (r && r.joint && JSON.stringify({ ...r.doc, motor: 0, cyl: 0, bearing: 0 }) === JSON.stringify({ ...j, motor: 0, cyl: 0, bearing: 0 })) { r.doc = j; continue }
        const deps = [...this.joints.values()].filter(o => o.doc.j1 === j.id || o.doc.j2 === j.id).map(o => o.doc)
        this.removeJoint(j.id); this.addJoint(j); deps.forEach(d => this.addJoint(d))
      }
    }
    if (p.logic) { this.doc.logic = p.logic; this.logic.load() }
    if (p.fluid) { this.doc.fluid = p.fluid; this.fluid.reload(false) }
  }
  private refit(r: RB, shape = true) {
    if (!shape) { // 仅材质参数变化
      const A = shapeArea(r.doc.shape); let tot = 0; const fs: any[] = []
      for (let f: any = r.body.getFixtureList(); f; f = f.getNext()) { const md: any = { mass: 0, center: new Vec2(0, 0), I: 0 }; f.getShape().computeMass(md, 1); tot += md.mass; fs.push(f) }
      for (const f of fs) { f.setFriction(r.doc.friction * this.doc.settings.frictionScale); f.setRestitution(r.doc.restitution); f.setDensity(Math.max(1e-4, r.doc.density * this.doc.settings.depth * (tot ? A / tot : 1))); const q = this.filter(r.doc); f.setFilterData({ groupIndex: q.filterGroupIndex || f.getFilterGroupIndex(), categoryBits: q.filterCategoryBits, maskBits: q.filterMaskBits }) }
      r.body.resetMassData(); return
    }
    for (let f = r.body.getFixtureList(); f;) { const n = f.getNext(); r.body.destroyFixture(f); f = n }
    this.fixtures(r.body, r.doc); r.body.resetMassData()
  }

  grab(id: string, x: number, y: number) {
    this.release(); const r = this.bodies.get(id); if (!r || r.doc.fixed) return
    this.grabJ = this.mk(new MouseJoint({ bodyA: this.ground, bodyB: r.body, target: new Vec2(x, y), maxForce: 400 * r.body.getMass() + 200, frequencyHz: 5, dampingRatio: 0.8 })); r.body.setAwake(true)
  }
  grabMove(x: number, y: number) { this.grabJ?.getBodyB().setAwake(true); this.grabJ?.setTarget(new Vec2(x, y)) }
  release() { if (this.grabJ) { this.world.destroyJoint(this.grabJ); this.grabJ = null } }
  teleport(list: { id: string; x: number; y: number; a: number; vx?: number; vy?: number; w?: number }[]) {
    for (const q of list) { const r = this.bodies.get(q.id); if (!r) continue; this.place(r.body, q.x, q.y, q.a); r.body.setLinearVelocity(new Vec2(q.vx ?? 0, q.vy ?? 0)); r.body.setAngularVelocity(q.w ?? 0); r.body.setAwake(true) }
  }

  private preSolve(c: Contact) {
    // 每个接触每步都会调用，直接从刚体取记录，避免查表
    const a = (c.getFixtureA().getBody() as any).rb as RB | undefined, b = (c.getFixtureB().getBody() as any).rb as RB | undefined
    if (!a?.doc.surface && !b?.doc.surface) return
    const s = (b?.doc.surface ?? 0) - (a?.doc.surface ?? 0)
    // 传送带：以切向速度参与摩擦求解。法线由 A 指向 B
    if (a?.doc.surface || b?.doc.surface) {
      const n = (c.getWorldManifold(null) as any)?.normal; if (!n) return
      const own = a?.doc.surface ? a : b!, up = own === a ? 1 : -1
      const dir = Math.sign(n.y * up) || 1
      c.setTangentSpeed((a?.doc.surface && b?.doc.surface ? s : own.doc.surface!) * dir * up)
    }
  }
  private postSolve(c: Contact, imp: any) {
    const N = imp.normalImpulses; let j = 0; for (let i = 0; i < N.length; i++) j += N[i] || 0 // 每次读取都会重建数组，只读一次
    if (j <= 0) return
    const A = c.getFixtureA().getBody(), B = c.getFixtureB().getBody(), ma = A.isDynamic() ? A.getMass() : Infinity, mb = B.isDynamic() ? B.getMass() : Infinity
    const mr = ma === Infinity ? mb : mb === Infinity ? ma : ma * mb / (ma + mb), dv = j / mr
    if (dv < HIT) return
    const a = this.bodies.get(A.getUserData() as string), b = this.bodies.get(B.getUserData() as string)
    const loud = this.hits < 12, weak = this.doc.settings.destruct && (a?.doc.breakable || b?.doc.breakable); if (!loud && !weak) return // 堆底的接触每步都会走到这里，用不上时不算接触点
    const p = (c.getWorldManifold(null) as any)?.points?.[0] ?? A.getPosition()
    if (loud) { this.hits++; this.events.push({ type: 'hit', a: a?.doc.material ?? 'ground', b: b?.doc.material ?? 'ground', j, x: p.x, y: p.y }) }
    if (!weak) return
    const e = j * j / (2 * mr)
    for (const r of [a, b]) if (r?.doc.breakable) {
      const g = r.doc.toughness || material(r.doc.material).toughness
      if (g && e / shapeArea(r.doc.shape) > g) { const o = this.smash.get(r.doc.id); if (!o || o.e < e) this.smash.set(r.doc.id, { e, x: p.x, y: p.y }) }
    }
  }
  private doShatter(id: string, x: number, y: number) {
    const r = this.bodies.get(id); if (!r) return
    const b = r.body, l = b.getLocalPoint(new Vec2(x, y)), A = shapeArea(r.doc.shape), pos = b.getPosition(), ang = b.getAngle()
    const conv = decompose(outline(r.doc.shape), 12), n = Math.max(2, Math.min(14, Math.round(5 + 5 * Math.sqrt(A)))), parts: BodyDoc[] = []
    const c = Math.cos(ang), s = Math.sin(ang)
    for (const cv of conv) for (const p of shatter(cv, l, Math.max(2, Math.ceil(n / conv.length)), this.rnd)) {
      const g = centroid(p), wx = pos.x + c * g.x - s * g.y, wy = pos.y + s * g.x + c * g.y, v = b.getLinearVelocityFromWorldPoint(new Vec2(wx, wy)), ar = Math.abs(area(p))
      parts.push({ ...r.doc, id: `${id}~${++this.spawnSeq}`, name: r.doc.name + ' 碎片', shape: { kind: 'poly', pts: p.map(q => ({ x: q.x - g.x, y: q.y - g.y })) }, x: wx, y: wy, a: ang, vx: v.x, vy: v.y, w: b.getAngularVelocity(), fixed: false, breakable: ar > A * 0.2 && ar > 0.02 })
    }
    if (parts.length < 2) return
    this.removeBody(id); parts.forEach(p => this.addBody(p)); this.events.push({ type: 'shatter', id, parts })
  }
  setCollide(id: string, on: boolean) { const r = this.bodies.get(id); if (!r || r.doc.collide === on) return; r.doc = { ...r.doc, collide: on }; const q = this.filter(r.doc); for (let f = r.body.getFixtureList(); f; f = f.getNext()) f.setFilterData({ groupIndex: q.filterGroupIndex, categoryBits: q.filterCategoryBits, maskBits: q.filterMaskBits }) }
  spawn(d: BodyDoc) { this.addBody(d); this.events.push({ type: 'spawn', body: d }) }
  despawn(id: string) { if (this.bodies.has(id)) { this.removeBody(id); this.events.push({ type: 'remove', id }) } }
  newId(p: string) { return `${p}~${++this.spawnSeq}` }

  private forces(dt: number) {
    const rho = this.doc.settings.airDensity, depth = this.doc.settings.depth
    if (rho > 0) for (const r of this.bodies.values()) {
      const b = r.body; if (!b.isDynamic() || !b.isAwake() || r.doc.drag <= 0) { r.dragF = 0; continue }
      const v = b.getLinearVelocity(), sp = Math.hypot(v.x, v.y); if (sp < 0.05) { r.dragF = 0; continue }
      let w: number
      if (r.doc.shape.kind === 'circle') w = 2 * r.doc.shape.r
      else { // 迎风投影宽度
        const a = b.getAngle(), c = Math.cos(a), s = Math.sin(a), nx = -v.y / sp, ny = v.x / sp, lx = c * nx + s * ny, ly = -s * nx + c * ny; let lo = 1e9, hi = -1e9
        for (const p of r.hull) { const q = p.x * lx + p.y * ly; if (q < lo) lo = q; if (q > hi) hi = q } w = hi - lo
      }
      let k = 0.5 * rho * r.doc.drag * w * depth * sp; k = k / (1 + k * dt / b.getMass())
      r.dragF = k * sp; b.applyForceToCenter(new Vec2(-k * v.x, -k * v.y), false)
      const om = b.getAngularVelocity(); if (om && !r.doc.noRotate) { const R = w / 2, kt = 0.5 * rho * r.doc.drag * depth * R ** 4 * Math.abs(om) * 0.25; b.applyTorque(-om * kt / (1 + kt * dt / b.getInertia()), false) }
    }
    for (const [id, r] of this.joints) {
      const d = r.doc
      if (d.type === 'spring' && r.enabled) {
        const A = d.a ? this.bodies.get(d.a)!.body : this.ground, B = this.bodies.get(d.b)!.body
        const pa = A.getWorldPoint(new Vec2(d.la.x, d.la.y)), pb = B.getWorldPoint(new Vec2(d.lb.x, d.lb.y)); let ux = pb.x - pa.x, uy = pb.y - pa.y; const L = Math.hypot(ux, uy); if (L < 1e-6) continue; ux /= L; uy /= L
        const va = A.getLinearVelocityFromWorldPoint(pa), vb = B.getLinearVelocityFromWorldPoint(pb), rv = (vb.x - va.x) * ux + (vb.y - va.y) * uy
        const im = (q: Body, p: Vec2) => { if (!q.isDynamic()) return 0; const c = q.getWorldCenter(), cr = (p.x - c.x) * uy - (p.y - c.y) * ux, I = q.getInertia() - q.getMass() * q.getLocalCenter().lengthSquared(); return 1 / q.getMass() + (I > 0 && !q.isFixedRotation() ? cr * cr / I : 0) }
        const m = im(A, pa) + im(B, pb); if (!m) continue
        let k = d.k ?? 100, c = d.c ?? 0; const stiff = k * m * dt * dt
        let f: number
        if (stiff > 0.25 || c * m * dt > 0.5) { const g = 1 / (1 + c * m * dt + stiff); f = -(k * (L - (d.rest ?? 1)) + (c + k * dt) * rv) * g } else f = -k * (L - (d.rest ?? 1)) - c * rv
        r.fx = f * ux; r.fy = f * uy
        if (Math.abs(f) > 1e-3) { const wake = Math.abs(rv) > 0.02 || Math.abs(f) * m > 0.02; B.applyForce(new Vec2(f * ux, f * uy), pb, wake); A.applyForce(new Vec2(-f * ux, -f * uy), pa, wake) }
        if (d.breakable && Math.abs(f) > (d.maxForce ?? 1e9)) { this.removeJoint(id); this.events.push({ type: 'joint-break', id, force: Math.abs(f) }) }
        continue
      }
      // 电机：按加速度限制逼近目标转速
      const j = r.joint as any; if (!j) continue
      if (d.motor || r.brake || r.cmd !== undefined || d.bearing) {
        const m = d.motor, on = (m?.on || r.cmd !== undefined) && !r.brake, lin = d.type === 'prismatic'
        const unit = lin ? 1 : Math.PI / 30, tgt = on ? (r.cmd ?? (m ? m.speed * (lin ? m.dir : -m.dir) : 0)) * unit : 0
        const acc = (m?.accel ?? 0) * unit
        if (!on) r.cur = 0; else r.cur = acc > 0 ? r.cur + Math.max(-acc * dt, Math.min(acc * dt, tgt - r.cur)) : tgt
        const tq = r.brake ? Math.max(m?.torque ?? 0, 1) * 4 : on ? r.torqueCmd ?? m?.torque ?? 50 : d.bearing ?? 0
        if (j.enableMotor) {
          j.enableMotor(on || !!r.brake || !!d.bearing); j.setMotorSpeed(r.cur); if (j.setMaxMotorTorque) j.setMaxMotorTorque(tq); else j.setMaxMotorForce(tq)
          if (on && Math.abs(tgt) > 1e-6) { j.getBodyB().setAwake(true); j.getBodyA().setAwake(true) }
        }
      }
      if (d.type === 'hydraulic') { const c = d.cyl!, u = r.cmd ?? c.target, L = c.lo + (c.hi - c.lo) * Math.max(0, Math.min(1, u)); if (Math.abs(j.target - L) > 1e-6) { j.getBodyA().setAwake(true); j.getBodyB().setAwake(true) } j.target = L; j.speed = c.speed; j.force = c.force }
    }
  }
  step() { this.before(); this.fluid.step(this.dt); this.after() }
  private before() { this.logic.step(this.dt); this.forces(this.dt) }
  /** 流体在 GPU 上计算的步进；计算次序与 step 相同，只是需要等待显卡返回冲量 */
  async stepGpu(g: GpuFluid, first: boolean, last: boolean) { this.before(); const F = this.fluid; if (first) F.drain(); F.emit(this.dt); const up = first && F.dirty; F.dirty = false; await g.step(F, this.dt, up, last); F.ms = g.ms; this.after() }
  private after() {
    const s = this.doc.settings, dt = this.dt
    this.settle(dt)
    this.belts = false; for (const r of this.bodies.values()) if (r.doc.surface) { this.belts = true; break }
    this.world.step(dt, Math.max(1, Math.round(s.velIter * this.iterScale), this.settler.minIter), Math.max(1, Math.round(s.posIter * this.iterScale)))
    this.t += dt; this.steps++
    const inv = 1 / dt
    for (const r of this.bodies.values()) { const v = r.body.getLinearVelocity(), w = r.body.getAngularVelocity(); r.ax = (v.x - r.lvx) * inv; r.ay = (v.y - r.lvy) * inv; r.al = (w - r.lw) * inv; r.lvx = v.x; r.lvy = v.y; r.lw = w }
    for (const [id, r] of this.joints) {
      if (!r.joint) continue
      const f = r.joint.getReactionForce(inv); r.fx = f.x; r.fy = f.y; r.torque = r.joint.getReactionTorque(inv)
      const d = r.doc; if (!d.breakable || this.steps < 3) continue
      const F = Math.hypot(f.x, f.y)
      if ((d.maxForce && F > d.maxForce) || (d.maxTorque && Math.abs(r.torque) > d.maxTorque)) { this.removeJoint(id); this.events.push({ type: 'joint-break', id, force: F }) }
    }
    if (this.smash.size) { for (const [id, h] of [...this.smash].slice(0, 6)) this.doShatter(id, h.x, h.y); this.smash.clear() }
    if (this.steps % 30 === 0) for (const [id, r] of [...this.bodies]) { const p = r.body.getPosition(); if (!Number.isFinite(p.x + p.y) || Math.abs(p.x) > 5000 || p.y < -500 || p.y > 5000) this.despawn(id) }
    if (this.probes.length) this.record()
    if (this.steps % 4 === 0) this.hits = 0
  }
  private settle(dt: number) {
    if (this.bodies.size <= PILE) { this.settler.minIter = 0; return }
    const tied = new Set<string>(); for (const { doc: d } of this.joints.values()) { if (d.a) tied.add(d.a); tied.add(d.b) }
    // 逻辑元件和流体随时可能对物体施力，有它们时只提高迭代，不强制休眠
    const can = !this.grabJ && !this.fluid.n && !this.doc.logic.nodes.length
    this.settler.update(function* (this: SimWorld) { for (const r of this.bodies.values()) yield r.body }.call(this), dt, can, b => tied.has(b.getUserData() as string))
  }
  contactForce(r: RB) {
    let fx = 0, fy = 0, n = 0; const inv = 1 / this.dt
    for (let ce = r.body.getContactList(); ce; ce = ce.next) {
      const c = ce.contact; if (!c.isTouching()) continue
      const wm = c.getWorldManifold(null) as any, m = c.getManifold() as any; if (!wm) continue
      const sg = c.getFixtureB().getBody() === r.body ? 1 : -1
      for (let i = 0; i < m.pointCount; i++) { const ni = m.points[i].normalImpulse, ti = m.points[i].tangentImpulse; fx += sg * (wm.normal.x * ni + wm.normal.y * ti) * inv; fy += sg * (wm.normal.y * ni - wm.normal.x * ti) * inv; if (ni > 0) n++ }
    }
    return { fx, fy, n }
  }
  /** 系统总能量（动能 + 重力势能 + 弹性势能） */
  energy() {
    let e = 0; const g = this.gvec()
    for (const r of this.bodies.values()) if (r.body.isDynamic()) { const b = r.body, v = b.getLinearVelocity(), c = b.getWorldCenter(); e += 0.5 * b.getMass() * v.lengthSquared() + 0.5 * this.inertia(r) * b.getAngularVelocity() ** 2 - b.getMass() * (g.x * c.x + g.y * c.y) }
    for (const r of this.joints.values()) if (r.doc.type === 'spring') e += this.springE(r)
    return e
  }
  private springE(r: RJ) { const d = r.doc, A = d.a ? this.bodies.get(d.a)?.body : this.ground, B = this.bodies.get(d.b)?.body; if (!A || !B) return 0; const p = A.getWorldPoint(new Vec2(d.la.x, d.la.y)), q = B.getWorldPoint(new Vec2(d.lb.x, d.lb.y)); return 0.5 * (d.k ?? 0) * (Math.hypot(p.x - q.x, p.y - q.y) - (d.rest ?? 0)) ** 2 }
  inertia(r: RB) { const b = r.body; return b.isDynamic() ? Math.max(0, b.getInertia() - b.getMass() * b.getLocalCenter().lengthSquared()) : 0 }
  private record() {
    const g = this.gvec()
    for (let i = 0; i < this.probes.length; i++) {
      const r = this.bodies.get(this.probes[i]); if (!r) continue
      const b = r.body, p = b.getWorldCenter(), v = b.getLinearVelocity(), m = b.getMass(), w = b.getAngularVelocity(), c = this.contactForce(r)
      let jx = 0, jy = 0, ep = 0
      for (const j of this.joints.values()) { if (j.doc.b === r.doc.id) { jx += j.fx; jy += j.fy } else if (j.doc.a === r.doc.id) { jx -= j.fx; jy -= j.fy } else continue; if (j.doc.type === 'spring') ep += this.springE(j) }
      this.samples.push([i, this.t, p.x, p.y, v.x, v.y, r.ax, r.ay, b.getAngle(), w, r.al, 0.5 * m * v.lengthSquared() + 0.5 * this.inertia(r) * w * w, -m * (g.x * p.x + g.y * p.y), m * v.x, m * v.y, m * Math.hypot(r.ax, r.ay), Math.hypot(c.fx, c.fy), Math.hypot(jx, jy), r.dragF, ep])
    }
  }
  poses(): Float32Array {
    const out = new Float32Array(this.order.length * STRIDE); let k = 0
    for (const id of this.order) { const r = this.bodies.get(id)!, p = r.body.getPosition(), v = r.body.getLinearVelocity(); out[k] = p.x; out[k + 1] = p.y; out[k + 2] = r.body.getAngle(); out[k + 3] = v.x; out[k + 4] = v.y; out[k + 5] = r.body.getAngularVelocity(); out[k + 6] = r.ax; out[k + 7] = r.ay; k += STRIDE }
    return out
  }
  contacts(max = 400): Float32Array {
    const a: number[] = [], inv = 1 / this.dt
    for (let c = this.world.getContactList(); c && a.length < max * 5; c = c.getNext()) { if (!c.isTouching()) continue; const wm = c.getWorldManifold(null) as any, m = c.getManifold() as any; if (wm) for (let i = 0; i < m.pointCount; i++) a.push(wm.points[i].x, wm.points[i].y, wm.normal.x, wm.normal.y, m.points[i].normalImpulse * inv) }
    return new Float32Array(a)
  }
  jointForces() { const o: Record<string, [number, number, number]> = {}; for (const [id, r] of this.joints) o[id] = [r.fx, r.fy, r.torque]; return o }
  jointAngle(id: string) { const r = this.joints.get(id), j = r?.joint as any; if (!r) return 0; if (j?.getJointAngle && r.doc.type === 'revolute') return j.getJointAngle(); if (j?.getJointTranslation) return j.getJointTranslation(); if (j?.length) return j.length(); const A = r.doc.a ? this.bodies.get(r.doc.a)?.body.getAngle() ?? 0 : 0; return (this.bodies.get(r.doc.b)?.body.getAngle() ?? 0) - A - r.doc.ref }
  jointSpeed(id: string) { const r = this.joints.get(id), j = r?.joint as any; if (!r) return 0; if (r.doc.type === 'prismatic') return j?.getJointSpeed() ?? 0; return (this.bodies.get(r.doc.b)?.body.getAngularVelocity() ?? 0) - (r.doc.a ? this.bodies.get(r.doc.a)?.body.getAngularVelocity() ?? 0 : 0) }
}
