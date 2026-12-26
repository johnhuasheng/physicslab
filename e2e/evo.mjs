// 进化实验室验收：从示例 30 一键启动，训练若干代，对比、种群、身体编辑、网络图、暂停恢复、导出
import { start, ok } from './lib.mjs'
const L = await start(), P = L.page, G = +(process.env.G ?? 10), gen = () => L.st(() => __evo.session.s.gen)
await P.click('button[title=示例场景]'); await P.click('[data-ex="30"]'); await P.waitForFunction(g => globalThis.__evo?.session.s.gen >= g, G, { timeout: 100000 }); await L.shot('evo-train')
const h = await L.st(() => __evo.session.s.hist.map(h => +h.best.toFixed(2))); console.log(h.join(' ')); ok(h[h.length - 1] > h[0], `适应度提高：${h[0]} 到 ${h[h.length - 1]}`)
await P.click('text=暂停训练'); await L.wait(2500); const g1 = await gen(); await L.wait(1500); ok(await gen() === g1, `暂停后停在第 ${g1} 代`)
await P.click('text=对比各代'); await L.wait(5000); await L.shot('evo-cmp'); await P.click('text=整个种群'); await L.wait(3000); await L.shot('evo-pop'); await P.click('text=最佳个体'); await P.click('[data-evtab=net]'); await L.wait(1500); await L.shot('evo-net')
await P.click('[data-evtab=body]'); await P.click('[data-body=random]'); await L.wait(200); await P.click('[data-body=biped]'); const n0 = await P.textContent('aside .kv b'); await P.click('text=在此添加肢体'); await L.wait(200); ok(+(await P.textContent('aside .kv b')) === +n0 + 1, '身体编辑：添加肢体'); await L.shot('evo-body')
await P.click('[data-evtab=train]'); const [d] = await Promise.all([P.waitForEvent('download'), P.click('text=最佳模型')]); const f = await d.path(); await P.setInputFiles('aside input[type=file]', { name: 'm.json', mimeType: 'application/json', buffer: (await import('node:fs')).readFileSync(f) }); await L.wait(300); ok(await L.st(() => __evo.lanes.current[0].name) === '导入的模型', '最佳模型导出后可重新读入')
await P.reload(); await P.waitForFunction(() => globalThis.__lab?.inter); await P.click('[data-mode=evo]'); await L.wait(600); ok(await gen() === g1, '刷新页面后训练进度仍在'); await P.click('text=继续训练'); await P.waitForFunction(g => __evo.session.s.gen > g, g1, { timeout: 30000 }); ok(true, '可以从断点继续训练')
console.log(L.errors); ok(!L.errors.length, '无控制台错误'); await L.done()
