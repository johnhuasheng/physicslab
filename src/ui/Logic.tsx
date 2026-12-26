/** 可视化逻辑编辑器：节点 + 信号连线，运行时显示实时信号值。 */
import { useRef, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { Trash2 } from 'lucide-react'
import { NODE_TYPES, type NodeType } from '../core/logic/nodes'
import { JOINT_NAMES, uid, type LogicDoc, type LogicNode } from '../core/model'
import { sim } from '../state/sim'
import { newBody, useLab } from '../state/store'
import { Chk, Num, Row, Slide, fmt, useTick } from './bits'
import { usePinch } from './Mobile'
const W = 132, HH = 22, PH = 17
const nh = (t: NodeType) => HH + Math.max(t.ins.length, t.outs.length, 1) * PH + 5
const CATS = ['传感器', '信号源', '逻辑', '执行器', '显示'] as const, CC: Record<string, string> = { 传感器: '#2a7fa8', 信号源: '#7b8a35', 逻辑: '#8660a8', 执行器: '#c0562b', 显示: '#2f8b6b' }
/** 编辑器需要的场景信息。二维与三维实验室各自提供 */
export interface LogicHost { lg: LogicDoc; types: Record<string, NodeType>; edit: (f: (l: LogicDoc) => LogicDoc, merge?: string) => void; bodies: { id: string; name: string }[]; joints: { id: string; name: string }[]; /** 运行中的节点输出，未运行时为空 */ values?: Record<string, number[]>; setUI: (id: string, v: number) => void; /** 新节点的附加参数 */ init: (t: string) => Record<string, unknown> }
/** 二维实验室的逻辑面板 */
export function LogicEditor() {
  const { lg, edit, sel, doc } = useLab(useShallow(s => ({ lg: s.doc.logic, edit: s.edit, sel: s.sel, doc: s.doc })))
  const joints = doc.joints.map(j => ({ id: j.id, name: `${JOINT_NAMES[j.type]}${j.motor?.on ? '（电机）' : ''} → ${doc.bodies.find(b => b.id === j.b)?.name}` }))
  return <LogicPane lg={lg} types={NODE_TYPES} edit={(f, m) => edit(d => ({ ...d, logic: f(d.logic) }), { merge: m })} bodies={doc.bodies} joints={joints} values={sim.active ? sim.snap?.values ?? {} : undefined} setUI={(i, x) => sim.setUI(i, x)} init={t => ({ body: sel.find(i => doc.bodies.some(q => q.id === i)), joint: sel.find(i => doc.joints.some(q => q.id === i)), ...(t === 'spawner' ? { items: [newBody({ kind: 'box', w: 0.4, h: 0.4 }, 0, 0, 0, { name: '料件', breakable: false })] } : {}) })} />
}
export function LogicPane(host: LogicHost) {
  useTick(110); const { lg, types: NT, edit: L, bodies, joints, values: val, init } = host, [cur, setCur] = useState<string | null>(null), [v, setV] = useState({ x: 0, y: 0, k: 1 }), svg = useRef<SVGSVGElement>(null)
  const drag = useRef<any>(null), [link, setLink] = useState<{ from: string; fp: number; x: number; y: number } | null>(null)
  usePinch(svg, v, setV, () => { drag.current = null; setLink(null) })
  const pt = (e: { clientX: number; clientY: number }) => { const r = svg.current!.getBoundingClientRect(); return { x: (e.clientX - r.left - v.x) / v.k, y: (e.clientY - r.top - v.y) / v.k } }, node = lg.nodes.find(n => n.id === cur)
  const add = (t: string) => { const T = NT[t], { body, joint, ...ex } = init(t), p: any = { ...T.def, ...ex }; if (T.params.some(q => q.k === 'body')) p.body = body ?? bodies[0]?.id; if (T.params.some(q => q.k === 'joint')) p.joint = joint ?? joints[0]?.id; const id = uid('n'), r = svg.current!.getBoundingClientRect(); L(l => ({ ...l, nodes: [...l.nodes, { id, type: t, x: Math.round((r.width * 0.3 - v.x) / v.k + (l.nodes.length % 5) * 22), y: Math.round((24 - v.y) / v.k + (l.nodes.length % 5) * 20), p }] })); setCur(id) }
  const rm = (id: string) => { L(l => ({ nodes: l.nodes.filter(n => n.id !== id), wires: l.wires.filter(w => w.from !== id && w.to !== id) })); setCur(null) }
  const P = (n: LogicNode, out: boolean, i: number) => ({ x: n.x + (out ? W : 0), y: n.y + HH + PH / 2 + i * PH })
  return <div className="logic" tabIndex={-1} onKeyDown={e => { if ((e.key === 'Delete' || e.key === 'Backspace') && node && !(e.target as HTMLElement).closest('input,select')) { e.stopPropagation(); rm(node.id) } }}><div className="pal">{CATS.map(c => <div key={c}><h4>{c}</h4>{Object.entries(NT).filter(([, t]) => t.cat === c).map(([k, t]) => <button key={k} title={t.help} onClick={() => add(k)}>{t.name}</button>)}</div>)}</div>
    <svg ref={svg} onWheel={e => { const r = svg.current!.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, k = Math.max(0.35, Math.min(2, v.k * Math.exp(-e.deltaY * 0.0012))); setV({ k, x: mx - (mx - v.x) * k / v.k, y: my - (my - v.y) * k / v.k }) }}
      onPointerDown={e => { if (e.target === svg.current) { drag.current = { t: 'pan', x: e.clientX - v.x, y: e.clientY - v.y }; setCur(null); svg.current!.setPointerCapture(e.pointerId) } }}
      onPointerMove={e => { const d = drag.current; if (link) { const p = pt(e); setLink({ ...link, x: p.x, y: p.y }) } else if (d?.t === 'pan') setV({ ...v, x: e.clientX - d.x, y: e.clientY - d.y }); else if (d?.t === 'node') { const p = pt(e); L(l => ({ ...l, nodes: l.nodes.map(n => n.id === d.id ? { ...n, x: Math.round(p.x - d.dx), y: Math.round(p.y - d.dy) } : n) }), 'node' + d.id) } }}
      onPointerUp={e => { drag.current = null; if (link) { const p = pt(e); let best: { n: string; i: number } | null = null, bd = 16; for (const n of lg.nodes) NT[n.type]?.ins.forEach((_, i) => { const q = P(n, false, i), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = { n: n.id, i } } }); const b = best as { n: string; i: number } | null; if (b && b.n !== link.from) L(l => ({ ...l, wires: [...l.wires.filter(w => !(w.to === b.n && w.tp === b.i)), { id: uid('w'), from: link.from, fp: link.fp, to: b.n, tp: b.i }] })); setLink(null) } }}>
      <g transform={`translate(${v.x} ${v.y}) scale(${v.k})`}>
        {lg.wires.map(w => { const a = lg.nodes.find(n => n.id === w.from), b = lg.nodes.find(n => n.id === w.to); if (!a || !b) return null; const p = P(a, true, w.fp), q = P(b, false, w.tp), x = val?.[w.from]?.[w.fp], hot = x !== undefined && Math.abs(x) > 0.5, dx = Math.max(28, Math.abs(q.x - p.x) / 2); return <g key={w.id}><path d={`M${p.x} ${p.y}C${p.x + dx} ${p.y} ${q.x - dx} ${q.y} ${q.x} ${q.y}`} fill="none" stroke={hot ? 'var(--acc)' : 'var(--dim)'} strokeWidth={2} /><path d={`M${p.x} ${p.y}C${p.x + dx} ${p.y} ${q.x - dx} ${q.y} ${q.x} ${q.y}`} fill="none" stroke="transparent" strokeWidth={12} style={{ cursor: 'pointer' }} onDoubleClick={() => L(l => ({ ...l, wires: l.wires.filter(z => z.id !== w.id) }))}><title>双击删除连线</title></path></g> })}
        {link && (() => { const p = P(lg.nodes.find(n => n.id === link.from)!, true, link.fp); return <path d={`M${p.x} ${p.y}L${link.x} ${link.y}`} stroke="var(--acc)" strokeWidth={2} strokeDasharray="5 4" /> })()}
        {lg.nodes.map(n => { const T = NT[n.type]; if (!T) return null; const h = nh(T), o = val?.[n.id]; return <g key={n.id} transform={`translate(${n.x} ${n.y})`} style={{ cursor: 'grab' }} onPointerDown={e => { const p = pt(e); drag.current = { t: 'node', id: n.id, dx: p.x - n.x, dy: p.y - n.y }; setCur(n.id); svg.current!.setPointerCapture(e.pointerId) }}>
          <rect width={W} height={h} rx={5} fill="var(--panel)" stroke={cur === n.id ? 'var(--acc)' : 'var(--line)'} strokeWidth={cur === n.id ? 2 : 1} /><path d={`M0 5a5 5 0 0 1 5-5H${W - 5}a5 5 0 0 1 5 5V${HH - 2}H0z`} fill={CC[T.cat]} /><text x={8} y={15} fontSize={12} fill="#fff" fontWeight={500}>{n.p.label || T.name}</text>
          {T.ins.map((s, i) => <g key={i}><circle cx={0} cy={HH + PH / 2 + i * PH} r={4.500} fill="var(--panel)" stroke={CC[T.cat]} strokeWidth={2} /><text x={9} y={HH + PH / 2 + i * PH + 4} fontSize={11.500} fill="var(--dim)">{s}</text></g>)}
          {T.outs.map((s, i) => <g key={i}><text x={W - 9} y={HH + PH / 2 + i * PH + 4} fontSize={11.500} fill="var(--ink)" textAnchor="end">{s}{o ? ' ' + fmt(o[i] ?? 0) : ''}</text><circle cx={W} cy={HH + PH / 2 + i * PH} r={5.500} fill={CC[T.cat]} style={{ cursor: 'crosshair' }} onPointerDown={e => { e.stopPropagation(); const p = pt(e); setLink({ from: n.id, fp: i, x: p.x, y: p.y }); svg.current!.setPointerCapture(e.pointerId) }} /></g>)}</g> })}
        {!lg.nodes.length && <text x={24} y={40} fontSize={13} fill="var(--dim)">从左侧点选节点。拖动右侧圆点到另一节点左侧圆点即可连线。</text>}</g></svg>
    <div className="prop">{node ? <NodeProp n={node} host={host} set={(p, m) => L(l => ({ ...l, nodes: l.nodes.map(q => q.id === node.id ? { ...q, p: { ...q.p, ...p } } : q) }), m)} rm={() => rm(node.id)} /> : <p className="note">{lg.nodes.length} 个节点，{lg.wires.length} 条连线。双击连线可删除。运行时节点上显示实时信号值。</p>}</div></div>
}
function NodeProp({ n, host, set, rm }: { n: LogicNode; host: LogicHost; set: (p: any, m?: string) => void; rm: () => void }) {
  const T = host.types[n.type], val = host.values, live = !!val && ['slider', 'button'].includes(n.type)
  return <><div style={{ display: 'flex', alignItems: 'center' }}><b>{T.name}</b><span style={{ flex: 1 }} /><button className="ib" title="删除节点" onClick={rm}><Trash2 size={15} /></button></div><p className="note" style={{ marginTop: 0 }}>{T.help}</p>
    {n.type === 'slider' && <Row l="当前值"><Slide v={live ? val?.[n.id]?.[0] ?? n.p.v : n.p.v} min={n.p.lo} max={n.p.hi} step={(n.p.hi - n.p.lo) / 200} on={x => live ? host.setUI(n.id, x) : set({ v: x }, 'sl')} /></Row>}{n.type === 'button' && live && <button className="btn p" onClick={() => host.setUI(n.id, val?.[n.id]?.[0] ? 0 : 1)}>切换</button>}
    <Row l="标签"><input type="text" value={n.p.label ?? ''} onChange={e => set({ label: e.target.value }, 'lb')} /></Row>
    {T.params.map(p => <Row key={p.k} l={p.label}>{p.type === 'num' ? <Num v={+n.p[p.k] || 0} unit={p.unit} step={p.step} on={x => set({ [p.k]: x })} /> : p.type === 'bool' ? <Chk v={!!n.p[p.k]} on={x => set({ [p.k]: x })}>{''}</Chk> : p.type === 'text' ? <input type="text" value={n.p[p.k] ?? ''} onChange={e => set({ [p.k]: e.target.value }, 'tx')} /> : <select value={n.p[p.k] ?? ''} onChange={e => set({ [p.k]: e.target.value || undefined })}>{p.type === 'select' ? p.opts!.map(o => <option key={o}>{o}</option>) : <><option value="">（未选择）</option>{p.type === 'body' ? host.bodies.map(b => <option key={b.id} value={b.id}>{b.name}</option>) : host.joints.map(j => <option key={j.id} value={j.id}>{j.name}</option>)}</>}</select>}</Row>)}</>
}
