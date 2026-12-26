/** 画布渲染器（PixiJS / WebGL）。只读取文档与 SimClient 的实时位姿，不参与物理。 */
import 'pixi.js/unsafe-eval'
import { Application, BlurFilter, Container, defaultFilterVert, Filter, GlProgram, Graphics, GraphicsContext, Matrix, Particle, ParticleContainer, Text, Texture, Rectangle, TilingSprite } from 'pixi.js'
import type { BodyDoc, JointDoc, P } from '../core/model'
import { material } from '../core/materials'
import { aabb, outline, radius } from '../core/geometry/shape'
import { gearGeo } from '../core/geometry/gear'
import { toWorld } from '../core/geometry/poly'
import { sim, type Pose } from '../state/sim'
import { useLab } from '../state/store'
import { isDark, PAL, type Pal } from './theme'
import { grain, smudge } from './chalk'
import { matTexture, mixc, TEX } from './textures'
import { STRIDE } from '../core/sim/world'

const N = (h: string) => parseInt(h.slice(1), 16)
interface Spr { c: Container; g: Graphics; doc: BodyDoc; key: string }
/** 液面滤镜：先模糊，再对透明度取阈值，把粒子融合成连续液面（仅视觉）。阈值结果必须先限制在 0 到 1 再乘颜色，否则内部会溢出成白色，所以不能用 ColorMatrixFilter */
const liquidEdge = () => new Filter({ resources: {}, glProgram: GlProgram.from({ name: 'liquid-edge', vertex: defaultFilterVert, fragment: `in vec2 vTextureCoord;
out vec4 finalColor;
uniform sampler2D uTexture;
void main() { vec4 c = texture(uTexture, vTextureCoord); float a = clamp(c.a * 14.0 - 5.0, 0.0, 1.0); finalColor = vec4(c.a > 0.0 ? c.rgb / c.a * a : vec3(0.0), a) * 0.82; }` }) })
export interface Overlay { draw: (g: Graphics, px: number) => void }

export class Stage {
  app = new Application(); view = { x: 0, y: 2.2, zoom: 70 }; W = 1; H = 1; ready = false
  world = new Container(); private grid = new Graphics(); private groundG = new Graphics(); private zones = new Graphics(); private bodies = new Container(); private jg = new Graphics(); private dg = new Graphics(); private og = new Graphics()
  private fluidC!: ParticleContainer; private fluidParts: Particle[] = []; private fluidWrap = new Container(); private dot!: Texture; private blur = new BlurFilter({ strength: 4, quality: 2 }); private edge = liquidEdge()
  private spr = new Map<string, Spr>(); private ctx = new Map<string, GraphicsContext>(); private shadowCtx = new Map<string, GraphicsContext>()
  private boardBg!: TilingSprite; private boardGrain!: TilingSprite; private labels = new Container(); overlay: Overlay | null = null; private topo = -1; private docRef: any = null; private gridKey = ''; private themeKey = ''; private layerRef: any = null
  onFrame: ((dt: number) => void)[] = []; private trails = new Map<string, number[]>(); private ro!: ResizeObserver; private last = 0; private fpsAcc = 0; private fpsN = 0
  flashes: { x: number; y: number; t: number; r: number }[] = []; private el!: HTMLElement; private zoomB = 0; private dead = false; quality = 1; private slow = 0

