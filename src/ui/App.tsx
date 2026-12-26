import { BOARD, smudge } from '../render/chalk'
import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { ChevronsLeftRight, Circle, Eraser, FolderOpen, Hand, HelpCircle, Library, Maximize, MousePointer2, Palette, PanelRight, Pause, Play, Redo2, RotateCcw, Ruler, Save as SaveI, Square, StepForward, Trophy, Undo2, Focus, Download, Plus } from 'lucide-react'
import { groupSel, useLab, type Mode, type Theme, type Tool } from '../state/store'
import { sim } from '../state/sim'
import { emptyScene } from '../core/model'
import { Stage, stage } from '../render/stage'
import { Interact } from '../render/interact'
import { initAudio } from '../render/audio'
import { Ico } from './icons'
import { RightPanel, Rulers } from './Panels'
import { Bottom } from './Bottom'
import { Chk, Num, useTick, fmt } from './bits'
import { Dialogs, ExportMenu, InfoCard } from './Dialogs'
import { OpticsLab } from '../labs/optics/OpticsLab'
import { EmLab } from '../labs/em/EmLab'
import { EvoLab } from '../labs/evolution/EvoLab'
import { GesturePanel } from '../labs/gesture/GesturePanel'
import { Marks } from './Challenges'
import { SelBar, TopSmall, useSmall } from './Mobile'
import { loadMaterials, saveScene, get } from '../io/storage'

