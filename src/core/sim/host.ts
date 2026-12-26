/** SimHost：接收消息、推进世界、产出快照。Worker 与主线程回退模式共用。 */
import type { SceneDoc } from '../model'
import { registerMaterial, type Material } from '../materials'
import { GpuFluid } from '../fluid/gpu'
import { SimWorld, type Patch, type SimEvent } from './world'

export type Msg =
  | { t: 'load'; doc: SceneDoc; mats: Material[] }
  | { t: 'patch'; patch: Patch; mats?: Material[] }
  | { t: 'tick'; dt: number; want: Want }
  | { t: 'step'; n: number; want: Want }
  | { t: 'grab'; id: string; x: number; y: number } | { t: 'gmove'; x: number; y: number } | { t: 'gend' }
  | { t: 'probe'; ids: string[] } | { t: 'keys'; keys: string[] } | { t: 'ui'; id: string; v: number }
  | { t: 'teleport'; list: { id: string; x: number; y: number; a: number; vx?: number; vy?: number; w?: number }[] }
export interface Want { contacts: boolean; auto: boolean; /** 流体计算设备：自动、强制显卡、处理器 */ gpu?: 'auto' | 'on' | 'off' }
export interface Snap {
  gen: number; t: number; steps: number; ver: number; order?: string[]; poses: Float32Array; contacts?: Float32Array
  jf: Record<string, [number, number, number]>; joints: number; values: Record<string, number[]>; scope: Record<string, number[][]>
  samples: number[][]; probes: string[]; events: SimEvent[]; fluid: { n: number; p: Float32Array; k: Uint8Array; drained: number; ms: number; dev: string } | null
  ms: number; rate: number; iter: number; energy: number; asleep: number; pressed: number
}
export class SimHost {
  private gpu: GpuFluid | null | undefined; private dev = 'CPU'
  w: SimWorld | null = null; private acc = 0; private ver = -1; private ms = 0; private rate = 1; private over = 0; private gen = 0
  handle(m: Msg): Snap | null {
    if (m.t === 'load') {
      m.mats.forEach(registerMaterial); const pr = this.w?.probes ?? [], k = this.w?.logic.keys
      this.w = new SimWorld(m.doc); this.w.probes = pr; if (k) this.w.logic.keys = k; this.acc = 0; this.ver = -1; this.rate = 1; this.over = 0; this.gen++; return null
    }
    const w = this.w; if (!w) return null
    switch (m.t) {
      case 'patch': m.mats?.forEach(registerMaterial); w.apply(m.patch); return null
      case 'grab': w.grab(m.id, m.x, m.y); return null
      case 'gmove': w.grabMove(m.x, m.y); return null
      case 'gend': w.release(); return null
      case 'probe': w.probes = m.ids; w.samples = []; return null
      case 'keys': w.logic.keys = new Set(m.keys); return null
      case 'ui': w.logic.ui.set(m.id, m.v); return null
      case 'teleport': w.teleport(m.list); return null
      case 'step': this.dev = 'CPU'; for (let i = 0; i < m.n; i++) w.step(); return this.snap(m.want)
      case 'tick': {
        this.dev = 'CPU'; const dt = Math.min(m.dt, 0.1), ts = w.doc.settings.timeScale; this.acc += dt * ts
        const h = w.dt, need = Math.floor(this.acc / h + 1e-9), t0 = performance.now(); let n = 0
        while (n < need) { w.step(); n++; if (performance.now() - t0 > 28) break }
        this.budget(n, need, h, performance.now() - t0, m.want)
        return this.snap(m.want)
      }
    }
    return null
  }
  private budget(n: number, need: number, h: number, el: number, want: Want) {
    const w = this.w!
    this.ms += ((n ? el / n : this.ms) - this.ms) * 0.1
    this.acc = n < need ? 0 : this.acc - n * h // 计算跟不上时丢弃欠账，仿真变慢但不失真
    if (need) this.rate += (n / need - this.rate) * 0.08
    // 动态性能调节：持续超预算时降低求解迭代，恢复后逐步回升
    if (want.auto) { this.over += n < need ? 1 : -0.2; if (this.over > 20) { w.iterScale = Math.max(0.4, w.iterScale - 0.1); this.over = 0 } else if (this.over < -20) { w.iterScale = Math.min(1, w.iterScale + 0.1); this.over = 0 } } else w.iterScale = 1
  }
  /** Worker 使用的入口：粒子足够多且显卡可用时流体改在 GPU 上计算，否则与 handle 相同 */
  async handleAsync(m: Msg): Promise<Snap | null> {
    const w = this.w, mode = (m.t === 'tick' || m.t === 'step') && m.want.gpu || 'off'
    if (!w || (m.t !== 'tick' && m.t !== 'step') || mode === 'off' || !this.useful(w, mode)) return this.handle(m)
    if (this.gpu === undefined || this.gpu?.lost) this.gpu = await GpuFluid.create()
    const g = this.gpu; if (!g || (mode === 'auto' && g.software)) return this.handle(m)
    this.dev = 'GPU'; const h = w.dt; let need = m.t === 'step' ? m.n : 0; if (m.t === 'tick') { this.acc += Math.min(m.dt, 0.1) * w.doc.settings.timeScale; need = Math.floor(this.acc / h + 1e-9) }
    const t0 = performance.now(), est = Math.max(0.2, this.ms), lim = m.t === 'step' ? need : Math.min(need, Math.max(1, Math.floor(28 / est))); let n = 0
    try { for (; n < lim; n++) await w.stepGpu(g, n === 0, n === lim - 1) } catch (e) { if (!g.lost) throw e; this.gpu = null; w.fluid.dirty = true }
    if (m.t === 'tick') this.budget(n, need, h, performance.now() - t0, m.want); return this.snap(m.want)
  }
  private useful(w: SimWorld, mode: string) { const n = w.fluid.n, f = w.doc.fluid; return mode === 'on' ? n > 0 || f.emitters.some(e => e.on) : n > (this.dev === 'GPU' ? 1000 : 1500) }
  snap(want: Want): Snap {
    const w = this.w!; const s: Snap = {
      gen: this.gen, t: w.t, steps: w.steps, ver: w.version, poses: w.poses(), jf: w.jointForces(), joints: w.joints.size, values: w.logic.values(), scope: w.logic.scope,
      samples: w.samples, probes: w.probes, events: w.events, fluid: w.fluid.n ? { ...w.fluid.snapshot(), drained: w.fluid.drained, ms: w.fluid.ms, dev: this.dev } : null,
      ms: this.ms, rate: this.rate, iter: w.iterScale, energy: w.energy(), asleep: 0, pressed: w.logic.keys.size,
    }
    if (this.ver !== w.version) { s.order = w.order.slice(); this.ver = w.version }
    if (want.contacts) s.contacts = w.contacts()
    w.samples = []; w.events = []; w.logic.scope = {}
    return s
  }
}
