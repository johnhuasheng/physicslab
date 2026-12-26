// 两份源码的 2D 单步速度对照。同一进程内逐步交替计时，电脑上有别的负载时两边受到的影响相同，看比值即可。
// 用法：node e2e/ab.mjs <旧源码目录> [物体数,…] [计时步数]。旧源码可用 git archive 导出到 e2e/out/base
// ONLY=坍塌 或 堆稳 时只测一种；WARM 为计时前先运行的步数，默认 30
// 每个规模测两种状态：正在坍塌；已经堆稳、正在提高迭代等待休眠（用新版先跑到堆稳，把同一状态交给两边）
import { rolldown } from 'rolldown'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { constants, setPriority } from 'node:os'
try { setPriority(constants.priority.PRIORITY_ABOVE_NORMAL) } catch {} // 单线程，略提高优先级，减少别的任务干扰
const old = process.argv[2] ?? 'e2e/out/base', NS = (process.argv[3] ?? '1000,2000').split(',').map(Number), STEPS = +(process.argv[4] ?? 80), ONLY = process.env.ONLY, WARM = +(process.env.WARM ?? 30)
await mkdir('e2e/out', { recursive: true })
const load = async (src, tag) => { const out = resolve(`e2e/out/ab-${tag}-${process.pid}.mjs`), b = await rolldown({ input: 'v', plugins: [{ name: 'v', resolveId: i => i === 'v' ? i : null, load: i => i === 'v' ? `export { SimWorld } from ${JSON.stringify(resolve(src, 'src/core/sim/world.ts'))}; export { emptyScene } from ${JSON.stringify(resolve(src, 'src/core/model.ts'))}` : null }], logLevel: 'silent' }); await b.write({ file: out, format: 'esm' }); const m = await import(pathToFileURL(out)); await rm(out); return m }
const O = await load(old, 'old'), N = await load('.', 'new')
const base = { a: 0, vx: 0, vy: 0, w: 0, material: 'wood', density: 650, friction: 0.4, restitution: 0.2, drag: 1, collide: true, layer: 'L1', name: '块' }, wall = (id, x) => ({ ...base, id, x, y: 30, fixed: true, shape: { kind: 'box', w: 1, h: 60 } })
const piles = n => ({ ...N.emptyScene(), bodies: [wall('l', -11), wall('r', 11), ...Array.from({ length: n }, (_, i) => ({ ...base, id: 'b' + i, fixed: false, shape: i % 2 ? { kind: 'circle', r: 0.22 } : { kind: 'box', w: 0.4, h: 0.4 }, x: -10 + (i % 40) * 0.5, y: 0.5 + Math.floor(i / 40) * 0.5 }))] })
/** 取得接近静止的状态并存盘，下次直接用 */
const calm = async n => {
  const f = `e2e/out/calm-${n}.json`; try { return JSON.parse(await readFile(f, 'utf8')) } catch {}
  const d = piles(n), w = new N.SimWorld(d); for (let i = 0; i < 1000; i++) w.step()
  d.bodies = d.bodies.map(b => { const q = w.bodies.get(b.id).body, p = q.getPosition(), v = q.getLinearVelocity(); return b.fixed ? b : { ...b, x: p.x, y: p.y, a: q.getAngle(), vx: v.x, vy: v.y, w: q.getAngularVelocity() } }); await writeFile(f, JSON.stringify(d)); return d
}
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1]
for (const n of NS) for (const name of ['坍塌', '堆稳']) {
  if (ONLY && ONLY !== name) continue
  const doc = name === '坍塌' ? piles(n) : await calm(n)
  const a = new O.SimWorld(structuredClone(doc)), b = new N.SimWorld(structuredClone(doc)), A = [], B = [], run = w => { const t = performance.now(); w.step(); return performance.now() - t }
  for (let i = 0; i < WARM + STEPS; i++) { let x, y; if (i & 1) { y = run(b); x = run(a) } else { x = run(a); y = run(b) } if (i >= WARM) { A.push(x); B.push(y) } }
  const same = Buffer.compare(Buffer.from(a.poses().buffer), Buffer.from(b.poses().buffer)) === 0
  console.log(`${n} 个，${name}：旧 ${med(A).toFixed(2)}（最快 ${Math.min(...A).toFixed(2)}），新 ${med(B).toFixed(2)}（最快 ${Math.min(...B).toFixed(2)}） ms/步，快 ${(med(A) / med(B)).toFixed(2)} 倍，迭代 ${b.settler.minIter || '默认'}，结果${same ? '逐位一致' : '不一致！'}`)
}
