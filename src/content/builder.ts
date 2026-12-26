import { emptyScene, uid, type BodyDoc, type JointDoc, type P, type SceneDoc, type Settings, type Shape } from '../core/model'
import { material } from '../core/materials'
import { polyShape } from '../core/geometry/shape'
import { meshAngle } from '../core/geometry/gear'
import { toLocal } from '../core/geometry/poly'
type BO = Partial<BodyDoc> & { mat?: string }
const A20 = 20 * Math.PI / 180
/** 以世界坐标搭建场景的小工具，示例、关卡与测试共用 */
export class SB {
  d: SceneDoc
  constructor(name: string, s: Partial<Settings> = {}) { this.d = emptyScene(name); this.d.settings = { ...this.d.settings, ...s } }
  body(shape: Shape, x: number, y: number, o: BO = {}): BodyDoc {
    const { mat = 'wood', ...r } = o, m = material(mat); const b: BodyDoc = { id: uid('b'), name: '物体', shape, x, y, a: 0, vx: 0, vy: 0, w: 0, material: mat, density: m.density, friction: m.friction, restitution: m.restitution, toughness: m.toughness, breakable: false, drag: shape.kind === 'circle' ? 0.47 : 1.05, fixed: false, collide: true, layer: 'L1', ...r }
    this.d.bodies.push(b); return b
  }
  circle(x: number, y: number, r: number, o: BO = {}) { return this.body({ kind: 'circle', r }, x, y, { mat: 'steel', name: '球', ...o }) }
  box(x: number, y: number, w: number, h: number, o: BO = {}) { return this.body({ kind: 'box', w, h }, x, y, { name: '板', ...o }) }
  /** 两点之间的杆 */
  bar(a: P, b: P, t: number, o: BO = {}) { return this.body({ kind: 'box', w: Math.hypot(b.x - a.x, b.y - a.y) + t, h: t }, (a.x + b.x) / 2, (a.y + b.y) / 2, { a: Math.atan2(b.y - a.y, b.x - a.x), name: '杆', mat: 'steel', ...o }) }
  poly(p: P[], o: BO = {}) { const s = polyShape(p)!; return this.body(s.shape, s.x, s.y, { name: '多边形', ...o }) }
  path(p: P[], thick: number, o: BO = {}) { const c = { x: p.reduce((s, q) => s + q.x, 0) / p.length, y: p.reduce((s, q) => s + q.y, 0) / p.length }; return this.body({ kind: 'path', pts: p.map(q => ({ x: q.x - c.x, y: q.y - c.y })), thick }, c.x, c.y, { name: '轨道', fixed: true, ...o }) }
  joint(type: JointDoc['type'], a: BodyDoc | null, b: BodyDoc, pa: P, pb: P, o: Partial<JointDoc> = {}): JointDoc {
    const j: JointDoc = { id: uid('j'), type, a: a?.id ?? null, b: b.id, la: a ? toLocal(a, pa) : pa, lb: toLocal(b, pb), ref: b.a - (a?.a ?? 0), ...o }; this.d.joints.push(j); return j
  }
  pin(a: BodyDoc | null, b: BodyDoc, x = b.x, y = b.y, o: Partial<JointDoc> = {}) { return this.joint('revolute', a, b, { x, y }, { x, y }, o) }
  motor(a: BodyDoc | null, b: BodyDoc, rpm: number, torque: number, o: Partial<JointDoc> & { accel?: number; x?: number; y?: number } = {}) { const { accel = 0, x = b.x, y = b.y, ...r } = o; return this.pin(a, b, x, y, { motor: { on: true, speed: Math.abs(rpm), torque, dir: rpm >= 0 ? 1 : -1, accel }, ...r }) }
  weld(a: BodyDoc | null, b: BodyDoc, x: number, y: number, o: Partial<JointDoc> = {}) { return this.joint('weld', a, b, { x, y }, { x, y }, o) }
  slide(a: BodyDoc | null, b: BodyDoc, axis: P, o: Partial<JointDoc> = {}) { return this.joint('prismatic', a, b, { x: b.x, y: b.y }, { x: b.x, y: b.y }, { axis, ...o }) }
  spring(a: BodyDoc | null, pa: P, b: BodyDoc, pb: P, k: number, c = 0, rest = Math.hypot(pa.x - pb.x, pa.y - pb.y), o: Partial<JointDoc> = {}) { return this.joint('spring', a, b, pa, pb, { k, c, rest, ...o }) }
  rope(a: BodyDoc | null, pa: P, b: BodyDoc, pb: P, len = Math.hypot(pa.x - pb.x, pa.y - pb.y), o: Partial<JointDoc> = {}) { return this.joint('rope', a, b, pa, pb, { len, collide: true, ...o }) }
  wheel(a: BodyDoc, b: BodyDoc, k: number, c: number, o: Partial<JointDoc> = {}) { return this.joint('wheel', a, b, { x: b.x, y: b.y }, { x: b.x, y: b.y }, { axis: { x: 0, y: 1 }, k, c, ...o }) }
  gear(x: number, y: number, m: number, z: number, o: BO & { mate?: BodyDoc; contact?: boolean } = {}) { const { mate, contact = false, ...r } = o; const a = mate && mate.shape.kind === 'gear' ? meshAngle(mate, mate.a, mate.shape.teeth, { x, y }, z) : r.a ?? 0; return this.body({ kind: 'gear', module: m, teeth: z, pressure: A20, contact }, x, y, { mat: 'steel', name: `齿轮 z${z}`, friction: 0.1, collide: contact, ...r, a }) }
  /** 啮合约束：j1、j2 为两齿轮的转轴 */
  mesh(g1: BodyDoc, g2: BodyDoc, j1: JointDoc, j2: JointDoc) { return this.joint('gear', g1, g2, g1, g2, { j1: j1.id, j2: j2.id, ratio: (g2.shape as any).teeth / (g1.shape as any).teeth }) }
  belt(b1: BodyDoc, b2: BodyDoc, j1: JointDoc, j2: JointDoc, ratio: number, slip = 1e6) { return this.joint('belt', b1, b2, b1, b2, { j1: j1.id, j2: j2.id, ratio, slip }) }
  node(type: string, x: number, y: number, p: Record<string, any> = {}) { const id = uid('n'); this.d.logic.nodes.push({ id, type, x, y, p }); return id }
  wire(from: string, to: string, tp = 0, fp = 0) { this.d.logic.wires.push({ id: uid('w'), from, fp, to, tp }) }
}
