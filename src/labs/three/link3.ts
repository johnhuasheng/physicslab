/** 界面线程一侧：物理线程的命令通道。界面从不直接修改物理世界，画面帧率不受物理耗时影响。 */
import type { Doc3 } from './kin3'
import { Mirror3 } from './mirror3'
import type { Cmd, Ctl, Rec, Snap3 } from './host3'
import ThreeWorker from './three.worker?worker&inline'
export { ThreeWorker }; export type { Mirror3 }
export class Link3 {
  sim: Mirror3 | null = null; ready = false; private w: Worker; private gen = 0; private busy = false; private owe = 0; private seen: Record<string, string> = {}
  constructor(private on: { ready(): void; snap(s: Snap3, m: Mirror3): void; fail(e: string, fatal: boolean): void }) { this.w = new ThreeWorker(); this.w.onmessage = e => { const m = e.data; if (m.ready) { this.ready = true; on.ready() } else if (m.err) { this.busy = false; on.fail(m.err, !!m.fatal) } else if (m.gen !== undefined) { this.busy = false; if (this.sim && m.gen === this.gen) { this.sim.apply(m); on.snap(m, this.sim) } } }; this.w.onerror = e => on.fail('3D 物理线程无法启动：' + (e.message || '未知原因'), true) }
  private post = (c: Cmd) => this.w.postMessage(c)
  load(doc: Doc3) { const d = structuredClone(doc); this.gen++; this.owe = 0; this.busy = false; delete this.seen.grab; delete this.seen.ui; delete this.seen.logic; this.sim = new Mirror3(d, this.gen, this.post); this.post({ k: 'load', gen: this.gen, doc: d }); return this.sim }
  /** 推进时间。上一帧还没算完时只累计，不堆积消息 */
  tick(dt: number) { this.owe = Math.min(this.owe + dt, 0.5); if (this.busy) return; this.busy = true; this.post({ k: 'tick', dt: this.owe }); this.owe = 0 }
  step() { this.post({ k: 'step' }) }
  /** 发送控制量，与上次相同的不重复发送 */
  set(c: Ctl) { const o: any = {}; let n = 0; for (const [k, v] of Object.entries(c)) { const s = JSON.stringify(v); if (this.seen[k] !== s || k === 'auto' || k === 'mag' || k === 'slider') { this.seen[k] = s; o[k] = v; n++ } } if (n) this.post({ k: 'set', ...o }) }
  dispose() { this.w.terminate(); this.sim = null }
}
export type { Rec }
