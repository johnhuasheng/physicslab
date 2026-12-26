import type { P } from '../model'
/** 标准渐开线直齿轮：m 模数(米)、z 齿数、α 压力角(弧度)。齿 0 的中心线指向局部 +x。 */
export interface GearGeo { rp: number; rb: number; ra: number; rf: number; pitch: number }
export function gearGeo(m: number, z: number, alpha: number): GearGeo {
  const rp = m * z / 2
  return { rp, rb: rp * Math.cos(alpha), ra: rp + m, rf: Math.max(rp - 1.25 * m, rp * 0.3), pitch: Math.PI * m }
}
const inv = (a: number) => Math.tan(a) - a
/** 单齿轮廓（局部坐标，逆时针），由齿根到齿顶再回到齿根 */
export function tooth(m: number, z: number, alpha: number, steps = 5, backlash = 0.03): P[] {
  const g = gearGeo(m, z, alpha)
  // 分度圆上齿厚半角，扣除侧隙
  const half = Math.PI / (2 * z) - backlash * m / (2 * g.rp)
  const angAt = (r: number) => r <= g.rb ? half + inv(alpha) : half + inv(alpha) - inv(Math.acos(g.rb / r))
  const r0 = Math.max(g.rb, g.rf)
  const right: P[] = []
  const add = (r: number, a: number) => right.push({ x: r * Math.cos(a), y: r * Math.sin(a) })
  if (g.rf < g.rb) add(g.rf, -angAt(g.rb))
  for (let i = 0; i <= steps; i++) { const r = r0 + (g.ra - r0) * i / steps; const a = Math.max(angAt(r), 0.002); add(r, -a) }
  const left = right.map(p => ({ x: p.x, y: -p.y })).reverse()
  return [...right, ...left]
}
export function gearOutline(m: number, z: number, alpha: number): P[] {
  const t = tooth(m, z, alpha, 5), out: P[] = []
  for (let i = 0; i < z; i++) { const a = 2 * Math.PI * i / z, c = Math.cos(a), s = Math.sin(a); for (const p of t) out.push({ x: c * p.x - s * p.y, y: s * p.x + c * p.y }) }
  return out
}
/** 齿条：节线位于 y=0，齿朝 +y，局部原点在中心 */
export function rackTeeth(m: number, z: number, alpha: number, backlash = 0.03): P[][] {
  const p = Math.PI * m, t = Math.tan(alpha), w = p / 2 - backlash * m, out: P[][] = []
  for (let i = 0; i < z; i++) {
    const cx = (i - (z - 1) / 2) * p
    out.push([{ x: cx - w / 2 - 1.25 * m * t, y: -1.25 * m }, { x: cx + w / 2 + 1.25 * m * t, y: -1.25 * m }, { x: cx + w / 2 - m * t, y: m }, { x: cx - w / 2 + m * t, y: m }])
  }
  return out
}
export const rackBase = (m: number, z: number): { w: number; h: number; cy: number } => ({ w: Math.PI * m * z, h: 2 * m, cy: -2.25 * m })
export function rackOutline(m: number, z: number, alpha: number): P[] {
  const b = rackBase(m, z), out: P[] = []
  out.push({ x: b.w / 2, y: b.cy + b.h / 2 }, )
  for (const t of rackTeeth(m, z, alpha).reverse()) out.push(t[1], t[2], t[3], t[0])
  out.push({ x: -b.w / 2, y: b.cy + b.h / 2 }, { x: -b.w / 2, y: b.cy - b.h / 2 }, { x: b.w / 2, y: b.cy - b.h / 2 })
  return out
}
/** 已知齿轮 1 的位姿，求与之啮合的齿轮 2 的转角，使齿与齿槽对齐 */
export function meshAngle(c1: P, a1: number, z1: number, c2: P, z2: number): number {
  const phi = Math.atan2(c2.y - c1.y, c2.x - c1.x)
  const p1 = (phi - a1) * z1 / (2 * Math.PI)
  return phi + Math.PI + (p1 - Math.floor(p1) + 0.5) * 2 * Math.PI / z2
}
