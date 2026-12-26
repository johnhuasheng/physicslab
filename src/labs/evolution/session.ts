/** 训练会话：独立于界面运行，切换到其他实验室时训练仍继续；定期写入本地存储，可暂停、恢复、导出 */
import EvoWorker from './evo.worker?worker&inline'
import { get, put } from '../../io/storage'
import { BODIES, CFG, nW, type EvoCfg, type Genome, type Seg } from './creature'
import { generation, mainPool, newRun, workerPool, type Ind, type Pool, type RunState } from './ga'
class Session {
  s: RunState = newRun(CFG, BODIES[0][2]()); running = false; prog = 0; last: Ind[] = []; threads = Math.max(1, Math.min(16, (navigator.hardwareConcurrency || 4) - 1)); stopAt = 0; loaded = false; mode = ''; private pool: Pool | null = null; private subs = new Set<() => void>(); private epoch = 0
  on(f: () => void) { this.subs.add(f); return () => { this.subs.delete(f) } }
  ping() { this.subs.forEach(f => f()) }
  async load() { if (this.loaded) return; this.loaded = true; const r = await get<RunState>('kv', 'evo'); if (r?.pop?.length && r.champs && !this.running && !this.s.gen) { this.s = { ...r, cfg: { ...CFG, ...r.cfg } }; this.ping() } }
  save() { return put('kv', 'evo', this.s) }
  reset(cfg: EvoCfg, body: Seg[]) { this.epoch++; this.running = false; this.s = newRun(cfg, body); this.last = []; this.prog = 0; this.ping() }
  pause() { this.running = false; void this.save(); this.ping() }
  setThreads(n: number) { this.threads = n; this.pool?.close(); this.pool = null; if (this.running) { this.running = false; this.epoch++; void this.start() } this.ping() }
  async start() {
    if (this.running) return; this.running = true; this.loaded = true; const ep = this.epoch; if (!this.pool) { try { this.pool = workerPool(() => new EvoWorker(), this.threads); this.mode = `${this.threads} 线程` } catch { this.pool = mainPool(); this.mode = '单线程' } } this.ping()
    while (this.running && ep === this.epoch) { this.prog = 0; const s = this.s, l = await generation(s, this.pool!, k => { this.prog = k }); if (ep !== this.epoch) return; this.last = l; if (s.gen % 10 === 0) void this.save(); if (this.stopAt && s.gen >= this.stopAt) { this.running = false } if (!this.running) void this.save(); this.ping() }
  }
}
export const session = new Session()
/** 校验并读入导出的模型或训练记录 */
export function parseImport(t: string): { run?: RunState; ind?: Ind } {
  const j = JSON.parse(t), okG = (g: Genome) => Array.isArray(g?.body) && g.body.length > 1 && g.body.length < 40 && g.body.every((s, i) => Number.isInteger(s.p) && s.p < i && [s.t, s.a, s.len, s.w, s.lo, s.hi, s.tq].every(Number.isFinite)) && g.hid > 0 && g.hid < 100 && Array.isArray(g.w) && g.w.length === nW(g.body, g.hid) && g.w.every(Number.isFinite)
  if (j.type === 'physicslab-evo-run' && Array.isArray(j.run?.pop) && j.run.pop.length && j.run.pop.every(okG) && Array.isArray(j.run.champs) && j.run.champs.every((c: Ind) => okG(c.g))) return { run: { ...j.run, cfg: { ...CFG, ...j.run.cfg } } }
  if (j.type === 'physicslab-evo-model' && okG(j.ind?.g)) return { ind: j.ind }
  throw new Error('不是有效的进化模型文件')
}
