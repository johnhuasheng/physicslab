/** 二维几何光学追迹。长度单位 cm，角度弧度，波长 nm。反射、折射严格按反射定律与斯涅尔定律逐面计算。 */
export interface V { x: number; y: number }
export type OKind = 'laser' | 'beam' | 'point' | 'object' | 'mirror' | 'concave' | 'convexm' | 'lens' | 'dlens' | 'prism' | 'block' | 'disc' | 'half' | 'wall' | 'detector'
export interface OEl { id: string; kind: OKind; x: number; y: number; a: number; w: number; h: number; R: number; glass: string; n?: number; wl: number; white: boolean; rays: number; spread: number; name?: string; locked?: boolean }
export interface Glass { id: string; name: string; A: number; B: number }
/** 柯西公式 n = A + B/λ²（λ 以 µm 计），系数为常用文献近似值 */
export const GLASSES: Glass[] = [
  { id: 'air', name: '空气', A: 1.000277, B: 0 }, { id: 'vac', name: '真空', A: 1, B: 0 }, { id: 'bk7', name: '冕牌玻璃 BK7', A: 1.5046, B: 0.0042 }, { id: 'sf10', name: '重火石玻璃 SF10', A: 1.728, B: 0.01342 }, { id: 'silica', name: '熔融石英', A: 1.458, B: 0.00354 },
  { id: 'water', name: '水', A: 1.324, B: 0.00306 }, { id: 'acrylic', name: '亚克力', A: 1.478, B: 0.0042 }, { id: 'diamond', name: '金刚石', A: 2.3818, B: 0.0121 }, { id: 'custom', name: '自定义折射率', A: 1.5, B: 0 },
]
export const nOf = (g: string, wl: number, custom?: number) => { if (g === 'custom') return custom ?? 1.5; const m = GLASSES.find(q => q.id === g) ?? GLASSES[2], u = wl / 1000; return m.A + m.B / (u * u) }
/** 波长 → 近似显示颜色 */
export function wlColor(w: number): string {
  let r = 0, g = 0, b = 0; if (w < 440) { r = (440 - w) / 60; b = 1 } else if (w < 490) { g = (w - 440) / 50; b = 1 } else if (w < 510) { g = 1; b = (510 - w) / 20 } else if (w < 580) { r = (w - 510) / 70; g = 1 } else if (w < 645) { r = 1; g = (645 - w) / 65 } else r = 1
  const f = w < 420 ? 0.35 + 0.65 * (w - 380) / 40 : w > 680 ? 0.4 + 0.6 * (740 - w) / 60 : 1, q = (v: number) => Math.round(255 * Math.pow(Math.max(0, Math.min(1, v * f)), 0.8)); return `rgb(${q(r)},${q(g)},${q(b)})`
}
type Surf = { el: OEl; type: 'mirror' | 'refract' | 'absorb'; } & ({ s: 0; a: V; b: V; n: V } | { s: 1; c: V; r: number; a0: number; a1: number; conv: 1 | -1 })
const loc = (e: OEl, x: number, y: number): V => { const c = Math.cos(e.a), s = Math.sin(e.a); return { x: e.x + c * x - s * y, y: e.y + s * x + c * y } }
/** 透镜半厚：两球面在 h/2 处相交（凸）或中心最薄处 w（凹） */
const sag = (R: number, h: number) => R - Math.sqrt(Math.max(0, R * R - h * h / 4))
/** 每个元件的轮廓：线段或圆弧。外法线朝元件外部，用于判断光线是进入还是离开 */
export function surfaces(e: OEl): Surf[] {
  const o: Surf[] = [], seg = (type: Surf['type'], p: V, q: V) => { const a = loc(e, p.x, p.y), b = loc(e, q.x, q.y), l = Math.hypot(b.x - a.x, b.y - a.y) || 1; o.push({ el: e, type, s: 0, a, b, n: { x: (b.y - a.y) / l, y: -(b.x - a.x) / l } }) }
  const arc = (type: Surf['type'], cx: number, r: number, m0: number, half: number, conv: 1 | -1) => { const c = loc(e, cx, 0); o.push({ el: e, type, s: 1, c, r, a0: e.a + m0 - half, a1: e.a + m0 + half, conv }) }
  const poly = (t: Surf['type'], p: V[]) => p.forEach((q, i) => seg(t, q, p[(i + 1) % p.length])), H = e.h / 2, W = e.w / 2
  switch (e.kind) {
    case 'mirror': seg('mirror', { x: 0, y: -H }, { x: 0, y: H }); break
    case 'concave': { const R = Math.max(e.R, H * 1.001); arc('mirror', -R, R, 0, Math.asin(H / R), -1); break }
    case 'convexm': { const R = Math.max(e.R, H * 1.001); arc('mirror', R, R, Math.PI, Math.asin(H / R), 1); break }
    case 'lens': { const R = Math.max(e.R, H * 1.001), s = sag(R, e.h), t = e.w / 2, x = s + t, A = Math.asin(H / R); arc('refract', x - R, R, 0, A, 1); arc('refract', -x + R, R, Math.PI, A, 1); if (t > 1e-6) { seg('refract', { x: -t, y: -H }, { x: t, y: -H }); seg('refract', { x: t, y: H }, { x: -t, y: H }) } break }
    case 'dlens': { const R = Math.max(e.R, H * 1.001), s = sag(R, e.h), t = e.w / 2, A = Math.asin(H / R); arc('refract', t + R, R, Math.PI, A, -1); arc('refract', -t - R, R, 0, A, -1); seg('refract', { x: -t - s, y: -H }, { x: t + s, y: -H }); seg('refract', { x: t + s, y: H }, { x: -t - s, y: H }); break }
    case 'prism': { const h = e.h, half = Math.tan(Math.PI / 6) * h * (e.w / e.h || 1); poly('refract', [{ x: -half, y: -h / 3 }, { x: half, y: -h / 3 }, { x: 0, y: h * 2 / 3 }]); break }
    case 'block': poly('refract', [{ x: -W, y: -H }, { x: W, y: -H }, { x: W, y: H }, { x: -W, y: H }]); break
    case 'disc': arc('refract', 0, H, 0, Math.PI, 1); break
    case 'half': arc('refract', 0, H, 0, Math.PI / 2, 1); seg('refract', { x: 0, y: H }, { x: 0, y: -H }); break
    case 'wall': case 'detector': poly('absorb', [{ x: -W, y: -H }, { x: W, y: -H }, { x: W, y: H }, { x: -W, y: H }]); break
  }
  return o
}
export interface Hit { el: OEl; ev: '反射' | '折射' | '全反射' | '吸收'; p: V; n: V; i: number; r?: number; t?: number; n1: number; n2: number; I: number; wl: number }
export interface Path { pts: V[]; wl: number; I: number; src: string; hits: Hit[]; out: boolean; /** 从光源直接发出（白光在首段尚未分色） */ head?: boolean }
export interface Trace { paths: Path[]; det: Map<string, { P: number; spec: Map<number, number>; pos: number[] }>; rays: number }
export interface Env { medium: string; mediumN?: number; fresnel: boolean; bounces: number }
export const WHITE = Array.from({ length: 25 }, (_, i) => 400 + i * 12.5)
export function sourceRays(e: OEl): { p: V; d: V; wl: number; I: number }[] {
  const o: { p: V; d: V; wl: number; I: number }[] = [], wls = e.white ? WHITE : [e.wl], N = Math.max(1, Math.round(e.rays)), dir = (a: number) => ({ x: Math.cos(e.a + a), y: Math.sin(e.a + a) })
  if (e.kind === 'laser') for (const wl of wls) o.push({ p: { x: e.x, y: e.y }, d: dir(0), wl, I: 1 / wls.length })
  if (e.kind === 'beam') for (let k = 0; k < N; k++) for (const wl of wls) o.push({ p: loc(e, 0, N > 1 ? (k / (N - 1) - 0.5) * e.h : 0), d: dir(0), wl, I: 1 / wls.length / N })
  if (e.kind === 'point') for (let k = 0; k < N; k++) for (const wl of wls) o.push({ p: { x: e.x, y: e.y }, d: dir(e.spread >= 6.28 ? k / N * e.spread : N > 1 ? (k / (N - 1) - 0.5) * e.spread : 0), wl, I: 1 / wls.length / N })
  if (e.kind === 'object') { const t = loc(e, 0, e.h); for (let k = 0; k < N; k++) for (const wl of wls) o.push({ p: t, d: dir((N > 1 ? k / (N - 1) - 0.5 : 0) * e.spread - Math.atan2(e.h, 40) * 0), wl, I: 1 / wls.length / N }) }
  return o
}
/** 非偏振光菲涅耳反射率 */
export function fresnel(n1: number, n2: number, ci: number, ct: number) { const a = (n1 * ci - n2 * ct) / (n1 * ci + n2 * ct), b = (n1 * ct - n2 * ci) / (n1 * ct + n2 * ci); return (a * a + b * b) / 2 }
export function trace(els: OEl[], env: Env, max = 20000): Trace {
  const S = els.flatMap(surfaces), paths: Path[] = [], det: Trace['det'] = new Map(); let rays = 0; for (const e of els) if (e.kind === 'detector') det.set(e.id, { P: 0, spec: new Map(), pos: [] })
  for (const e of els) for (const r of sourceRays(e)) {
    const st: { p: V; d: V; I: number; k: number; path: Path; last: Surf | null }[] = [{ p: r.p, d: r.d, I: r.I, k: 0, path: { pts: [r.p], wl: r.wl, I: r.I, src: e.id, hits: [], out: false, head: true }, last: null }]
    while (st.length && rays++ < max) {
      const c = st.pop()!; let bt = Infinity, bs: Surf | null = null, bn: V = { x: 0, y: 0 }
      for (const s of S) {
        if (s.s === 0) { const ex = s.b.x - s.a.x, ey = s.b.y - s.a.y, D = c.d.x * ey - c.d.y * ex; if (Math.abs(D) < 1e-12) continue; const ax = s.a.x - c.p.x, ay = s.a.y - c.p.y, t = (ax * ey - ay * ex) / D, u = (ax * c.d.y - ay * c.d.x) / D; if (t > (s === c.last ? 1e-5 : 1e-7) && u >= 0 && u <= 1 && t < bt) { bt = t; bs = s; bn = s.n } }
        else { const ox = c.p.x - s.c.x, oy = c.p.y - s.c.y, b = ox * c.d.x + oy * c.d.y, q = b * b - (ox * ox + oy * oy - s.r * s.r); if (q < 0) continue; const w = Math.sqrt(q); for (const t of [-b - w, -b + w]) { if (t < (s === c.last ? 1e-5 : 1e-7) || t >= bt) continue; const x = ox + c.d.x * t, y = oy + c.d.y * t, m = (s.a0 + s.a1) / 2, dl = Math.atan2(Math.sin(Math.atan2(y, x) - m), Math.cos(Math.atan2(y, x) - m)); if (Math.abs(dl) <= (s.a1 - s.a0) / 2 + 1e-9) { bt = t; bs = s; bn = { x: x / s.r * s.conv, y: y / s.r * s.conv } } } }
      }
      if (!bs) { c.path.pts.push({ x: c.p.x + c.d.x * 400, y: c.p.y + c.d.y * 400 }); c.path.out = true; paths.push(c.path); continue }
      const p = { x: c.p.x + c.d.x * bt, y: c.p.y + c.d.y * bt }; c.path.pts.push(p); let dn = c.d.x * bn.x + c.d.y * bn.y; const entering = dn < 0, N = entering ? bn : { x: -bn.x, y: -bn.y }; dn = -Math.abs(dn); const i = Math.acos(Math.min(1, -dn)), out0 = nOf(env.medium, r.wl, env.mediumN)
      if (bs.type === 'absorb') { c.path.hits.push({ el: bs.el, ev: '吸收', p, n: N, i, n1: out0, n2: out0, I: c.I, wl: r.wl }); const q = det.get(bs.el.id); if (q) { q.P += c.I; q.spec.set(r.wl, (q.spec.get(r.wl) ?? 0) + c.I); const e2 = bs.el; q.pos.push((p.x - e2.x) * -Math.sin(e2.a) + (p.y - e2.y) * Math.cos(e2.a)) } paths.push(c.path); continue }
      const rd = { x: c.d.x - 2 * dn * N.x, y: c.d.y - 2 * dn * N.y }, end = c.k + 1 >= env.bounces
      if (bs.type === 'mirror') { c.path.hits.push({ el: bs.el, ev: '反射', p, n: N, i, r: Math.acos(Math.min(1, rd.x * N.x + rd.y * N.y)), n1: out0, n2: out0, I: c.I, wl: r.wl }); if (end) paths.push(c.path); else st.push({ p, d: rd, I: c.I, k: c.k + 1, path: c.path, last: bs }); continue }
      const ng = nOf(bs.el.glass, r.wl, bs.el.n), n1 = entering ? out0 : ng, n2 = entering ? ng : out0, m = n1 / n2, st2 = m * m * (1 - dn * dn)
      if (st2 > 1) { c.path.hits.push({ el: bs.el, ev: '全反射', p, n: N, i, r: Math.acos(Math.min(1, rd.x * N.x + rd.y * N.y)), n1, n2, I: c.I, wl: r.wl }); if (end) paths.push(c.path); else st.push({ p, d: rd, I: c.I, k: c.k + 1, path: c.path, last: bs }); continue }
      const ct = Math.sqrt(1 - st2), td = { x: m * c.d.x + (-m * dn - ct) * N.x, y: m * c.d.y + (-m * dn - ct) * N.y }, F = env.fresnel ? fresnel(n1, n2, -dn, ct) : 0
      const h: Hit = { el: bs.el, ev: '折射', p, n: N, i, r: Math.acos(Math.min(1, rd.x * N.x + rd.y * N.y)), t: Math.acos(Math.min(1, -(td.x * N.x + td.y * N.y))), n1, n2, I: c.I, wl: r.wl }; c.path.hits.push(h)
      if (end) { paths.push(c.path); continue }
      if (F * c.I > 0.002 * r.I) st.push({ p, d: rd, I: c.I * F, k: c.k + 1, path: { pts: [p], wl: r.wl, I: c.I * F, src: e.id, hits: [], out: false }, last: bs })
      c.path.I = Math.min(c.path.I, c.I); st.push({ p, d: td, I: c.I * (1 - F), k: c.k + 1, path: c.path, last: bs })
    }
  }
  return { paths, det, rays }
}
/** 造镜者公式（厚透镜，对称双面） */
export function lensFocal(e: OEl, env: Env, wl = 587.6) {
  const n = nOf(e.glass, wl, e.n) / nOf(env.medium, wl, env.mediumN), H = e.h / 2, R = Math.max(e.R, H * 1.001), s = e.kind === 'lens' ? 1 : -1, d = e.kind === 'lens' ? 2 * sag(R, e.h) + e.w : e.w, R1 = s * R, R2 = -s * R
  return 1 / ((n - 1) * (1 / R1 - 1 / R2 + (n - 1) * d / (n * R1 * R2)))
}
/** 实测焦距：真实追迹一条近轴光线，由出射方向与入射高度求等效焦距 */
export function measureFocal(e: OEl, env: Env, wl = 587.6, y = 0.001) {
  const q = { ...e, x: 0, y: 0, a: 0 }, m = e.kind === 'concave', src: OEl = { ...q, id: 's', kind: 'laser', x: -Math.max(60, e.R), y: y * e.h, white: false, wl, a: 0 }
  const el = m ? q : e.kind === 'convexm' ? q : q, t = trace([src, el], { ...env, fresnel: false }), P = t.paths[0], a = P.pts[P.pts.length - 2], b = P.pts[P.pts.length - 1], sl = (b.y - a.y) / Math.abs(b.x - a.x); return -y * e.h / sl
}
/** 光束会聚点：对出射光线求最小二乘交点；dir<0 表示虚像（反向延长线相交） */
export function focus(ps: Path[]): { p: V; spread: number; virtual: boolean } | null {
  const R = ps.filter(p => p.out && p.hits.length).map(p => { const a = p.pts[p.pts.length - 2], b = p.pts[p.pts.length - 1], l = Math.hypot(b.x - a.x, b.y - a.y); return { a, d: { x: (b.x - a.x) / l, y: (b.y - a.y) / l } } }); if (R.length < 2) return null
  let A = 0, B = 0, C = 0, u = 0, v = 0; for (const { a, d } of R) { const nx = -d.y, ny = d.x, k = nx * a.x + ny * a.y; A += nx * nx; B += nx * ny; C += ny * ny; u += nx * k; v += ny * k } const D = A * C - B * B; if (D < 1e-7 * R.length * R.length) return null
  const p = { x: (C * u - B * v) / D, y: (A * v - B * u) / D }; let s = 0, f = 0; for (const { a, d } of R) { s += ((p.x - a.x) * -d.y + (p.y - a.y) * d.x) ** 2; f += (p.x - a.x) * d.x + (p.y - a.y) * d.y } return { p, spread: Math.sqrt(s / R.length), virtual: f < 0 }
}
let k = 0
export const oel = (kind: OKind, x: number, y: number, o: Partial<OEl> = {}): OEl => ({ id: 'o' + (++k) + Math.random().toString(36).slice(2, 6), kind, x, y, a: 0, w: 1, h: 8, R: 14, glass: 'bk7', wl: 632.8, white: false, rays: 9, spread: 0.5, ...({ wall: { w: 1, h: 10 }, detector: { w: 0.6, h: 4 }, prism: { h: 8, w: 8, glass: 'sf10' }, block: { w: 8, h: 5 }, disc: { h: 7 }, half: { h: 10 }, dlens: { w: 0.6 }, lens: { w: 0.2 }, beam: { h: 5 }, object: { h: 3, rays: 7, spread: 0.4 }, laser: {}, point: { spread: 6.2832, rays: 36 }, mirror: {}, concave: { R: 20 }, convexm: { R: 20 } } as Record<OKind, Partial<OEl>>)[kind], ...o })
export const ONAME: Record<OKind, string> = { laser: '激光器', beam: '平行光', point: '点光源', object: '物体（箭头）', mirror: '平面镜', concave: '凹面镜', convexm: '凸面镜', lens: '凸透镜', dlens: '凹透镜', prism: '三棱镜', block: '玻璃砖', disc: '圆形介质', half: '半圆玻璃', wall: '挡板', detector: '光电探测器' }
