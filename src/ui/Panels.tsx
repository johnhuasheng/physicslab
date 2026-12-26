import { useEffect, useRef, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, Group, Lock, Plus, Trash2, Ungroup, Unlock } from 'lucide-react'
import { deleteSel, copySel, groupSel, paste, patchBodies, patchJoint, patchSettings, resetSettings, useLab } from '../state/store'
import { sim } from '../state/sim'
import { GRAVITIES, JOINT_NAMES, uid, type BodyDoc, type JointDoc, type Shape } from '../core/model'
import { allMaterials, customMaterials, material, registerMaterial, type Material } from '../core/materials'
import { shapeArea } from '../core/geometry/shape'
import { gearGeo } from '../core/geometry/gear'
import { dist } from '../core/geometry/poly'
import { swatch } from '../render/textures'
import { stage } from '../render/stage'
import { defaultMotor } from '../render/interact'
import { ExampleCard, wide } from './Library'
import { ChallengeCard } from './Challenges'
import { Chk, Num, Row, Sec, Slide, fmt, useTick } from './bits'
import { saveMaterials } from '../io/storage'

const D = Math.PI / 180
export function RightPanel() {
  const { doc, sel, active } = useLab(useShallow(s => ({ doc: s.doc, sel: s.sel, active: s.active })))
  const bodies = sel.map(i => doc.bodies.find(b => b.id === i) ?? (active ? sim.bodies.get(i) : undefined)).filter(Boolean) as BodyDoc[]
  const joint = sel.length === 1 ? doc.joints.find(j => j.id === sel[0]) : undefined
  const fl = sel.length === 1 && [...doc.fluid.blocks, ...doc.fluid.emitters, ...doc.fluid.drains].some(x => x.id === sel[0])
  return <aside className="right">{wide() && <><ExampleCard dock /><ChallengeCard dock /></>}{bodies.length ? <BodyPanel bodies={bodies} /> : joint ? <JointPanel j={joint} /> : fl ? <FluidPanel id={sel[0]} /> : <WorldPanel />}</aside>
}
function MatGrid({ value, on }: { value?: string; on: (m: Material) => void }) {
  const th = useLab(s => s.theme); return <div className="mats">{allMaterials().map(m => <button key={m.id} aria-pressed={value === m.id} onClick={() => on(m)} title={`密度 ${m.density} kg/m³，摩擦 ${m.friction}，弹性 ${m.restitution}`}><span style={{ backgroundImage: `url(${swatch(m, th)})` }} />{m.name}</button>)}</div>
}
function BodyPanel({ bodies }: { bodies: BodyDoc[] }) {
  const ids = bodies.map(b => b.id), b = bodies[0], one = bodies.length === 1, act = useLab(s => s.active), depth = useLab(s => s.doc.settings.depth), layers = useLab(s => s.doc.layers)
  const same = <K extends keyof BodyDoc>(k: K) => bodies.every(x => x[k] === b[k]) ? b[k] : undefined
  const set = (p: Partial<BodyDoc>, m?: string) => patchBodies(ids, p, m && m + ids[0]); const mass = shapeArea(b.shape) * b.density * depth
  return <>
    <Sec t={one ? <input type="text" value={b.name} onChange={e => set({ name: e.target.value }, 'name')} aria-label="名称" /> : `已选 ${bodies.length} 个物体`} right={<>
      <button className="ib" title="复制 Ctrl+D" onClick={() => { copySel(); paste() }}><Copy size={16} /></button><button className="ib" title="删除 Del" onClick={deleteSel}><Trash2 size={16} /></button></>}>
      {one && <Live id={b.id} />}
      {!one && <div className="btns"><button className="btn" onClick={() => groupSel(true)}><Group size={15} />组合</button><button className="btn" onClick={() => groupSel(false)}><Ungroup size={15} />解组</button></div>}
      {one && b.group && <div className="btns"><button className="btn" onClick={() => groupSel(false)}><Ungroup size={15} />解组</button></div>}
    </Sec>
    <Sec t="材料"><MatGrid value={same('material')} on={m => set({ material: m.id, density: m.density, friction: m.friction, restitution: m.restitution, toughness: m.toughness, breakable: m.toughness > 0, color: undefined })} /></Sec>
    <Sec t="物理属性">
      {one && <Row l="质量"><Num v={mass} unit="kg" min={1e-4} step={1} d={3} on={v => set({ density: v / (shapeArea(b.shape) * depth) })} /></Row>}
      <Row l="密度"><Num v={same('density')} unit="kg/m³" min={0.1} step={50} on={v => set({ density: v })} /></Row>
      <Row l="摩擦系数"><Num v={same('friction')} min={0} max={5} step={0.05} on={v => set({ friction: v })} /></Row>
      <Row l="弹性系数"><Num v={same('restitution')} min={0} max={1} step={0.05} on={v => set({ restitution: v })} /></Row>
      <Row l="空气阻力 Cd"><Num v={same('drag')} min={0} max={20} step={0.05} on={v => set({ drag: v })} /></Row>
      <Row l="初速度"><div className="two"><Num v={same('vx')} unit="m/s" on={v => set({ vx: v })} /><Num v={same('vy')} unit="m/s" on={v => set({ vy: v })} /></div></Row>
      <Row l="角速度"><Num v={same('w')} unit="rad/s" on={v => set({ w: v })} /></Row>
      <Row l="传送带速度"><Num v={bodies.every(x => x.surface === b.surface) ? b.surface ?? 0 : undefined} unit="m/s" on={v => set({ surface: v || undefined })} /></Row>
      <Chk v={!!same('fixed')} on={v => set({ fixed: v })}>固定在背景上</Chk><Chk v={!!same('collide')} on={v => set({ collide: v })}>参与碰撞</Chk><Chk v={!!same('noRotate')} on={v => set({ noRotate: v })}>禁止转动</Chk>
      <Chk v={!!same('breakable')} on={v => set({ breakable: v, toughness: b.toughness || material(b.material).toughness || 20000 })}>可破碎（简化模型）</Chk>
      {same('breakable') && <Row l="断裂能"><Num v={same('toughness') as number} unit="J/m²" min={1} step={500} on={v => set({ toughness: v })} /></Row>}
    </Sec>
    {one && <Sec t="几何"><ShapeForm b={b} on={s => set({ shape: s }, 'shape')} />
      {!act && <><Row l="位置"><div className="two"><Num v={b.x} unit="m" on={v => set({ x: v })} /><Num v={b.y} unit="m" on={v => set({ y: v })} /></div></Row><Row l="角度"><Num v={b.a / D} unit="°" step={5} on={v => set({ a: v * D })} /></Row></>}
      <Row l="图层"><select value={b.layer} onChange={e => set({ layer: e.target.value })}>{layers.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Row>
      <Row l="颜色"><input type="color" value={b.color ?? material(b.material).color} onChange={e => set({ color: e.target.value }, 'color')} /></Row></Sec>}
  </>
}
function Live({ id }: { id: string }) {
  useTick(); const p = sim.active ? sim.pose(id) : null, r = sim.series.get(id)?.at(-1), b = sim.bodies.get(id) ?? useLab.getState().doc.bodies.find(x => x.id === id); if (!b) return null
  const m = shapeArea(b.shape) * b.density * useLab.getState().doc.settings.depth; if (!p) return <p className="note">质量 {fmt(m)} kg。运行后在此显示实时位置、速度、受力与能量。</p>
  const v = Math.hypot(p.vx, p.vy), I = r && Math.abs(r[8]) > 1e-6 ? 2 * (r[10] - 0.5 * m * (r[3] ** 2 + r[4] ** 2)) / r[8] ** 2 : NaN
  const kv: [string, string][] = [['x', fmt(p.x) + ' m'], ['y', fmt(p.y) + ' m'], ['速度', fmt(v) + ' m/s'], ['加速度', fmt(Math.hypot(p.ax, p.ay)) + ' m/s²'], ['角速度', fmt(p.w) + ' rad/s'], ['角加速度', fmt(r?.[9] ?? 0) + ' rad/s²'], ['质量', fmt(m) + ' kg'], ['转动惯量', fmt(I) + ''], ['动能', fmt(r?.[10] ?? 0.5 * m * v * v) + ' J'], ['势能', fmt(r?.[11] ?? 0) + ' J'], ['动量', fmt(m * v) + ''], ['合力', fmt(r?.[14] ?? 0) + ' N'], ['接触力', fmt(r?.[15] ?? 0) + ' N'], ['约束力', fmt(r?.[16] ?? 0) + ' N']]
  return <div className="kv">{kv.map(([k, x]) => [<span key={k}>{k}</span>, <b key={k + 'v'}>{x}</b>])}</div>
}
function ShapeForm({ b, on }: { b: BodyDoc; on: (s: Shape) => void }) {
  const s = b.shape; switch (s.kind) {
    case 'circle': return <Row l="半径"><Num v={s.r} unit="m" min={0.01} step={0.05} on={r => on({ ...s, r })} /></Row>
    case 'box': return <Row l="宽 × 高"><div className="two"><Num v={s.w} unit="m" min={0.01} on={w => on({ ...s, w })} /><Num v={s.h} unit="m" min={0.01} on={h => on({ ...s, h })} /></div></Row>
    case 'ellipse': return <Row l="半轴"><div className="two"><Num v={s.rx} unit="m" min={0.01} on={rx => on({ ...s, rx })} /><Num v={s.ry} unit="m" min={0.01} on={ry => on({ ...s, ry })} /></div></Row>
    case 'path': return <Row l="粗细"><Num v={s.thick} unit="m" min={0.01} step={0.02} on={thick => on({ ...s, thick })} /></Row>
    case 'gear': case 'rack': { const g = gearGeo(s.module, s.teeth, s.pressure); return <><Row l="模数"><Num v={s.module * 1000} unit="mm" min={5} step={5} on={v => on({ ...s, module: v / 1000 })} /></Row><Row l="齿数"><Num v={s.teeth} min={6} max={200} step={1} d={0} on={v => on({ ...s, teeth: Math.round(v) })} /></Row><Row l="压力角"><Num v={s.pressure / D} unit="°" min={14} max={30} step={1} on={v => on({ ...s, pressure: v * D })} /></Row><Row l="传动方式"><select value={s.contact ? 1 : 0} onChange={e => on({ ...s, contact: e.target.value === '1' })}><option value={0}>约束传动（快、精确）</option><option value={1}>轮齿接触碰撞</option></select></Row>{s.kind === 'gear' && <p className="note">分度圆 {fmt(2 * g.rp, 3)} m，齿顶圆 {fmt(2 * g.ra, 3)} m，基圆 {fmt(2 * g.rb, 3)} m，齿距 {fmt(g.pitch, 3)} m</p>}</> }
    default: return <p className="note">{s.pts.length} 个顶点，面积 {fmt(shapeArea(s), 3)} m²</p>
  }
}
function JointPanel({ j }: { j: JointDoc }) {
  useTick(200); const doc = useLab(s => s.doc), set = (p: Partial<JointDoc>, m?: string) => patchJoint(j.id, p, m && m + j.id), nm = (i: string | null) => i ? doc.bodies.find(b => b.id === i)?.name ?? '?' : '背景', f = sim.active ? sim.snap?.jf[j.id] : null, lin = j.type === 'prismatic', m = j.motor
  const broken = sim.active && !sim.joints.has(j.id), k = (x: BodyDoc | undefined) => x && x.shape.kind === 'gear' ? x.shape.teeth : 0
  return <>
    <Sec t={JOINT_NAMES[j.type]} right={<button className="ib" title="删除" onClick={deleteSel}><Trash2 size={16} /></button>}>
      <p className="note" style={{ marginTop: 0 }}>{nm(j.a)} ↔ {nm(j.b)}</p>{broken && <p style={{ color: 'var(--warn)' }}>已断裂。重置后恢复。</p>}
      {f && !broken && <div className="kv"><span>约束力</span><b>{fmt(Math.hypot(f[0], f[1]))} N</b><span>力矩</span><b>{fmt(f[2])} N·m</b></div>}
    </Sec>
    {['revolute', 'wheel', 'prismatic'].includes(j.type) && <Sec t="电机" right={<Chk v={!!m?.on} on={v => set({ motor: { ...(m ?? { ...defaultMotor()!, speed: lin ? 1 : 60 }), on: v } })}>启用</Chk>}>
      {m && <><Row l="目标转速"><Num v={m.speed} unit={lin ? 'm/s' : 'rpm'} min={0} step={lin ? 0.1 : 10} on={v => set({ motor: { ...m, speed: v } })} /></Row>
        {!lin && <Slide v={m.speed} min={0} max={Math.max(300, m.speed)} step={1} on={v => set({ motor: { ...m, speed: v } }, 'ms')} />}
        <Row l={lin ? '最大推力' : '最大扭矩'}><Num v={m.torque} unit={lin ? 'N' : 'N·m'} min={0} step={50} on={v => set({ motor: { ...m, torque: v } })} /></Row>
        <Row l="加速度限制"><Num v={m.accel} unit={lin ? 'm/s²' : 'rpm/s'} min={0} step={10} on={v => set({ motor: { ...m, accel: v } })} /></Row>
        <Row l="方向"><div className="two"><button className="btn" aria-pressed={m.dir === 1} onClick={() => set({ motor: { ...m, dir: 1 } })}>{lin ? '正向' : '顺时针'}</button><button className="btn" aria-pressed={m.dir === -1} onClick={() => set({ motor: { ...m, dir: -1 } })}>{lin ? '反向' : '逆时针'}</button></div></Row></>}
    </Sec>}
    <Sec t="参数">
      {['revolute', 'prismatic'].includes(j.type) && <><Row l={lin ? '摩擦力' : '轴承摩擦'}><Num v={j.bearing ?? 0} unit={lin ? 'N' : 'N·m'} min={0} step={1} on={v => set({ bearing: v })} /></Row>
        <Chk v={!!j.limit?.on} on={v => set({ limit: { lo: j.limit?.lo ?? (lin ? -1 : -0.785), hi: j.limit?.hi ?? (lin ? 1 : 0.785), on: v } })}>启用限位</Chk>{j.limit?.on && <Row l="范围"><div className="two">{(['lo', 'hi'] as const).map(q => <Num key={q} v={lin ? j.limit![q] : j.limit![q] / D} unit={lin ? 'm' : '°'} step={lin ? 0.1 : 5} on={v => set({ limit: { ...j.limit!, [q]: lin ? v : v * D } })} />)}</div></Row>}</>}
      {(j.type === 'spring' || j.type === 'wheel') && <><Row l="刚度 k"><Num v={j.k} unit="N/m" min={0} step={50} on={v => set({ k: v })} /></Row><Row l="阻尼 c"><Num v={j.c} unit="N·s/m" min={0} step={5} on={v => set({ c: v })} /></Row></>}
      {j.type === 'spring' && <><Row l="原长"><Num v={j.rest} unit="m" min={0} on={v => set({ rest: v })} /></Row><p className="note">刚度设为 0 即为纯阻尼器。</p></>}
      {j.type === 'rope' && <Row l="绳长"><Num v={j.len} unit="m" min={0.01} on={v => set({ len: v })} /></Row>}
      {j.type === 'pulley' && <><Row l="滑轮比"><Num v={j.ratio} min={0.1} on={v => set({ ratio: v })} /></Row><p className="note">两侧绳长满足 L₁ + 比值 × L₂ = 常数。选中后可拖动定滑轮。</p></>}
      {j.type === 'hydraulic' && j.cyl && <><Row l="行程"><div className="two"><Num v={j.cyl.lo} unit="m" min={0.05} on={v => set({ cyl: { ...j.cyl!, lo: v } })} /><Num v={j.cyl.hi} unit="m" min={0.05} on={v => set({ cyl: { ...j.cyl!, hi: v } })} /></div></Row><Row l="伸出量"><Slide v={j.cyl.target} min={0} max={1} on={v => set({ cyl: { ...j.cyl!, target: v } }, 'cy')} /></Row><Row l="速度"><Num v={j.cyl.speed} unit="m/s" min={0.01} on={v => set({ cyl: { ...j.cyl!, speed: v } })} /></Row><Row l="最大推力"><Num v={j.cyl.force} unit="N" min={0} step={100} on={v => set({ cyl: { ...j.cyl!, force: v } })} /></Row><p className="note">近似模型：限速、限力的长度伺服，不计油液压缩性与泄漏。</p></>}
      {j.type === 'gear' && <><Row l="约束比"><Num v={j.ratio} step={0.1} on={v => v && set({ ratio: v })} /></Row>{k(doc.bodies.find(b => b.id === j.a)) > 0 && k(doc.bodies.find(b => b.id === j.b)) > 0 && <p className="note">齿数 {k(doc.bodies.find(b => b.id === j.a))} : {k(doc.bodies.find(b => b.id === j.b))}，从动轮转速为主动轮的 {fmt(1 / (j.ratio || 1), 3)} 倍，方向相反。</p>}</>}
      {j.type === 'belt' && <><Row l="传动比"><Num v={j.ratio} on={v => v && set({ ratio: v })} /></Row><Row l="打滑力矩"><Num v={j.slip} unit="N·m" min={0} step={10} on={v => set({ slip: v })} /></Row><p className="note">比值为负表示交叉皮带（反向）。负载超过打滑力矩时皮带打滑。</p></>}
      {j.type === 'cardan' && <><Row l="轴夹角"><Num v={(j.beta ?? 0) / D} unit="°" min={0} max={70} step={5} on={v => set({ beta: v * D })} /></Row><p className="note">二维画布中以两轴转角的真实不等速关系 tanθ₂ = tanθ₁·cosβ 近似；空间结构见 3D 实验室。</p></>}
      {!['gear', 'belt', 'cardan'].includes(j.type) && <><Chk v={!!j.breakable} on={v => set({ breakable: v, maxForce: j.maxForce ?? 2000 })}>可断裂（简化模型）</Chk>{j.breakable && <><Row l="断裂拉力"><Num v={j.maxForce} unit="N" min={0} step={100} on={v => set({ maxForce: v })} /></Row>{j.type === 'weld' && <Row l="断裂力矩"><Num v={j.maxTorque ?? 0} unit="N·m" min={0} step={100} on={v => set({ maxTorque: v })} /></Row>}</>}</>}
      {j.a && !['gear', 'belt', 'cardan', 'pulley'].includes(j.type) && <Chk v={!!j.collide} on={v => set({ collide: v })}>两端物体相互碰撞</Chk>}
    </Sec>
  </>
}
function FluidPanel({ id }: { id: string }) {
  const F = useLab(s => s.doc.fluid), edit = useLab(s => s.edit), set = (k: 'blocks' | 'emitters' | 'drains', p: any) => edit(d => ({ ...d, fluid: { ...d.fluid, [k]: (d.fluid[k] as any[]).map(q => q.id === id ? { ...q, ...p } : q) } }), { merge: 'fl' + id })
  const b = F.blocks.find(q => q.id === id), e = F.emitters.find(q => q.id === id), d = F.drains.find(q => q.id === id), Kind = ({ v, on }: { v: string; on: (s: string) => void }) => <Row l="液体"><select value={v} onChange={x => on(x.target.value)}>{F.defs.map(q => <option key={q.id} value={q.id}>{q.name}</option>)}</select></Row>
  const del = <button className="ib" onClick={deleteSel} title="删除"><Trash2 size={16} /></button>
  return <>{b && <Sec t="液体区域" right={del}><Kind v={b.fluid} on={v => set('blocks', { fluid: v })} /><Row l="宽 × 高"><div className="two"><Num v={b.w} unit="m" min={0.1} on={w => set('blocks', { w })} /><Num v={b.h} unit="m" min={0.1} on={h => set('blocks', { h })} /></div></Row></Sec>}
    {e && <Sec t="流体喷射器" right={del}><Chk v={e.on} on={v => set('emitters', { on: v })}>开启</Chk><Kind v={e.fluid} on={v => set('emitters', { fluid: v })} /><Row l="流速"><Num v={e.speed} unit="m/s" min={0} on={speed => set('emitters', { speed })} /></Row><Row l="流量"><Num v={e.rate} unit="粒子/s" min={0} step={20} on={rate => set('emitters', { rate })} /></Row><Row l="口径"><Num v={e.width} unit="m" min={0.05} on={width => set('emitters', { width })} /></Row><Row l="方向"><Num v={e.a / D} unit="°" step={5} on={v => set('emitters', { a: v * D })} /></Row></Sec>}
    {d && <Sec t="排水口" right={del}><Chk v={d.on} on={v => set('drains', { on: v })}>开启</Chk><Row l="宽 × 高"><div className="two"><Num v={d.w} unit="m" min={0.1} on={w => set('drains', { w })} /><Num v={d.h} unit="m" min={0.1} on={h => set('drains', { h })} /></div></Row></Sec>}<FluidGlobal /></>
}
function FluidGlobal() {
  const F = useLab(s => s.doc.fluid), edit = useLab(s => s.edit), set = (p: any, m?: string) => edit(d => ({ ...d, fluid: { ...d.fluid, ...p } }), { merge: m }); useTick(400); const n = sim.active ? sim.snap?.fluid : null
  return <Sec t="流体参数">{n && <div className="kv"><span>粒子</span><b>{n.n}</b><span>每步耗时</span><b>{fmt(n.ms)} ms</b><span>计算设备</span><b>{n.dev === 'GPU' ? '显卡' : '处理器'}</b></div>}
    <Row l="计算设备" title="自动：粒子超过 1500 且有可用显卡时用 WebGPU 计算"><select aria-label="流体计算设备" value={useLab.getState().fluidDev} onChange={e => useLab.getState().set({ fluidDev: e.target.value as any })}><option value="auto">自动</option><option value="on">显卡</option><option value="off">处理器</option></select></Row>
    <Row l="粒子半径"><Num v={F.radius} unit="m" min={0.02} max={0.3} step={0.01} on={v => set({ radius: v })} /></Row><Row l="粒子上限"><Num v={F.max} min={100} max={100000} step={500} d={0} on={v => set({ max: Math.round(v) })} /></Row>
    <Row l="模式"><select value={F.quality} onChange={e => set({ quality: e.target.value })}><option value="fast">高性能</option><option value="fine">高精度</option></select></Row>
    {F.defs.map((q, i) => <div key={q.id} style={{ marginTop: 6 }}><Chk v={useLab.getState().fluidKind === q.id} on={() => useLab.getState().set({ fluidKind: q.id })}><span style={{ width: 11, height: 11, borderRadius: 6, background: q.color }} />{q.name}</Chk><Row l="密度"><Num v={q.density} unit="kg/m³" min={50} step={50} on={v => set({ defs: F.defs.map((x, k) => k === i ? { ...x, density: v } : x) })} /></Row><Row l="黏度系数"><Num v={q.viscosity} min={0} max={3} step={0.02} on={v => set({ defs: F.defs.map((x, k) => k === i ? { ...x, viscosity: v } : x) })} /></Row></div>)}</Sec>
}
function WorldPanel() {
  const st = useLab(useShallow(s => ({ s: s.doc.settings, layers: s.doc.layers, al: s.activeLayer, dbg: s.dbg, mat: s.mat, snap: s.snap, guides: s.guides, auto: s.auto, sound: s.sound, follow: s.follow, set: s.set, edit: s.edit, fl: s.doc.fluid.blocks.length + s.doc.fluid.emitters.length }))), S = st.s, tool = useLab(s => s.tool), [, force] = useState(0)
  const L = (f: (l: typeof st.layers) => typeof st.layers) => st.edit(d => ({ ...d, layers: f(d.layers) }))
  return <>
    <Sec t="新物体材料" right={<button className="ib" title="自动：圆用橡胶，齿轮用钢，其余用木材" aria-pressed={st.mat === 'auto'} onClick={() => st.set({ mat: 'auto' })}>自动</button>}><MatGrid value={st.mat} on={m => st.set({ mat: m.id })} /><CustomMat after={() => force(x => x + 1)} /></Sec>
    {(['fluid', 'emitter', 'drain'].includes(tool) || st.fl > 0) && <FluidGlobal />}
    <Sec t="环境"><div className="btns" style={{ marginTop: 0 }}>{GRAVITIES.map(g => <button key={g.name} className="btn" aria-pressed={S.gravity === g.g} onClick={() => patchSettings({ gravity: g.g, airDensity: g.air })}>{g.name}</button>)}</div>
      <Row l="重力"><Num v={S.gravity} unit="m/s²" min={0} max={300} on={v => patchSettings({ gravity: v })} /></Row><Row l="重力方向"><Num v={S.gravityAngle} unit="°" step={5} on={v => patchSettings({ gravityAngle: v })} /></Row>
      <Row l="空气密度"><Num v={S.airDensity} unit="kg/m³" min={0} max={1000} on={v => patchSettings({ airDensity: v })} /></Row><Row l="全局摩擦倍率"><Num v={S.frictionScale} min={0} max={5} on={v => patchSettings({ frictionScale: v })} /></Row><Row l="物体厚度" title="把二维面积换算成质量时使用的厚度"><Num v={S.depth} unit="m" min={0.001} step={0.01} on={v => patchSettings({ depth: v })} /></Row>
      <Chk v={S.ground} on={v => patchSettings({ ground: v })}>无限地面</Chk><Chk v={S.destruct} on={v => patchSettings({ destruct: v })}>允许破碎（简化模型）</Chk></Sec>
    <Sec t="计算精度"><Row l="物理频率"><select value={S.hz} onChange={e => patchSettings({ hz: +e.target.value })}>{[60, 120, 240, 480].map(h => <option key={h} value={h}>{h} Hz</option>)}</select></Row><Row l="速度迭代"><Num v={S.velIter} min={1} max={60} step={1} d={0} on={v => patchSettings({ velIter: Math.round(v) })} /></Row><Row l="位置迭代"><Num v={S.posIter} min={1} max={30} step={1} d={0} on={v => patchSettings({ posIter: Math.round(v) })} /></Row><Chk v={st.auto} on={v => st.set({ auto: v })}>动态性能调节</Chk><div className="btns"><button className="btn" onClick={resetSettings}>恢复默认</button></div></Sec>
    <Sec t="调试显示"><div className="two">{([['colliders', '碰撞体'], ['com', '质心'], ['vel', '速度矢量'], ['acc', '加速度矢量'], ['force', '作用力'], ['contacts', '接触点'], ['trail', '运动轨迹'], ['joints', '约束载荷']] as const).map(([k, n]) => <Chk key={k} v={st.dbg[k]} on={v => st.set({ dbg: { ...st.dbg, [k]: v } })}>{n}</Chk>)}</div></Sec>
    <Sec t="画布"><Chk v={st.snap} on={v => st.set({ snap: v })}>网格吸附</Chk><Chk v={st.guides} on={v => st.set({ guides: v })}>对齐辅助线</Chk><Chk v={st.follow} on={v => st.set({ follow: v })}>运行时镜头跟随选中物体</Chk><Chk v={st.sound} on={v => st.set({ sound: v })}>碰撞音效</Chk></Sec>
    <Sec t="图层" right={<button className="ib" title="新建图层" onClick={() => { const id = uid('L'); L(l => [...l, { id, name: `图层 ${l.length + 1}`, visible: true, locked: false, isolated: false }]); st.set({ activeLayer: id }) }}><Plus size={16} /></button>}>
      {[...st.layers].reverse().map(l => <div key={l.id} style={{ display: 'flex', alignItems: 'center', gap: 2, background: st.al === l.id ? 'var(--soft)' : undefined, borderRadius: 4 }} onClick={() => st.set({ activeLayer: l.id })}>
        <button className="ib" title="显示或隐藏" onClick={() => L(x => x.map(q => q.id === l.id ? { ...q, visible: !q.visible } : q))}>{l.visible ? <Eye size={15} /> : <EyeOff size={15} />}</button><button className="ib" title="锁定" onClick={() => L(x => x.map(q => q.id === l.id ? { ...q, locked: !q.locked } : q))}>{l.locked ? <Lock size={15} /> : <Unlock size={15} />}</button>
        <input type="text" value={l.name} onChange={e => L(x => x.map(q => q.id === l.id ? { ...q, name: e.target.value } : q))} />
        <button className="ib" title="上移" onClick={() => L(x => { const i = x.indexOf(x.find(q => q.id === l.id)!), y = [...x]; if (i < y.length - 1) [y[i], y[i + 1]] = [y[i + 1], y[i]]; return y })}><ArrowUp size={14} /></button><button className="ib" title="下移" onClick={() => L(x => { const i = x.findIndex(q => q.id === l.id), y = [...x]; if (i > 0) [y[i], y[i - 1]] = [y[i - 1], y[i]]; return y })}><ArrowDown size={14} /></button>
        {st.layers.length > 1 && <button className="ib" title="删除图层及其物体" onClick={() => { st.edit(d => { const ids = new Set(d.bodies.filter(b => b.layer === l.id).map(b => b.id)); return { ...d, layers: d.layers.filter(q => q.id !== l.id), bodies: d.bodies.filter(b => !ids.has(b.id)), joints: d.joints.filter(j => !ids.has(j.b) && !(j.a && ids.has(j.a))) } }); st.set({ activeLayer: st.layers.find(q => q.id !== l.id)!.id }) }}><Trash2 size={14} /></button>}</div>)}
      <Chk v={!!st.layers.find(l => l.id === st.al)?.isolated} on={v => L(x => x.map(q => q.id === st.al ? { ...q, isolated: v } : q))}>当前图层只与自身碰撞</Chk></Sec>
  </>
}
function CustomMat({ after }: { after: () => void }) {
  const [o, setO] = useState(false), [m, setM] = useState<Material>(() => ({ ...material('plastic'), id: uid('m'), name: '自定义', color: '#7a6fc0', custom: true })); if (!o) return <div className="btns"><button className="btn" onClick={() => { setM(q => ({ ...q, id: uid('m') })); setO(true) }}><Plus size={14} />自定义材料</button>{customMaterials().length > 0 && <span className="note">已有 {customMaterials().length} 种</span>}</div>
  const u = (p: Partial<Material>) => setM(q => ({ ...q, ...p }))
  return <div style={{ marginTop: 8 }}><Row l="名称"><input type="text" value={m.name} onChange={e => u({ name: e.target.value })} /></Row><Row l="密度"><Num v={m.density} unit="kg/m³" min={1} step={50} on={v => u({ density: v })} /></Row><Row l="摩擦"><Num v={m.friction} min={0} max={5} on={v => u({ friction: v })} /></Row><Row l="弹性"><Num v={m.restitution} min={0} max={1} on={v => u({ restitution: v })} /></Row><Row l="断裂能" title="0 表示不破碎"><Num v={m.toughness} unit="J/m²" min={0} step={500} on={v => u({ toughness: v })} /></Row><Row l="纹理"><select value={m.texture} onChange={e => { const b = allMaterials().find(x => x.texture === e.target.value)!; u({ texture: b.texture, sound: b.sound }) }}>{['wood', 'metal', 'rubber', 'plastic', 'glass', 'stone', 'ice', 'foam', 'concrete'].map((t, i) => <option key={t} value={t}>{['木纹', '金属', '橡胶', '塑料', '玻璃', '石材', '冰', '泡沫', '混凝土'][i]}</option>)}</select></Row><Row l="颜色"><input type="color" value={m.color} onChange={e => u({ color: e.target.value })} /></Row>
    <div className="btns"><button className="btn p" onClick={() => { registerMaterial(m); saveMaterials(customMaterials()); useLab.getState().set({ mat: m.id }); setO(false); after() }}>保存材料</button><button className="btn" onClick={() => setO(false)}>取消</button></div></div>
}
export function Rulers() {
  const h = useRef<HTMLCanvasElement>(null), v = useRef<HTMLCanvasElement>(null)
  useEffect(() => { let raf = 0, key = ''; const f = async () => { raf = requestAnimationFrame(f); const s = stage.current; if (!s?.ready || !h.current || !v.current) return; const th = useLab.getState().theme, k = `${s.view.x}|${s.view.y}|${s.view.zoom}|${s.W}|${s.H}|${th}`; if (k === key) return; key = k; drawRulers(h.current, v.current) }; f(); return () => cancelAnimationFrame(raf) }, [])
  return <><canvas className="ruler h" ref={h} /><canvas className="ruler v" ref={v} /></>
}
import { gridStep } from '../render/stage'
import { PAL } from '../render/theme'
function drawRulers(h: HTMLCanvasElement, v: HTMLCanvasElement) {
  const s = stage.current!, p = PAL[useLab.getState().theme], r = devicePixelRatio || 1, st = gridStep(s.view.zoom), dg = Math.max(0, -Math.floor(Math.log10(st) + 1e-9))
  h.width = s.W * r; h.height = 20 * r; h.style.width = s.W + 'px'; h.style.height = '20px'; v.width = 26 * r; v.height = s.H * r; v.style.width = '26px'; v.style.height = s.H + 'px'
  const a = s.toWorld(0, s.H), b = s.toWorld(s.W, 0); let g = h.getContext('2d')!; g.scale(r, r); g.fillStyle = p.rulerBg; g.fillRect(0, 0, s.W, 20); g.fillStyle = g.strokeStyle = p.rulerInk; g.font = '11px Barlow, sans-serif'; g.beginPath()
  for (let i = Math.ceil(a.x / st * 5); i * st / 5 <= b.x; i++) { const x = s.toScreen({ x: i * st / 5, y: 0 }).x, m = i % 5 === 0; g.moveTo(x, 20); g.lineTo(x, m ? 9 : 15); if (m) g.fillText((i * st / 5).toFixed(dg), x + 3, 12) } g.globalAlpha = 0.7; g.stroke()
  g = v.getContext('2d')!; g.scale(r, r); g.fillStyle = p.rulerBg; g.fillRect(0, 0, 26, s.H); g.fillStyle = g.strokeStyle = p.rulerInk; g.font = '11px Barlow, sans-serif'; g.beginPath()
  for (let i = Math.ceil(a.y / st * 5); i * st / 5 <= b.y; i++) { const y = s.toScreen({ x: 0, y: i * st / 5 }).y, m = i % 5 === 0; g.moveTo(26, y); g.lineTo(m ? 16 : 21, y); if (m) { g.save(); g.translate(11, y - 3); g.rotate(-Math.PI / 2); g.fillText((i * st / 5).toFixed(dg), 0, 0); g.restore() } } g.globalAlpha = 0.7; g.stroke(); void dist
}
