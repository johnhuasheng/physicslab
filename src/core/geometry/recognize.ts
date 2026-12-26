import type { P, Shape } from '../model'
import { area, ccw, centroid, clean, dist, hull, rdp, rdpClosed, rot, selfIntersects } from './poly'

export type Kind = 'circle' | 'ellipse' | 'rect' | 'triangle' | 'polygon' | 'line' | 'curve' | 'blob'
export const KIND_NAMES: Record<Kind, string> = { circle: '圆形', ellipse: '椭圆', rect: '矩形', triangle: '三角形', polygon: '多边形', line: '直线', curve: '自由曲线', blob: '不规则图形' }
export interface Recognized { kind: Kind; shape: Shape; x: number; y: number; a: number; score: number }
export interface Fail { error: string }

const perimeter = (p: P[], closed: boolean) => { let l = 0; for (let i = 1; i < p.length; i++) l += dist(p[i - 1], p[i]); return closed ? l + dist(p[p.length - 1], p[0]) : l }
/** 等弧长重采样 */
export function resample(p: P[], n: number, closed = false): P[] {
  const q = closed ? [...p, p[0]] : p, L = perimeter(q, false), out: P[] = [], step = L / (closed ? n : n - 1)
  if (L === 0) return [p[0]]
  let acc = 0, t = 0
  for (let i = 1; i < q.length && out.length < n; i++) {
    const d = dist(q[i - 1], q[i]); if (!d) continue
    while (t <= acc + d + 1e-12 && out.length < n) { const u = Math.max(0, (t - acc) / d); out.push({ x: q[i - 1].x + (q[i].x - q[i - 1].x) * u, y: q[i - 1].y + (q[i].y - q[i - 1].y) * u }); t += step }
    acc += d
  }
  while (!closed && out.length < n) out.push(q[q.length - 1])
  return out
}
/** 手绘轨迹平滑：三点二项滤波 */
export function smooth(p: P[], closed: boolean, it = 2): P[] {
  let q = p
  for (let k = 0; k < it; k++) q = q.map((v, i) => {
    if (!closed && (i === 0 || i === q.length - 1)) return v
    const a = q[(i + q.length - 1) % q.length], b = q[(i + 1) % q.length]
    return { x: (a.x + 2 * v.x + b.x) / 4, y: (a.y + 2 * v.y + b.y) / 4 }
  })
  return q
}
/** 起笔、收笔重叠时，裁掉多余的首尾 */
function trimOverlap(p: P[], diag: number): P[] {
  const n = p.length, k = Math.floor(n * 0.2); let best = Infinity, bi = 0, bj = n - 1
  for (let i = 0; i < k; i++) for (let j = n - 1; j > n - 1 - k; j--) { const d = dist(p[i], p[j]) + (i + n - 1 - j) * diag * 0.0015; if (d < best) { best = d; bi = i; bj = j } }
  return p.slice(bi, bj + 1)
}
/** Kåsa 最小二乘圆拟合 */
export function fitCircle(p: P[]) {
  const c = p.reduce((s, v) => ({ x: s.x + v.x / p.length, y: s.y + v.y / p.length }), { x: 0, y: 0 })
  let uu = 0, vv = 0, uv = 0, a = 0, b = 0
  for (const q of p) { const u = q.x - c.x, v = q.y - c.y, r = u * u + v * v; uu += u * u; vv += v * v; uv += u * v; a += u * r / 2; b += v * r / 2 }
  const d = uu * vv - uv * uv || 1e-12, x = (a * vv - b * uv) / d, y = (b * uu - a * uv) / d
  const r = Math.sqrt(x * x + y * y + (uu + vv) / p.length), o = { x: c.x + x, y: c.y + y }
  const err = Math.sqrt(p.reduce((s, q) => s + (dist(q, o) - r) ** 2, 0) / p.length) / r
  return { ...o, r, err }
}
/** 面积矩拟合椭圆（以多边形面积二阶矩求主轴） */
export function fitEllipse(p: P[]) {
  const q = ccw(p), c = centroid(q), A = area(q); let xx = 0, yy = 0, xy = 0
  for (let i = 0; i < q.length; i++) {
    const a = { x: q[i].x - c.x, y: q[i].y - c.y }, n = q[(i + 1) % q.length], b = { x: n.x - c.x, y: n.y - c.y }, k = a.x * b.y - b.x * a.y
    xx += k * (a.x * a.x + a.x * b.x + b.x * b.x) / 12; yy += k * (a.y * a.y + a.y * b.y + b.y * b.y) / 12
    xy += k * (2 * a.x * a.y + a.x * b.y + b.x * a.y + 2 * b.x * b.y) / 24
  }
  xx /= A; yy /= A; xy /= A
  const t = (xx + yy) / 2, d = Math.sqrt(((xx - yy) / 2) ** 2 + xy * xy)
  const rx = 2 * Math.sqrt(t + d), ry = 2 * Math.sqrt(Math.max(t - d, 1e-12)), ang = Math.abs(xy) + Math.abs(xx - yy) < 1e-12 ? 0 : Math.atan2(2 * xy, xx - yy) / 2
  const err = Math.sqrt(q.reduce((s, v) => { const l = rot({ x: v.x - c.x, y: v.y - c.y }, -ang); return s + (Math.hypot(l.x / rx, l.y / ry) - 1) ** 2 }, 0) / q.length)
  return { ...c, rx, ry, a: ang, err }
}
/** 最小面积外接矩形（旋转卡壳的朴素实现） */
export function minRect(p: P[]) {
  const h = hull(p); let best = { area: Infinity, a: 0, w: 0, h: 0, x: 0, y: 0 }
  for (let i = 0; i < h.length; i++) {
    const n = h[(i + 1) % h.length], a = Math.atan2(n.y - h[i].y, n.x - h[i].x)
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
    for (const q of h) { const l = rot(q, -a); x0 = Math.min(x0, l.x); x1 = Math.max(x1, l.x); y0 = Math.min(y0, l.y); y1 = Math.max(y1, l.y) }
    const ar = (x1 - x0) * (y1 - y0)
    if (ar < best.area) { const c = rot({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, a); best = { area: ar, a, w: x1 - x0, h: y1 - y0, ...c } }
  }
  return best
}
const turn = (a: P, b: P, c: P) => { let d = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(b.y - a.y, b.x - a.x); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d }
function corners(p: P[], diag: number): P[] {
  let c = rdpClosed(p, diag * 0.045)
  for (let changed = true; changed && c.length > 3;) {
    changed = false
    for (let i = 0; i < c.length; i++) {
      const n = c.length, prev = c[(i + n - 1) % n], nx = c[(i + 1) % n]
      if (dist(c[i], nx) < diag * 0.1) { const m = { x: (c[i].x + nx.x) / 2, y: (c[i].y + nx.y) / 2 }; c = c.filter((_, k) => k !== (i + 1) % n).map(v => v === c[i] ? m : v); changed = true; break }
      if (Math.abs(turn(prev, c[i], nx)) < 0.38) { c = c.filter((_, k) => k !== i); changed = true; break }
    }
  }
  return c
}
/** 点列到闭合折线的均方根距离 / 对角线 */
function polyErr(p: P[], c: P[], diag: number) {
  let s = 0
  for (const q of p) {
    let m = 1e9
    for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length], dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(q.x - a.x - t * dx, q.y - a.y - t * dy)) }
    s += m * m
  }
  return Math.sqrt(s / p.length) / diag
}
/** 对每条边内部的点做总体最小二乘直线拟合，再求相邻边交点，得到不受拐角圆化影响的顶点 */
function refine(p: P[], c: P[], diag: number): P[] {
  const n = c.length, ln = c.map((a, i) => {
    const b = c[(i + 1) % n], L = dist(a, b), ux = (b.x - a.x) / L, uy = (b.y - a.y) / L, q: P[] = []
    for (const v of p) { const t = (v.x - a.x) * ux + (v.y - a.y) * uy, d = Math.abs((v.x - a.x) * uy - (v.y - a.y) * ux); if (t > L * 0.12 && t < L * 0.88 && d < Math.min(diag * 0.07, L * 0.35)) q.push(v) }
    if (q.length < 3) return { x: a.x, y: a.y, ux, uy }
    const m = { x: q.reduce((s, v) => s + v.x, 0) / q.length, y: q.reduce((s, v) => s + v.y, 0) / q.length }; let xx = 0, yy = 0, xy = 0
    for (const v of q) { xx += (v.x - m.x) ** 2; yy += (v.y - m.y) ** 2; xy += (v.x - m.x) * (v.y - m.y) }
    const an = Math.atan2(2 * xy, xx - yy) / 2, k = Math.cos(an) * ux + Math.sin(an) * uy; return Math.abs(k) < 0.85 ? { x: a.x, y: a.y, ux, uy } : { ...m, ux: Math.cos(an), uy: Math.sin(an) }
  })
  return c.map((o, i) => { const a = ln[(i + n - 1) % n], b = ln[i], d = a.ux * b.uy - a.uy * b.ux; if (Math.abs(d) < 0.2) return o; const t = ((b.x - a.x) * b.uy - (b.y - a.y) * b.ux) / d, r = { x: a.x + a.ux * t, y: a.y + a.uy * t }; return dist(r, o) < diag * 0.15 ? r : o })
}
const snapAng = (a: number, tol = 0.14) => { const q = Math.round(a / (Math.PI / 2)) * Math.PI / 2; return Math.abs(a - q) < tol ? q : a }

