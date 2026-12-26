import { describe, expect, it } from 'vitest'
import { appendFileSync } from 'node:fs'
import { EXAMPLES, defaults, type Ctx } from '../src/content/examples'
import { SimWorld } from '../src/core/sim/world'
const LOG = (s: string) => process.env.LOG && appendFileSync('ex.log', s + '\n')
export function runEx(id: string, T: number, p: Record<string, number> = {}) {
  const e = EXAMPLES.find(q => q.id === id)!, P = { ...defaults(e), ...p }, d = e.build!(P), w = new SimWorld(d), S = new Map<string, number[][]>(), nm = new Map(d.bodies.map(b => [b.name, b.id])), ids = (e.watch ?? []).map(n => nm.get(n)!); w.probes = ids; let broken = 0, jm = 0, bad = 0
  const n = Math.round(T / w.dt), ctx: Ctx = { get t() { return w.t }, p: P, body: k => { const r = w.bodies.get(nm.get(k) ?? ''); if (!r) return null; const q = r.body.getPosition(), v = r.body.getLinearVelocity(); return { x: q.x, y: q.y, a: r.body.getAngle(), vx: v.x, vy: v.y, w: r.body.getAngularVelocity() } }, node: (l, i = 0) => { const q = d.logic.nodes.find(x => x.p.label === l); return q ? w.logic.values()[q.id]?.[i] ?? 0 : 0 }, series: k => S.get(nm.get(k)!) ?? [], count: f => [...w.bodies.values()].filter(r => f(r.doc.name)).length, get broken() { return broken }, get energy() { return w.energy() }, jspeed: () => 0, jforceMax: () => jm, fluidTop: () => { const q = w.fluid.snapshot(), y: number[] = []; for (let i = 0; i < w.fluid.n; i++) if (q.p[i * 2] < -0.2) y.push(q.p[i * 2 + 1]); y.sort((a, b) => b - a); return (y[Math.floor(y.length * 0.02)] ?? NaN) + 0.05 }, get fluid() { return w.fluid.n } }
  for (let i = 0; i < n; i++) { w.step(); for (const s of w.samples) { const k = ids[s[0]]; if (!S.has(k)) S.set(k, []); S.get(k)!.push(s.slice(1)) } w.samples = []; for (const ev of w.events) { if (ev.type === 'joint-break') broken++; if (ev.type === 'error') bad++ } w.events = []; if (i % 20 === 0) jm = Math.max(jm, ...Object.values(w.jointForces()).map(f => Math.hypot(f[0], f[1]))) }
  // 关节分离检查：铰链两端锚点偏差
  let sep = 0; for (const j of w.joints.values()) if (['revolute', 'weld'].includes(j.doc.type) && j.joint) { const a = j.joint.getAnchorA(), b = j.joint.getAnchorB(); sep = Math.max(sep, Math.hypot(a.x - b.x, a.y - b.y)) }
  LOG(`${id} ${e.name} ${T}s sep=${sep.toFixed(4)} ` + (e.data?.(ctx) ?? []).map(q => q.join(' ')).join(' | ')); return { w, ctx, sep, bad, e }
}
const ok: Record<string, [number, (c: Ctx) => void]> = {
  '01': [3, c => expect(Math.max(...c.series('球 1').map(r => Math.abs(r[3])))).toBeGreaterThan(3)],
  '02': [2.6, c => expect(c.series('钢球').find(r => r[2] < 0.32)![0]).toBeCloseTo(Math.sqrt(40 / 9.81), 1)],
  '03': [12, () => {}], '04': [12, c => expect(Math.hypot(c.body('甲')!.x - c.body('乙')!.x, c.body('甲')!.y - c.body('乙')!.y)).toBeGreaterThan(0.02)],
  '05': [10, () => {}], '06': [6, c => expect(Math.abs(c.body('滑块')!.x - c.body('标记')!.x)).toBeLessThan(0.05)], '07': [6, c => { expect(Math.abs(c.body('临界阻尼')!.x)).toBeLessThan(0.02) }],
  '08': [14, c => { const A = (n: string) => { const s = c.series(n).slice(-480).map(r => r[2]); return Math.max(...s) - Math.min(...s) }; expect(A('1.5 Hz')).toBeGreaterThan(3 * A('1.0 Hz')); expect(A('1.5 Hz')).toBeGreaterThan(3 * A('2.0 Hz')) }],
  '09': [9, c => expect(Math.abs(c.body('骨牌 24')!.a)).toBeGreaterThan(0.5)], '10': [22, c => expect(c.body('弹珠 1')!.y).toBeLessThan(0.6)],
  '11': [6, c => expect(c.series('小球').some(r => Math.abs(r[1]) < 0.25 && r[2] > 2.7)).toBe(true)],
  '12': [5, c => expect(c.body('输入轴')!.w / c.body('输出轴')!.w).toBeCloseTo(7.5, 1)], '13': [8, c => { expect(c.body('秒针')!.a / c.body('分针')!.a).toBeCloseTo(60, 0); expect(c.body('分针')!.a / c.body('时针')!.a).toBeCloseTo(12, 0) }],
  '14': [6, () => {}], '15': [6, c => expect(Math.abs(c.body('曲柄')!.w)).toBeCloseTo(Math.PI, 0)], '16': [8, c => expect(Math.abs(c.body('曲轴 1')!.w)).toBeGreaterThan(4)],
  '17': [10, c => expect(c.body('车身')!.x).toBeGreaterThan(15)], '18': [16, c => { expect(c.body('车身')!.x).toBeGreaterThan(20); expect(Math.abs(c.body('车身')!.a)).toBeLessThan(1.5) }], '19': [14, c => expect(c.body('车体')!.x).toBeGreaterThan(9)],
  '20': [12, c => { expect(Math.abs(c.body('机身')!.x)).toBeGreaterThan(1.5); expect(Math.abs(c.body('机身')!.a)).toBeLessThan(0.4) }], '21': [12, c => { expect(Math.abs(c.body('摆杆')!.a)).toBeLessThan(0.05); expect(c.body('小车')!.x).toBeCloseTo(1, 0) }], '22': [12, c => { expect(Math.abs(c.body('车身')!.a)).toBeLessThan(0.3); expect(c.body('车身')!.x).toBeGreaterThan(4) }],
  '23': [9.4, c => { expect(c.body('钢块')!.x).toBeLessThan(-1.7); expect(c.body('钢块')!.y).toBeGreaterThan(0.7) }], '24': [24, c => { expect(c.node('箱内钢件', 1)).toBeGreaterThan(2); expect(c.node('右侧木件', 1)).toBeGreaterThan(2); expect(c.node('箱内木件', 1) + c.node('右侧钢件', 1)).toBe(0) }],
  '25': [12, c => { expect(c.broken).toBe(0); expect(c.body('卡车')!.x).toBeGreaterThan(4) }], '26': [21, c => { expect(c.body('重物')!.x).toBeGreaterThan(2.5); expect(c.body('重物')!.y).toBeGreaterThan(2.2) }], '27': [10, c => expect(Math.abs(c.body('叶轮')!.w)).toBeGreaterThan(0.5)],
  '31': [16, c => { const s = c.series('小车').map(r => r[1]); expect(Math.max(...s)).toBeGreaterThan(3.8); expect(Math.min(...s.slice(s.indexOf(Math.max(...s))))).toBeLessThan(-3.8); expect(Math.max(...c.series('门').map(r => r[2]))).toBeGreaterThan(2) }],
  '32': [14, c => { const m = (n: string) => Math.max(...c.series(n).slice(240).map(r => Math.abs(r[7]))); expect(m('平台')).toBeLessThan(m('车身') * 0.4); expect(c.body('货箱')!.y).toBeGreaterThan(1.5); expect(c.body('车身')!.x).toBeGreaterThan(8) }],
  '33': [6, c => { const s = c.series('转子'), W = (t: number) => Math.abs(s.find(r => r[0] >= t)![8]) * 30 / Math.PI; expect(W(2.9)).toBeCloseTo(300, 0); expect(W(5.9)).toBeCloseTo(300, 0); expect(Math.abs(c.node('直流电机', 0))).toBeCloseTo(30, 0) }],
  '34': [20, c => { expect(c.node('调头次数')).toBeGreaterThan(3); const s = c.series('机器人').map(r => r[1]); expect(Math.max(...s)).toBeLessThan(2.1); expect(Math.min(...s)).toBeGreaterThan(-4.6) }],
  '35': [10, c => { const b = c.body('方块')!; expect((c.fluidTop() - b.y + 0.3) / 0.6).toBeGreaterThan(0.4); expect((c.fluidTop() - b.y + 0.3) / 0.6).toBeLessThan(0.6); expect(c.body('钢球')!.y).toBeLessThan(0.5) }],
}
describe('示例场景（真实仿真结果）', () => {
  for (const [id, [T, f]] of Object.entries(ok)) it(`${id} ${EXAMPLES.find(e => e.id === id)!.name}`, () => { const r = runEx(id, T); expect(r.bad).toBe(0); expect(r.sep).toBeLessThan(0.05); f(r.ctx) }, 60000)
  it('25 桥梁超载时断裂', () => expect(runEx('25', 12, { m: 12000 }).ctx.broken).toBeGreaterThan(0), 60000)
  it('11 起始高度不足则过不了环顶', () => expect(runEx('11', 6, { h: 3.6 }).ctx.series('小球').some(r => Math.abs(r[1]) < 0.25 && r[2] > 2.98)).toBe(false), 60000)
})
