// 大堆从开始坍塌到整堆休眠的耗时。用法：node e2e/settle.mjs [物体数,…] [最长模拟秒数]。SRC 指向另一份源码目录时测那一份
import { rolldown } from 'rolldown'
import { mkdir, rm } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const NS = (process.argv[2] ?? '500,1000,2000,4000').split(',').map(Number), MAX = +(process.argv[3] ?? 60), src = process.env.SRC ?? '.', out = resolve(`e2e/out/settle-${process.pid}.mjs`)
await mkdir('e2e/out', { recursive: true }); const b = await rolldown({ input: 'v', plugins: [{ name: 'v', resolveId: i => i === 'v' ? i : null, load: i => i === 'v' ? `export { SimWorld } from ${JSON.stringify(resolve(src, 'src/core/sim/world.ts'))}; export { emptyScene } from ${JSON.stringify(resolve(src, 'src/core/model.ts'))}` : null }], logLevel: 'silent' }); await b.write({ file: out, format: 'esm' })
const { SimWorld, emptyScene } = await import(pathToFileURL(out)); await rm(out)
const base = { a: 0, vx: 0, vy: 0, w: 0, material: 'wood', density: 650, friction: 0.4, restitution: 0.2, drag: 1, collide: true, layer: 'L1', name: '块' }, wall = (id, x) => ({ ...base, id, x, y: 30, fixed: true, shape: { kind: 'box', w: 1, h: 60 } })
const piles = n => ({ ...emptyScene(), bodies: [wall('l', -11), wall('r', 11), ...Array.from({ length: n }, (_, i) => ({ ...base, id: 'b' + i, fixed: false, shape: i % 2 ? { kind: 'circle', r: 0.22 } : { kind: 'box', w: 0.4, h: 0.4 }, x: -10 + (i % 40) * 0.5, y: 0.5 + Math.floor(i / 40) * 0.5 }))] })
for (const n of NS) {
  const w = new SimWorld(piles(n)), awake = () => { let k = 0; for (const r of w.bodies.values()) if (r.body.isDynamic() && r.body.isAwake()) k++; return k }, t0 = performance.now(); let boost = 0, bms = 0, a = n, worst = 0
  while (w.t < MAX && a) { const t = performance.now(); w.step(); const d = performance.now() - t; worst = Math.max(worst, d); if (w.settler?.minIter) { boost++; bms += d } if (w.steps % 12 === 0) a = awake() }
  const el = performance.now() - t0, steps = w.steps, sim = w.t, t1 = performance.now(); for (let i = 0; i < 240; i++) w.step(); const after = (performance.now() - t1) / 240
  console.log(`${n} 个：${a ? `${MAX} s 内未休眠（醒着 ${a}）` : `模拟 ${sim.toFixed(1)} s 时整堆休眠`}，实际用时 ${(el / 1000).toFixed(1)} s，平均每步 ${(el / steps).toFixed(2)} ms，提高迭代期间每步 ${boost ? (bms / boost).toFixed(2) : '无'} ms（${(boost / 120).toFixed(1)} s），${a ? '此后' : '休眠后'}每步 ${after.toFixed(3)} ms，仍醒着 ${awake()}`)
}
