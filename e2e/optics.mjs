// 光学实验室验收：切换标签、逐个实验、拖动元件、读数与导出
import { start, ok } from './lib.mjs'
const L = await start(), P = L.page
await P.click('[data-mode=optics]'); await L.wait(300)
const ids = await P.$$eval('[aria-label=光学实验] option', o => o.map(x => x.value))
for (const i of ids) { await P.selectOption('[aria-label=光学实验]', i); await L.wait(250); await L.shot('opt-' + i) }
await P.selectOption('[aria-label=光学实验]', 'snell'); await L.wait(200)
const cell = async n => parseFloat(await P.textContent(`.tbl tbody tr:first-child td:nth-child(${n})`)), D = Math.PI / 180
const law = async () => { const i = await cell(3), t = await cell(5), n = (await P.textContent('.tbl tbody tr:first-child td:nth-child(6)')).split('/').map(Number); return [n[0] * Math.sin(i * D), n[1] * Math.sin(t * D), i] }
const a = await law(), c = await P.$('.labcv'), b = await c.boundingBox(); ok(Math.abs(a[0] - a[1]) < 0.001, `界面读数满足斯涅尔定律：${a[0].toFixed(4)} = ${a[1].toFixed(4)}`)
// 直接改激光器角度
const f = P.locator('aside .row', { hasText: '角度' }).first().locator('input'); await f.fill('-50'); await f.press('Enter'); await L.wait(100); const q = await law(); ok(Math.abs(q[2] - a[2]) > 1 && Math.abs(q[0] - q[1]) < 0.001, `转动激光后入射角 ${q[2]}°，定律仍成立`)
await P.click('[data-add=lens]'); await L.wait(100); await P.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await P.mouse.down(); await P.mouse.move(b.x + b.width / 2 - 90, b.y + b.height / 2 + 120, { steps: 5 }); await P.mouse.up(); const x = await P.locator('aside .row', { hasText: '位置' }).first().locator('input').first().inputValue(); ok(parseFloat(x) < -1, `新增透镜并拖到 x = ${x} cm`)
await P.keyboard.press('Delete'); await P.keyboard.press('Control+z'); await L.shot('opt-edit')
const [d] = await Promise.all([P.waitForEvent('download'), P.click('text=测量数据 CSV')]); ok(d.suggestedFilename().endsWith('.csv'), '导出测量 CSV')
await P.click('[data-mode=mech]'); await L.wait(200); await L.shot('opt-back'); ok(!!(await P.$('.pixi')), '返回力学模式'); console.log(L.errors); ok(!L.errors.length, '无控制台错误'); await L.done()
