import type { P, Shape } from '../model'
import { area, centroid, ccw, clean, selfIntersects, pointInPoly, segDist } from './poly'
import { gearGeo, gearOutline, rackBase, rackOutline } from './gear'

export const circlePts = (rx: number, ry = rx, n = 36): P[] => Array.from({ length: n }, (_, i) => ({ x: rx * Math.cos(2 * Math.PI * i / n), y: ry * Math.sin(2 * Math.PI * i / n) }))
const cache = new WeakMap<Shape, P[]>()
/** 任意形状的外轮廓（局部坐标） */
export function outline(s: Shape): P[] {
  let r = cache.get(s); if (r) return r
  switch (s.kind) {
    case 'circle': r = circlePts(s.r); break
    case 'ellipse': r = circlePts(s.rx, s.ry); break
    case 'box': r = [{ x: -s.w / 2, y: -s.h / 2 }, { x: s.w / 2, y: -s.h / 2 }, { x: s.w / 2, y: s.h / 2 }, { x: -s.w / 2, y: s.h / 2 }]; break
    case 'poly': r = s.pts; break
    case 'path': r = strokeOutline(s.pts, s.thick); break
    case 'gear': r = gearOutline(s.module, s.teeth, s.pressure); break
    case 'rack': r = rackOutline(s.module, s.teeth, s.pressure); break
  }
  cache.set(s, r!); return r!
}
/** 折线按厚度外扩为轮廓 */
export function strokeOutline(p: P[], t: number): P[] {
  const L: P[] = [], R: P[] = [], h = t / 2
  for (let i = 0; i < p.length; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)]
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l
    L.push({ x: p[i].x + nx * h, y: p[i].y + ny * h }); R.push({ x: p[i].x - nx * h, y: p[i].y - ny * h })
  }
  return [...R, ...L.reverse()]
}
export function shapeArea(s: Shape): number {
  switch (s.kind) {
    case 'circle': return Math.PI * s.r * s.r
    case 'ellipse': return Math.PI * s.rx * s.ry
    case 'box': return s.w * s.h
    case 'path': { let l = 0; for (let i = 1; i < s.pts.length; i++) l += Math.hypot(s.pts[i].x - s.pts[i - 1].x, s.pts[i].y - s.pts[i - 1].y); return l * s.thick }
    default: return Math.abs(area(outline(s)))
  }
}
/** 形心处的面积二次矩（用于理论值核对） */
export function polySecondMoment(p: P[]) {
  let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], c = a.x * b.y - b.x * a.y; s += c * (a.x * a.x + a.x * b.x + b.x * b.x + a.y * a.y + a.y * b.y + b.y * b.y) }
  return Math.abs(s) / 12
}
export function radius(s: Shape): number {
  switch (s.kind) { case 'circle': return s.r; case 'box': return Math.hypot(s.w, s.h) / 2; case 'ellipse': return Math.max(s.rx, s.ry); case 'gear': return gearGeo(s.module, s.teeth, s.pressure).ra }
  return Math.max(...outline(s).map(p => Math.hypot(p.x, p.y)))
}
export function hitShape(s: Shape, l: P, pad = 0): boolean {
  if (s.kind === 'circle') return Math.hypot(l.x, l.y) <= s.r + pad
  if (s.kind === 'path') { for (let i = 1; i < s.pts.length; i++) if (segDist(l, s.pts[i - 1], s.pts[i]) <= s.thick / 2 + pad) return true; return false }
  if (s.kind === 'gear') return Math.hypot(l.x, l.y) <= gearGeo(s.module, s.teeth, s.pressure).rp + pad
  const o = outline(s)
  if (pointInPoly(l, o)) return true
  if (pad > 0) for (let i = 0; i < o.length; i++) if (segDist(l, o[i], o[(i + 1) % o.length]) <= pad) return true
  return false
}
export function aabb(s: Shape, x: number, y: number, a: number) {
  const c = Math.cos(a), n = Math.sin(a); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
  if (s.kind === 'circle') return { x0: x - s.r, y0: y - s.r, x1: x + s.r, y1: y + s.r }
  for (const p of outline(s)) { const u = x + c * p.x - n * p.y, v = y + n * p.x + c * p.y; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v }
  return { x0, y0, x1, y1 }
}
/** 世界坐标多边形 → 以形心为原点的 poly 形状 */
export function polyShape(w: P[]): { shape: Shape; x: number; y: number } | null {
  const p = clean(ccw(w)); if (p.length < 3) return null
  const c = centroid(p); return { shape: { kind: 'poly', pts: p.map(q => ({ x: q.x - c.x, y: q.y - c.y })) }, x: c.x, y: c.y }
}
export function scaleShape(s: Shape, fx: number, fy: number): Shape {
  const u = Math.sqrt(Math.abs(fx * fy))
  switch (s.kind) {
    case 'circle': return { ...s, r: s.r * u }
    case 'box': return { ...s, w: s.w * fx, h: s.h * fy }
    case 'ellipse': return { ...s, rx: s.rx * fx, ry: s.ry * fy }
    case 'poly': case 'path': return { ...s, pts: s.pts.map(p => ({ x: p.x * fx, y: p.y * fy })) }
    default: return { ...s, module: s.module * u }
  }
}
/** 创建前的几何合法性检查，返回中文错误或 null */
export function validateShape(s: Shape): string | null {
  const bad = (v: number) => !Number.isFinite(v) || v <= 0
  switch (s.kind) {
    case 'circle': return bad(s.r) || s.r < 0.01 ? '圆太小' : null
    case 'box': return bad(s.w) || bad(s.h) || Math.min(s.w, s.h) < 0.01 ? '矩形太小或退化' : null
    case 'ellipse': return bad(s.rx) || bad(s.ry) || Math.min(s.rx, s.ry) < 0.01 ? '椭圆太小' : null
    case 'path': return s.pts.length < 2 ? '曲线太短' : s.pts.some(p => !Number.isFinite(p.x + p.y)) ? '坐标无效' : null
    case 'poly':
      if (s.pts.length < 3) return '顶点不足'
      if (s.pts.some(p => !Number.isFinite(p.x + p.y))) return '坐标无效'
      if (Math.abs(area(s.pts)) < 4e-4) return '面积过小'
      return selfIntersects(s.pts) ? '图形自相交' : null
    case 'gear': case 'rack': return s.teeth < 6 ? '齿数至少为 6' : bad(s.module) ? '模数必须为正' : null
  }
}
export { rackBase }
