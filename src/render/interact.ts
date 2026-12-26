/** 画布交互：绘图、选择、拖动、连接、手势。所有修改都经由 store.edit 产生不可变文档。 */
import type { Graphics } from 'pixi.js'
import type { BodyDoc, JointDoc, JointType, P, SceneDoc } from '../core/model'
import { JOINT_NAMES, uid } from '../core/model'
import { aabb, hitShape, outline, polyShape, radius, scaleShape, shapeArea, validateShape } from '../core/geometry/shape'
import { dist, rot, toLocal, toWorld } from '../core/geometry/poly'
import { meshAngle } from '../core/geometry/gear'
import { KIND_NAMES, recognize } from '../core/geometry/recognize'
import { sim } from '../state/sim'
import { copySel, deleteSel, expandGroups, newBody, paste, removeIds, useLab, type Tool } from '../state/store'
import { gridStep, ring, snapStep, dash, type Stage } from './stage'
import { PAL } from './theme'

const L = () => useLab.getState()
export const defaultMotor = (on = true): JointDoc['motor'] => ({ on, speed: 60, torque: 500, dir: 1, accel: 120 })
type Drag =
  | { k: 'pan'; sx: number; sy: number; vx: number; vy: number }
  | { k: 'ink'; pts: P[] }
  | { k: 'shape'; a: P; b: P }
  | { k: 'move'; start: P; ids: string[]; base: SceneDoc; solo: boolean; moved: boolean; box: Box; live: boolean; last: P }
  | { k: 'grab' }
  | { k: 'marquee'; a: P; b: P }
  | { k: 'rot'; c: P; a0: number; base: SceneDoc; ids: string[] }
  | { k: 'scale'; b: BodyDoc; c: P; ax: number; ay: number }
  | { k: 'anchor'; id: string; which: 'a' | 'b' | 'ga' | 'gb' }
  | { k: 'link'; a: P; from: string | null; b: P }
  | { k: 'pinch'; d: number; mx: number; my: number; ang: number }
  | { k: 'erase' }
interface Box { x0: number; y0: number; x1: number; y1: number }
const JOINT_TOOLS: Tool[] = ['revolute', 'motor', 'weld', 'prismatic', 'wheel', 'spring', 'rope', 'chain', 'pulley', 'hydraulic', 'gearlink', 'belt', 'cardan']