const Lab3D = lazy(() => import('../labs/three/Lab3D'))
export const inter = { current: null as Interact | null }
const TOOLS: ([Tool, string, (p: { size?: number }) => ReactNode] | null)[] = [
  ['select', '选择与移动 V', MousePointer2], ['pan', '平移画布 H', Hand], null,
  ['draw', '自由手绘 B', Ico.smart], ['circle', '圆 C', Circle], ['box', '矩形 R', Square], ['poly', '多边形 P', Ico.poly], ['line', '杆 L', Ico.line], ['gear', '齿轮 G', Ico.gear], ['rack', '齿条', Ico.rack], null,
  ['revolute', '转动关节 J', Ico.revolute], ['motor', '电机 M', Ico.motor], ['weld', '固定连接 W', Ico.weld], ['prismatic', '滑动关节', Ico.prismatic], ['wheel', '悬挂轮轴', Ico.wheel], ['spring', '弹簧阻尼器 S', Ico.spring], ['rope', '绳索', Ico.rope], ['chain', '链条', Ico.chain], ['pulley', '滑轮组', Ico.pulley], ['hydraulic', '液压缸', Ico.hydraulic], ['gearlink', '齿轮啮合约束', Ico.gearlink], ['belt', '皮带传动', Ico.belt], ['cardan', '万向连接', Ico.cardan], null,
  ['fluid', '液体 F', Ico.fluid], ['emitter', '流体喷射器', Ico.emitter], ['drain', '排水口', Ico.drain], null,
  ['measure', '测量 T', Ruler], ['erase', '橡皮 E', Eraser],
]
const HINT: Partial<Record<Tool, string>> = {
  draw: '画一笔闭合图形或线条，自动识别并生成物体', circle: '从圆心向外拖动', box: '拖出对角线，按住 Shift 为正方形', poly: '依次点击顶点，点回起点或双击完成', line: '拖出一根杆，按住 Shift 锁定角度',
  revolute: '点击两个物体重叠处；只有一个物体时固定到背景。也可从车轮拖到车身', motor: '点击已有关节即装上电机，或点击两物体重叠处', weld: '点击重叠处固定，或从一个物体拖到另一个', prismatic: '在重叠处按下并沿滑动方向拖动', wheel: '在车轮中心点击（需与车身重叠），拖动可改变悬挂方向', spring: '从一个物体拖到另一个物体或空白处', rope: '从一个物体拖到另一个物体或空白处', chain: '从一个物体拖到另一个物体或空白处', pulley: '从一个物体拖到另一个物体', hydraulic: '从一个物体拖到另一个物体或空白处', gearlink: '在两个带转轴的齿轮间拖动', belt: '在两个带转轴的圆盘间拖动', cardan: '在两个带转轴的圆盘间拖动',
  gear: '点击放置；靠近同模数齿轮会自动啮合', rack: '点击放置；靠近齿轮上下方会自动啮合', fluid: '拖出一块液体', emitter: '按下并向喷射方向拖动', drain: '拖出排水区域', measure: '拖动测量距离与角度', erase: '点击或划过以删除',
}
const canvasTool = (t: Tool) => t !== 'select' && t !== 'pan'
export function App() {
  const { theme, mode, right } = useLab(useShallow(s => ({ theme: s.theme, mode: s.mode, right: s.rightOpen })))
  useEffect(() => { document.documentElement.dataset.t = theme; if (theme === 'board') document.documentElement.style.setProperty('--smudge', `url(${smudge().toDataURL()})`) }, [theme])
  useEffect(() => { void loadMaterials(); initAudio() }, [])
  const small = useSmall(), gest = useLab(q => q.gesture), toast = useLab(q => q.toast)
  return <div className={'app' + (mode === 'mech' ? '' : ' lab')}>{small ? <TopSmall /> : <Top />}{mode === 'mech' && <><Left /><Canvas small={small} />{right && <RightPanel />}<Bottom /></>}{mode === 'optics' && <OpticsLab />}{mode === 'em' && <EmLab />}{mode === 'evo' && <EvoLab />}{mode === 'three' && <Suspense fallback={<p className="note" style={{ padding: 20 }}>正在加载 3D 实验室</p>}><Lab3D /></Suspense>}{mode !== 'mech' && toast && <div className={'toast fx' + (toast.bad ? ' bad' : '')} role="status">{toast.text}</div>}{gest && <GesturePanel onClose={() => useLab.getState().set({ gesture: false })} />}<Dialogs /></div>
}
const MODES: [Mode, string][] = [['mech', '力学'], ['optics', '光学'], ['em', '电磁'], ['evo', '进化'], ['three', '3D']]
function Top() {
  const s = useLab(useShallow(s => ({ running: s.running, active: s.active, past: s.past.length, future: s.future.length, theme: s.theme, mode: s.mode, gesture: s.gesture, right: s.rightOpen, ts: s.doc.settings.timeScale, set: s.set, undo: s.undo, redo: s.redo, play: s.play, pause: s.pause, reset: s.reset, step: s.stepOnce, edit: s.edit }))), [menu, setMenu] = useState<{ x: number; k: string } | null>(null)
  const open = (k: string) => (e: React.MouseEvent) => { const x = e.currentTarget.getBoundingClientRect().left; setMenu(menu?.k === k ? null : { x: Math.min(x, innerWidth - 230), k }) }
  return <header className="top"><div className="logo"><Ico.logo size={24} /><span>PhysicsLab</span></div><nav className="tabs" aria-label="实验室">{MODES.map(([k, n]) => <button key={k} aria-pressed={s.mode === k} data-mode={k} onClick={() => { s.pause(); s.set({ mode: k, preset: '' }) }}>{n}</button>)}</nav>
    {s.mode === 'mech' && <><button className="ib play" onClick={s.running ? s.pause : s.play} title="运行或暂停 Enter">{s.running ? <Pause size={16} /> : <Play size={16} />}{s.running ? '暂停' : '运行'}</button><button className="ib" title="单步 ." onClick={s.step}><StepForward size={18} /></button><button className="ib" title="重置到初始状态 0" disabled={!s.active} onClick={s.reset}><RotateCcw size={18} /></button>
      <select aria-label="时间倍率" title="时间倍率" style={{ width: 66 }} value={s.ts} onChange={e => s.edit(d => ({ ...d, settings: { ...d.settings, timeScale: +e.target.value } }), { merge: 'ts' })}>{[...new Set([0.1, 0.25, 0.5, 1, 2, 4, 8, 16, s.ts])].sort((a, b) => a - b).map(v => <option key={v} value={v}>{v}×</option>)}</select><span className="sep" />
      <button className="ib" title="撤销 Ctrl+Z" disabled={!s.past} onClick={s.undo}><Undo2 size={18} /></button><button className="ib" title="重做 Ctrl+Y" disabled={!s.future} onClick={s.redo}><Redo2 size={18} /></button><span className="sep" />
      <button className="ib" title="新建场景" onClick={() => { s.set({ example: null, challenge: null }); useLab.getState().loadDoc(emptyScene()); s.set({ tool: 'draw' }); stage.current?.fit() }}><Plus size={18} /></button><button className="ib" title="保存 Ctrl+S" onClick={() => s.set({ dialog: 'save' })}><SaveI size={18} /></button><button className="ib" title="打开 Ctrl+O" onClick={() => s.set({ dialog: 'open' })}><FolderOpen size={18} /></button><button className="ib" title="导出" aria-label="导出" onClick={open('export')}><Download size={18} /></button>
      <button className="ib" onClick={() => s.set({ dialog: 'library' })} title="示例场景"><Library size={18} />示例</button></>}<button className="ib" onClick={() => s.set({ dialog: 'challenges' })} title="挑战关卡"><Trophy size={17} />挑战</button>
    <span className="grow" /><button className="ib" title="手势控制" aria-pressed={s.gesture} onClick={() => s.set({ gesture: !s.gesture })}><Hand size={18} /></button><button className="ib" title="视觉主题" aria-label="视觉主题" onClick={open('theme')}><Palette size={18} /></button>
    {s.mode === 'mech' && <button className="ib" title="缩放到全部内容 Home" onClick={() => stage.current?.fit()}><Focus size={18} /></button>}<button className="ib" title="全屏" onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => useLab.getState().say('此环境不允许全屏', true)) }}><Maximize size={18} /></button><button className="ib" title="操作教程" onClick={() => s.set({ dialog: 'help' })}><HelpCircle size={18} /></button>
    {s.mode === 'mech' && <button className="ib" title="属性面板" aria-pressed={s.right} onClick={() => s.set({ rightOpen: !s.right })}><PanelRight size={18} /></button>}
    {menu && <><div style={{ position: 'fixed', inset: 0, zIndex: 29 }} onClick={() => setMenu(null)} /><div className="menu" style={{ left: Math.max(6, menu.x), top: 48 }} onClick={() => setMenu(null)}>{menu.k === 'theme' ? ([['paper', '工程绘图纸', '#f2f4ef'], ['dark', '工业设计深色', '#16181a'], ['real', '机械实验室', '#a9b3ae'], ['board', '黑板', BOARD]] as [Theme, string, string][]).map(([k, n, c]) => <button key={k} onClick={() => s.set({ theme: k })}><i style={{ width: 16, height: 16, borderRadius: 4, background: c, border: '1px solid var(--line)' }} />{n}{s.theme === k && <kbd>当前</kbd>}</button>) : <ExportMenu />}</div></>}
  </header>
}
function Left() { const { tool, set } = useLab(useShallow(s => ({ tool: s.tool, set: s.set }))); return <nav className="left" aria-label="工具">{TOOLS.map((t, i) => t ? (() => { const [k, n, C] = t; return <button key={k} data-tool={k} title={n} aria-label={n} aria-pressed={tool === k} onClick={() => set({ tool: k })}><C size={20} /></button> })() : <hr key={i} />)}</nav> }
function ToolOpts() {
  const s = useLab(useShallow(s => ({ tool: s.tool, smart: s.smart, thick: s.thick, gear: s.gear, set: s.set, fk: s.fluidKind, defs: s.doc.fluid.defs }))); if (!canvasTool(s.tool)) return null; const g = s.gear
  return <div className="opts">{s.tool === 'draw' && <><button className="btn" aria-pressed={s.smart} onClick={() => s.set({ smart: true })}>智能修正</button><button className="btn" aria-pressed={!s.smart} onClick={() => s.set({ smart: false })}>原始手绘</button></>}{(s.tool === 'draw' || s.tool === 'line') && <><span className="h">线宽</span><span style={{ width: 74 }}><Num v={s.thick} unit="m" min={0.01} max={5} step={0.02} on={v => s.set({ thick: v })} /></span></>}
    {(s.tool === 'gear' || s.tool === 'rack') && <><span className="h">模数</span><span style={{ width: 84 }}><Num v={g.module * 1000} unit="mm" min={5} step={10} on={v => s.set({ gear: { ...g, module: v / 1000 } })} /></span><span className="h">齿数</span><span style={{ width: 50 }}><Num v={g.teeth} min={6} max={200} step={1} d={0} on={v => s.set({ gear: { ...g, teeth: Math.round(v) } })} /></span><span className="h">压力角</span><span style={{ width: 54 }}><Num v={g.pressure} unit="°" min={14} max={30} step={1} on={v => s.set({ gear: { ...g, pressure: v } })} /></span><Chk v={g.contact} on={v => s.set({ gear: { ...g, contact: v } })}>轮齿接触</Chk></>}
    {(s.tool === 'fluid' || s.tool === 'emitter') && <select style={{ width: 110 }} value={s.fk} onChange={e => s.set({ fluidKind: e.target.value })}>{s.defs.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select>}<span className="h">{HINT[s.tool]}</span></div>
}
function Canvas({ small }: { small: boolean }) {
  const el = useRef<HTMLDivElement>(null), toast = useLab(s => s.toast)
  useEffect(() => {
    const s = new Stage(); stage.current = s; let it: Interact | null = null, dead = false; void s.init(el.current!).then(() => { if (dead) return; it = new Interact(s, el.current!); inter.current = it; if (useLab.getState().doc.bodies.length) s.fit(); (globalThis as any).__lab.stage = s; (globalThis as any).__lab.inter = it }).catch(e => useLab.getState().say('图形初始化失败：' + e.message, true))
    const g = () => groupSel(true), u = () => groupSel(false), sv = () => useLab.setState({ dialog: 'save' }), op = () => useLab.setState({ dialog: 'open' }); addEventListener('lab:group', g); addEventListener('lab:ungroup', u); addEventListener('lab:save', sv); addEventListener('lab:open', op)
    const probe = () => { const st = useLab.getState(), ids = st.sel.filter(i => st.doc.bodies.some(b => b.id === i)).slice(0, 12); if (ids.length) sim.probe(ids) }, off = useLab.subscribe((a, b) => { if (a.sel !== b.sel) probe() })
    const auto = setInterval(() => { const st = useLab.getState(); if (st.doc.bodies.length && st.past.length) void saveScene('autosave', st.doc, true) }, 20000)
    return () => { dead = true; it?.dispose(); s.destroy(); stage.current = null; removeEventListener('lab:group', g); removeEventListener('lab:ungroup', u); removeEventListener('lab:save', sv); removeEventListener('lab:open', op); off(); clearInterval(auto) }
  }, [])
  return <main className="canvas"><div className="pixi" ref={el} /><Marks /><Rulers /><ToolOpts />{small && <SelBar />}<InfoCard /><Status />{toast && <div className={'toast' + (toast.bad ? ' bad' : '')} role="status">{toast.text}</div>}</main>
}
function Status() {
  useTick(200); const st = useLab(useShallow(s => ({ fps: s.fps, n: s.doc.bodies.length, a: s.active }))), n = sim.snap, h = inter.current?.hover, l = inter.current?.label()
  return <div className="stat">{l && <b style={{ color: 'var(--acc)' }}>{l}</b>}{h && <span className="x">{h.x.toFixed(2)}, {h.y.toFixed(2)} m</span>}<span>{st.a ? sim.bodies.size : st.n} 物体</span>{st.a && n && <><span className="x">{fmt(n.ms, 2)} ms/步</span>{n.rate < 0.95 && <span style={{ color: 'var(--warn)' }}>实际 {Math.round(n.rate * 100)}% 速度</span>}{n.iter < 1 && <span className="x">迭代 {Math.round(n.iter * 100)}%</span>}</>}<span>{st.fps} fps</span></div>
}
void ChevronsLeftRight; void get
