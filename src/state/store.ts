import { create } from 'zustand'
import { DEFAULT_SETTINGS, emptyScene, normalizeScene, uid, type BodyDoc, type JointDoc, type SceneDoc, type Settings, type Shape } from '../core/model'
import { material } from '../core/materials'
import type { Patch } from '../core/sim/world'
import { sim } from './sim'

export type Theme = 'paper' | 'dark' | 'real' | 'board'
export type Mode = 'mech' | 'optics' | 'em' | 'evo' | 'three'
export type Tool =
  | 'select' | 'pan' | 'draw' | 'circle' | 'box' | 'poly' | 'line' | 'gear' | 'rack' | 'erase' | 'measure'
  | 'revolute' | 'motor' | 'weld' | 'prismatic' | 'wheel' | 'spring' | 'rope' | 'chain' | 'pulley' | 'hydraulic' | 'gearlink' | 'belt' | 'cardan'
  | 'fluid' | 'emitter' | 'drain'
export interface Dbg { colliders: boolean; com: boolean; vel: boolean; acc: boolean; force: boolean; contacts: boolean; trail: boolean; joints: boolean }
export interface GearOpts { module: number; teeth: number; pressure: number; contact: boolean }

interface State {
  doc: SceneDoc; past: SceneDoc[]; future: SceneDoc[]; saved: SceneDoc
  sel: string[]; tool: Tool; mode: Mode; theme: Theme; smart: boolean; gesture: boolean; snap: boolean; guides: boolean; sound: boolean; fluidDev: 'auto' | 'on' | 'off'; auto: boolean; follow: boolean
  mat: string; thick: number; gear: GearOpts; fluidKind: string; dbg: Dbg
  running: boolean; active: boolean; dialog: string | null; toast: { id: number; text: string; bad?: boolean } | null
  leftOpen: boolean; rightOpen: boolean; bottomOpen: boolean; bottomTab: string; fps: number
  plot: string; preset: string; track: string | null; example: string | null; challenge: string | null; activeLayer: string; hint: string
  set: (p: Partial<State>) => void
  edit: (f: (d: SceneDoc) => SceneDoc, o?: { merge?: string }) => void
  undo: () => void; redo: () => void
  loadDoc: (d: SceneDoc, keepHistory?: boolean) => void
  play: () => void; pause: () => void; reset: () => void; stepOnce: () => void
  say: (text: string, bad?: boolean) => void
}
let mergeKey = '', mergeAt = 0, toastId = 0
const saved = (() => { try { return JSON.parse(localStorage.getItem('physicslab.prefs') || '{}') } catch { return {} } })()

