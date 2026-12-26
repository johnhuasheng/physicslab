/** SimClient：渲染线程侧的仿真代理。持有实时状态（不进 React），由渲染循环驱动。 */
import type { BodyDoc, JointDoc, SceneDoc } from '../core/model'
import { customMaterials } from '../core/materials'
import { SimHost, type Msg, type Snap, type Want } from '../core/sim/host'
import { STRIDE, type Patch, type SimEvent } from '../core/sim/world'
import SimWorker from '../core/sim/sim.worker?worker&inline'

export interface Pose { x: number; y: number; a: number; vx: number; vy: number; w: number; ax: number; ay: number }
export interface Frame { t: number; order: string[]; poses: Float32Array }
const MAX_FRAMES = 3600, MAX_SAMPLES = 24000

class SimClient {
  private worker: Worker | null = null; private host: SimHost | null = null; private busy = false; private gen = 0; private busySince = 0
  /** 世界已从初始状态推进过 */
  active = false; running = false; mode: 'worker' | 'main' = 'worker'
  snap: Snap | null = null; order: string[] = []; index = new Map<string, number>()
  /** 运行时存在的物体（含碎片、生成物） */
  bodies = new Map<string, BodyDoc>(); joints = new Map<string, JointDoc>(); topo = 0
  frames: Frame[] = []; scrub: Frame | null = null
  series = new Map<string, number[][]>(); probes: string[] = []; scopes = new Map<string, number[][]>()
  events: ((e: SimEvent) => void)[] = []; onSnap: (() => void)[] = []; onError: (m: string) => void = () => {}
  want: Want = { contacts: false, auto: true }; keys = new Set<string>()
  brokenJoints = 0; shattered = 0

  constructor() {
    try {
      this.worker = new SimWorker()
      this.worker.onmessage = e => { this.busy = false; if (e.data.error) this.onError(e.data.error); else this.recv(e.data) }
      this.worker.onerror = () => this.fallback()
    } catch { this.fallback() }
  }
  private fallback() { this.worker?.terminate(); this.worker = null; this.host = new SimHost(); this.mode = 'main'; this.busy = false; if (this.lastDoc && this.active) { this.active = false; this.running = false } }
  private lastDoc: SceneDoc | null = null
  private send(m: Msg) { if (this.worker) this.worker.postMessage(m); else { try { const s = this.host!.handle(m); if (s) { this.busy = false; this.recv(s) } } catch (e) { this.busy = false; this.onError((e as Error).message) } } }

