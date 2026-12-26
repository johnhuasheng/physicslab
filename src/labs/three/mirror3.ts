/** 物理线程状态在界面线程的只读镜像 */
import { Kin3, type Body3, type Doc3, type Joint3, type Pose3 } from './kin3'
import type { Cmd, Snap3 } from './host3'
const S = 13
export class Mirror3 extends Kin3 {
  m = new Map<string, { d: Body3; b: Pose3; i: number }>(); j = new Map<string, { d: Joint3 }>(); P: Float32Array; mag: boolean; steps = 0; /** 逻辑节点实时值 */ lv: Record<string, number[]> = {}; scopes = new Map<string, number[][]>()
  constructor(public doc: Doc3, public gen: number, private post: (c: Cmd) => void) { super(); this.P = new Float32Array(doc.bodies.length * S); doc.bodies.forEach((b, i) => { this.P.set([...b.p, 0, 0, 0, 1, ...(b.v ?? [0, 0, 0]), ...(b.w ?? [0, 0, 0])], i * S); this.put(b, i) }); for (const d of doc.joints) if (this.m.has(d.b) && (!d.a || this.m.has(d.a))) this.j.set(d.id, { d }); this.mag = !!doc.magnets?.[0]?.on; this.version = 1 }
  private put(d: Body3, i: number) { const e = { d, i, b: null as unknown as Pose3 }, v = (o: number) => { const k = e.i * S + o, P = this.P; return { x: P[k], y: P[k + 1], z: P[k + 2] } }; e.b = { translation: () => v(0), rotation: () => ({ ...v(3), w: this.P[e.i * S + 6] }), linvel: () => v(7), angvel: () => v(10) }; this.m.set(d.id, e) }
  /** 运行中加入新物体 */
  add(b: Body3) { this.post({ k: 'add', b }) }
  apply(s: Snap3) { this.P = s.P; this.t = s.t; this.broken = s.broken; this.cut = s.cut; this.mag = s.mag; this.steps += s.steps; this.lv = s.lv ?? {}; for (const [k, r] of Object.entries(s.sc ?? {})) { const a = this.scopes.get(k) ?? []; a.push(...r); if (a.length > 6000) a.splice(0, 1500); this.scopes.set(k, a) } if (s.ids) { const o = this.m; this.m = new Map(); const nw = new Map(s.add!.map(b => [b.id, b])); s.ids.forEach((id, i) => { const e = o.get(id); if (e) { e.i = i; this.m.set(id, e) } else this.put(nw.get(id)!, i) }); const a = new Set(s.js); for (const k of [...this.j.keys()]) if (!a.has(k)) this.j.delete(k); this.version++ } this.jf.clear(); let i = 0; for (const k of this.j.keys()) { const f = s.jf[i++]; if (f === f) this.jf.set(k, f) } }
}
