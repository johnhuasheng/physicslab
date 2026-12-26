import type { P } from '../model'
export { area, centroid, decompose, shatter } from '../geometry/poly'
/** 开放曲线 → 首尾相接的凸四边形，拐角处共享斜接边以避免缝隙 */
export function strokeSafe(p: P[], t: number): P[][] {
  const h = t / 2, L: P[] = [], R: P[] = [], out: P[][] = []
  for (let i = 0; i < p.length; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[Math.min(p.length - 1, i + 1)]
    const d1 = norm(b.x - a.x, b.y - a.y), d2 = norm(c.x - b.x, c.y - b.y), u = i === 0 ? d2 : i === p.length - 1 ? d1 : d1
    const v = i === 0 ? d2 : i === p.length - 1 ? d1 : d2
    let nx = -(u.y + v.y), ny = u.x + v.x; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l
    const k = h / Math.max(0.5, nx * -u.y + ny * u.x)
    L.push({ x: b.x + nx * k, y: b.y + ny * k }); R.push({ x: b.x - nx * k, y: b.y - ny * k })
  }
  for (let i = 1; i < p.length; i++) if (Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y) > 1e-3) out.push([R[i - 1], R[i], L[i], L[i - 1]])
  return out
}
const norm = (x: number, y: number) => { const l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l } }