  load(doc: SceneDoc) {
    this.lastDoc = doc; this.gen++; this.send({ t: 'load', doc, mats: customMaterials() }); this.send({ t: 'probe', ids: this.probes })
    this.active = true; this.snap = null; this.order = []; this.index.clear(); this.frames = []; this.scrub = null; this.brokenJoints = 0; this.shattered = 0
    this.bodies = new Map(doc.bodies.map(b => [b.id, b])); this.joints = new Map(doc.joints.map(j => [j.id, j])); this.topo++; this.busy = false
    for (const k of this.series.keys()) this.series.set(k, []); this.scopes.clear()
  }
  reset() { this.active = false; this.running = false; this.snap = null; this.scrub = null; this.order = []; this.index.clear(); this.gen++; this.topo++ }
  tick(dt: number) {
    if (!this.running) return
    if (this.busy) { if (performance.now() - this.busySince > 5000) this.busy = false; return }
    this.busy = true; this.busySince = performance.now(); this.send({ t: 'tick', dt, want: this.want })
  }
  step(n = 1) { this.send({ t: 'step', n, want: this.want }) }
  patch(p: Patch) {
    if (!this.active) return
    for (const b of p.bodies ?? []) this.bodies.set(b.id, b); for (const j of p.joints ?? []) this.joints.set(j.id, j)
    p.delBodies?.forEach(i => this.bodies.delete(i)); p.delJoints?.forEach(i => this.joints.delete(i)); this.topo++
    this.send({ t: 'patch', patch: p, mats: customMaterials() })
  }
  /** 本次运行是否用鼠标拖动过物体（挑战验收使用） */
  grabbed = false
  grab(id: string, x: number, y: number) { this.grabbed = true; this.send({ t: 'grab', id, x, y }) }
  grabMove(x: number, y: number) { this.send({ t: 'gmove', x, y }) }
  release() { this.send({ t: 'gend' }) }
  teleport(l: { id: string; x: number; y: number; a: number }[]) { this.send({ t: 'teleport', list: l }) }
  setUI(id: string, v: number) { this.send({ t: 'ui', id, v }) }
  key(k: string, down: boolean) { if (down === this.keys.has(k)) return; if (down) this.keys.add(k); else this.keys.delete(k); this.send({ t: 'keys', keys: [...this.keys] }) }
  probe(ids: string[]) { if (ids.join() === this.probes.join()) return; this.probes = ids; this.series = new Map(ids.map(i => [i, this.series.get(i) ?? []])); this.send({ t: 'probe', ids }) }
  /** 从时间轴某帧继续：恢复位姿与速度（不恢复约束求解器的热启动缓存） */
  resumeFrom(f: Frame) {
    this.teleport(f.order.map((id, i) => ({ id, x: f.poses[i * STRIDE], y: f.poses[i * STRIDE + 1], a: f.poses[i * STRIDE + 2], vx: f.poses[i * STRIDE + 3], vy: f.poses[i * STRIDE + 4], w: f.poses[i * STRIDE + 5] })))
    this.scrub = null
  }
  private recv(s: Snap) {
    if (!this.active) return
    if (this.snap && s.t < this.snap.t) return
    if (s.order) { this.order = s.order; this.index = new Map(s.order.map((id, i) => [id, i])) }
    if (!this.order.length && s.poses.length) return
    this.snap = s
    for (const e of s.events) {
      if (e.type === 'joint-break') { this.joints.delete(e.id); this.brokenJoints++; this.topo++ }
      else if (e.type === 'shatter') { this.bodies.delete(e.id); e.parts.forEach(p => this.bodies.set(p.id, p)); this.dropJoints(e.id); this.shattered++; this.topo++ }
      else if (e.type === 'spawn') { this.bodies.set(e.body.id, e.body); this.topo++ }
      else if (e.type === 'remove') { this.bodies.delete(e.id); this.dropJoints(e.id); this.topo++ }
      else if (e.type === 'error') this.onError(e.msg)
      this.events.forEach(f => f(e))
    }
    for (const q of s.samples) { const id = s.probes[q[0]], a = this.series.get(id); if (a) { a.push(q.slice(1)); if (a.length > MAX_SAMPLES) a.splice(0, MAX_SAMPLES / 4) } }
    for (const [id, rows] of Object.entries(s.scope)) { const a = this.scopes.get(id) ?? []; for (const r of rows) a.push(r); if (a.length > 6000) a.splice(0, 1500); this.scopes.set(id, a) }
    const last = this.frames[this.frames.length - 1]
    if (!last || s.t - last.t > 1 / 31) { this.frames.push({ t: s.t, order: this.order, poses: s.poses }); if (this.frames.length > MAX_FRAMES || s.poses.length * this.frames.length > 4e7) this.frames.shift() }
    this.onSnap.forEach(f => f())
  }
  private dropJoints(id: string) { for (const [k, j] of this.joints) if (j.a === id || j.b === id) this.joints.delete(k) }
  pose(id: string): Pose | null {
    const f = this.scrub, order = f?.order; const i = order ? order.indexOf(id) : this.index.get(id), P = f?.poses ?? this.snap?.poses
    if (!P || i === undefined || i < 0) { const b = this.bodies.get(id); return b ? { ...b, ax: 0, ay: 0 } : null }
    const k = i * STRIDE; return { x: P[k], y: P[k + 1], a: P[k + 2], vx: P[k + 3], vy: P[k + 4], w: P[k + 5], ax: P[k + 6], ay: P[k + 7] }
  }
}
export const sim = new SimClient()
