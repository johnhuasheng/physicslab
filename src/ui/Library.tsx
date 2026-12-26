import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, RotateCcw, X } from 'lucide-react'
import { useLab } from '../state/store'
import { sim } from '../state/sim'
import { stage } from '../render/stage'
import type { SceneDoc } from '../core/model'
import { outline } from '../core/geometry/shape'
import { material } from '../core/materials'
import { EXAMPLES, defaults, type Ctx, type Example } from '../content/examples'
import { Dialog, Num, Slide, useTick } from './bits'

/** 当前示例的参数值（换示例时重置） */
let params: Record<string, number> = {}
const NODBG = { colliders: false, com: false, vel: false, acc: false, force: false, contacts: false, trail: false, joints: false }
/** 液面高度：左侧水槽按一个粒子宽分列，取各列最高粒子的中位数，避免飞溅粒子把液面读高 */
export const surface = (q: { n: number; p: Float32Array } | null | undefined, r: number) => { if (!q) return NaN; const m = new Map<number, number>(); for (let i = 0; i < q.n; i++) if (q.p[i * 2] < -0.2) { const c = Math.floor(q.p[i * 2] / (2 * r)); if (q.p[i * 2 + 1] > (m.get(c) ?? -Infinity)) m.set(c, q.p[i * 2 + 1]) } const y = [...m.values()].sort((a, b) => a - b); return (y[y.length >> 1] ?? NaN) + r }
export function openExample(e: Example, p = defaults(e), keepView = false) {
  const s = useLab.getState(); params = p
  if (e.lab) { s.set({ mode: e.lab.mode, preset: e.lab.preset, dialog: null, example: e.id, challenge: null }); return }
  const d = e.build!(p), run = keepView && s.running; s.loadDoc(d)
  const ids = (e.watch ?? []).map(n => d.bodies.find(b => b.name === n)?.id).filter(Boolean) as string[]
  s.set({ mode: 'mech', dialog: null, example: e.id, challenge: null, plot: e.plot ?? 'vel', dbg: { ...NODBG, ...e.dbg }, bottomTab: 'chart', follow: true, track: FOLLOW.includes(e.id) ? ids[0] : null })
  sim.probe(ids); peak = 0; if (!keepView) requestAnimationFrame(() => { const g = stage.current; if (!g) return; g.fit(); const b = FOLLOW.includes(e.id) && d.bodies.find(b => b.id === ids[0]); if (b) g.view = { x: b.x + 2, y: b.y + 1.2, zoom: Math.min(g.W / 13, g.H / 6) } }); if (run) s.play()
}
export function Thumb({ d }: { d: SceneDoc }) {
  const p = useMemo(() => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const q = d.bodies.map(b => { const c = Math.cos(b.a), s = Math.sin(b.a), o = outline(b.shape).map(p => [b.x + c * p.x - s * p.y, b.y + s * p.x + c * p.y]); for (const [x, y] of o) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } return { id: b.id, d: o.map((v, i) => (i ? 'L' : 'M') + v[0].toFixed(2) + ' ' + (-v[1]).toFixed(2)).join('') + 'Z', f: b.color ?? material(b.material).color } }); const w = Math.min(x1 - x0, 22); return { q, vb: `${x0 - 0.3} ${-y1 - 0.3} ${w + 0.6} ${y1 - y0 + 0.6}`, sw: Math.max(w / 180, (y1 - y0) / 92) } }, [d])
  return <svg viewBox={p.vb} aria-hidden>{p.q.map(b => <path key={b.id} d={b.d} fill={b.f} stroke="var(--ink)" strokeWidth={p.sw} strokeLinejoin="round" />)}</svg>
}
const LabThumb = ({ k }: { k: string }) => <svg viewBox="0 0 178 92" aria-hidden fill="none" strokeWidth="2">{k === '29' ? <><path d="M20 60 78 48" stroke="var(--ink)" /><path d="m62 72 27-48 27 48z" stroke="var(--ink)" fill="var(--soft)" />{['#d1432f', '#d98324', '#c9b52b', '#3f9a53', '#2e7fc0', '#6a4bb5'].map((c, i) => <path key={c} d={`M101 48 166 ${52 + i * 6}`} stroke={c} />)}</> : k === '28' ? <><path d="M14 20H150V70H60" stroke="#d1432f" /><path d="m142 12 16 16M142 78l16-16" stroke="var(--ink)" strokeWidth="4" /><path d="M96 34v52" stroke="var(--dim)" strokeWidth="6" /></> : <><path d="M10 80H168" stroke="var(--ink)" /><rect x="70" y="34" width="38" height="14" rx="3" stroke="var(--ink)" fill="var(--soft)" /><path d="m74 48-10 16 6 15M104 48l12 14-4 17" stroke="var(--acc)" strokeWidth="5" strokeLinecap="round" /></>}</svg>
/** 行驶类示例由镜头跟随主物体 */
const FOLLOW = ['17', '18', '19', '20', '22', '32']
const thumbs = new Map<string, SceneDoc>()
export function LibraryDlg({ close }: { close: () => void }) {
  const cats = ['全部', ...new Set(EXAMPLES.map(e => e.cat))], [c, setC] = useState('全部')
  return <Dialog title="示例场景" onClose={close}><div className="btns" style={{ margin: '0 0 12px' }}>{cats.map(k => <button key={k} className="btn" aria-pressed={c === k} onClick={() => setC(k)}>{k}</button>)}</div>
    <div className="cards">{EXAMPLES.filter(e => c === '全部' || e.cat === c).map(e => { if (e.build && !thumbs.has(e.id)) thumbs.set(e.id, e.build(defaults(e))); return <button key={e.id} className="card" data-ex={e.id} onClick={() => openExample(e)}>{e.build ? <Thumb d={thumbs.get(e.id)!} /> : <LabThumb k={e.id} />}<div><b>{e.name}</b><small>{e.intro}</small></div></button> })}</div></Dialog>
}
let peak = 0
export function liveCtx(p: Record<string, number>): Ctx {
  const doc = useLab.getState().doc, id = (n: string) => doc.bodies.find(b => b.name === n)?.id
  return {
    t: sim.snap?.t ?? 0, p, body: n => { const i = id(n); return i && (!sim.active || sim.bodies.has(i)) ? sim.pose(i) ?? doc.bodies.find(b => b.id === i)! : null },
    node: (l, i = 0) => { const n = doc.logic.nodes.find(q => q.p.label === l); return n ? sim.snap?.values[n.id]?.[i] ?? 0 : 0 }, series: n => sim.series.get(id(n) ?? '') ?? [],
    count: f => [...sim.bodies.values()].filter(b => f(b.name)).length, broken: sim.brokenJoints, energy: sim.snap?.energy ?? 0, jspeed: () => 0,
    jforceMax: () => peak, fluidTop: () => surface(sim.snap?.fluid, useLab.getState().doc.fluid.radius), fluid: sim.snap?.fluid?.n ?? 0,
  }
}
sim.onSnap.push(() => { const s = sim.snap!; if (s.t < 0.05) peak = 0; for (const k in s.jf) peak = Math.max(peak, Math.hypot(s.jf[k][0], s.jf[k][1])) })
/** 宽屏时说明停靠在右侧面板，不遮挡画布 */
export const wide = () => innerWidth > 900
export function ExampleCard({ dock }: { dock?: boolean }) {
  const id = useLab(s => s.example), running = useLab(s => s.running), e = EXAMPLES.find(q => q.id === id), [p, setP] = useState(params), [open, setOpen] = useState(true), h = useRef(0); useTick(150)
  useEffect(() => { setP(params); setOpen(true) }, [id])
  useEffect(() => { if (running && innerWidth <= 900) setOpen(false) }, [running])
  if (!e || e.lab) return null
  const put = (q: Record<string, number>) => { setP(q); params = q; clearTimeout(h.current); h.current = window.setTimeout(() => openExample(e, q, true), 160) }
  return <section className={dock ? 'sec dock' : 'info'} aria-label="示例说明"><h3>{e.name}<span style={{ flex: 1 }} /><button className="ib" title={open ? '收起说明' : '展开说明'} onClick={() => setOpen(!open)}>{open ? <ChevronDown size={16} /> : <ChevronUp size={16} />}</button><button className="ib" title="关闭说明，保留场景" onClick={() => useLab.setState({ example: null })}><X size={16} /></button></h3>
    <div className="kv2">{e.data?.(liveCtx(p)).map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
    {open && <><p>{e.intro}</p><p className="note">{e.principle}</p>{e.keys && <p className="note">{e.keys}</p>}
      {e.params && <>{e.params.map(q => <div className="row p3" key={q.k}><label>{q.label}</label><Slide v={p[q.k] ?? q.v} min={q.min} max={q.max} step={q.step} on={v => put({ ...p, [q.k]: v })} /><Num v={p[q.k] ?? q.v} unit={q.unit} min={q.min} max={q.max} step={q.step} on={v => put({ ...p, [q.k]: v })} /></div>)}<div className="btns"><button className="btn" onClick={() => put(defaults(e))}><RotateCcw size={14} />恢复原始示例</button></div><p className="note">调整参数会按新数值重建场景。也可以直接用工具自由修改。</p></>}</>}</section>
}
