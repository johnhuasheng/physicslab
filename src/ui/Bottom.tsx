import { useMemo, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { ChevronDown, ChevronUp, Download, Maximize2 } from 'lucide-react'
import { useLab } from '../state/store'
import { sim } from '../state/sim'
import type { LogicDoc } from '../core/model'
import { SAMPLE } from '../core/sim/world'
import { LiveChart, type Trace } from './Chart'
import { Chk, fmt, useTick } from './bits'
import { LogicEditor } from './Logic'
import { exportCSV, exportXLSX, save } from '../io/export'
import { analyse } from '../core/logic/response'

const C = (k: string) => SAMPLE.indexOf(k as any)
export const PLOTS: { id: string; name: string; tr: { n: string; u: string; f: (r: number[]) => number }[]; x?: (r: number[]) => number }[] = [
  { id: 'pos', name: '位移 – 时间', tr: [{ n: 'x', u: 'm', f: r => r[C('x')] }, { n: 'y', u: 'm', f: r => r[C('y')] }] },
  { id: 'vel', name: '速度 – 时间', tr: [{ n: 'vx', u: 'm/s', f: r => r[C('vx')] }, { n: 'vy', u: 'm/s', f: r => r[C('vy')] }, { n: '|v|', u: 'm/s', f: r => Math.hypot(r[C('vx')], r[C('vy')]) }] },
  { id: 'acc', name: '加速度 – 时间', tr: [{ n: 'ax', u: 'm/s²', f: r => r[C('ax')] }, { n: 'ay', u: 'm/s²', f: r => r[C('ay')] }] },
  { id: 'rot', name: '转动 – 时间', tr: [{ n: 'θ', u: '°', f: r => r[C('angle')] * 180 / Math.PI }, { n: 'ω', u: 'rad/s', f: r => r[C('omega')] }] },
  { id: 'force', name: '力 – 时间', tr: [{ n: '合力', u: 'N', f: r => r[C('fnet')] }, { n: '接触', u: 'N', f: r => r[C('fcontact')] }, { n: '约束', u: 'N', f: r => r[C('fjoint')] }, { n: '空气阻力', u: 'N', f: r => r[C('fdrag')] }] },
  { id: 'energy', name: '能量变化', tr: [{ n: '动能', u: 'J', f: r => r[C('ke')] }, { n: '重力势能', u: 'J', f: r => r[C('pe')] }, { n: '弹性势能', u: 'J', f: r => r[C('epot')] }, { n: '总和', u: 'J', f: r => r[C('ke')] + r[C('pe')] + r[C('epot')] }] },
  { id: 'mom', name: '动量 – 时间', tr: [{ n: 'px', u: 'kg·m/s', f: r => r[C('px')] }, { n: 'py', u: 'kg·m/s', f: r => r[C('py')] }] },
  { id: 'phx', name: '相平面 x – vx', x: r => r[C('x')], tr: [{ n: 'vx', u: 'm/s', f: r => r[C('vx')] }] },
  { id: 'phy', name: '相平面 y – vy', x: r => r[C('y')], tr: [{ n: 'vy', u: 'm/s', f: r => r[C('vy')] }] },
  { id: 'phr', name: '相平面 θ – ω', x: r => r[C('angle')], tr: [{ n: 'ω', u: 'rad/s', f: r => r[C('omega')] }] },
  { id: 'path', name: '轨迹 x – y', x: r => r[C('x')], tr: [{ n: 'y', u: 'm', f: r => r[C('y')] }] },
]
export function tracesOf(plot: string, ids: string[], doc = useLab.getState().doc): Trace[] {
  const p = PLOTS.find(q => q.id === plot)!, many = ids.length > 1
  return ids.flatMap(id => { const s = sim.series.get(id) ?? [], nm = doc.bodies.find(b => b.id === id)?.name ?? '', X = p.x ?? ((r: number[]) => r[0]); return (many ? p.tr.slice(p.x ? 0 : -1) : p.tr).map(t => ({ name: many ? `${nm} ${t.n}` : t.n, unit: t.u, n: s.length, xs: new Proxy([] as number[], { get: (_, i) => X(s[+(i as string)]) }), ys: new Proxy([] as number[], { get: (_, i) => t.f(s[+(i as string)]) }) })) })
}
export function Timeline() {
  useTick(80); const { running, active, resume, bo } = useLab(useShallow(s => ({ running: s.running, active: s.active, resume: s.play, bo: s.bottomOpen }))), F = sim.frames, last = F[F.length - 1]?.t ?? 0, t = sim.scrub?.t ?? sim.snap?.t ?? 0
  const same = F.length > 0 && F[F.length - 1].order === sim.order
  return <div className="tl"><output>{t.toFixed(2)} s</output><input type="range" aria-label="时间轴" min={F[0]?.t ?? 0} max={Math.max(last, 0.01)} step={0.01} value={t} disabled={!active || F.length < 2} onChange={e => { useLab.getState().pause(); const v = +e.target.value; let k = F.length - 1; while (k > 0 && F[k].t > v) k--; if (k < F.length - 1 && F[k + 1].t - v < v - F[k].t) k++; sim.scrub = k === F.length - 1 ? null : F[k] }} />
    {sim.scrub && <><span style={{ color: 'var(--dim)', whiteSpace: 'nowrap' }}>回看中</span><button className="btn" disabled={!same || sim.scrub.order !== sim.order} title="从此刻的位姿和速度继续仿真" onClick={resume}>从此处继续</button></>}{!running && active && !sim.scrub && <span style={{ color: 'var(--dim)', whiteSpace: 'nowrap' }}>已暂停</span>}
    <button className="ib" title={bo ? '收起数据面板' : '展开数据面板'} onClick={() => useLab.getState().set({ bottomOpen: !bo })}>{bo ? <ChevronDown size={18} /> : <ChevronUp size={18} />}</button></div>
}
export function Bottom() {
  const { open, tab } = useLab(useShallow(s => ({ open: s.bottomOpen, tab: s.bottomTab }))), [tall, setTall] = useState(false), set = (t: string) => useLab.getState().set({ bottomTab: t })
  return <footer className="bottom"><Timeline />{open && <><div className="bt">{[['chart', '曲线'], ['table', '数据表'], ['logic', '逻辑控制'], ['scope', '示波器'], ['pid', 'PID 响应']].map(([k, n]) => <button key={k} className="t" aria-pressed={tab === k} onClick={() => set(k)}>{n}</button>)}<span className="grow" /><button className="ib" title="加高面板" aria-pressed={tall} onClick={() => setTall(!tall)}><Maximize2 size={15} /></button></div>
    <div className={'bp' + (tall ? ' tall' : '')}>{tab === 'chart' ? <ChartTab /> : tab === 'table' ? <TableTab /> : tab === 'logic' ? <LogicEditor /> : tab === 'pid' ? <PidTab /> : <ScopeTab />}</div></>}</footer>
}
function ChartTab() {
  const p = useLab(s => s.plot), setP = (v: string) => useLab.setState({ plot: v }), [w, setW] = useState(10), sel = useLab(s => s.sel), doc = useLab(s => s.doc); const ids = sel.filter(i => doc.bodies.some(b => b.id === i)).slice(0, 4), plot = PLOTS.find(q => q.id === p)!
  return <div className="chart"><div className="side">{PLOTS.map(q => <Chk key={q.id} v={p === q.id} on={() => setP(q.id)}>{q.name}</Chk>)}<div className="row"><label>时间窗</label><select value={w} onChange={e => setW(+e.target.value)}>{[5, 10, 30, 0].map(x => <option key={x} value={x}>{x ? x + ' s' : '全部'}</option>)}</select></div><div className="btns"><button className="btn" onClick={exportCSV}><Download size={14} />CSV</button><button className="btn" onClick={exportXLSX}><Download size={14} />Excel</button></div></div><LiveChart id="main-chart" get={() => tracesOf(p, ids.length ? ids : sim.probes)} window={plot.x ? undefined : w || undefined} equal={!!plot.x} /></div>
}
function TableTab() {
  useTick(200); const doc = useLab(s => s.doc), rows = [...sim.series].slice(0, 12)
  return <div style={{ height: '100%', overflow: 'auto', padding: 6 }}><table className="tbl"><thead><tr>{['物体', 'x m', 'y m', 'vx m/s', 'vy m/s', '|a| m/s²', 'ω rad/s', 'α rad/s²', '动能 J', '势能 J', '合力 N', '接触 N', '约束 N'].map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(([id, s]) => { const r = s.at(-1); return <tr key={id}><td>{doc.bodies.find(b => b.id === id)?.name ?? id}</td>{r ? [r[1], r[2], r[3], r[4], Math.hypot(r[5], r[6]), r[8], r[9], r[10], r[11], r[14], r[15], r[16]].map((v, i) => <td key={i}>{fmt(v)}</td>) : <td colSpan={12}>运行后显示</td>}</tr> })}</tbody></table>{!rows.length && <p className="note">选中物体后，这里显示其实测数据。最多同时跟踪 12 个。</p>}<p className="note">系统总机械能（动能 + 势能 + 弹性势能）：{fmt(sim.snap?.energy ?? 0)} J</p></div>
}
function PidTab() {
  useTick(250); const nodes = useLab(s => s.doc.logic.nodes), P = useMemo(() => nodes.filter(n => n.type === 'pid'), [nodes]), [i, setI] = useState(0), [w, setW] = useState(10), [out, setOut] = useState(false), n = P[Math.min(i, P.length - 1)]
  if (!n) return <p className="note" style={{ padding: 12 }}>场景中有 PID 控制器时，这里会画出设定值、反馈值和输出，并算出上升时间、超调量和调节时间。可以打开示例“双闭环电机调速”或“倒立摆”试试。</p>
  const rows = sim.scopes.get(n.id) ?? [], q = analyse(rows), ch = (c: number, name: string) => ({ name, n: rows.length, xs: new Proxy([] as number[], { get: (_, k) => rows[+(k as string)][0] }), ys: new Proxy([] as number[], { get: (_, k) => rows[+(k as string)][c] }) }), s = (v: number | null) => v === null ? '未达到' : fmt(v, 3) + ' s'
  return <div className="chart pid"><div className="side">{P.map((p, k) => <Chk key={p.id} v={P[Math.min(i, P.length - 1)] === p} on={() => setI(k)}>{p.p.label || `PID ${k + 1}`}</Chk>)}<Chk v={out} on={setOut}>改看控制输出</Chk><div className="row"><label>时间窗</label><select aria-label="PID 时间窗" value={w} onChange={e => setW(+e.target.value)}>{[2, 5, 10, 30, 0].map(x => <option key={x} value={x}>{x ? x + ' s' : '全部'}</option>)}</select></div>
    {q && <div className="kv" data-pid={q.kind}>{q.kind === 'step' ? <><span title="反馈值从阶跃的 10% 到 90% 所用时间">上升时间</span><b>{s(q.rise)}</b><span>超调量</span><b>{fmt(q.overshoot * 100, 1)} %</b><span title="此后一直保持在目标的 ±2% 以内">调节时间</span><b>{s(q.settle)}</b></> : <><span>最大偏差</span><b>{fmt(q.maxErr)}</b></>}<span>稳态误差</span><b>{fmt(q.steady)}</b><span>均方根误差</span><b>{fmt(q.rms)}</b></div>}<p className="note">{!q ? '运行后显示。' : q.kind === 'step' ? '从最近一次设定值突变开始计算，期间的外力扰动也会计入。' : q.kind === 'track' ? '设定值在连续变化，显示跟踪误差。' : '设定值不变，显示抗扰动能力。'}</p>
    <button className="btn" disabled={!rows.length} onClick={() => void save('\ufeff时间 s,设定值,反馈值,输出,误差\n' + rows.map(r => r.map(v => +v.toPrecision(7)).join(',')).join('\n'), `${n.p.label || 'PID'}-响应.csv`)}><Download size={14} />CSV</button></div>
    <LiveChart id="pid-chart" empty="运行后，这里会画出控制响应" window={w || undefined} get={() => out ? [ch(3, '控制输出')] : [ch(1, '设定值'), ch(2, '反馈值')]} /></div>
}
function ScopeTab() {
  const lg = useLab(s => s.doc.logic); return <ScopePane lg={lg} rows={id => sim.scopes.get(id) ?? []} />
}
/** 示波器面板，二维与三维共用 */
export function ScopePane({ lg, rows }: { lg: LogicDoc; rows: (id: string) => number[][] }) {
  const sc = useMemo(() => lg.nodes.filter(n => n.type === 'scope'), [lg.nodes]), [i, setI] = useState(0), [w, setW] = useState(5), n = sc[Math.min(i, sc.length - 1)], wires = lg.wires
  if (!n) return <p className="note" style={{ padding: 12 }}>在“逻辑控制”中添加示波器节点，把传感器或控制器的输出接到通道 1–4，这里会显示实时波形。</p>
  const used = [0, 1, 2, 3].filter(c => wires.some(q => q.to === n.id && q.tp === c))
  return <div className="chart"><div className="side">{sc.map((_, k) => <Chk key={k} v={k === i} on={() => setI(k)}>示波器 {k + 1}</Chk>)}<div className="row"><label>时间窗</label><select value={w} onChange={e => setW(+e.target.value)}>{[1, 2, 5, 10, 30].map(x => <option key={x} value={x}>{x} s</option>)}</select></div></div><LiveChart window={w} empty="运行后，这里会画出各通道波形" get={() => { const s = rows(n.id); return used.map(c => ({ name: n.p['n' + c] || `通道 ${c + 1}`, n: s.length, xs: new Proxy([] as number[], { get: (_, k) => s[+(k as string)][0] }), ys: new Proxy([] as number[], { get: (_, k) => s[+(k as string)][c + 1] }) })) }} /></div>
}
