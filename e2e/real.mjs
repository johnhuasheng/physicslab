// 实机验证：打开真正的桌面窗口，用本机显卡运行（不强制软件渲染），记录帧率与所用显卡。
// 用法：node e2e/real.mjs [打包后的 exe 路径]。不会打开摄像头。结果写入 e2e/out/real.json
import { _electron } from 'playwright'
import { mkdir, writeFile, mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { circle, rect, ok } from './lib.mjs'
import { probe, check } from './liquid.mjs'
await mkdir('e2e/out', { recursive: true })
const exe = process.argv[2], data = await mkdtemp(join(tmpdir(), 'physicslab-')), t0 = Date.now(), R = { 时间: new Date().toISOString() }
// 独立的用户数据目录，不影响用户自己的存档
const app = await _electron.launch({ ...(exe ? { executablePath: exe } : {}), args: [...(exe ? [] : ['.']), `--user-data-dir=${data}`], timeout: 120000 }), P = await app.firstWindow(), err = []
P.on('console', m => m.type() === 'error' && err.push(m.text())); P.on('pageerror', e => err.push('pageerror ' + e.message))
const wait = ms => P.waitForTimeout(ms), shot = n => P.screenshot({ path: `e2e/out/real-${n}.png` })
const fps = ms => P.evaluate(ms => new Promise(r => { const d = [], t0 = performance.now(); let l = t0; const f = n => { d.push(n - l); l = n; performance.now() - t0 < ms ? requestAnimationFrame(f) : (d.shift(), d.sort((a, b) => a - b), r({ fps: +(1000 * d.length / d.reduce((a, b) => a + b, 0)).toFixed(1), p95ms: +d[Math.floor(d.length * .95)].toFixed(1) })) }; requestAnimationFrame(f) }), ms)
const s = (x, y) => P.evaluate(([x, y]) => { const p = __lab.stage.toScreen({ x, y }), r = document.querySelector('.pixi').getBoundingClientRect(); return [p.x + r.left, p.y + r.top] }, [x, y])
const stroke = async pts => { const q = []; for (const p of pts) q.push(await s(...p)); await P.mouse.move(...q[0]); await P.mouse.down(); for (const p of q.slice(1)) await P.mouse.move(...p); await P.mouse.up() }
const part = async (n, f) => { try { await f() } catch (e) { ok(false, `${n} 中断：${e.message}`); await shot('fail-' + n).catch(() => 0) } }
try {
  await P.waitForFunction(() => globalThis.__lab?.inter, null, { timeout: 60000 }); R.启动毫秒 = Date.now() - t0; ok(true, `窗口可用，用时 ${R.启动毫秒} ms`); await wait(1500); await shot('start')
  await part('显卡', async () => {
    R.屏幕 = await app.evaluate(({ screen }) => screen.getAllDisplays().map(d => ({ size: d.size, scale: d.scaleFactor, hz: d.displayFrequency })))
    R.显卡列表 = await app.evaluate(async ({ app }) => (await app.getGPUInfo('complete')).gpuDevice.map(d => ({ active: d.active, vendor: d.vendorId.toString(16), device: d.deviceId.toString(16) })))
    R.显卡功能 = await app.evaluate(({ app }) => app.getGPUFeatureStatus())
    R.WebGL = await P.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2', { powerPreference: 'high-performance' }), e = g.getExtension('WEBGL_debug_renderer_info'); return [g.getParameter(e.UNMASKED_VENDOR_WEBGL), g.getParameter(e.UNMASKED_RENDERER_WEBGL)] })
    R.WebGPU = await P.evaluate(async () => { if (!navigator.gpu) return '没有 navigator.gpu'; const a = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); if (!a) return '没有适配器'; const i = a.info; return { vendor: i.vendor, architecture: i.architecture, device: i.device, description: i.description, fallback: i.isFallbackAdapter, storageBuffers: a.limits.maxStorageBuffersPerShaderStage } })
    console.log(JSON.stringify({ 屏幕: R.屏幕, 显卡列表: R.显卡列表, WebGL: R.WebGL, WebGPU: R.WebGPU }, null, 1)); ok(/NVIDIA/i.test(R.WebGL.join()), '画面使用独立显卡')
  })
  await part('手绘小车', async () => {
    await P.click('[data-tool=draw]'); await stroke(rect(-4.6, 0.55, -1.4, 1.35)); await stroke(circle(-3.9, 0.55, 0.5)); await stroke(circle(-2.1, 0.55, 0.5))
    const b = await P.evaluate(() => __lab.useLab.getState().doc.bodies.map(b => [b.shape.kind, b.x, b.y])); ok(b.map(q => q[0]).join() === 'box,circle,circle', '手绘识别为 1 个矩形和 2 个圆：' + b.map(q => q[0]))
    await P.click('[data-tool=motor]'); for (const w of [1, 2]) await P.mouse.click(...await s(b[w][1], b[w][2])); await shot('car0'); await P.click('button.play'); await wait(2000); const f = await fps(3000), r = await P.evaluate(() => ({ x: __lab.sim.pose([...__lab.sim.bodies.keys()][0]).x, ms: __lab.sim.snap.ms })); await shot('car1')
    R.小车 = { 前进米: +(r.x - b[0][1]).toFixed(2), ...f, 物理毫秒每步: +r.ms.toFixed(3) }; ok(R.小车.前进米 > 3, '小车行驶 ' + JSON.stringify(R.小车)); await P.click('button[title^=重置]')
  })
  await part('大量物体', async () => {
    R.二维 = []; for (const N of [500, 1000, 2000]) {
      await P.evaluate(N => { const s = __lab.useLab.getState(), base = { a: 0, vx: 0, vy: 0, w: 0, material: 'wood', density: 650, friction: .4, restitution: .2, drag: 1, collide: true, layer: 'L1' }, wall = [-11, 11].map((x, i) => ({ ...base, id: 'w' + i, name: '墙', fixed: true, shape: { kind: 'box', w: 1, h: 60 }, x, y: 30 })); s.loadDoc({ ...s.doc, joints: [], bodies: [...wall, ...Array.from({ length: N }, (_, i) => ({ ...base, id: 'b' + i, name: '块', fixed: false, shape: i % 2 ? { kind: 'circle', r: .22 } : { kind: 'box', w: .4, h: .4 }, x: -10 + (i % 40) * .5, y: .5 + Math.floor(i / 40) * .5 }))] }); __lab.stage.fit() }, N)
      await P.click('.top .play'); await wait(2000); const f = await fps(3000), m = await P.evaluate(() => [__lab.sim.snap.ms, __lab.sim.snap.rate]); R.二维.push({ 物体: N, ...f, 物理毫秒每步: +m[0].toFixed(2), 实际倍率: +m[1].toFixed(2) }); console.log('  2D', JSON.stringify(R.二维.at(-1))); await shot('2d-' + N); await P.click('[title^=重置]')
    }
  })
  await part('示例', async () => {
    R.示例 = []; await P.click('button[title=示例场景]'); const ids = await P.$$eval('[data-ex]', e => e.map(x => x.dataset.ex)); let open = true
    for (const id of ['11', '12', '19', '27', '35'].filter(i => ids.includes(i))) { if (!open) await P.click('button[title=示例场景]'); await P.click(`[data-ex="${id}"]`); open = false; await wait(400); if (!await P.evaluate(() => __lab.sim.active)) await P.click('.top .play'); await wait(3000); const f = await fps(2000), m = await P.evaluate(() => ({ t: __lab.sim.snap.t, dev: __lab.sim.snap.fluid?.dev, n: __lab.sim.snap.fluid?.n })); R.示例.push({ id, ...f, 流体: m.dev ? `${m.n} 粒子 ${m.dev}` : undefined }); ok(m.t > 1, '示例 ' + JSON.stringify(R.示例.at(-1))); await shot('ex-' + id); if (id === '35') check(R.液体颜色 = await probe(P)); await P.click('[title^=重置]') }
  })
  await part('性能测试', async () => {
    await P.click('[title=操作教程]'); await P.click('text=打开性能测试'); await wait(300); await P.click('text=开始测试'); await P.waitForFunction(() => /重新测试|测试中断/.test(document.querySelector('[role=dialog]')?.textContent ?? '') && !/正在测试/.test(document.querySelector('[role=dialog]').textContent), null, { timeout: 180000 })
    R.性能测试 = { 设备: await P.textContent('[role=dialog] p'), 结果: await P.$$eval('[role=dialog] tbody tr', t => t.map(r => [...r.children].map(c => c.textContent).join(' | '))) }; console.log(R.性能测试.设备 + '\n  ' + R.性能测试.结果.join('\n  ')); await shot('bench'); ok(R.性能测试.结果.length === 9, '性能测试 9 项完成'); await P.click('[aria-label=关闭]')
  })
  await part('光学', async () => { await P.click('[data-mode=optics]'); await wait(800); await P.selectOption('[aria-label=光学实验]', 'snell'); await wait(400); await shot('optics'); ok(await P.$$eval('.tbl tbody tr', r => r.length) > 0, '光学实验有测量读数') })
  await part('电磁', async () => { await P.click('[data-mode=em]'); await wait(500); const v = await P.$$eval('[aria-label=电磁实验] option', o => o.map(x => x.value)); for (const i of v) { await P.selectOption('[aria-label=电磁实验]', i); await wait(200); if (await P.evaluate(() => __em.sim.ps.length)) break } await P.click('.lbar .play'); await wait(2500); const f = await fps(1500); await shot('em'); ok(await P.evaluate(() => __em.sim.t) > 0, '电磁粒子运行 ' + JSON.stringify(f)); await P.click('.lbar .play') })
  await part('进化', async () => { await P.click('[data-mode=mech]'); await P.click('button[title=示例场景]'); await P.click('[data-ex="30"]'); const a = Date.now(); await P.waitForFunction(() => globalThis.__evo?.session.s.gen >= 10, null, { timeout: 100000 }); const h = await P.evaluate(() => __evo.session.s.hist.map(h => +h.best.toFixed(2))); await shot('evo'); R.进化 = { 十代用时秒: +((Date.now() - a) / 1000).toFixed(1), 首代: h[0], 末代: h.at(-1) }; ok(h.at(-1) > h[0], '进化 ' + JSON.stringify(R.进化)); await P.click('text=暂停训练'); await wait(1500) })
  await part('三维', async () => {
    await P.click('[data-mode=three]'); await P.waitForFunction(() => globalThis.__three?.l.link?.ready, null, { timeout: 30000 }); await wait(1500); await P.locator('.three canvas').click({ position: { x: 20, y: 300 } }); const scene = await P.$eval('[aria-label="3D 场景"]', e => e.selectedOptions[0].textContent)
    const car = () => P.evaluate(() => { const l = __three.l, p = [...l.sim.m.values()].find(r => r.d.name === '车身').b.translation(); return { x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2) } }), a = await car()
    await P.keyboard.down('w'); await wait(2000); await shot('3d-a'); const f = await fps(8000); const bar = await P.$eval('.stat', e => [...e.children].map(c => c.textContent)); await shot('3d-b'); await P.keyboard.up('w'); const b = await car()
    R.三维 = { 场景: scene, 起点: a, 十秒后: b, ...f, 状态栏: bar, 渲染精度: await P.evaluate(() => __three.v.ratio) }; ok(Math.hypot(b.x - a.x, b.z - a.z) > 3, '越野车 10 秒 ' + JSON.stringify(R.三维))
    await P.selectOption('[aria-label="3D 场景"]', 'free'); await wait(800); R.三维大量 = []
    for (const N of [200, 600]) { await P.evaluate(N => { const s = __three.l.sim, b = [...s.m.values()][0].d; for (let i = 0; i < N; i++) s.add({ ...b, id: 'p' + N + '_' + i, s: { k: 'box', d: [0.3, 0.3, 0.3] }, p: [(i % 8 - 4) * 0.4, 1.5 + Math.floor(i / 64) * 0.4, (Math.floor(i / 8) % 8 - 4) * 0.4] }) }, N); if (N === 200) await P.click('.lbar .play'); await wait(3000); const f = await fps(3000), m = await P.evaluate(() => [__three.l.sim.m.size, __three.l.ms, __three.l.rate, __three.v.ratio]); R.三维大量.push({ 物体: m[0], ...f, 物理毫秒每步: +m[1].toFixed(2), 实际倍率: +m[2].toFixed(2), 渲染精度: m[3] }); console.log('  3D', JSON.stringify(R.三维大量.at(-1))) } await shot('3d-many')
  })
  R.错误 = err; console.log(err); ok(!err.length, '无控制台错误')
} finally { await writeFile('e2e/out/real.json', JSON.stringify(R, null, 2)); await app.close(); console.log('程序已正常关闭') }