export interface Opts { smart: boolean; thick: number; min: number }
/** 识别一笔轨迹。min 为世界坐标下的最小尺寸（随缩放变化）。 */
export function recognize(raw: P[], o: Opts): Recognized | Fail {
  let pts = raw.filter((p, i) => Number.isFinite(p.x + p.y) && (i === 0 || dist(p, raw[i - 1]) > 1e-9))
  if (pts.length < 2) return { error: '笔画太短' }
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y), diag = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))
  if (diag < o.min) return { error: '图形太小，请画大一些或放大画布' }
  const len = perimeter(pts, false), closed = pts.length > 5 && len > diag * 1.9 && dist(pts[0], pts[pts.length - 1]) < Math.max(0.22 * diag, 0.08 * len)
  if (!closed) {
    const a = pts[0], b = pts[pts.length - 1], s = smooth(resample(pts, 64), false, o.smart ? 3 : 1)
    const dev = Math.max(...s.map(p => Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) / (dist(a, b) || 1)))
    if (o.smart && dev < 0.07 * dist(a, b)) {
      const L = dist(a, b), ang = snapAng(Math.atan2(b.y - a.y, b.x - a.x), 0.07)
      return { kind: 'line', shape: { kind: 'box', w: L, h: o.thick }, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, a: ang, score: 1 - dev / L }
    }
    const q = rdp(s, diag * (o.smart ? 0.008 : 0.004)), c = { x: q.reduce((t, p) => t + p.x, 0) / q.length, y: q.reduce((t, p) => t + p.y, 0) / q.length }
    return { kind: 'curve', shape: { kind: 'path', pts: q.map(p => ({ x: p.x - c.x, y: p.y - c.y })), thick: o.thick }, ...c, a: 0, score: 1 }
  }
  pts = trimOverlap(resample(pts, 128), diag)
  const p = ccw(smooth(resample(pts, 96, true), true, 1)), A = Math.abs(area(p))
  if (A < o.min * o.min * 0.15) return { error: '封闭图形面积过小' }
  if (o.smart) {
    const c = fitCircle(p), e = fitEllipse(p), cs = refine(p, corners(p, diag), diag), mr = minRect(p), pe = polyErr(p, cs, diag)
    // 圆/椭圆残差换算到与多边形同一尺度后比较
    const ee = e.err * Math.sqrt(e.rx * e.ry) / diag, ce = c.err * c.r / diag, ratio = e.ry / e.rx
    const round = Math.min(ee, ce)
    const n = cs.length
    // 细长矩形：拐角信息弱，用外接矩形充满度区分（椭圆约 0.785，矩形接近 1）
    if (Math.max(mr.w, mr.h) > 3.5 * Math.min(mr.w, mr.h) && A / mr.area > 0.83) {
      const lw = mr.w >= mr.h, an = snapAng(lw ? mr.a : mr.a + Math.PI / 2), g = centroid(p), l = p.map(v => rot({ x: v.x - g.x, y: v.y - g.y }, -an))
      const w = lw ? mr.w : mr.h, h = Math.min(A / (w * 0.985), Math.max(...l.map(v => v.y)) - Math.min(...l.map(v => v.y)))
      return { kind: 'rect', shape: { kind: 'box', w, h }, x: g.x, y: g.y, a: Math.abs(an) > Math.PI / 2 ? an - Math.sign(an) * Math.PI : an, score: A / mr.area }
    }
    if (round < 0.032 && (round < pe * 1.05 || n > 6)) {
      if (ratio > 0.84 && ce < 0.045) return { kind: 'circle', shape: { kind: 'circle', r: c.r }, x: c.x, y: c.y, a: 0, score: 1 - ce * 10 }
      return { kind: 'ellipse', shape: { kind: 'ellipse', rx: e.rx, ry: e.ry }, x: e.x, y: e.y, a: snapAng(e.a), score: 1 - ee * 10 }
    }
    if (pe < 0.04 && n >= 3 && n <= 10 && !selfIntersects(cs)) {
      const q = ccw(cs)
      if (n === 4) {
        const r = minRect(p), fill = Math.abs(area(q)) / r.area, sq = q.every((v, i) => Math.abs(Math.abs(turn(q[(i + 3) % 4], v, q[(i + 1) % 4])) - Math.PI / 2) < 0.4)
        if (sq && fill > 0.78) {
          // 以四条边的长度加权方向作为矩形朝向，抗噪优于外接矩形
          let sx = 0, sy = 0
          for (let i = 0; i < 4; i++) { const n = q[(i + 1) % 4], an = Math.atan2(n.y - q[i].y, n.x - q[i].x) * 4, l = dist(q[i], n); sx += l * Math.cos(an); sy += l * Math.sin(an) }
          const an = snapAng(Math.atan2(sy, sx) / 4), g = centroid(q), l = q.map(v => rot({ x: v.x - g.x, y: v.y - g.y }, -an))
          const w = l.reduce((s, v) => s + Math.abs(v.x), 0) / 2, h = l.reduce((s, v) => s + Math.abs(v.y), 0) / 2
          return { kind: 'rect', shape: { kind: 'box', w, h }, x: g.x, y: g.y, a: an, score: 1 - pe * 10 }
        }
      }
      const g = centroid(q)
      return { kind: n === 3 ? 'triangle' : 'polygon', shape: { kind: 'poly', pts: q.map(v => ({ x: v.x - g.x, y: v.y - g.y })) }, ...g, a: 0, score: 1 - pe * 10 }
    }
  }
  let q = clean(rdpClosed(o.smart ? smooth(p, true, 2) : p, diag * (o.smart ? 0.008 : 0.004)), diag * 0.004)
  if (selfIntersects(q)) {
    q = clean(rdpClosed(smooth(p, true, 6), diag * 0.02), diag * 0.01)
    if (selfIntersects(q)) return { error: '图形自相交，无法生成有效碰撞体，请重画' }
  }
  if (q.length < 3) return { error: '无法识别的图形' }
  const g = centroid(q)
  return { kind: 'blob', shape: { kind: 'poly', pts: q.map(v => ({ x: v.x - g.x, y: v.y - g.y })) }, ...g, a: 0, score: 0.7 }
}