/** 以引用相等为准求两份文档的差量（文档始终按不可变方式更新） */
export function diff(a: SceneDoc, b: SceneDoc): Patch {
  const p: Patch = {}
  if (a.settings !== b.settings) p.settings = b.settings
  if (a.layers !== b.layers) p.layers = b.layers
  if (a.logic !== b.logic) p.logic = b.logic
  if (a.fluid !== b.fluid) p.fluid = b.fluid
  const d = <T extends { id: string }>(x: T[], y: T[]) => { const m = new Map(x.map(v => [v.id, v])); const up = y.filter(v => m.get(v.id) !== v); const s = new Set(y.map(v => v.id)); return { up, del: x.filter(v => !s.has(v.id)).map(v => v.id) } }
  if (a.bodies !== b.bodies) { const q = d(a.bodies, b.bodies); if (q.up.length) p.bodies = q.up; if (q.del.length) p.delBodies = q.del }
  if (a.joints !== b.joints) { const q = d(a.joints, b.joints); if (q.up.length) p.joints = q.up; if (q.del.length) p.delJoints = q.del }
  return p
}
export const useLab = create<State>((set, get) => {
  const commit = (doc: SceneDoc) => { const o = get().doc; if (sim.active) { const p = diff(o, doc); if (Object.keys(p).length) sim.patch(p) } set({ doc }) }
  return {
    doc: emptyScene(), past: [], future: [], saved: emptyScene(),
    sel: [], tool: 'draw', mode: 'mech', theme: saved.theme ?? 'paper', smart: true, gesture: false, snap: false, guides: true, sound: saved.sound ?? true, fluidDev: saved.fluidDev ?? 'auto', auto: true, follow: true,
    mat: 'auto', thick: 0.12, gear: { module: 0.1, teeth: 20, pressure: 20, contact: false }, fluidKind: 'water',
    dbg: { colliders: false, com: false, vel: false, acc: false, force: false, contacts: false, trail: false, joints: false },
    running: false, active: false, dialog: null, toast: null, leftOpen: true, rightOpen: typeof innerWidth === 'number' ? innerWidth > 900 : true, bottomOpen: typeof innerWidth === 'number' ? innerWidth > 900 : true, bottomTab: 'chart', fps: 60,
    plot: 'vel', preset: '', track: null, example: null, challenge: null, activeLayer: 'L1', hint: '',
    set: p => { set(p); if (p.theme || p.sound !== undefined || p.fluidDev) try { localStorage.setItem('physicslab.prefs', JSON.stringify({ theme: get().theme, sound: get().sound, fluidDev: get().fluidDev })) } catch { /* 私密模式 */ } },
    edit: (f, o) => {
      const s = get(), d = f(s.doc); if (d === s.doc) return
      const now = performance.now(), merge = !!o?.merge && o.merge === mergeKey && now - mergeAt < 900; mergeKey = o?.merge ?? ''; mergeAt = now
      if (!merge) set({ past: [...s.past.slice(-99), s.doc], future: [] }); commit(d)
    },
    undo: () => { const s = get(), p = s.past[s.past.length - 1]; if (!p) return; mergeKey = ''; set({ past: s.past.slice(0, -1), future: [s.doc, ...s.future] }); commit(p); set({ sel: s.sel.filter(i => has(p, i)) }) },
    redo: () => { const s = get(), n = s.future[0]; if (!n) return; mergeKey = ''; set({ future: s.future.slice(1), past: [...s.past, s.doc] }); commit(n); set({ sel: s.sel.filter(i => has(n, i)) }) },
    loadDoc: d => { sim.reset(); const n = normalizeScene(d); mergeKey = ''; set({ doc: n, saved: n, past: [], future: [], sel: [], running: false, active: false, activeLayer: n.layers[0].id, tool: 'select', track: null }) },
    play: () => { if (!sim.active) sim.load(get().doc); if (sim.scrub) sim.resumeFrom(sim.scrub); sim.running = true; set({ running: true, active: true }) },
    pause: () => { sim.running = false; set({ running: false }) },
    reset: () => { sim.reset(); set({ running: false, active: false }) },
    stepOnce: () => { if (!sim.active) sim.load(get().doc); sim.running = false; sim.scrub = null; sim.step(1); set({ running: false, active: true }) },
    say: (text, bad) => { const id = ++toastId; set({ toast: { id, text, bad } }); setTimeout(() => { if (get().toast?.id === id) set({ toast: null }) }, bad ? 4200 : 2400) },
  }
})
const has = (d: SceneDoc, id: string) => d.bodies.some(b => b.id === id) || d.joints.some(j => j.id === id)
sim.onError = m => useLab.getState().say(m, true)

export function newBody(shape: Shape, x: number, y: number, a = 0, o: Partial<BodyDoc> = {}): BodyDoc {
  const s = useLab.getState(), mt = material(o.material ?? (s.mat === 'auto' ? (shape.kind === 'circle' ? 'rubber' : shape.kind === 'gear' || shape.kind === 'rack' ? 'steel' : 'wood') : s.mat))
  return { id: uid('b'), name: NAMES[shape.kind], shape, x, y, a, vx: 0, vy: 0, w: 0, material: mt.id, density: mt.density, friction: mt.friction, restitution: mt.restitution, drag: shape.kind === 'circle' ? 0.47 : 1.05, fixed: false, collide: true, layer: s.activeLayer, breakable: mt.toughness > 0, toughness: mt.toughness, ...o }
}
const NAMES: Record<Shape['kind'], string> = { circle: '圆', box: '矩形', ellipse: '椭圆', poly: '多边形', path: '曲线', gear: '齿轮', rack: '齿条' }

export const patchBodies = (ids: string[], p: Partial<BodyDoc> | ((b: BodyDoc) => Partial<BodyDoc>), merge?: string) => { const s = new Set(ids); useLab.getState().edit(d => ({ ...d, bodies: d.bodies.map(b => s.has(b.id) ? { ...b, ...(typeof p === 'function' ? p(b) : p) } : b) }), { merge }) }
export const patchJoint = (id: string, p: Partial<JointDoc>, merge?: string) => useLab.getState().edit(d => ({ ...d, joints: d.joints.map(j => j.id === id ? { ...j, ...p } : j) }), { merge })
export const patchSettings = (p: Partial<Settings>, merge?: string) => useLab.getState().edit(d => ({ ...d, settings: { ...d.settings, ...p } }), { merge })
export const resetSettings = () => patchSettings({ ...DEFAULT_SETTINGS })

