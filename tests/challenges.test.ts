import { describe, expect, it } from 'vitest'
import { appendFileSync } from 'node:fs'
import { LEVELS, audit, cost, prep, stars, type Verdict, type World } from '../src/content/challenges'
import { SB } from '../src/content/builder'
import { SimWorld } from '../src/core/sim/world'
import type { SceneDoc } from '../src/core/model'
const log = (s: string) => { if (process.env.V) appendFileSync('tr.log', s + '\n') }
export function play(l: typeof LEVELS[0], base: SceneDoc, d: SceneDoc) {
  const w = new SimWorld(prep(l, base, d)), ids = new Set(base.bodies.map(b => b.id)), mem = {}, P = (r: any) => { const p = r.body.getPosition(), v = r.body.getLinearVelocity(); return { id: r.doc.id, x: p.x, y: p.y, a: r.body.getAngle(), vx: v.x, vy: v.y, w: r.body.getAngularVelocity() } }, S: World = { t: 0, mem, get: n => { const r = [...w.bodies.values()].find(r => r.doc.name === n); return r ? P(r) : null }, user: () => [...w.bodies.values()].filter(r => !ids.has(r.doc.id) && !r.doc.id.includes('~')).map(P), all: n => [...w.bodies.values()].filter(r => r.doc.name === n).map(P) }; let v: Verdict = { p: 0, text: '' }
  const tr: string[] = []; while (w.t < l.rules.time) { for (let i = 0; i < 4; i++) w.step(); w.samples = []; for (const e of w.events) if (e.type === 'joint-break') tr.push(`断@${w.t.toFixed(1)}`); w.events = []; S.t = w.t; v = l.judge(S); if (Math.floor(w.t) !== Math.floor(w.t - 4 * w.dt) && Math.floor(w.t) % 4 === 0) tr.push(v.text); if (v.ok || v.fail) break } return { v, t: w.t, tr }
}
describe('挑战关卡', () => { for (const l of LEVELS) { if (l.lab) continue
  it(`${l.id} ${l.name}：参考解法通过，空解法不通过`, () => {
    const s = new SB(l.name); l.build(s); const base = structuredClone(s.d), e = play(l, base, base); expect(e.v.ok, '空解法竟然通过').toBeFalsy(); l.solve!(s); const A = audit(l, base, s.d), c = cost(base, s.d), r = play(l, base, s.d); log(`${l.id} 造价${c} ${stars(l, c)}星 t=${r.t.toFixed(1)} ${r.v.ok ? '通过' : '失败'} ${r.v.fail ?? ''} | ${A.join(';')} | ${r.tr.slice(0, 14).join(' / ')}`); expect(A).toEqual([]); expect(r.v.ok, r.v.fail ?? r.v.text).toBe(true); expect(stars(l, c)).toBeGreaterThanOrEqual(2)
  }, 60000) }
})