export class Interact {
  drag: Drag | null = null; hover: P = { x: 0, y: 0 }; hoverId: string | null = null; poly: P[] = []; guides: { x?: number; y?: number }[] = []
  private ptrs = new Map<number, P>(); private space = false; private off: (() => void)[] = []; measure: [P, P] | null = null; private lastDown = 0; private tapAt: P = { x: 0, y: 0 }; ghost: { text: string } | null = null
  constructor(public s: Stage, private el: HTMLElement) {
    const on = (t: EventTarget, n: string, f: any, o?: any) => { t.addEventListener(n, f, o); this.off.push(() => t.removeEventListener(n, f, o)) }
    on(el, 'pointerdown', (e: PointerEvent) => this.down(e)); on(el, 'pointermove', (e: PointerEvent) => this.move(e)); on(window, 'pointerup', (e: PointerEvent) => this.up(e)); on(window, 'pointercancel', (e: PointerEvent) => this.up(e))
    on(el, 'wheel', (e: WheelEvent) => { e.preventDefault(); const r = el.getBoundingClientRect(); if (e.ctrlKey || Math.abs(e.deltaY) >= Math.abs(e.deltaX)) s.zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-Math.max(-300, Math.min(300, e.deltaY * (e.deltaMode ? 30 : 1))) * 0.0014)); else s.view.x += e.deltaX / s.view.zoom }, { passive: false })
    on(el, 'contextmenu', (e: Event) => e.preventDefault()); on(el, 'dblclick', () => this.finishPoly())
    on(window, 'keydown', (e: KeyboardEvent) => this.key(e)); on(window, 'keyup', (e: KeyboardEvent) => { if (e.code === 'Space') this.space = false; sim.key(e.key, false) }); on(window, 'blur', () => { this.space = false; [...sim.keys].forEach(k => sim.key(k, false)) })
    s.overlay = { draw: (g, px) => this.draw(g, px) }
    this.off.push(useLab.subscribe((a, b) => { if (a.tool !== b.tool) { this.poly = []; if (a.tool !== 'measure') this.measure = null } }))
  }
  dispose() { this.off.forEach(f => f()) }
  private pt(e: PointerEvent | MouseEvent): P { const r = this.el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
  private snapP(p: P): P { if (!L().snap) return p; const s = snapStep(this.s.view.zoom); return { x: Math.round(p.x / s) * s, y: Math.round(p.y / s) * s } }
  /** 顶层命中，后绘制者优先 */
  hits(w: P, pad = 5): BodyDoc[] {
    const st = L(), lay = new Map(st.doc.layers.map((l, i) => [l.id, { l, i }])), p = pad / this.s.view.zoom, out: BodyDoc[] = []
    for (const b of this.s.list()) { const q = lay.get(b.layer); if (q && (!q.l.visible || q.l.locked)) continue; const o = this.s.pose(b); if (Math.hypot(w.x - o.x, w.y - o.y) > radius(b.shape) + p) continue; if (hitShape(b.shape, toLocal(o, w), p)) out.push(b) }
    out.reverse(); const exact = out.filter(b => hitShape(b.shape, toLocal(this.s.pose(b), w), 0)); return [...exact, ...out.filter(b => !exact.includes(b))].sort((a, b) => (lay.get(b.layer)?.i ?? 0) - (lay.get(a.layer)?.i ?? 0))
  }
  hitJoint(w: P): JointDoc | null {
    const r = 11 / this.s.view.zoom; let best: JointDoc | null = null, bd = r
    for (const j of this.s.jointList()) {
      const q = this.s.anchors(j); if (!q) continue; const [a, b] = q; let d = j.type === 'gear' ? 1e9 : Math.min(dist(w, b), j.a ? dist(w, a) : 1e9)
      if (['spring', 'rope', 'hydraulic'].includes(j.type) || ['gear', 'belt', 'cardan'].includes(j.type)) { const A = ['gear', 'belt', 'cardan'].includes(j.type) ? this.s.pose(this.s.body(j.a)!) : a, B = A === a ? b : this.s.pose(this.s.body(j.b)!), dx = B.x - A.x, dy = B.y - A.y, t = Math.max(0.15, Math.min(0.85, ((w.x - A.x) * dx + (w.y - A.y) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(w.x - A.x - t * dx, w.y - A.y - t * dy) + (A === a ? 0 : r * 0.5)) }
      if (j.type === 'pulley') d = Math.min(d, dist(w, j.ga!), dist(w, j.gb!))
      if (d < bd) { bd = d; best = j }
    }
    return best
  }
  private down(e: PointerEvent) {
    const p = this.pt(e), w = this.s.toWorld(p.x, p.y), st = L(); (document.activeElement as HTMLElement)?.blur?.()
    try { this.el.setPointerCapture(e.pointerId) } catch { /* 合成事件 */ }
    this.ptrs.set(e.pointerId, p); this.hover = w
    if (this.ptrs.size === 2) { if (this.drag?.k === 'grab') sim.release(); const [a, b] = [...this.ptrs.values()]; this.drag = { k: 'pinch', d: dist(a, b), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, ang: 0 }; return }
    if (this.ptrs.size > 2) return
    if (e.button === 1 || e.button === 2 || this.space || st.tool === 'pan') { this.drag = { k: 'pan', sx: p.x, sy: p.y, vx: this.s.view.x, vy: this.s.view.y }; return }
    this.lastDown = performance.now(); this.tapAt = p
    const t = st.tool
    if (sim.scrub && t !== 'select') st.say('正在回看时间轴。点“运行”从此处继续，或“重置”回到初始状态', true)
    if (t === 'select') return this.selectDown(e, w)
    if (t === 'draw') { this.drag = { k: 'ink', pts: [w] }; return }
    if (t === 'erase') { this.drag = { k: 'erase' }; this.eraseAt(w); return }
    if (t === 'poly') { const q = this.snapP(w); if (this.poly.length > 2 && dist(this.s.toScreen(this.poly[0]), p) < 12) return this.finishPoly(); if (!this.poly.length || dist(this.poly[this.poly.length - 1], q) > 1e-6) this.poly.push(q); return }
    if (['circle', 'box', 'line', 'fluid', 'drain', 'emitter', 'measure'].includes(t)) { const q = this.snapP(w); this.drag = { k: 'shape', a: q, b: q }; return }
    if (t === 'gear' || t === 'rack') return this.placeGear(this.snapP(w), t)
    if (JOINT_TOOLS.includes(t)) { const h = this.hits(w)[0]; this.drag = { k: 'link', a: this.snapAnchor(w), from: h?.id ?? null, b: w }; return }
  }
  private snapAnchor(w: P): P { // 吸附到物体中心、端点
    const r = 12 / this.s.view.zoom; let best = w, bd = r
    for (const b of this.hits(w)) { const o = this.s.pose(b); if (dist(o, w) < bd) { bd = dist(o, w); best = { x: o.x, y: o.y } } if (b.shape.kind === 'box') for (const k of [-1, 1]) { const long = b.shape.w >= b.shape.h, e = toWorld(o, long ? { x: k * (b.shape.w / 2 - Math.min(b.shape.h, b.shape.w) / 2), y: 0 } : { x: 0, y: k * (b.shape.h / 2 - b.shape.w / 2) }); if (dist(e, w) < bd * 0.8) { bd = dist(e, w); best = e } } }
    return best === w ? this.snapP(w) : best
  }
  // —— 选择与移动 ——
  private selectDown(e: PointerEvent, w: P) {
    const st = L(), one = st.sel.length === 1 ? this.s.body(st.sel[0]) : null
    if (!sim.active) {
      const h = this.handles(); const near = (q: P) => dist(this.s.toScreen(q), this.s.toScreen(w)) < (e.pointerType === 'touch' ? 20 : 10)
      if (h) { if (near(h.rot)) { this.drag = { k: 'rot', c: h.c, a0: Math.atan2(w.y - h.c.y, w.x - h.c.x), base: st.doc, ids: this.connected(st.sel) }; return } if (one && h.scale && near(h.scale)) { const l = toLocal(one, w); this.drag = { k: 'scale', b: one, c: { x: one.x, y: one.y }, ax: l.x, ay: l.y }; return } }
      const sj = st.sel.length === 1 && st.doc.joints.find(j => j.id === st.sel[0]); if (sj) { const q = this.s.anchors(sj); if (sj.type === 'pulley') { if (near(sj.ga!)) { this.drag = { k: 'anchor', id: sj.id, which: 'ga' }; return } if (near(sj.gb!)) { this.drag = { k: 'anchor', id: sj.id, which: 'gb' }; return } } if (q && ['spring', 'rope', 'hydraulic', 'revolute', 'pulley'].includes(sj.type)) { if (near(q[1])) { this.drag = { k: 'anchor', id: sj.id, which: 'b' }; return } if (near(q[0])) { this.drag = { k: 'anchor', id: sj.id, which: 'a' }; return } } }
    }
    const j = this.hitJoint(w); if (j) { st.set({ sel: e.shiftKey ? tog(st.sel, j.id) : [j.id] }); return }
    const b = this.hits(w)[0]
    if (b) {
      const ids = expandGroups([b.id]); let sel = st.sel
      if (e.shiftKey || e.ctrlKey) sel = sel.includes(b.id) ? sel.filter(x => !ids.includes(x)) : [...sel, ...ids]; else if (!sel.includes(b.id)) sel = ids
      st.set({ sel }); if (!sel.includes(b.id)) return
      if (sim.active && sim.running) { if (!b.fixed) { sim.grab(b.id, w.x, w.y); this.drag = { k: 'grab' } } return }
      const solo = e.altKey, mv = solo ? sel : this.connected(sel); this.drag = { k: 'move', start: w, last: w, ids: mv, base: st.doc, solo, moved: false, box: this.bbox(sel), live: sim.active }; return
    }
    const F = st.doc.fluid, inR = (q: { x: number; y: number; w: number; h: number }) => Math.abs(w.x - q.x) < q.w / 2 && Math.abs(w.y - q.y) < q.h / 2
    const fz = F.emitters.find(q => dist(q, w) < 0.4) ?? F.drains.find(inR) ?? (sim.active ? undefined : F.blocks.find(inR)); if (fz) { st.set({ sel: [fz.id] }); this.drag = { k: 'move', start: w, last: w, ids: [fz.id], base: st.doc, solo: true, moved: false, box: { x0: 0, y0: 0, x1: 0, y1: 0 }, live: false }; return }
    this.drag = { k: 'marquee', a: w, b: w }; if (!e.shiftKey) st.set({ sel: [] })
  }
  /** 沿连接件求出同一装配体内的全部物体 */
  connected(ids: string[]): string[] {
    const s = new Set(ids), js = L().doc.joints, fx = new Set(L().doc.bodies.filter(b => b.fixed).map(b => b.id)); for (let ch = true; ch;) { ch = false; for (const j of js) if (j.a) { const a = s.has(j.a), b = s.has(j.b); if (a !== b) { if (a && fx.has(j.a) && !ids.includes(j.a)) continue; if (b && fx.has(j.b) && !ids.includes(j.b)) continue; s.add(a ? j.b : j.a); ch = true } } } return [...s]
  }
  bbox(ids: string[]): Box { const s = new Set(ids), r = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; for (const b of this.s.list()) if (s.has(b.id)) { const p = this.s.pose(b), q = aabb(b.shape, p.x, p.y, p.a); r.x0 = Math.min(r.x0, q.x0); r.y0 = Math.min(r.y0, q.y0); r.x1 = Math.max(r.x1, q.x1); r.y1 = Math.max(r.y1, q.y1) } return r }
  handles() { const st = L(), ids = st.sel.filter(i => st.doc.bodies.some(b => b.id === i)); if (!ids.length || sim.active || st.tool !== 'select') return null; const q = this.bbox(ids), px = 1 / this.s.view.zoom, one = ids.length === 1 ? st.doc.bodies.find(b => b.id === ids[0])! : null; let sc: P | null = null; if (one && one.shape.kind !== 'gear' && one.shape.kind !== 'rack') { const e = one.shape.kind === 'box' ? { x: one.shape.w / 2, y: -one.shape.h / 2 } : one.shape.kind === 'circle' ? { x: one.shape.r * 0.7071, y: -one.shape.r * 0.7071 } : (() => { const o = outline(one.shape); return { x: Math.max(...o.map(p => p.x)), y: Math.min(...o.map(p => p.y)) } })(); const l = Math.hypot(e.x, e.y) || 1; sc = toWorld(one, { x: e.x + e.x / l * 8 * px, y: e.y + e.y / l * 8 * px }) } return { c: one ? { x: one.x, y: one.y } : { x: (q.x0 + q.x1) / 2, y: (q.y0 + q.y1) / 2 }, rot: { x: (q.x0 + q.x1) / 2, y: q.y1 + 26 * px }, top: { x: (q.x0 + q.x1) / 2, y: q.y1 }, scale: sc } }

  private move(e: PointerEvent) {
    const p = this.pt(e), w = this.s.toWorld(p.x, p.y); if (this.ptrs.has(e.pointerId)) this.ptrs.set(e.pointerId, p); this.hover = w; const d = this.drag, st = L(), v = this.s.view
    if (!d) { const h = JOINT_TOOLS.includes(st.tool) || st.tool === 'select' || st.tool === 'erase' ? this.hits(w)[0]?.id ?? null : null; this.hoverId = h; this.el.style.cursor = this.space || st.tool === 'pan' ? 'grab' : st.tool === 'select' ? (h ? 'move' : 'default') : 'crosshair'; return }
    switch (d.k) {
      case 'pinch': { if (this.ptrs.size < 2) return; const [a, b] = [...this.ptrs.values()], D = dist(a, b), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; this.s.zoomAt(mx, my, D / (d.d || 1)); v.x -= (mx - d.mx) / v.zoom; v.y += (my - d.my) / v.zoom; d.d = D; d.mx = mx; d.my = my; return }
      case 'pan': v.x = d.vx - (p.x - d.sx) / v.zoom; v.y = d.vy + (p.y - d.sy) / v.zoom; return
      case 'ink': { const ev = (e as any).getCoalescedEvents?.() ?? [e]; for (const q of ev.length ? ev : [e]) { const s = this.pt(q); d.pts.push(this.s.toWorld(s.x, s.y)) } return }
      case 'shape': d.b = this.snapP(w); if (e.shiftKey && st.tool === 'box') { const m = Math.max(Math.abs(d.b.x - d.a.x), Math.abs(d.b.y - d.a.y)); d.b = { x: d.a.x + Math.sign(d.b.x - d.a.x) * m, y: d.a.y + Math.sign(d.b.y - d.a.y) * m } } if (e.shiftKey && st.tool === 'line') { const l = dist(d.a, d.b), a = Math.round(Math.atan2(d.b.y - d.a.y, d.b.x - d.a.x) / (Math.PI / 12)) * Math.PI / 12; d.b = { x: d.a.x + l * Math.cos(a), y: d.a.y + l * Math.sin(a) } } if (st.tool === 'measure') this.measure = [d.a, d.b]; return
      case 'marquee': d.b = w; return
      case 'grab': sim.grabMove(w.x, w.y); return
      case 'erase': this.eraseAt(w); return
      case 'link': d.b = w; this.hoverId = this.hits(w)[0]?.id ?? null; return
      case 'move': {
        if (!d.moved && dist(this.s.toScreen(d.start), p) < 4) return; d.moved = true; if (sim.scrub) return
        if (d.live) { const dx = w.x - d.last.x, dy = w.y - d.last.y; d.last = w; sim.teleport(d.ids.map(id => { const q = sim.pose(id)!; return { id, x: q.x + dx, y: q.y + dy, a: q.a } })); sim.step(0); return }
        let dx = w.x - d.start.x, dy = w.y - d.start.y; this.guides = []
        if (st.snap) { const s = snapStep(v.zoom); dx = Math.round((d.box.x0 + dx) / s) * s - d.box.x0; dy = Math.round((d.box.y0 + dy) / s) * s - d.box.y0 }
        else if (st.guides && !e.ctrlKey) { const g = this.align(d.box, dx, dy, new Set(d.ids)); dx = g.dx; dy = g.dy; this.guides = g.g }
        this.commitMove(d, b => ({ ...b, x: b.x + dx, y: b.y + dy }), q => ({ x: q.x + dx, y: q.y + dy })); return
      }
      case 'rot': { let a = Math.atan2(w.y - d.c.y, w.x - d.c.x) - d.a0; if (e.shiftKey || st.snap) a = Math.round(a / (Math.PI / 12)) * Math.PI / 12; const f = (q: P) => { const r = rot({ x: q.x - d.c.x, y: q.y - d.c.y }, a); return { x: r.x + d.c.x, y: r.y + d.c.y } }; this.ghost = { text: (a * 180 / Math.PI).toFixed(1) + '°' }; this.commitMove({ ...d, solo: false } as any, b => ({ ...b, ...f(b), a: b.a + a }), f, a); return }
      case 'scale': {
        const l = toLocal(d.b, w); let fx = Math.max(0.05, l.x / d.ax), fy = Math.max(0.05, l.y / d.ay); if (e.shiftKey || d.b.shape.kind === 'circle') fx = fy = Math.max(0.05, Math.hypot(l.x, l.y) / Math.hypot(d.ax, d.ay)); const sh = scaleShape(d.b.shape, fx, fy); if (validateShape(sh)) return
        const id = d.b.id; st.edit(s => ({ ...s, bodies: s.bodies.map(b => b.id === id ? { ...b, shape: sh } : b), joints: s.joints.map(j => { const o = d.b.shape; void o; return j }) }), { merge: 'scale' + id }); return
      }
      case 'anchor': { const q = this.snapAnchor(w), id = d.id; st.edit(s => ({ ...s, joints: s.joints.map(j => { if (j.id !== id) return j; const A = s.bodies.find(b => b.id === j.a), B = s.bodies.find(b => b.id === j.b)!; if (d.which === 'ga') return { ...j, ga: q }; if (d.which === 'gb') return { ...j, gb: q }; if (j.type === 'revolute') return { ...j, la: A ? toLocal(A, q) : q, lb: toLocal(B, q) }; return d.which === 'a' ? { ...j, la: A ? toLocal(A, q) : q } : { ...j, lb: toLocal(B, q) } }) }), { merge: 'anchor' + id }); return }
    }
  }
  /** 移动/旋转一组物体，同时维护连接件锚点 */
  private commitMove(d: { ids: string[]; base: SceneDoc; solo: boolean }, fb: (b: BodyDoc) => BodyDoc, fp: (p: P) => P, da = 0) {
    const s = new Set(d.ids), base = d.base
    L().edit(cur => {
      const bodies = base.bodies.map(b => s.has(b.id) ? fb(b) : b), get = (id: string) => bodies.find(b => b.id === id)!
      const joints = base.joints.map(j => {
        const a = !!j.a && s.has(j.a), b = s.has(j.b); if (!a && !b) return j; let n = j
        if (j.ga && a && b && !d.solo) n = { ...n, ga: fp(j.ga), gb: fp(j.gb!) }
        if (!j.a && b) return d.solo && ['spring', 'rope', 'hydraulic'].includes(j.type) ? n : { ...n, la: fp(j.la), ref: j.ref + da, axis: j.axis && rot(j.axis, da) }
        if (a !== b && ['revolute', 'weld', 'prismatic', 'wheel'].includes(j.type)) { const A = get(j.a!), B = get(j.b); n = b ? { ...n, la: toLocal(A, toWorld(B, j.lb)) } : { ...n, lb: toLocal(B, toWorld(A, j.la)) }; n = { ...n, ref: B.a - A.a } }
        return n
      })
      const f = base.fluid, mf = <T extends { id: string; x: number; y: number }>(l: T[]) => l.some(q => s.has(q.id)) ? l.map(q => s.has(q.id) ? { ...q, ...fp(q) } : q) : l
      const nf = { ...f, blocks: mf(f.blocks), emitters: mf(f.emitters), drains: mf(f.drains) }
      return { ...cur, bodies, joints, fluid: nf.blocks === f.blocks && nf.emitters === f.emitters && nf.drains === f.drains ? cur.fluid : nf }
    }, { merge: 'drag' + d.ids[0] })
  }
  private align(b: Box, dx: number, dy: number, skip: Set<string>) {
    const tol = 6 / this.s.view.zoom, g: { x?: number; y?: number }[] = []; let bx = tol, by = tol, ox = 0, oy = 0, gx = 0, gy = 0, n = 0
    const mx = [b.x0 + dx, (b.x0 + b.x1) / 2 + dx, b.x1 + dx], my = [b.y0 + dy, (b.y0 + b.y1) / 2 + dy, b.y1 + dy]
    const test = (xs: number[], ys: number[]) => { for (const u of xs) for (const v of mx) if (Math.abs(u - v) < bx) { bx = Math.abs(u - v); ox = u - v; gx = u } for (const u of ys) for (const v of my) if (Math.abs(u - v) < by) { by = Math.abs(u - v); oy = u - v; gy = u } }
    if (L().doc.settings.ground) test([], [0])
    for (const o of L().doc.bodies) { if (skip.has(o.id)) continue; if (++n > 300) break; const q = aabb(o.shape, o.x, o.y, o.a); test([q.x0, (q.x0 + q.x1) / 2, q.x1], [q.y0, (q.y0 + q.y1) / 2, q.y1]) }
    if (bx < tol) g.push({ x: gx }); if (by < tol) g.push({ y: gy }); return { dx: dx + ox, dy: dy + oy, g }
  }
  private up(e: PointerEvent) {
    if (!this.ptrs.delete(e.pointerId)) return; const d = this.drag, st = L(); if (!d) return
    if (d.k === 'pinch') { if (!this.ptrs.size) this.drag = null; return }
    this.drag = null; this.guides = []; this.ghost = null; const p = this.pt(e), w = this.s.toWorld(p.x, p.y)
    switch (d.k) {
      case 'ink': return this.finishInk(d.pts)
      case 'shape': return this.finishShape(d.a, d.b)
      case 'grab': sim.release(); return
      case 'marquee': { const x0 = Math.min(d.a.x, d.b.x), x1 = Math.max(d.a.x, d.b.x), y0 = Math.min(d.a.y, d.b.y), y1 = Math.max(d.a.y, d.b.y); if ((x1 - x0) * this.s.view.zoom < 4) return; const lk = new Set(st.doc.layers.filter(l => l.locked || !l.visible).map(l => l.id)); const ids: string[] = []; for (const b of this.s.list()) { if (lk.has(b.layer)) continue; const o = this.s.pose(b), q = aabb(b.shape, o.x, o.y, o.a); if (q.x0 >= x0 && q.x1 <= x1 && q.y0 >= y0 && q.y1 <= y1) ids.push(b.id) } st.set({ sel: [...new Set([...st.sel, ...expandGroups(ids)])] }); return }
      case 'link': return this.finishLink(d.a, w, d.from)
    }
  }
  private add(b: BodyDoc, extra: JointDoc[] = []) { const err = validateShape(b.shape), st = L(); if (err) { st.say('无效图形：' + err, true); return false } st.edit(d => ({ ...d, bodies: [...d.bodies, b], joints: [...d.joints, ...extra] })); return true }
  private finishInk(pts: P[]) {
    const st = L(), r = recognize(pts, { smart: st.smart, thick: st.thick, min: 9 / this.s.view.zoom })
    if ('error' in r) { if (pts.length > 3) st.say(r.error, true); else { const h = this.hits(this.hover)[0]; if (h) st.set({ sel: [h.id], tool: 'select' }) } return }
    if (st.snap && (r.shape.kind === 'box' || r.shape.kind === 'circle')) { const s = snapStep(this.s.view.zoom), q = (v: number) => Math.max(s, Math.round(v / s) * s); const c = this.snapP(r); r.x = c.x; r.y = c.y; if (r.shape.kind === 'circle') r.shape = { ...r.shape, r: q(r.shape.r) }; else if (r.kind === 'rect') r.shape = { ...r.shape, w: q(r.shape.w), h: q(r.shape.h) } }
    const b = newBody(r.shape, r.x, r.y, r.a, { name: KIND_NAMES[r.kind] }); if (this.add(b)) { st.set({ sel: [b.id] }); st.say(st.smart ? `识别为${KIND_NAMES[r.kind]}` : '已按原始轨迹创建') }
  }
  private finishShape(a: P, b: P) {
    const st = L(), w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, l = dist(a, b), tiny = l * this.s.view.zoom < 6, z = this.s.view.zoom
    switch (st.tool) {
      case 'circle': { const r = tiny ? Math.max(0.05, 30 / z) : l, o = newBody({ kind: 'circle', r }, a.x, a.y); if (this.add(o)) st.set({ sel: [o.id] }); return }
      case 'box': { const o = tiny ? newBody({ kind: 'box', w: 100 / z, h: 40 / z }, a.x, a.y) : newBody({ kind: 'box', w, h }, cx, cy); if (this.add(o)) st.set({ sel: [o.id] }); return }
      case 'line': { if (tiny) return; const o = newBody({ kind: 'box', w: l, h: st.thick }, cx, cy, Math.atan2(b.y - a.y, b.x - a.x), { name: '杆' }); if (this.add(o)) st.set({ sel: [o.id] }); return }
      case 'fluid': { if (tiny) return; const id = uid('f'); st.edit(d => ({ ...d, fluid: { ...d.fluid, blocks: [...d.fluid.blocks, { id, fluid: st.fluidKind, x: cx, y: cy, w, h }] } })); if (sim.active) { sim.reset(); st.set({ active: false, running: false }); st.say('已添加液体，场景回到初始状态') } const s = L().doc.fluid.radius * 2, n = L().doc.fluid.blocks.reduce((q, f) => q + f.w * f.h / (s * s * 0.866), 0); if (n > L().doc.fluid.max) st.say(`液体需要约 ${Math.round(n)} 个粒子，超过上限 ${L().doc.fluid.max}，超出部分不会生成。可在右侧加大粒子半径或上限`, true); st.set({ sel: [id] }); return }
      case 'drain': { if (tiny) return; const id = uid('d'); st.edit(d => ({ ...d, fluid: { ...d.fluid, drains: [...d.fluid.drains, { id, x: cx, y: cy, w, h, on: true }] } })); st.set({ sel: [id] }); return }
      case 'emitter': { const id = uid('e'); st.edit(d => ({ ...d, fluid: { ...d.fluid, emitters: [...d.fluid.emitters, { id, fluid: st.fluidKind, x: a.x, y: a.y, a: tiny ? -Math.PI / 2 : Math.atan2(b.y - a.y, b.x - a.x), speed: tiny ? 2 : Math.min(12, l * 2), rate: 200, width: 0.3, on: true }] } })); st.set({ sel: [id] }); return }
    }
  }
  finishPoly() { if (L().tool !== 'poly' || !this.poly.length) return; const p = this.poly; this.poly = []; if (p.length < 3) return L().say('多边形至少需要三个顶点', true); const r = polyShape(p); if (!r) return L().say('无效多边形', true); const b = newBody(r.shape, r.x, r.y); if (this.add(b)) L().set({ sel: [b.id] }) }
  private eraseAt(w: P) { const st = L(), j = this.hitJoint(w), id = j?.id ?? this.hits(w)[0]?.id; if (id) { if (id.includes('~')) sim.patch({ delBodies: [id] }); else st.edit(d => removeIds(d, new Set([id])), { merge: 'erase' }) } }
  private placeGear(w: P, t: 'gear' | 'rack') {
    const st = L(), g = st.gear, al = g.pressure * Math.PI / 180, r1 = g.module * g.teeth / 2, tol = 26 / this.s.view.zoom; let at = w, a = 0
    const extra: JointDoc[] = [], id = uid('b'), jid = uid('j')
    // 靠近同模数齿轮时吸附到正确中心距并对齐齿相位
    let mate: BodyDoc | null = null, bd = tol
    for (const o of st.doc.bodies) if (o.shape.kind === 'gear' && Math.abs(o.shape.module - g.module) < 1e-6 && Math.abs(o.shape.pressure - al) < 1e-6) { const D = o.shape.module * o.shape.teeth / 2 + (t === 'gear' ? r1 : 0), e = t === 'gear' ? Math.abs(dist(this.s.pose(o), w) - D) : Math.abs(Math.abs(w.y - o.y) - D - g.module); if (e < bd) { bd = e; mate = o } }
    if (t === 'gear') {
      if (mate && mate.shape.kind === 'gear') { const o = this.s.pose(mate), D = mate.shape.module * mate.shape.teeth / 2 + r1, d = dist(o, w) || 1; at = { x: o.x + (w.x - o.x) / d * D, y: o.y + (w.y - o.y) / d * D }; a = meshAngle(o, o.a, mate.shape.teeth, at, g.teeth) }
      const base = this.hits(at).find(b => b.shape.kind !== 'gear') ?? null, A = base && this.s.pose(base)
      extra.push({ id: jid, type: 'revolute', a: base?.id ?? null, b: id, la: A ? toLocal(A, at) : at, lb: { x: 0, y: 0 }, ref: a - (A?.a ?? 0) })
      if (mate && !g.contact && mate.shape.kind === 'gear' && !mate.shape.contact) { const m = mate, mj = st.doc.joints.find(j => j.type === 'revolute' && j.b === m.id); if (mj) extra.push({ id: uid('j'), type: 'gear', a: m.id, b: id, la: { x: 0, y: 0 }, lb: { x: 0, y: 0 }, ref: 0, j1: mj.id, j2: jid, ratio: g.teeth / (mate.shape as any).teeth }) }
    } else {
      const contact = g.contact; let axis = { x: 1, y: 0 }
      if (mate && mate.shape.kind === 'gear') { const o = this.s.pose(mate), up = w.y > o.y, D = mate.shape.module * mate.shape.teeth / 2, z = mate.shape.teeth; a = up ? Math.PI : 0; const y = o.y + (up ? D : -D), phi = up ? Math.PI / 2 : -Math.PI / 2, p1 = (((phi - o.a) * z / (2 * Math.PI)) % 1 + 1) % 1, pit = Math.PI * g.module, tx = o.x + (up ? 1 : -1) * p1 * pit * 1, off = (g.teeth % 2 ? 0.5 : 0); const n = Math.round((w.x - tx) / pit - off); at = { x: tx + (n + off) * pit, y }; void axis }
      extra.push({ id: jid, type: 'prismatic', a: null, b: id, la: at, lb: { x: 0, y: 0 }, ref: a, axis, limit: { on: true, lo: -Math.PI * g.module * g.teeth / 2, hi: Math.PI * g.module * g.teeth / 2 } })
      if (mate && !contact && mate.shape.kind === 'gear') { const m = mate, o = this.s.pose(m), mj = st.doc.joints.find(j => j.type === 'revolute' && j.b === m.id); if (mj) extra.push({ id: uid('j'), type: 'gear', a: m.id, b: id, la: { x: 0, y: 0 }, lb: { x: 0, y: 0 }, ref: 0, j1: mj.id, j2: jid, ratio: 1 / ((at.y > o.y ? 1 : -1) * radius(m.shape) * (m.shape as any).teeth / ((m.shape as any).teeth + 2)) }) }
    }
    const b = newBody({ kind: t, module: g.module, teeth: g.teeth, pressure: al, contact: g.contact }, at.x, at.y, a, { id, friction: 0.1, breakable: false }); if (this.add(b, extra)) { st.set({ sel: [id] }); if (mate) st.say(t === 'gear' ? `已啮合，传动比 ${((mate.shape as any).teeth / g.teeth).toFixed(3)}` : '齿条已啮合') }
  }
  // —— 连接 ——
  private finishLink(a: P, w: P, from: string | null) {
    const st = L(), t = st.tool, moved = dist(this.s.toScreen(a), this.s.toScreen(w)) > 10, two = ['spring', 'rope', 'chain', 'pulley', 'hydraulic', 'gearlink', 'belt', 'cardan'].includes(t)
    let A: BodyDoc | null = null, B: BodyDoc | null = null, pa = a, pb = a
    const ha = this.hits(a), other = (x: BodyDoc | null) => ha.find(b => b !== x) ?? null
    if (moved && !['prismatic', 'wheel'].includes(t)) { const e = this.hits(w)[0]; pb = this.snapAnchor(w); const F = from ? this.s.body(from) ?? null : null; if (F && e && F !== e) { A = e; B = F; pb = a; pa = two ? this.snapAnchor(w) : a } else if (F && !e) { B = F; pb = a; pa = two ? this.snapAnchor(w) : a } else if (!F && e) { B = e; pa = a; if (!two) pa = pb } else if (F && F === e) { B = F; A = other(F); pa = pb = a } }
    else { B = ha[0] ?? null; A = other(B) }
    // 悬挂轮轴：轮心在车身外但轮缘碰到车身时也能识别
    if (t === 'wheel' && B && !A) { const R = radius(B.shape), w0 = B; A = [...this.s.list()].find(b => b.id !== w0.id && b.shape.kind !== 'circle' && hitShape(b.shape, toLocal(this.s.pose(b), a), R)) ?? null }
    if (!B) return st.say('请在物体上点击，或从一个物体拖到另一个物体', true)
    if (two && !moved) return st.say(`${t === 'chain' ? '链条' : '该连接件'}需要两个端点：从一个物体拖到另一个物体或空白处`, true)
    // 转子（圆、齿轮）作为 b，车身等作为 a，使电机方向符合直觉
    const rotor = (x: BodyDoc) => x.shape.kind === 'gear' || x.shape.kind === 'circle'
    if (A && ((rotor(A) && !rotor(B)) || (rotor(A) === rotor(B) && !two && shapeArea(A.shape) < shapeArea(B.shape)))) { [A, B] = [B, A]; if (two) [pa, pb] = [pb, pa] }
    if (A?.fixed && B.fixed) return st.say('两个物体都是固定的', true)
    const PA = A ? this.s.pose(A) : null, PB = this.s.pose(B), base: JointDoc = { id: uid('j'), type: 'revolute', a: A?.id ?? null, b: B.id, la: PA ? toLocal(PA, pa) : pa, lb: toLocal(PB, pb), ref: PB.a - (PA?.a ?? 0) }
    const mass = shapeArea(B.shape) * B.density * st.doc.settings.depth, push = (js: JointDoc[], bs: BodyDoc[] = []) => { st.edit(d => ({ ...d, bodies: [...d.bodies, ...bs], joints: [...d.joints, ...js] })); st.set({ sel: [js[js.length - 1].id] }); const nm = (x: BodyDoc | null) => x ? `「${x.name}」` : '背景'; st.say(`${t === 'motor' ? '电机' : t === 'chain' ? '链条' : JOINT_NAMES[js[js.length - 1].type]}：${nm(A)} ↔ ${nm(B)}`) }
    const revOf = (b: BodyDoc) => [...this.s.jointList()].find(j => j.b === b.id && (j.type === 'revolute'))
    if (t === 'gearlink' || t === 'belt' || t === 'cardan') {
      if (!A) return st.say('需要连接两个可转动的物体', true); const j1 = revOf(A), j2 = revOf(B); if (!j1 || !j2) return st.say('两个物体都要先装上转动关节', true)
      const rr = (b: BodyDoc) => b.shape.kind === 'gear' ? b.shape.module * b.shape.teeth / 2 : b.shape.kind === 'circle' ? b.shape.r : radius(b.shape), z = (b: BodyDoc) => b.shape.kind === 'gear' ? b.shape.teeth : rr(b)
      return push([{ ...base, la: { x: 0, y: 0 }, lb: { x: 0, y: 0 }, type: t === 'gearlink' ? 'gear' : t, j1: j1.id, j2: j2.id, ratio: t === 'gearlink' ? z(B) / z(A) : rr(A) / rr(B), slip: t === 'belt' ? 500 : undefined, beta: t === 'cardan' ? 0.6 : undefined }])
    }
    switch (t) {
      case 'revolute': return push([base])
      case 'motor': { const j = [...this.s.jointList()].find(j => ['revolute', 'wheel'].includes(j.type) && (j.b === B!.id || j.a === B!.id) && dist(this.s.anchors(j)![1], a) < 14 / this.s.view.zoom); const m = { ...defaultMotor()!, torque: Math.max(50, Math.round((mass * 6 + (A ? shapeArea(A.shape) * A.density * st.doc.settings.depth * 3 : 0)) / 10) * 10) }; if (j) { st.edit(d => ({ ...d, joints: d.joints.map(q => q.id === j.id ? { ...q, motor: m } : q) })); st.set({ sel: [j.id] }); return st.say('已在关节上安装电机') } return push([{ ...base, motor: m }]) }
      case 'weld': return push([base])
      case 'prismatic': case 'wheel': { const d = moved ? { x: w.x - a.x, y: w.y - a.y } : t === 'wheel' ? { x: 0, y: 1 } : { x: 1, y: 0 }, l = Math.hypot(d.x, d.y), ax = rot({ x: d.x / l, y: d.y / l }, -(PA?.a ?? 0)); if (t === 'wheel') { const M = A ? shapeArea(A.shape) * A.density * st.doc.settings.depth : mass, k = Math.round(Math.max(200, M * 9.81 / 0.08)); if (!A) return st.say('悬挂轮轴需要车身和车轮重叠', true); return push([{ ...base, type: 'wheel', axis: ax, k, c: Math.round(0.7 * 2 * Math.sqrt(k * M / 2)) }]) } return push([{ ...base, type: 'prismatic', axis: ax, limit: { on: true, lo: -1, hi: 1 } }]) }
      case 'spring': return push([{ ...base, type: 'spring', k: Math.max(20, Math.round(mass * 40)), c: Math.max(0, +(mass * 0.4).toFixed(1)), rest: +dist(pa, pb).toFixed(3) }])
      case 'rope': return push([{ ...base, type: 'rope', len: +dist(pa, pb).toFixed(3), collide: true }])
      case 'hydraulic': { const l = dist(pa, pb); return push([{ ...base, type: 'hydraulic', cyl: { lo: +(l * 0.95).toFixed(3), hi: +(l * 1.6).toFixed(3), speed: 0.5, force: Math.max(1000, Math.round(mass * 60)), target: 0 } }]) }
      case 'pulley': { if (!A) return st.say('滑轮组需要连接两个物体', true); const top = Math.max(pa.y, pb.y) + 2; return push([{ ...base, type: 'pulley', ga: { x: pa.x, y: top }, gb: { x: pb.x, y: top }, ratio: 1 }]) }
      case 'chain': { const c = chain(pa, pb, A ? { id: A.id, l: base.la, a: PA!.a } : null, { id: B.id, l: base.lb, a: PB.a }); return push(c.joints, c.bodies) }
    }
  }
  private key(e: KeyboardEvent) {
    const t = e.target as HTMLElement; if (t && (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable)) return; const st = L(); if (st.mode !== 'mech' || st.dialog) return; const k = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { this.space = true } return }
    if (c) { const m: Record<string, () => void> = { z: () => e.shiftKey ? st.redo() : st.undo(), y: () => st.redo(), c: () => { if (copySel()) st.say('已复制') }, x: () => { if (copySel()) deleteSel() }, v: () => paste(this.hover), d: () => { if (copySel()) paste() }, a: () => st.set({ sel: st.doc.bodies.map(b => b.id), tool: 'select' }), s: () => window.dispatchEvent(new CustomEvent('lab:save')), o: () => window.dispatchEvent(new CustomEvent('lab:open')), g: () => window.dispatchEvent(new CustomEvent(e.shiftKey ? 'lab:ungroup' : 'lab:group')) }; if (m[k]) { e.preventDefault(); m[k]() } return }
    if (st.running && st.doc.logic.nodes.some(n => n.type === 'key' && n.p.key === e.key)) { e.preventDefault(); sim.key(e.key, true); return }
    if (k.startsWith('arrow') && st.sel.length && !sim.active) { e.preventDefault(); const s = e.shiftKey ? snapStep(this.s.view.zoom) * 5 : snapStep(this.s.view.zoom), dx = k === 'arrowleft' ? -s : k === 'arrowright' ? s : 0, dy = k === 'arrowup' ? s : k === 'arrowdown' ? -s : 0; this.commitMove({ ids: this.connected(st.sel), base: st.doc, solo: false }, b => ({ ...b, x: b.x + dx, y: b.y + dy }), p => ({ x: p.x + dx, y: p.y + dy })); return }
    const T: Record<string, Tool> = { v: 'select', h: 'pan', b: 'draw', c: 'circle', r: 'box', p: 'poly', l: 'line', e: 'erase', j: 'revolute', m: 'motor', w: 'weld', s: 'spring', g: 'gear', t: 'measure', f: 'fluid' }
    if (k === 'enter') { if (this.poly.length) this.finishPoly(); else if (st.running) st.pause(); else st.play(); return } if (k === '.') return st.stepOnce(); if (k === 'backspace' && e.shiftKey || k === '0') { st.reset(); return }
    if (k === 'delete' || k === 'backspace') { e.preventDefault(); deleteSel(); return } if (k === 'escape') { this.poly = []; this.drag = null; st.set({ sel: [], tool: 'select' }); return } if (k === 'home') { this.s.fit(); return } if (k === 'f11') return
    if (k === '=' || k === '+') this.s.zoomAt(this.s.W / 2, this.s.H / 2, 1.2); else if (k === '-') this.s.zoomAt(this.s.W / 2, this.s.H / 2, 1 / 1.2); else if (T[k]) st.set({ tool: T[k] })
  }
  private draw(g: Graphics, px: number) {
    const st = L(), pal = PAL[st.theme], d = this.drag, c = pal.accent, w = 2 * px
    if (this.hoverId && !d?.k?.startsWith('m') && (JOINT_TOOLS.includes(st.tool))) { const b = this.s.body(this.hoverId); if (b) { const p = this.s.pose(b); g.poly(outline(b.shape).flatMap(q => { const r = toWorld(p, q); return [r.x, r.y] }), true).stroke({ width: 2.5 * px, color: c, alpha: 0.5 }) } }
    if (JOINT_TOOLS.includes(st.tool)) { const a = d?.k === 'link' ? d.a : this.snapAnchor(this.hover); g.circle(a.x, a.y, 5 * px).fill(c); if (d?.k === 'link') { dash(g, [[d.a.x, d.a.y], [d.b.x, d.b.y]], 5 * px); g.stroke({ width: w, color: c }) } }
    if (d?.k === 'ink' && d.pts.length > 1) { g.moveTo(d.pts[0].x, d.pts[0].y); for (const p of d.pts) g.lineTo(p.x, p.y); g.stroke({ width: 3 * px, color: c, cap: 'round', join: 'round' }) }
    if (d?.k === 'marquee') g.rect(Math.min(d.a.x, d.b.x), Math.min(d.a.y, d.b.y), Math.abs(d.a.x - d.b.x), Math.abs(d.a.y - d.b.y)).fill({ color: c, alpha: 0.08 }).stroke({ width: px, color: c })
    if (d?.k === 'shape') { const { a, b } = d, l = dist(a, b); if (st.tool === 'circle') g.poly(ring(l, a.x, a.y, 64)).fill({ color: c, alpha: 0.1 }).stroke({ width: w, color: c }); else if (['line', 'emitter', 'measure'].includes(st.tool)) g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: st.tool === 'line' ? Math.max(w, st.thick) : w, color: c, alpha: 0.7 }); else g.rect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(a.x - b.x), Math.abs(a.y - b.y)).fill({ color: c, alpha: 0.1 }).stroke({ width: w, color: c }) }
    if (this.measure) { const [a, b] = this.measure; for (const p of [a, b]) g.circle(p.x, p.y, 4 * px).fill(c); g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: w, color: c }) }
    if (this.poly.length) { const q = this.snapP(this.hover); g.moveTo(this.poly[0].x, this.poly[0].y); for (const p of this.poly) g.lineTo(p.x, p.y); g.lineTo(q.x, q.y).stroke({ width: w, color: c }); g.circle(this.poly[0].x, this.poly[0].y, 5 * px).fill(c) }
    if (st.tool === 'gear' || st.tool === 'rack') { const r = st.gear.module * st.gear.teeth / 2; if (st.tool === 'gear') g.poly(ring(r, this.hover.x, this.hover.y, 48)).stroke({ width: w, color: c, alpha: 0.6 }); else g.rect(this.hover.x - r * Math.PI, this.hover.y - st.gear.module * 2, 2 * r * Math.PI, st.gear.module * 3).stroke({ width: w, color: c, alpha: 0.6 }) }
    const a = this.s.toWorld(0, this.s.H), b = this.s.toWorld(this.s.W, 0); for (const u of this.guides) { if (u.x !== undefined) g.moveTo(u.x, a.y).lineTo(u.x, b.y); else g.moveTo(a.x, u.y!).lineTo(b.x, u.y!); g.stroke({ width: px, color: c }) }
    const h = this.handles(); if (h && d?.k !== 'move') { g.moveTo(h.top.x, h.top.y).lineTo(h.rot.x, h.rot.y).stroke({ width: px, color: c }); g.circle(h.rot.x, h.rot.y, 6 * px).fill(pal.bg).stroke({ width: w, color: c }); if (h.scale) g.rect(h.scale.x - 5 * px, h.scale.y - 5 * px, 10 * px, 10 * px).fill(pal.bg).stroke({ width: w, color: c }) }
    void gridStep
  }
  /** 供状态栏显示的当前尺寸提示 */
  label(): string { const d = this.drag; if (this.measure) return `长度 ${dist(...this.measure).toFixed(3)} m，角度 ${(Math.atan2(this.measure[1].y - this.measure[0].y, this.measure[1].x - this.measure[0].x) * 180 / Math.PI).toFixed(1)}°`; if (this.ghost) return this.ghost.text; if (d?.k === 'shape') return L().tool === 'circle' ? `r ${dist(d.a, d.b).toFixed(2)} m` : `${Math.abs(d.a.x - d.b.x).toFixed(2)} × ${Math.abs(d.a.y - d.b.y).toFixed(2)} m`; return '' }
}
const tog = (a: string[], i: string) => a.includes(i) ? a.filter(x => x !== i) : [...a, i]
/** 由刚性链节与转动关节组成的链条 */
export function chain(pa: P, pb: P, A: { id: string; l: P; a: number } | null, B: { id: string; l: P; a: number } | null, o: { link?: number; thick?: number; slack?: number; material?: string } = {}) {
  const D = dist(pa, pb), link = o.link ?? Math.max(0.12, Math.min(0.3, D / 12)), n = Math.max(2, Math.round(D * (o.slack ?? 1.02) / link)), l = D / n, th = o.thick ?? link * 0.35, ang = Math.atan2(pb.y - pa.y, pb.x - pa.x), bodies: BodyDoc[] = [], joints: JointDoc[] = []
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; bodies.push(newBody({ kind: 'box', w: l + th * 0.5, h: th }, pa.x + (pb.x - pa.x) * t, pa.y + (pb.y - pa.y) * t, ang, { name: '链节', material: o.material ?? 'steel', breakable: false, cgroup: -5 })) }
  const rev = (a: string | null, b: string, la: P, lb: P, ref: number): JointDoc => ({ id: uid('j'), type: 'revolute', a, b, la, lb, ref })
  joints.push(rev(A?.id ?? null, bodies[0].id, A ? A.l : pa, { x: -l / 2, y: 0 }, ang - (A?.a ?? 0)))
  for (let i = 1; i < n; i++) joints.push(rev(bodies[i - 1].id, bodies[i].id, { x: l / 2, y: 0 }, { x: -l / 2, y: 0 }, 0))
  if (B) joints.push(rev(bodies[n - 1].id, B.id, { x: l / 2, y: 0 }, B.l, B.a - ang)); return { bodies, joints }
}
