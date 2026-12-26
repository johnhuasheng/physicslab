/** 手机布局：紧凑顶栏与选中物体的快捷操作。只调用已有的状态与命令，不含独立功能。 */
import { useEffect, useRef, useState, type RefObject } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { Copy, Download, Focus, FolderOpen, Group, Hand, HelpCircle, Library, Maximize, MoreHorizontal, Palette, Pause, Play, Plus, Redo2, RotateCcw, Save as SaveI, SlidersHorizontal, StepForward, Trash2, Trophy, Undo2 } from 'lucide-react'
import { copySel, deleteSel, groupSel, paste, useLab, type Mode, type Theme } from '../state/store'
import { emptyScene } from '../core/model'
import { stage } from '../render/stage'
import { ExportMenu } from './Dialogs'

const Q = '(max-width:700px)'
export function useSmall() {
  const [s, set] = useState(() => matchMedia(Q).matches)
  useEffect(() => { const m = matchMedia(Q), f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  return s
}
const MODES: [Mode, string][] = [['mech', '力学'], ['optics', '光学'], ['em', '电磁'], ['evo', '进化'], ['three', '3D']]
const THEMES: [Theme, string][] = [['paper', '绘图纸'], ['dark', '深色'], ['real', '实验室'], ['board', '黑板']]
const SPEEDS = [0.1, 0.25, 0.5, 1, 2, 4]

export function TopSmall() {
  const s = useLab(useShallow(s => ({ running: s.running, active: s.active, past: s.past.length, future: s.future.length, theme: s.theme, mode: s.mode, gesture: s.gesture, ts: s.doc.settings.timeScale, set: s.set, undo: s.undo, redo: s.redo, play: s.play, pause: s.pause, reset: s.reset, step: s.stepOnce, edit: s.edit })))
  const [menu, setMenu] = useState<null | 'more' | 'export'>(null), mech = s.mode === 'mech', shut = () => setMenu(null), go = (f: () => void) => () => { shut(); f() }
  const full = () => { if (document.fullscreenElement) void document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => useLab.getState().say('此环境不允许全屏', true)) }
  return <header className="top small">
    <select className="modes" aria-label="实验室" value={s.mode} onChange={e => { s.pause(); s.set({ mode: e.target.value as Mode, preset: '' }) }}>{MODES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
    {mech && <><button className="ib play" onClick={s.running ? s.pause : s.play} title="运行或暂停 Enter">{s.running ? <Pause size={16} /> : <Play size={16} />}{s.running ? '暂停' : '运行'}</button>
      <button className="ib" title="重置到初始状态 0" disabled={!s.active} onClick={s.reset}><RotateCcw size={19} /></button><button className="ib" title="撤销 Ctrl+Z" disabled={!s.past} onClick={s.undo}><Undo2 size={19} /></button></>}
    <span className="grow" />
    {mech ? <button className="ib" title="示例场景" onClick={() => s.set({ dialog: 'library' })}><Library size={19} />示例</button> : <button className="ib" title="挑战关卡" onClick={() => s.set({ dialog: 'challenges' })}><Trophy size={18} />挑战</button>}
    <button className="ib" title="更多" aria-expanded={!!menu} onClick={() => setMenu(menu ? null : 'more')}><MoreHorizontal size={21} /></button>
    {menu && <><div className="scrim" onClick={shut} /><div className="menu more">{menu === 'export' ? <div onClick={shut}><ExportMenu /></div> : <>
      {mech && <><div className="mrow"><span>速度</span>{SPEEDS.map(v => <button key={v} className="btn" aria-pressed={s.ts === v} onClick={() => s.edit(d => ({ ...d, settings: { ...d.settings, timeScale: v } }), { merge: 'ts' })}>{v}×</button>)}</div>
        <button onClick={s.step}><StepForward size={18} />单步</button><button disabled={!s.future} onClick={s.redo}><Redo2 size={18} />重做</button><button onClick={go(() => stage.current?.fit())}><Focus size={18} />显示全部</button><hr />
        <button onClick={go(() => { s.set({ example: null, challenge: null }); useLab.getState().loadDoc(emptyScene()); s.set({ tool: 'draw' }); stage.current?.fit() })}><Plus size={18} />新建</button><button onClick={go(() => s.set({ dialog: 'save' }))}><SaveI size={18} />保存</button><button onClick={go(() => s.set({ dialog: 'open' }))}><FolderOpen size={18} />打开</button><button onClick={() => setMenu('export')}><Download size={18} />导出</button>
        <button onClick={go(() => s.set({ dialog: 'challenges' }))}><Trophy size={18} />挑战</button><button onClick={go(() => s.set({ rightOpen: true, sel: [] }))}><SlidersHorizontal size={18} />世界设置</button><hr /></>}
      <button aria-pressed={s.gesture} onClick={go(() => s.set({ gesture: !s.gesture }))}><Hand size={18} />手势</button><button onClick={go(full)}><Maximize size={18} />全屏</button><button onClick={go(() => s.set({ dialog: 'help' }))}><HelpCircle size={18} />教程</button>
      <div className="mrow"><Palette size={18} />{THEMES.map(([k, n]) => <button key={k} className="btn" aria-pressed={s.theme === k} onClick={() => s.set({ theme: k })}>{n}</button>)}</div></>}</div></>}
  </header>
}

/** 属性面板占去下半屏，打开时把选中的物体移到上半屏 */
function reveal(id?: string) {
  const s = stage.current, b = id && s?.body(id); if (!s || !b) return
  const p = s.pose(b); if (s.toScreen(p).y > s.H * 0.42) s.view.y = p.y - s.H * 0.22 / s.view.zoom
}
/** 画布上方的快捷条：选中物体后出现，也负责收起属性面板 */
export function SelBar() {
  const { sel, right, doc, set, tool } = useLab(useShallow(s => ({ sel: s.sel, right: s.rightOpen, doc: s.doc, set: s.set, tool: s.tool }))), n = doc.bodies.filter(b => sel.includes(b.id)).length
  if (!right && (!sel.length || (tool !== 'select' && tool !== 'pan'))) return null
  return <div className="selbar" role="toolbar" aria-label="选中物体的操作"><button className="btn" aria-pressed={right} onClick={() => { if (!right) reveal(sel[0]); set({ rightOpen: !right }) }}><SlidersHorizontal size={16} />{right ? '收起' : '属性'}</button>
    {sel.length > 0 && <>{n > 0 && <button className="btn" onClick={() => { copySel(); paste() }}><Copy size={16} />复制</button>}{n > 1 && <button className="btn" onClick={() => groupSel(true)}><Group size={16} />组合</button>}<button className="btn" onClick={deleteSel}><Trash2 size={16} />删除</button></>}</div>
}

type View = { x: number; y: number; k: number }
/** 逻辑编辑区的双指缩放与平移。第二根手指落下时接管，单指操作仍由编辑器处理。触摸期间加上 touching，让参数面板暂时让开 */
export function usePinch(ref: RefObject<SVGSVGElement | null>, v: View, set: (v: View) => void, start: () => void) {
  const now = useRef({ v, set, start }); now.current = { v, set, start }
  useEffect(() => {
    const el = ref.current; if (!el) return
    const P = new Map<number, [number, number]>(); let on = false
    const mid = () => { const [a, b] = [...P.values()], r = el.getBoundingClientRect(); return { x: (a[0] + b[0]) / 2 - r.left, y: (a[1] + b[1]) / 2 - r.top, d: Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])) } }
    const down = (e: PointerEvent) => { if (e.pointerType !== 'touch') return; P.set(e.pointerId, [e.clientX, e.clientY]); el.parentElement?.classList.add('touching'); if (P.size === 2) { on = true; now.current.start() } if (on) e.stopPropagation() }
    const move = (e: PointerEvent) => {
      if (!P.has(e.pointerId)) return; if (!on) { P.set(e.pointerId, [e.clientX, e.clientY]); return }
      e.stopPropagation(); if (P.size !== 2) return
      const a = mid(); P.set(e.pointerId, [e.clientX, e.clientY]); const b = mid(), { v, set } = now.current, k = Math.max(0.35, Math.min(2, v.k * b.d / a.d)), next = { k, x: b.x - (a.x - v.x) * k / v.k, y: b.y - (a.y - v.y) * k / v.k }; now.current.v = next; set(next)
    }
    const up = (e: PointerEvent) => { P.delete(e.pointerId); if (on) e.stopPropagation(); if (!P.size) { on = false; el.parentElement?.classList.remove('touching') } }
    el.addEventListener('pointerdown', down, true); el.addEventListener('pointermove', move, true); for (const t of ['pointerup', 'pointercancel'] as const) el.addEventListener(t, up, true)
    return () => { el.removeEventListener('pointerdown', down, true); el.removeEventListener('pointermove', move, true); for (const t of ['pointerup', 'pointercancel'] as const) el.removeEventListener(t, up, true) }
  }, [ref])
}
