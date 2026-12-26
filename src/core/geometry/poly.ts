import type { P } from '../model'
import { quickDecomp } from 'poly-decomp-es'

export const area = (p: P[]) => { let s = 0; for (let i = 0, n = p.length; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; s += a.x * b.y - b.x * a.y } return s / 2 }
export function centroid(p: P[]): P {
  let s = 0, x = 0, y = 0
  const o = p[0]
  for (let i = 0, n = p.length; i < n; i++) {
    const ax = p[i].x - o.x, ay = p[i].y - o.y, b = p[(i + 1) % n], bx = b.x - o.x, by = b.y - o.y
    const c = ax * by - bx * ay; s += c; x += (ax + bx) * c; y += (ay + by) * c
  }
  return Math.abs(s) < 1e-12 ? { x: p.reduce((q, v) => q + v.x, 0) / p.length, y: p.reduce((q, v) => q + v.y, 0) / p.length } : { x: o.x + x / (3 * s), y: o.y + y / (3 * s) }
}
export const ccw = (p: P[]) => area(p) < 0 ? [...p].reverse() : p
export const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y)
export const rot = (p: P, a: number): P => { const c = Math.cos(a), s = Math.sin(a); return { x: c * p.x - s * p.y, y: s * p.x + c * p.y } }
export const toWorld = (b: { x: number; y: number; a: number }, l: P): P => { const r = rot(l, b.a); return { x: r.x + b.x, y: r.y + b.y } }
export const toLocal = (b: { x: number; y: number; a: number }, w: P): P => rot({ x: w.x - b.x, y: w.y - b.y }, -b.a)
export function pointInPoly(p: P, poly: P[]) {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j]
    if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c
  }
  return c
}
export function segDist(p: P, a: P, b: P) {
  const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy
  const t = l ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)) : 0
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy)
}
export function hull(pts: P[]): P[] {
  const s = [...pts].sort((a, b) => a.x - b.x || a.y - b.y)
  const cr = (o: P, a: P, b: P) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
  const half = (arr: P[]) => { const h: P[] = []; for (const p of arr) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p) } h.pop(); return h }
  return [...half(s), ...half(s.reverse())]
}
const segX = (a: P, b: P, c: P, d: P) => {
  const o = (p: P, q: P, r: P) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x))
  return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b)
}
export function selfIntersects(p: P[]) {
  const n = p.length
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue
    if (segX(p[i], p[(i + 1) % n], p[j], p[(j + 1) % n])) return true
  }
  return false
}
/** Ramer–Douglas–Peucker 折线简化 */
export function rdp(p: P[], eps: number): P[] {
  if (p.length < 3) return p.slice()
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1
  const st = [[0, p.length - 1]]
  while (st.length) {
    const [a, b] = st.pop()!; let m = 0, k = -1
    for (let i = a + 1; i < b; i++) { const d = segDist(p[i], p[a], p[b]); if (d > m) { m = d; k = i } }
    if (k > 0 && m > eps) { keep[k] = 1; st.push([a, k], [k, b]) }
  }
  return p.filter((_, i) => keep[i])
}
/** 闭合曲线简化：从离形心最远的点断开，避免起笔点残留 */
export function rdpClosed(p: P[], eps: number): P[] {
  const c = centroid(p); let k = 0, m = -1
  p.forEach((q, i) => { const d = dist(q, c); if (d > m) { m = d; k = i } })
  const r = [...p.slice(k), ...p.slice(0, k), p[k]]
  const s = rdp(r, eps); s.pop(); return s
}
export function clean(p: P[], eps = 1e-3) {
  const q = p.filter((v, i) => dist(v, p[(i + 1) % p.length]) > eps)
  return q.filter((v, i) => {
    const a = q[(i + q.length - 1) % q.length], b = q[(i + 1) % q.length]
    return Math.abs((v.x - a.x) * (b.y - a.y) - (v.y - a.y) * (b.x - a.x)) > 1e-7
  })
}
export const isConvex = (p: P[]) => {
  for (let i = 0, n = p.length; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n], c = p[(i + 2) % n]
    if ((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x) < -1e-9) return false
  }
  return true
}
/** 凹多边形分解为顶点数 ≤ max 的凸块 */
export function decompose(poly: P[], max = 8): P[][] {
  const p = clean(ccw(poly))
  if (p.length < 3) return []
  let parts: P[][]
  if (isConvex(p)) parts = [p]
  else parts = quickDecomp(p.map(v => [v.x, v.y] as [number, number])).map(q => ccw(q.map(([x, y]) => ({ x, y }))))
  const out: P[][] = []
  for (let q of parts) {
    q = clean(q)
    while (q.length > max) { out.push(q.slice(0, max)); q = [q[0], ...q.slice(max - 1)] }
    if (q.length >= 3) out.push(q)
  }
  return out.filter(q => Math.abs(area(q)) > 1e-7)
}
/** 用半平面 (p-o)·n <= 0 裁剪凸多边形 */
export function clipHalf(poly: P[], o: P, n: P): P[] {
  const r: P[] = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length]
    const da = (a.x - o.x) * n.x + (a.y - o.y) * n.y, db = (b.x - o.x) * n.x + (b.y - o.y) * n.y
    if (da <= 0) r.push(a)
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); r.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }) }
  }
  return r
}
/** 围绕冲击点的 Voronoi 碎裂 */
export function shatter(poly: P[], hit: P, n: number, rnd: () => number): P[][] {
  const xs = poly.map(p => p.x), ys = poly.map(p => p.y)
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), d = Math.hypot(x1 - x0, y1 - y0)
  const seeds: P[] = []
  for (let g = 0; seeds.length < n && g < n * 30; g++) {
    const near = seeds.length < n * 0.55
    const q = near ? { x: hit.x + (rnd() - .5) * d * .5, y: hit.y + (rnd() - .5) * d * .5 } : { x: x0 + rnd() * (x1 - x0), y: y0 + rnd() * (y1 - y0) }
    if (pointInPoly(q, poly)) seeds.push(q)
  }
  const out: P[][] = []
  for (const s of seeds) {
    let c = poly
    for (const t of seeds) if (t !== s) { c = clipHalf(c, { x: (s.x + t.x) / 2, y: (s.y + t.y) / 2 }, { x: t.x - s.x, y: t.y - s.y }); if (c.length < 3) break }
    c = clean(c, 4e-3); if (c.length >= 3 && Math.abs(area(c)) > 2e-4) out.push(c)
  }
  return out
}