export function removeIds(d: SceneDoc, ids: Set<string>): SceneDoc {
  const jd = new Set(d.joints.filter(j => ids.has(j.id) || ids.has(j.b) || (j.a && ids.has(j.a))).map(j => j.id))
  for (const j of d.joints) if ((j.j1 && jd.has(j.j1)) || (j.j2 && jd.has(j.j2))) jd.add(j.id)
  const f = d.fluid, ff = f.blocks.some(b => ids.has(b.id)) || f.emitters.some(b => ids.has(b.id)) || f.drains.some(b => ids.has(b.id))
  return { ...d, bodies: d.bodies.filter(b => !ids.has(b.id)), joints: d.joints.filter(j => !jd.has(j.id)), fluid: ff ? { ...f, blocks: f.blocks.filter(b => !ids.has(b.id)), emitters: f.emitters.filter(b => !ids.has(b.id)), drains: f.drains.filter(b => !ids.has(b.id)) } : f }
}
export function deleteSel() {
  const s = useLab.getState(); if (!s.sel.length) return; const ids = new Set(s.sel)
  const rt = s.sel.filter(i => i.includes('~')); if (rt.length) sim.patch({ delBodies: rt })
  s.edit(d => removeIds(d, ids)); s.set({ sel: [] })
}
let clip: { bodies: BodyDoc[]; joints: JointDoc[] } | null = null
/** 复制一组物体及其内部连接，重映射 id */
export function cloneSet(src: { bodies: BodyDoc[]; joints: JointDoc[] }, dx: number, dy: number) {
  const m = new Map<string, string>(); src.bodies.forEach(b => m.set(b.id, uid('b'))); src.joints.forEach(j => m.set(j.id, uid('j'))); const g = new Map<string, string>()
  return {
    bodies: src.bodies.map(b => ({ ...b, id: m.get(b.id)!, x: b.x + dx, y: b.y + dy, group: b.group ? g.get(b.group) ?? (g.set(b.group, uid('g')), g.get(b.group)!) : undefined })),
    joints: src.joints.map(j => ({ ...j, id: m.get(j.id)!, a: j.a ? m.get(j.a)! : null, b: m.get(j.b)!, la: j.a ? j.la : { x: j.la.x + dx, y: j.la.y + dy }, j1: j.j1 && m.get(j.j1), j2: j.j2 && m.get(j.j2), ga: j.ga && { x: j.ga.x + dx, y: j.ga.y + dy }, gb: j.gb && { x: j.gb.x + dx, y: j.gb.y + dy } })),
  }
}
export function copySel() {
  const { doc, sel } = useLab.getState(), s = new Set(sel), bodies = doc.bodies.filter(b => s.has(b.id)); if (!bodies.length) return false
  const js = doc.joints.filter(j => s.has(j.b) && (j.a === null || s.has(j.a))), ji = new Set(js.map(j => j.id))
  clip = { bodies, joints: js.filter(j => !j.j1 || (ji.has(j.j1) && ji.has(j.j2!))) }; return true
}
export function paste(at?: { x: number; y: number }) {
  if (!clip) return; const cx = clip.bodies.reduce((s, b) => s + b.x, 0) / clip.bodies.length, cy = clip.bodies.reduce((s, b) => s + b.y, 0) / clip.bodies.length
  const c = cloneSet(clip, at ? at.x - cx : 0.5, at ? at.y - cy : 0.5); const s = useLab.getState()
  s.edit(d => ({ ...d, bodies: [...d.bodies, ...c.bodies], joints: [...d.joints, ...c.joints] })); s.set({ sel: c.bodies.map(b => b.id), tool: 'select' })
}
export function groupSel(on: boolean) { const { sel, doc, say } = useLab.getState(), ids = doc.bodies.filter(b => sel.includes(b.id)).map(b => b.id); if (on && ids.length < 2) return say('至少选择两个物体才能组合'); const g = on ? uid('g') : undefined; patchBodies(ids, { group: g }); say(on ? '已组合' : '已解组') }
/** 选择时按组扩展 */
export function expandGroups(ids: string[]) { const { doc } = useLab.getState(), g = new Set(doc.bodies.filter(b => ids.includes(b.id) && b.group).map(b => b.group)); return g.size ? [...new Set([...ids, ...doc.bodies.filter(b => b.group && g.has(b.group)).map(b => b.id)])] : ids }
(globalThis as any).__lab = { useLab, sim }
