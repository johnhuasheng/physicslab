// 2D 大量刚体的分项计时。同一场景（与软件内性能测试相同，无随机数）重复运行，输出中位数、范围和末状态哈希。
// WARM 为计时前先运行的步数，默认 8（正在坍塌），设为 1200 可测堆稳之后。
// 环境变量 SRC 指向另一份源码目录时测那一份，用于优化前后对照。
// 用法：node e2e/bodies.mjs [重复次数] [物体数,…]。哈希相同说明物理结果逐位一致，可用来比较优化前后
import { rolldown } from 'rolldown'
import { createHash } from 'node:crypto'
import { mkdir, rm } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const R = +(process.argv[2] ?? 5), NS = (process.argv[3] ?? '500,1000,2000,4000').split(',').map(Number), WARM = +(process.env.WARM ?? 8), STEPS = +(process.env.STEPS ?? 120), src = process.env.SRC ?? '.', out = resolve(`e2e/out/bodies-${process.pid}.mjs`)
await mkdir('e2e/out', { recursive: true }); const b = await rolldown({ input: 'virtual', plugins: [{ name: 'v', resolveId: i => i === 'virtual' ? i : null, load: i => i === 'virtual' ? `export { SimHost } from ${JSON.stringify(resolve(src, 'src/core/sim/host.ts'))}; export { emptyScene } from ${JSON.stringify(resolve(src, 'src/core/model.ts'))}` : null }], logLevel: 'silent' }); await b.write({ file: out, format: 'esm' })
const { SimHost, emptyScene } = await import(pathToFileURL(out))
const base = { a: 0, vx: 0, vy: 0, w: 0, material: 'wood', density: 650, friction: 0.4, restitution: 0.2, drag: 1, collide: true, layer: 'L1', name: '块' }, wall = (id, x) => ({ ...base, id, x, y: 30, fixed: true, shape: { kind: 'box', w: 1, h: 60 } })
const piles = n => ({ ...emptyScene(), bodies: [wall('l', -11), wall('r', 11), ...Array.from({ length: n }, (_, i) => ({ ...base, id: 'b' + i, fixed: false, shape: i % 2 ? { kind: 'circle', r: 0.22 } : { kind: 'box', w: 0.4, h: 0.4 }, x: -10 + (i % 40) * 0.5, y: 0.5 + Math.floor(i / 40) * 0.5 }))] })
const want = { contacts: false, auto: false, gpu: 'off' }, med = a => a.slice().sort((x, y) => x - y)[a.length >> 1], f = a => `${med(a).toFixed(2)}（${Math.min(...a).toFixed(2)}–${Math.max(...a).toFixed(2)}）`
await rm(out)
for (const n of NS) {
  const T = [], S = [], A = {}, H = new Set(); let info = ''
  for (let r = 0; r < R; r++) {
    const h = new SimHost(); h.handle({ t: 'load', doc: piles(n), mats: [] }); h.handle({ t: 'step', n: WARM, want }); const w = h.w, acc = {}, wrap = (o, k, name) => { const g = o[k].bind(o); o[k] = (...a) => { const t = performance.now(), v = g(...a); acc[name] = (acc[name] ?? 0) + performance.now() - t; return v } }
    // 奇数轮只测总时间，偶数轮加分项计时，避免计时本身影响总时间
    if (r % 2) { wrap(w.logic, 'step', '逻辑'); wrap(w, 'forces', '空气阻力等外力'); wrap(w.fluid, 'step', '流体'); wrap(w.world, 'step', 'Planck 单步'); wrap(w, 'after', 'after') }
    const t = performance.now(); for (let i = 0; i < STEPS; i++) w.step(); const el = performance.now() - t
    if (r % 2) { acc['加速度与断裂检测'] = acc.after - acc['Planck 单步']; delete acc.after; for (const k in acc) (A[k] ??= []).push(acc[k] / STEPS) } else T.push(el / STEPS)
    const q = performance.now(); for (let i = 0; i < 20; i++) structuredClone(h.snap(want)); S.push((performance.now() - q) / 20)
    H.add(createHash('sha1').update(new Uint8Array(w.poses().buffer)).digest('hex').slice(0, 12)); let aw = 0, c = 0; for (const b of w.bodies.values()) if (b.body.isDynamic() && b.body.isAwake()) aw++; for (let k = w.world.getContactList(); k; k = k.getNext()) if (k.isTouching()) c++; info = `醒着 ${aw}/${n}，接触 ${c}`
  }
  console.log(`${n} 个：每步 ${f(T)} ms，实时倍率 ${(1000 / 120 / med(T)).toFixed(2)}，${info}，哈希 ${[...H].join('/')}`); if (Object.keys(A).length) console.log('   ' + Object.entries(A).map(([k, v]) => `${k} ${med(v).toFixed(3)}`).join('，') + `，每帧快照加复制 ${med(S).toFixed(3)}`)
}
