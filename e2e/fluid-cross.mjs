// 实测流体在处理器与显卡上的交叉点：每次只推进一步并取回结果，与软件实际运行方式一致。用于决定自动切换的粒子数
import { _electron } from 'playwright'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const app = await _electron.launch({ args: ['.', `--user-data-dir=${await mkdtemp(join(tmpdir(), 'physicslab-'))}`] }), P = await app.firstWindow()
try {
  await P.waitForFunction(() => globalThis.__lab?.inter, null, { timeout: 60000 })
  const run = (n, gpu) => P.evaluate(async ([n, gpu]) => {
    const { sim, useLab } = __lab, d = structuredClone(useLab.getState().doc), base = { a: 0, vx: 0, vy: 0, w: 0, material: 'wood', density: 650, friction: .4, restitution: .2, drag: 1, collide: true, layer: 'L1', name: '墙', fixed: true }, H = Math.sqrt(n * 0.06 ** 2 * 0.866 / 2), W = 2 * H, wall = (id, x, y, w, h) => ({ ...base, id, x, y, shape: { kind: 'box', w, h } })
    d.bodies = [wall('f', 0, -0.2, W + 2, 0.4), wall('l', -W / 2 - 0.25, 4, 0.4, 9), wall('r', W / 2 + 0.25, 4, 0.4, 9)]; d.joints = []; d.fluid = { ...d.fluid, radius: 0.03, max: n + 500, blocks: [{ id: 'q', fluid: 'water', x: 0, y: H / 2 + 0.02, w: W, h: H }] }
    useLab.setState({ fluidDev: gpu, auto: false }); sim.load(d); sim.want = { contacts: false, auto: false, gpu }; let done = null; const cb = () => done?.(); sim.onSnap.push(cb); const step = k => new Promise(r => { done = r; sim.step(k) }); await step(60); const t = []
    for (let i = 0; i < 200; i++) { const a = performance.now(); await step(1); t.push(performance.now() - a) } sim.onSnap.splice(sim.onSnap.indexOf(cb), 1); t.sort((a, b) => a - b); const o = { n: sim.snap.fluid.n, dev: sim.snap.fluid.dev, mid: t[100], p95: t[190] }; sim.reset(); return o }, [n, gpu])
  await run(500, 'on')
  for (const n of [200, 500, 750, 1000, 1500, 2000, 3000, 5000]) { const R = { off: [], on: [] }; for (let k = 0; k < 3; k++) for (const g of ['off', 'on']) { const r = await run(n, g); if (r.dev !== (g === 'on' ? 'GPU' : 'CPU')) throw new Error('设备与要求不符 ' + r.dev); R[g].push(r) } const f = l => l.map(r => r.mid.toFixed(2)).join(' / ') + ' ms，p95 ' + Math.max(...l.map(r => r.p95)).toFixed(2); console.log(`${R.off[0].n} 粒子  ${R.off[0].dev} ${f(R.off)}   ${R.on[0].dev} ${f(R.on)}`) }
} finally { await app.close() }
