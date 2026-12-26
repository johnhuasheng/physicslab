import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Lightbulb, Play, RotateCcw, Star, X } from 'lucide-react'
import { useLab } from '../state/store'
import { sim } from '../state/sim'
import { stage } from '../render/stage'
import type { SceneDoc } from '../core/model'
import { SB } from '../content/builder'
import { LEVELS, audit, cost, prep, stars, userParts, type Level, type Verdict, type World } from '../content/challenges'
import { get, put } from '../io/storage'
import { Thumb } from './Library'
import { Dialog, useTick } from './bits'
export interface Rec { stars: number; cost: number; time: number; at: number }
let base: SceneDoc | null = null, helped = false, invalid = '', verdict: Verdict | null = null, mem: Record<string, any> = {}, judging = false, docRef: SceneDoc | null = null, result: { ok: boolean; text: string; rec?: Rec; best?: boolean } | null = null
export const records: Record<string, Rec> = {}; void get<Record<string, Rec>>('kv', 'records').then(r => Object.assign(records, r ?? {}))
export const levelOf = (id: string | null) => LEVELS.find(l => l.id === id) ?? null
export async function award(id: string, r: Rec) { const o = records[id], b = !o || r.stars > o.stars || (r.stars === o.stars && r.cost < o.cost); if (b) { records[id] = r; await put('kv', 'records', { ...records }) } return b }
export function openLevel(l: Level, solved = false) {
  const s = useLab.getState(); helped = solved; result = null; verdict = null; judging = false; invalid = ''
  if (l.lab) { s.set({ mode: 'optics', preset: '', dialog: null, example: null, challenge: l.id }); requestAnimationFrame(() => useLab.setState({ preset: l.lab! })); return }
  const b = new SB(l.name); l.build(b); s.loadDoc(b.d); base = useLab.getState().doc
  if (solved) { const c = new SB(l.name); c.d = structuredClone(base); l.solve!(c); s.loadDoc(c.d); }
  s.set({ mode: 'mech', dialog: null, example: null, challenge: l.id, track: null, tool: 'select', bottomOpen: false }); requestAnimationFrame(() => requestAnimationFrame(() => { const g = stage.current; if (g) g.view = { x: l.view.x, y: l.view.y, zoom: Math.min(g.W / l.view.w, g.H / (l.view.w * 0.55)) } }))
}
/** 每次收到仿真快照时验收：只读取真实物理状态 */
const world = (): World => { const ids = new Set(base!.bodies.map(b => b.id)), P = (id: string) => ({ ...sim.pose(id)!, id }); return { t: sim.snap!.t, mem, get: n => { for (const b of sim.bodies.values()) if (b.name === n) return P(b.id); return null }, user: () => [...sim.bodies.values()].filter(b => !ids.has(b.id) && !b.id.includes('~')).map(b => P(b.id)), all: n => [...sim.bodies.values()].filter(b => b.name === n).map(b => P(b.id)) } }
sim.onSnap.push(() => {
  const s = useLab.getState(), l = levelOf(s.challenge); if (!l || l.lab || !base || s.mode !== 'mech' || !sim.snap) return
  if (sim.snap.t < 0.2 && !judging) { judging = true; mem = {}; result = null; verdict = null; docRef = s.doc; sim.grabbed = false; const a = audit(l, base, s.doc); invalid = a.length ? a.join('；') : '' }
  if (!judging || result) return; if (sim.grabbed) invalid ||= '运行中用鼠标拖动过物体'; if (docRef && (s.doc.bodies !== docRef.bodies || s.doc.joints !== docRef.joints || s.doc.logic !== docRef.logic || s.doc.fluid !== docRef.fluid)) invalid ||= '运行中修改过场景'
  verdict = l.judge(world()); const T = sim.snap.t
  if (verdict.fail || T > l.rules.time) { result = { ok: false, text: verdict.fail ?? `超过时间限制 ${l.rules.time} 秒` }; s.pause() }
  else if (verdict.ok) { s.pause(); const c = cost(base, s.doc); if (invalid) result = { ok: false, text: '目标已达成，但不计成绩：' + invalid }; else { const r = { stars: stars(l, c), cost: c, time: +T.toFixed(2), at: Date.now() }; result = { ok: true, text: helped ? '参考解法通过验收（不计入记录）' : '挑战成功', rec: r }; if (!helped) void award(l.id, r).then(b => { if (result) result.best = b }) } }
})
const Stars = ({ n, s = 16 }: { n: number; s?: number }) => <span className="stars" aria-label={`${n} 星`}>{[1, 2, 3].map(i => <Star key={i} size={s} fill={i <= n ? 'currentColor' : 'none'} />)}</span>
const thumbs = new Map<string, SceneDoc>(), thumb = (l: Level) => { if (!thumbs.has(l.id)) { const s = new SB(l.name); l.build(s); thumbs.set(l.id, s.d) } return thumbs.get(l.id)! }
export function ChallengesDlg({ close }: { close: () => void }) {
  const got = LEVELS.reduce((a, l) => a + (records[l.id]?.stars ?? 0), 0)
  return <Dialog title="挑战关卡" onClose={close} extra={<span style={{ marginRight: 12 }}>已获得 {got} / {LEVELS.length * 3} 星</span>}><p className="note" style={{ margin: '0 0 12px' }}>每一关都由物理仿真的实际结果自动验收，没有固定答案。造价越低，星级越高。</p><div className="cards">{LEVELS.map(l => <button key={l.id} className="card" data-lv={l.id} onClick={() => openLevel(l)}>{l.lab ? <svg viewBox="0 0 178 92" aria-hidden fill="none" strokeWidth="2.5"><path d="M10 20H60L60 76M60 20H100V70H160" stroke="#d1432f" /><path d="m50 30 20-20M92 12l16 16M92 62l16 16" stroke="var(--ink)" strokeWidth="4" /></svg> : <Thumb d={thumb(l)} />}<div><b>{l.id} {l.name}</b><Stars n={records[l.id]?.stars ?? 0} s={14} /><small>{l.goal}</small></div></button>)}</div></Dialog>
}
export function ChallengeCard({ dock }: { dock?: boolean }) {
  const id = useLab(s => s.challenge), doc = useLab(s => s.doc), active = useLab(s => s.active), l = levelOf(id), [open, setOpen] = useState(true); useTick(150)
  useEffect(() => { if (!active) judging = false; if (l && !l.lab && base && !active) { const q = prep(l, base, doc); if (q.joints.some((j, i) => { const o = doc.joints[i]; return j.maxForce !== o.maxForce || j.maxTorque !== o.maxTorque || j.breakable !== o.breakable })) useLab.setState({ doc: q }) } }, [doc, active, l])
  if (!l || l.lab || !base) return null
  const r = l.rules, c = cost(base, doc), u = userParts(base, doc), bad = !active ? audit(l, base, doc) : [], rec = records[l.id], i = LEVELS.indexOf(l), nx = LEVELS[i + 1], s = useLab.getState(), begin = () => { s.reset(); judging = false; result = null; verdict = null; setTimeout(() => useLab.getState().play(), 30) }
  return <section className={dock ? 'sec dock' : 'info'} aria-label="挑战说明" data-ch={result ? result.ok ? 'pass' : 'fail' : ''}><h3>{l.id} {l.name}<span style={{ flex: 1 }} /><button className="ib" title={open ? '收起' : '展开'} onClick={() => setOpen(!open)}>{open ? <ChevronDown size={16} /> : <ChevronUp size={16} />}</button><button className="ib" title="退出挑战，保留场景" onClick={() => useLab.setState({ challenge: null })}><X size={16} /></button></h3>
    {result && <div className={'chres' + (result.ok ? ' ok' : '')}><b>{result.text}</b>{result.rec && <><Stars n={result.rec.stars} s={22} /><span>造价 {result.rec.cost}，用时 {result.rec.time} 秒{result.best ? '，新的最好成绩' : ''}</span></>}</div>}
    <p>{l.goal}</p><div className="kv2"><div><span>造价</span><b style={{ color: c > r.budget ? 'var(--warn)' : undefined }}>{c} / {r.budget}</b></div><div><span>用时</span><b>{active ? (sim.snap?.t ?? 0).toFixed(1) : 0} / {r.time} 秒</b></div>{r.parts !== undefined && <div><span>零件</span><b>{u.bodies.length} / {r.parts}</b></div>}{r.motors !== undefined && <div><span>驱动</span><b>{u.joints.filter(j => j.motor?.on || j.cyl).length} / {r.motors}</b></div>}<div><span>最好成绩</span><b>{rec ? <><Stars n={rec.stars} s={13} /> {rec.cost}</> : '无'}</b></div></div>
    {active && verdict && !result && <><div className="meter"><i style={{ width: `${Math.max(0, Math.min(1, verdict.p)) * 100}%` }} /></div><p>{verdict.text}</p></>}{active && invalid && !result && <p style={{ color: 'var(--warn)' }}>试运行，不计成绩：{invalid}</p>}{bad.map(b => <p key={b} style={{ color: 'var(--warn)' }}>{b}</p>)}
    <div className="btns"><button className="btn pri" onClick={begin}><Play size={14} />{result ? '再次验收' : '开始验收'}</button><button className="btn" onClick={() => openLevel(l)}><RotateCcw size={14} />重置关卡</button>{l.solve && <button className="btn" onClick={() => openLevel(l, true)}><Lightbulb size={14} />参考解法</button>}{nx && result?.ok && <button className="btn" onClick={() => openLevel(nx)}>下一关</button>}</div>
    {open && <p className="note">{l.hint} 两星造价不超过 {l.stars[0]}，三星不超过 {l.stars[1]}。</p>}</section>
}
/** 关卡区域标记，跟随画布视图 */
export function Marks() {
  const id = useLab(s => s.challenge), l = levelOf(id), g = useRef<SVGGElement>(null), box = [...(l?.marks ?? [])]
  useEffect(() => { let r = 0; const f = () => { r = requestAnimationFrame(f); const s = stage.current; if (!s?.view || !g.current) return; const v = s.view; g.current.setAttribute('transform', `translate(${s.W / 2 - v.x * v.zoom} ${s.H / 2 + v.y * v.zoom}) scale(${v.zoom})`); g.current.style.setProperty('--px', String(1 / v.zoom)) }; f(); return () => cancelAnimationFrame(r) }, [])
  if (!l || !box.length) return null
  return <svg className="marks" aria-hidden><g ref={g}>{box.map(m => <g key={m.text}><rect x={m.x - m.w / 2} y={-m.y - m.h / 2} width={m.w} height={m.h} fill="var(--acc)" fillOpacity=".06" stroke="var(--acc)" strokeWidth="1.5" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" /><text x={m.x} y={-m.y - m.h / 2} dy="-.4em" textAnchor="middle" style={{ fontSize: 'calc(13px * var(--px))', fill: 'var(--acc)' }}>{m.text}</text></g>)}</g></svg>
}