  async init(el: HTMLElement) {
    this.el = el; const r = el.getBoundingClientRect()
    await this.app.init({ width: Math.max(2, r.width), height: Math.max(2, r.height), antialias: true, resolution: Math.min(2, devicePixelRatio || 1), autoDensity: true, backgroundColor: PAL[useLab.getState().theme].bg, preference: 'webgl', powerPreference: 'high-performance', preserveDrawingBuffer: true, autoStart: false })
    if (this.dead) { this.app.destroy(true); return }
    el.appendChild(this.app.canvas); this.app.canvas.style.touchAction = 'none'
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); this.dot = Texture.from(c)
    this.fluidC = new ParticleContainer({ dynamicProperties: { position: true, color: true, vertex: true, rotation: false }, texture: this.dot } as any)
    this.fluidWrap.addChild(this.fluidC)
    this.world.addChild(this.groundG, this.zones, this.fluidWrap, this.bodies, this.jg, this.dg, this.og); const gt = Texture.from(grain()), t = { width: 2, height: 2, eventMode: 'none' as const }; gt.source.autoGenerateMipmaps = false; this.boardBg = new TilingSprite({ texture: Texture.from(smudge()), ...t }); this.boardGrain = new TilingSprite({ texture: gt, tileScale: { x: 0.5, y: 0.5 }, ...t }); this.boardBg.visible = this.boardGrain.visible = false
    this.app.stage.addChild(this.boardBg, this.grid, this.world, this.boardGrain, this.labels)
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(el); this.resize(); this.ready = true
    sim.events.push(e => { if (e.type === 'joint-break') { /* 位置由连接件最后一次绘制得到 */ const p = this.jpos.get(e.id); if (p) this.flashes.push({ ...p, t: 0, r: 0.4 }) } else if (e.type === 'shatter') { const b = e.parts[0]; if (b) this.flashes.push({ x: b.x, y: b.y, t: 0, r: 0.8 }) } })
    const loop = (t: number) => { if (this.dead) return; requestAnimationFrame(loop); const dt = Math.min(0.25, (t - (this.last || t)) / 1000); this.last = t; this.frame(dt) }; requestAnimationFrame(loop)
  }
  destroy() { this.dead = true; if (this.ready) { this.ro.disconnect(); this.app.destroy(true, { children: true }) } }
  resize() { const r = this.el.getBoundingClientRect(); this.W = Math.max(2, r.width); this.H = Math.max(2, r.height); this.app.renderer.resize(this.W, this.H); this.gridKey = '' }
  toWorld(sx: number, sy: number): P { return { x: (sx - this.W / 2) / this.view.zoom + this.view.x, y: -(sy - this.H / 2) / this.view.zoom + this.view.y } }
  toScreen(p: P): P { return { x: (p.x - this.view.x) * this.view.zoom + this.W / 2, y: this.H / 2 - (p.y - this.view.y) * this.view.zoom } }
  zoomAt(sx: number, sy: number, f: number) { const a = this.toWorld(sx, sy); this.view.zoom = Math.max(2, Math.min(3000, this.view.zoom * f)); const b = this.toWorld(sx, sy); this.view.x += a.x - b.x; this.view.y += a.y - b.y }
  fit(ids?: string[]) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const s = useLab.getState()
    for (const b of this.list()) { if (ids && !ids.includes(b.id)) continue; const p = this.pose(b), q = aabb(b.shape, p.x, p.y, p.a); if (!ids && b.fixed && q.x1 - q.x0 > 60) continue; x0 = Math.min(x0, q.x0); y0 = Math.min(y0, q.y0); x1 = Math.max(x1, q.x1); y1 = Math.max(y1, q.y1) }
    for (const f of s.doc.fluid.blocks) { x0 = Math.min(x0, f.x - f.w / 2); x1 = Math.max(x1, f.x + f.w / 2); y0 = Math.min(y0, f.y - f.h / 2); y1 = Math.max(y1, f.y + f.h / 2) }
    // 摆和曲柄：把杆能扫到的范围也放进画面，否则摆到低处就看不见了
    if (!ids) { const J = [...this.jointList()].filter(j => j.type === 'revolute' || j.type === 'rope'), arm = (b: BodyDoc, p: P) => { const c = this.pose(b), d = Math.hypot(c.x - p.x, c.y - p.y), r = radius(b.shape); return d > r * 0.5 ? d + r : 0 }; for (const j of J) { const B = this.body(j.b), q = !j.a && B && !B.fixed && this.anchors(j); if (!q) continue; let L = arm(B, q[1]); if (!L) continue; for (const k of J) if (k.a === j.b) { const C = this.body(k.b), e = this.anchors(k); if (C && e) L += arm(C, e[1]) } x0 = Math.min(x0, q[0].x - L); x1 = Math.max(x1, q[0].x + L); y0 = Math.min(y0, q[0].y - L) } }
    if (x0 > x1) { this.view = { x: 0, y: 2.2, zoom: 70 }; return }
    if (s.doc.settings.ground && !ids) y0 = Math.min(y0, -0.3)
    this.view = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, zoom: Math.max(4, Math.min(260, Math.min(this.W / (x1 - x0 + 1), this.H / (y1 - y0 + 1)) * 0.92)) }
  }
  /** 当前应显示的物体集合：t=0 时来自文档，运行后来自实时世界 */
  list(): Iterable<BodyDoc> { return sim.active ? sim.bodies.values() : useLab.getState().doc.bodies }
  jointList(): Iterable<JointDoc> { return sim.active ? sim.joints.values() : useLab.getState().doc.joints }
  body(id: string | null): BodyDoc | undefined { if (!id) return; return sim.active ? sim.bodies.get(id) : useLab.getState().doc.bodies.find(b => b.id === id) }
  pose(b: BodyDoc): Pose { return (sim.active && sim.pose(b.id)) || { x: b.x, y: b.y, a: b.a, vx: b.vx, vy: b.vy, w: b.w, ax: 0, ay: 0 } }
  anchors(j: JointDoc): [P, P] | null { const A = j.a ? this.body(j.a) : null, B = this.body(j.b); if (!B || (j.a && !A)) return null; return [A ? toWorld(this.pose(A), j.la) : j.la, toWorld(this.pose(B), j.lb)] }
  private jpos = new Map<string, P>()

  private bodyCtx(d: BodyDoc): GraphicsContext {
    const th = useLab.getState().theme, m = material(d.material), pal = PAL[th], key = `${JSON.stringify(d.shape)}|${d.material}|${m.color}|${d.color ?? ''}|${th}|${this.zoomB}|${d.fixed ? 1 : 0}|${d.surface ? 1 : 0}`
    let c = this.ctx.get(key); if (c) return c
    if (this.ctx.size > 3000) { this.ctx.forEach(x => x.destroy()); this.ctx.clear(); this.spr.forEach(s => { s.key = '' }) }
    c = new GraphicsContext(); const col = d.color ?? m.color, o = outline(d.shape), pts = o.flatMap(p => [p.x, p.y]), px = 1 / this.zoomB
    const board = th === 'board', stroke = board ? N(mixc(col, '#ffffff', 0.62)) : th === 'dark' ? N(mixc(col, '#ffffff', 0.25)) : th === 'paper' ? pal.ink : N(mixc(col, '#0d1110', 0.7)), sw = Math.min((board ? 2.4 : th === 'dark' ? 1.5 : 1.7) * px, radius(d.shape) * 0.18)
    c.poly(pts, true).fill({ texture: matTexture(m, th, col), matrix: new Matrix(1 / TEX, 0, 0, 1 / TEX, 0, 0), textureSpace: 'global', alpha: m.texture === 'glass' ? 0.6 : m.texture === 'ice' ? 0.85 : 1 } as any)
    if (d.shape.kind === 'circle') {
      const r = d.shape.r
      if (m.texture === 'rubber') { // 轮胎：轮辋与辐条，便于观察转动
        const rim = board ? 0x2a4237 : th === 'dark' ? 0x3a4043 : th === 'paper' ? 0xf7f8f3 : 0xb9c1c0; c.circle(0, 0, r * 0.62).fill(rim).poly(ring(r * 0.62)).stroke({ width: sw, color: stroke })
        for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5; c.moveTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16).lineTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62) } c.stroke({ width: Math.max(sw, r * 0.07), color: stroke, alpha: 0.75 }); c.poly(ring(r * 0.16)).fill(stroke)
      } else c.moveTo(r * 0.45, 0).lineTo(r, 0).stroke({ width: sw, color: stroke, alpha: 0.7 })
    }
    if (d.shape.kind === 'gear') { const g = gearGeo(d.shape.module, d.shape.teeth, d.shape.pressure), n = Math.max(3, Math.min(6, Math.round(d.shape.teeth / 6))); c.poly(ring(g.rf * 0.86)).stroke({ width: sw * 0.7, color: stroke, alpha: 0.6 }); for (let i = 0; i < n; i++) { const a = (i + 0.5) * 2 * Math.PI / n, R = g.rf * 0.52; c.poly(ring(g.rf * 0.2, Math.cos(a) * R, Math.sin(a) * R)).fill({ color: pal.bg, alpha: 0.75 }).stroke({ width: sw * 0.8, color: stroke }) } c.poly(ring(g.rf * 0.14)).fill(stroke).moveTo(g.rf * 0.72, 0).lineTo(g.rp, 0).stroke({ width: sw * 1.6, color: pal.accent }) }
    if (board) c.poly(pts.map((v, i) => v + (i % 2 ? -0.9 : 1.1) * px), true).stroke({ width: sw * 0.45, color: stroke, alpha: 0.5, join: 'round' }) // 粉笔描第二遍的重影
    c.poly(pts, true).stroke({ width: sw, color: stroke, join: 'round', alignment: 0.5 })
    if (d.fixed && d.shape.kind !== 'gear') { // 固定件：制图用的地面斜线标记
      const r = Math.min(0.12, radius(d.shape) * 0.4); c.moveTo(-r, -r).lineTo(r, r).moveTo(-r, r).lineTo(r, -r).stroke({ width: sw, color: stroke, alpha: 0.45 })
    }
    if (d.surface) { const w = d.shape.kind === 'box' ? d.shape.w : radius(d.shape), h = d.shape.kind === 'box' ? d.shape.h : 0.2, s = Math.sign(d.surface), n = Math.max(1, Math.floor(w / 0.6)); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.6, k = Math.min(0.1, h * 0.3); c.moveTo(x - s * k, h / 2 - k * 0.3).lineTo(x, h / 2 - k * 1.3).lineTo(x - s * k, h / 2 - k * 2.3) } c.stroke({ width: sw * 1.3, color: pal.accent }) }
    this.ctx.set(key, c); return c
  }
  private syncBodies() {
    const st = useLab.getState(), pal = PAL[st.theme], b2 = Math.pow(2, Math.round(Math.log2(this.view.zoom))), src = sim.active ? sim.topo : st.doc
    if (this.themeKey !== st.theme || this.zoomB !== b2) { this.themeKey = st.theme; this.zoomB = b2; this.ctx.forEach(c => c.destroy()); this.ctx.clear(); this.spr.forEach(s => { s.key = '' }); this.topo = -1; this.docRef = null; this.gridKey = ''; this.app.renderer.background.color = pal.bg; this.boardBg.visible = this.boardGrain.visible = st.theme === 'board' }
    if (sim.active ? this.topo === src && this.docRef === st.doc : this.docRef === src && this.topo === -2) return
    this.topo = sim.active ? sim.topo : -2; this.docRef = st.doc
    const vis = new Map(st.doc.layers.map((l, i) => [l.id, { v: l.visible, i }])), seen = new Set<string>()
    for (const d of this.list()) {
      seen.add(d.id); let s = this.spr.get(d.id)
      if (!s) { const g = new Graphics(), c = new Container(); c.addChild(g); s = { c, g, doc: d, key: '' }; this.spr.set(d.id, s); this.bodies.addChild(c) }
      if (s.doc !== d || !s.key) { s.doc = d; s.g.context = this.bodyCtx(d); s.key = '1' }
      const L = vis.get(d.layer); s.c.visible = L?.v ?? true; s.c.alpha = d.collide ? 1 : 0.5; s.c.zIndex = (L?.i ?? 0)
    }
    this.bodies.sortableChildren = st.doc.layers.length > 1
    for (const [id, s] of this.spr) if (!seen.has(id)) { s.c.destroy({ children: true }); this.spr.delete(id) }
  }
  private drawGrid() {
    const v = this.view, st = useLab.getState(), pal = PAL[st.theme], k = `${v.x.toFixed(4)}|${v.y.toFixed(4)}|${v.zoom.toFixed(3)}|${this.W}|${this.H}|${st.theme}|${st.doc.settings.ground}`; if (k === this.gridKey) return; this.gridKey = k
    const g = this.grid; g.clear(); const step = gridStep(v.zoom), a = this.toWorld(0, this.H), b = this.toWorld(this.W, 0)
    for (const [s, al, c, w] of [[step / 5, pal.aA, pal.gridA, 1], [step, pal.aB, pal.gridB, 1]] as const) { for (let i = Math.ceil(a.x / s); i * s <= b.x; i++) { const x = Math.round(this.toScreen({ x: i * s, y: 0 }).x) + 0.5; g.moveTo(x, 0).lineTo(x, this.H) } for (let i = Math.ceil(a.y / s); i * s <= b.y; i++) { const y = Math.round(this.toScreen({ x: 0, y: i * s }).y) + 0.5; g.moveTo(0, y).lineTo(this.W, y) } g.stroke({ width: w, color: c, alpha: al }) }
    const o = this.toScreen({ x: 0, y: 0 }); g.moveTo(o.x, 0).lineTo(o.x, this.H).stroke({ width: 1, color: pal.axis, alpha: 0.55 })
    const G = this.groundG; G.clear()
    if (st.doc.settings.ground && a.y < 0) {
      const x0 = a.x - 1, x1 = b.x + 1, y0 = Math.min(-0.1, a.y - 1), px = 1 / v.zoom; G.rect(x0, y0, x1 - x0, -y0).fill({ color: pal.ground, alpha: 0.94 })
      const h = 14 * px; for (let i = Math.floor(x0 / h); i * h < x1; i++) G.moveTo(i * h, 0).lineTo(i * h - h * 0.8, -h * 0.8); G.stroke({ width: px, color: pal.groundLine, alpha: 0.4 }); G.moveTo(x0, 0).lineTo(x1, 0).stroke({ width: 2 * px, color: pal.groundLine })
    }
  }
  private drawFluid() {
    const f = sim.active ? sim.snap?.fluid : null, d = useLab.getState().doc.fluid, n = f?.n ?? 0, P = this.fluidParts
    this.fluidWrap.visible = n > 0; if (!n) { if (P.length) { this.fluidC.removeParticles(); P.length = 0 } return }
    const s = d.radius * 4.6 / 64, cols = d.defs.map(q => N(q.color))
    while (P.length < n) { const p = new Particle({ texture: this.dot, anchorX: 0.5, anchorY: 0.5 }); P.push(p); this.fluidC.addParticle(p) }
    if (P.length > n) { this.fluidC.removeParticles(n, P.length); P.length = n }
    for (let i = 0; i < n; i++) { const p = P[i]; p.x = f!.p[2 * i]; p.y = f!.p[2 * i + 1]; p.scaleX = p.scaleY = s; p.tint = cols[f!.k[i]] ?? cols[0] }
    const A = this.toWorld(0, this.H), W2 = this.W / this.view.zoom, H2 = this.H / this.view.zoom // 粒子容器没有自动包围盒，滤镜区域需显式给出
    this.fluidWrap.filterArea = new Rectangle(A.x, A.y, W2, H2); this.fluidC.update(); this.blur.strength = Math.max(1, d.radius * this.view.zoom * 0.55); this.fluidWrap.filters = this.quality > 0.6 ? [this.blur, this.edge] : []; this.fluidWrap.alpha = 0.82
  }
  private drawZones(px: number) {
    const g = this.zones, st = useLab.getState(), pal = PAL[st.theme], F = st.doc.fluid; g.clear()
    if (!sim.active) for (const b of F.blocks) { const c = N(F.defs.find(d => d.id === b.fluid)?.color ?? '#2f8fd8'); g.rect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h).fill({ color: c, alpha: 0.35 }).stroke({ width: 1.5 * px, color: c }) }
    for (const e of F.emitters) { const c = N(F.defs.find(d => d.id === e.fluid)?.color ?? '#2f8fd8'), u = Math.cos(e.a), v = Math.sin(e.a), w = e.width / 2 + 0.05, q = (l: number, s: number) => [e.x - u * l - v * s, e.y - v * l + u * s]; g.poly([...q(0, w), ...q(0.4, w * 1.4), ...q(0.4, -w * 1.4), ...q(0, -w)]).fill({ color: e.on ? c : 0x888888, alpha: 0.9 }).stroke({ width: 1.5 * px, color: pal.ink }) }
    for (const d of F.drains) { g.rect(d.x - d.w / 2, d.y - d.h / 2, d.w, d.h).fill({ color: pal.warn, alpha: 0.12 }); dash(g, [[d.x - d.w / 2, d.y - d.h / 2], [d.x + d.w / 2, d.y - d.h / 2], [d.x + d.w / 2, d.y + d.h / 2], [d.x - d.w / 2, d.y + d.h / 2], [d.x - d.w / 2, d.y - d.h / 2]], 6 * px); g.stroke({ width: 1.5 * px, color: pal.warn }) }
    for (const n of st.doc.logic.nodes) {
      if (['zone', 'remover'].includes(n.type)) { const p = n.p; dash(g, [[p.x - p.w / 2, p.y - p.h / 2], [p.x + p.w / 2, p.y - p.h / 2], [p.x + p.w / 2, p.y + p.h / 2], [p.x - p.w / 2, p.y + p.h / 2], [p.x - p.w / 2, p.y - p.h / 2]], 6 * px); g.stroke({ width: 1.3 * px, color: n.type === 'zone' ? pal.vel : pal.warn, alpha: 0.8 }) }
      if (n.type === 'spawner') g.poly([n.p.x - 0.2, n.p.y + 0.3, n.p.x + 0.2, n.p.y + 0.3, n.p.x, n.p.y]).fill({ color: pal.accent, alpha: 0.7 })
      if (n.type === 'range' || n.type === 'photo') { const b = this.body(n.p.body); if (!b) continue; const p = this.pose(b), o = toWorld(p, { x: n.p.lx ?? 0, y: n.p.ly ?? 0 }), a = p.a + (n.p.dir ?? 0) * Math.PI / 180, v = sim.active ? sim.snap?.values[n.id] : undefined, on = n.type === 'photo' ? v?.[0] : v?.[1], L = n.type === 'range' && v ? v[0] : n.p.max ?? 3; g.moveTo(o.x, o.y).lineTo(o.x + Math.cos(a) * L, o.y + Math.sin(a) * L).stroke({ width: 1.6 * px, color: on ? pal.warn : pal.vel, alpha: 0.75 }) }
    }
  }
  private drawJoints(px: number) {
    const g = this.jg, st = useLab.getState(), pal = PAL[st.theme], sel = new Set(st.sel); g.clear(); const ink = pal.joint, w = 2 * px, JF = sim.active ? sim.snap?.jf : undefined
    const pin = (p: P, r: number, c = ink, fill = pal.bg) => { g.circle(p.x, p.y, r).fill(fill).poly(ring(r, p.x, p.y)).stroke({ width: w, color: c }) }
    const R = Math.max(4.2 * px, Math.min(0.09, 9 * px)); const vis = new Map(st.doc.layers.map(l => [l.id, l.visible]))
    for (const j of this.jointList()) {
      const q = this.anchors(j); if (!q) continue; const [a, b] = q, B = this.body(j.b)!; if (vis.get(B.layer) === false) continue
      this.jpos.set(j.id, b); const s = sel.has(j.id); let c = s ? pal.sel : ink
      if (st.dbg.joints && JF?.[j.id]) { const f = Math.hypot(JF[j.id][0], JF[j.id][1]), lim = j.breakable && j.maxForce ? j.maxForce : 20000; const u = Math.min(1, f / lim); c = lerpc(0x3aa655, 0xd42a1f, u) }
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1e-6, ux = dx / L, uy = dy / L, nx = -uy, ny = ux
      switch (j.type) {
        case 'weld': g.rect(b.x - R, b.y - R, 2 * R, 2 * R).fill(c); break
        case 'revolute': {
          if (L > R) g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: w * 1.5, color: c })
          for (const [o, p] of [[B, b], [j.a ? this.body(j.a) : null, a]] as const) if (o && !o.fixed) { const m = this.pose(o), d = Math.hypot(m.x - p.x, m.y - p.y), r = radius(o.shape); if (d > r * 1.02) { const k = (d - (o.shape.kind === 'circle' ? r : 0)) / d; g.moveTo(p.x, p.y).lineTo(p.x + (m.x - p.x) * k, p.y + (m.y - p.y) * k).stroke({ width: w, color: c, alpha: 0.85 }) } } // 转轴在物体外：画出摆杆
          pin(b, R, c); if (j.motor?.on) { const p = this.pose(B), t = -p.a * 1; g.circle(b.x, b.y, R * 0.45).fill(pal.accent); const r = R * 1.9, d = j.motor.dir; g.moveTo(b.x + Math.cos(t) * r, b.y + Math.sin(t) * r).arc(b.x, b.y, r, t, t + 4.2).stroke({ width: w, color: pal.accent }); const e = d > 0 ? t : t + 4.2, ex = b.x + Math.cos(e) * r, ey = b.y + Math.sin(e) * r, tx = -Math.sin(e) * (d > 0 ? -1 : 1), ty = Math.cos(e) * (d > 0 ? -1 : 1); g.poly([ex + tx * R, ey + ty * R, ex + Math.cos(e) * R * 0.6, ey + Math.sin(e) * R * 0.6, ex - Math.cos(e) * R * 0.6, ey - Math.sin(e) * R * 0.6]).fill(pal.accent) } else g.circle(b.x, b.y, R * 0.3).fill(c)
          if (!j.a) { g.moveTo(b.x, b.y - R).lineTo(b.x - R * 1.3, b.y - R * 2.4).lineTo(b.x + R * 1.3, b.y - R * 2.4).lineTo(b.x, b.y - R).stroke({ width: w * 0.8, color: c }) }
          break
        }
        case 'prismatic': case 'wheel': {
          const A = j.a ? this.body(j.a) : null, an = A ? this.pose(A).a : 0, x = j.axis ?? { x: 1, y: 0 }, X = x.x * Math.cos(an) - x.y * Math.sin(an), Y = x.x * Math.sin(an) + x.y * Math.cos(an), lo = j.limit?.on ? j.limit.lo : -0.6, hi = j.limit?.on ? j.limit.hi : 0.6
          if (j.type === 'prismatic') { for (const k of [-1, 1]) g.moveTo(a.x + X * lo - Y * R * 0.8 * k, a.y + Y * lo + X * R * 0.8 * k).lineTo(a.x + X * hi - Y * R * 0.8 * k, a.y + Y * hi + X * R * 0.8 * k); g.stroke({ width: w * 0.8, color: c, alpha: 0.8 }); g.rect(b.x - R * 0.8, b.y - R * 0.8, R * 1.6, R * 1.6).fill(j.motor?.on ? pal.accent : c) }
          else { const t = { x: a.x + X * 0.55, y: a.y + Y * 0.55 }; coil(g, b, t, R * 1.1, 6); g.stroke({ width: w, color: c }); pin(b, R, c); if (j.motor?.on) g.circle(b.x, b.y, R * 0.5).fill(pal.accent) }
          break
        }
        case 'spring': coil(g, a, b, Math.max(R, Math.min(0.12, (j.rest ?? 1) * 0.08)), Math.max(6, Math.min(24, Math.round((j.rest ?? 1) * 9)))); g.stroke({ width: w, color: c, join: 'round' }); g.circle(a.x, a.y, R * 0.55).fill(c).circle(b.x, b.y, R * 0.55).fill(c); break
        case 'rope': { const sl = Math.max(0, (j.len ?? L) - L), h = Math.sqrt(sl * ((j.len ?? L)) * 0.375); g.moveTo(a.x, a.y); for (let i = 1; i <= 16; i++) { const t = i / 16; g.lineTo(a.x + dx * t, a.y + dy * t - 4 * h * t * (1 - t)) } g.stroke({ width: w * 1.3, color: s ? c : isDark(st.theme) ? 0xe0c99a : 0x7a5a2c }); g.circle(a.x, a.y, R * 0.55).fill(c).circle(b.x, b.y, R * 0.55).fill(c); break }
        case 'pulley': { const p = j.ga!, q = j.gb!; g.moveTo(a.x, a.y).lineTo(p.x, p.y + R * 1.6).lineTo(q.x, q.y + R * 1.6).lineTo(b.x, b.y).stroke({ width: w, color: c }); for (const o of [p, q]) { pin(o, R * 1.7, c); g.circle(o.x, o.y, R * 0.4).fill(c) } g.circle(a.x, a.y, R * 0.6).fill(c).circle(b.x, b.y, R * 0.6).fill(c); break }
        case 'hydraulic': { const l0 = j.cyl!.lo * 0.82, t = R * 1.15, m = { x: a.x + ux * Math.min(l0, L), y: a.y + uy * Math.min(l0, L) }; g.moveTo(m.x, m.y).lineTo(b.x, b.y).stroke({ width: t * 0.8, color: st.theme === 'paper' ? 0xffffff : 0xc9d0ce }); g.moveTo(m.x, m.y).lineTo(b.x, b.y).stroke({ width: w * 0.6, color: c }); g.poly([a.x + nx * t, a.y + ny * t, m.x + nx * t, m.y + ny * t, m.x - nx * t, m.y - ny * t, a.x - nx * t, a.y - ny * t]).fill(pal.accent).stroke({ width: w, color: c }); pin(a, R * 0.8, c); pin(b, R * 0.8, c); break }
        case 'gear': dash(g, [[this.pose(this.body(j.a)!).x, this.pose(this.body(j.a)!).y], [this.pose(B).x, this.pose(B).y]], 7 * px); g.stroke({ width: w * 0.7, color: s ? c : pal.accent, alpha: 0.7 }); break
        case 'belt': case 'cardan': {
          const A = this.body(j.a)!, pa = this.pose(A), pb = this.pose(B), r1 = rad(A), r2 = rad(B), D = Math.hypot(pb.x - pa.x, pb.y - pa.y) || 1, an = Math.atan2(pb.y - pa.y, pb.x - pa.x)
          if (j.type === 'belt' && D > Math.abs(r1 - r2)) { const cr = (j.ratio ?? 1) < 0, th = Math.acos(Math.max(-1, Math.min(1, (cr ? r1 + r2 : r1 - r2) / D))); for (const k of [1, -1]) { const u = an + k * th, v = cr ? u + Math.PI : u; g.moveTo(pa.x + Math.cos(u) * r1, pa.y + Math.sin(u) * r1).lineTo(pb.x + Math.cos(v) * r2, pb.y + Math.sin(v) * r2) } g.stroke({ width: Math.max(w * 1.6, 0.035), color: s ? c : isDark(st.theme) ? 0xaab3af : 0x2b2f33 }) }
          else { g.moveTo(pa.x, pa.y).lineTo(pb.x, pb.y).stroke({ width: w * 2.4, color: c, alpha: 0.6 }); const m = { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 }; g.moveTo(m.x - R * 1.6, m.y - R * 1.6).lineTo(m.x + R * 1.6, m.y + R * 1.6).moveTo(m.x - R * 1.6, m.y + R * 1.6).lineTo(m.x + R * 1.6, m.y - R * 1.6).stroke({ width: w * 1.6, color: pal.accent }) }
        }
      }
      if (j.breakable && !['gear', 'belt'].includes(j.type)) g.circle(b.x + R * 1.5, b.y + R * 1.5, R * 0.35).fill(pal.warn)
    }
  }
  private drawDebug(px: number, dt: number) {
    const g = this.dg, st = useLab.getState(), D = st.dbg, pal = PAL[st.theme]; g.clear(); const sel = new Set(st.sel)
    const arrow = (x: number, y: number, vx: number, vy: number, c: number) => { const L = Math.hypot(vx, vy); if (L < 3 * px) return; const u = vx / L, v = vy / L, h = Math.min(9 * px, L * 0.5); g.moveTo(x, y).lineTo(x + vx - u * h * 0.7, y + vy - v * h * 0.7).stroke({ width: 2 * px, color: c }).poly([x + vx, y + vy, x + vx - u * h - v * h * 0.45, y + vy - v * h + u * h * 0.45, x + vx - u * h + v * h * 0.45, y + vy - v * h - u * h * 0.45]).fill(c) }
    const any = D.colliders || D.com || D.vel || D.acc || D.force || D.trail; let n = 0
    if (any) for (const b of this.list()) {
      const s = sel.has(b.id), p = this.pose(b); if (b.fixed && !D.colliders) continue; if (++n > 600) break
      if (D.colliders) { const o = outline(b.shape), pt = o.flatMap(q => { const w = toWorld(p, q); return [w.x, w.y] }); g.poly(pt, true).stroke({ width: px * 1.2, color: 0x20b26b }) }
      if (D.com) { const r = 5 * px; g.moveTo(p.x - r, p.y).lineTo(p.x + r, p.y).moveTo(p.x, p.y - r).lineTo(p.x, p.y + r).stroke({ width: 1.5 * px, color: pal.accent }) }
      if (D.vel) arrow(p.x, p.y, p.vx * 0.25, p.vy * 0.25, pal.vel); if (D.acc && sim.active) arrow(p.x, p.y, p.ax * 0.08, p.ay * 0.08, pal.acc)
      if (D.trail && (s || !st.sel.length) && sim.active && !sim.scrub) { const t = this.trails.get(b.id) ?? []; const l = t.length; if (!l || Math.hypot(t[l - 2] - p.x, t[l - 1] - p.y) > 4 * px) { t.push(p.x, p.y); if (t.length > 1200) t.splice(0, 2) } this.trails.set(b.id, t); if (t.length > 3) { g.moveTo(t[0], t[1]); for (let i = 2; i < t.length; i += 2) g.lineTo(t[i], t[i + 1]); g.stroke({ width: 1.5 * px, color: pal.trail, alpha: 0.65 }) } }
    }
    if (!sim.active || !D.trail) this.trails.clear()
    if (D.force && sim.active) for (const id of sim.probes) { const b = this.body(id), a = sim.series.get(id)?.at(-1); if (!b || !a) continue; const m = a[11 + 1] / (a[3] || 1e-9), p = this.pose(b), k = 0.6 / Math.max(1, Math.hypot(a[5], a[6]) * Math.abs(m) || 1); arrow(p.x, p.y, a[5] * Math.abs(m) * k, a[6] * Math.abs(m) * k, pal.force) }
    if (D.force && sim.snap?.jf) for (const j of sim.joints.values()) { const f = sim.snap.jf[j.id], q = f && this.jpos.get(j.id); if (!q) continue; const F = Math.hypot(f[0], f[1]); if (F < 1) continue; const k = Math.min(1.2, Math.log10(1 + F) * 0.2) / F; arrow(q.x, q.y, f[0] * k, f[1] * k, pal.force) }
    if (D.contacts && sim.snap?.contacts) { const c = sim.snap.contacts; for (let i = 0; i < c.length; i += 5) { g.circle(c[i], c[i + 1], 3.2 * px).fill(pal.warn); const F = c[i + 4], k = Math.min(0.8, Math.log10(1 + F) * 0.12); arrow(c[i], c[i + 1], c[i + 2] * k, c[i + 3] * k, pal.warn) } }
    for (const f of this.flashes) { f.t += dt; const u = f.t / 0.45; g.poly(ring(f.r * (0.3 + u), f.x, f.y)).stroke({ width: 3 * px * (1 - u), color: pal.warn, alpha: Math.max(0, 1 - u) }) } this.flashes = this.flashes.filter(f => f.t < 0.44)
  }
  private frame(dt: number) {
    if (!this.ready || useLab.getState().mode !== 'mech') return
    this.fpsAcc += dt; this.fpsN++; if (this.fpsAcc > 0.5) { const f = this.fpsN / this.fpsAcc; useLab.setState({ fps: Math.round(f) }); this.fpsAcc = this.fpsN = 0; if (useLab.getState().auto) { this.slow = f < 28 ? this.slow + 1 : f > 50 ? Math.max(0, this.slow - 0.5) : this.slow; const q = this.slow >= 4 ? 0.5 : 1; if (q !== this.quality) { this.quality = q; this.app.renderer.resolution = q < 1 ? Math.max(0.75, Math.min(1, devicePixelRatio * 0.6)) : Math.min(2, devicePixelRatio || 1); this.resize() } } }
    const st = useLab.getState(); sim.want = { contacts: st.dbg.contacts, auto: st.auto, gpu: st.fluidDev }; sim.tick(dt); this.onFrame.forEach(f => f(dt))
    if (st.follow && sim.running && !sim.scrub && (st.sel.length || st.track)) this.follow(dt)
    const v = this.view, px = 1 / v.zoom; this.world.position.set(this.W / 2 - v.x * v.zoom, this.H / 2 + v.y * v.zoom); this.world.scale.set(v.zoom, -v.zoom)
    this.drawGrid(); this.syncBodies()
    if (st.theme === 'board') for (const t of [this.boardBg, this.boardGrain]) { t.width = this.W; t.height = this.H; t.tilePosition.set(Math.round(this.world.x) % 512, Math.round(this.world.y) % 512) }
    const a = this.toWorld(0, this.H), b = this.toWorld(this.W, 0)
    if (sim.active && !sim.scrub && sim.snap && sim.order.length) { const P = sim.snap.poses, o = sim.order; for (let i = 0, k = 0; i < o.length && k < P.length; i++, k += STRIDE) { const s = this.spr.get(o[i]); if (!s) continue; s.c.position.set(P[k], P[k + 1]); s.c.rotation = P[k + 2]; s.c.renderable = P[k] > a.x - 40 && P[k] < b.x + 40 } }
    else for (const s of this.spr.values()) { const p = this.pose(s.doc); s.c.position.set(p.x, p.y); s.c.rotation = p.a }
    this.drawFluid(); this.drawZones(px); this.drawJoints(px); this.drawDebug(px, dt)
    this.og.clear(); this.overlay?.draw(this.og, px); this.drawSel(px); this.app.renderer.render(this.app.stage)
  }
  /** 选中物体接近画面边缘时，镜头平滑跟随 */
  private follow(dt: number) {
    const st = useLab.getState(), id = st.sel[0] ?? st.track!, b = this.body(id) ?? this.body(st.doc.joints.find(j => j.id === id)?.b ?? null); if (!b) return
    const p = this.pose(b), v = this.view, hx = this.W / v.zoom * 0.22, hy = this.H / v.zoom * 0.3, k = 1 - Math.exp(-dt * 6), ex = p.x - v.x, ey = p.y - v.y
    if (Math.abs(ex) > hx) v.x += (ex - Math.sign(ex) * hx) * k; if (Math.abs(ey) > hy) v.y += (ey - Math.sign(ey) * hy) * k
  }
  private drawSel(px: number) {
    const st = useLab.getState(), g = this.og, c = PAL[st.theme].sel; let n = 0
    for (const id of st.sel) { const b = this.body(id); if (!b) { const f = st.doc.fluid, q = f.blocks.find(x => x.id === id) ?? f.drains.find(x => x.id === id), e = f.emitters.find(x => x.id === id); if (q) g.rect(q.x - q.w / 2 - 3 * px, q.y - q.h / 2 - 3 * px, q.w + 6 * px, q.h + 6 * px).stroke({ width: 2 * px, color: c }); if (e) g.poly(ring(0.5, e.x, e.y)).stroke({ width: 2 * px, color: c }); continue } if (++n > 200) break; const p = this.pose(b); g.poly(outline(b.shape).flatMap(q => { const w = toWorld(p, q); return [w.x, w.y] }), true).stroke({ width: 2.6 * px, color: c, alpha: 0.95 }) }
  }
  note(p: P, text: string) { const t = new Text({ text, style: { fontSize: 12, fill: PAL[useLab.getState().theme].ink, fontFamily: 'Barlow, "Microsoft YaHei UI", sans-serif' } }); const s = this.toScreen(p); t.position.set(s.x, s.y); this.labels.addChild(t); setTimeout(() => t.destroy(), 900) }
  screenshot(): HTMLCanvasElement { this.app.renderer.render(this.app.stage); return this.app.canvas as HTMLCanvasElement }
}
export const ring = (r: number, x = 0, y = 0, n = 32) => { const o: number[] = []; for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n; o.push(x + Math.cos(a) * r, y + Math.sin(a) * r) } return o }
const rad = (b: BodyDoc) => b.shape.kind === 'circle' ? b.shape.r : b.shape.kind === 'gear' ? b.shape.module * b.shape.teeth / 2 : radius(b.shape)
const lerpc = (a: number, b: number, t: number) => { const f = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t) << s; return f(16) | f(8) | f(0) }
export function dash(g: Graphics, p: number[][], d: number) { for (let i = 1; i < p.length; i++) { const [x, y] = p[i - 1], [X, Y] = p[i], L = Math.hypot(X - x, Y - y), n = Math.min(400, Math.max(1, Math.round(L / d / 2))); for (let k = 0; k < n; k++) { const a = k / n, b = (k + 0.55) / n; g.moveTo(x + (X - x) * a, y + (Y - y) * a).lineTo(x + (X - x) * b, y + (Y - y) * b) } } }
function coil(g: Graphics, a: P, b: P, r: number, n: number) { const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1e-6, nx = -dy / L, ny = dx / L; g.moveTo(a.x, a.y).lineTo(a.x + dx * 0.1, a.y + dy * 0.1); for (let i = 0; i < n; i++) { const t = 0.1 + 0.8 * (i + 0.5) / n, s = i % 2 ? r : -r; g.lineTo(a.x + dx * t + nx * s, a.y + dy * t + ny * s) } g.lineTo(a.x + dx * 0.9, a.y + dy * 0.9).lineTo(b.x, b.y) }
export function gridStep(zoom: number) { const t = 90 / zoom, e = Math.pow(10, Math.floor(Math.log10(t))), m = t / e; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e }
export const snapStep = (zoom: number) => gridStep(zoom) / 5
export const stage = { current: null as Stage | null }
