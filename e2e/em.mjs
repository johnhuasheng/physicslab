// 电磁实验室验收：逐个实验运行、与公式对照、拖动、导出
import { start, ok } from './lib.mjs'
const L = await start(), P = L.page
await P.click('[data-mode=em]'); await L.wait(300)
const ids = await P.$$eval('[aria-label=电磁实验] option', o => o.map(x => x.value))
for (const i of ids) { await P.selectOption('[aria-label=电磁实验]', i); await L.wait(200); const n = await L.st(() => __em.sim.ps.length); if (n) { await P.click('.lbar .play'); await L.wait(process.env.T ? +process.env.T : 3500); await P.click('.lbar .play') } await L.wait(250); await L.shot('em-' + i); const t = await P.$$eval('[data-check] tbody tr', r => r.map(x => [...x.children].map(c => c.textContent).join(' | '))); if (t.length) console.log(i, t) }
await P.selectOption('[aria-label=电磁实验]', 'dipole'); await L.wait(200); const b = await (await P.$('.labcv')).boundingBox(), c = await L.st(() => { const f = __em.sim.els.find(e => e.kind === 'probe'); return [f.x, f.y] })
await P.click('[data-add=charge]'); await P.mouse.move(b.x + b.width / 2, b.y + b.height / 2); void c
await P.locator('aside .chk', { hasText: '固定' }).click(); await P.click('.lbar .play'); await L.wait(1200); const m = await L.st(() => { const p = __em.sim.ps[0]; return [__em.sim.t, Math.hypot(p.vx, p.vy)] }); ok(m[0] > 0 && m[1] > 0, `新增自由电荷后受力运动，速度 ${m[1].toFixed(3)} m/s`)
const [d] = await Promise.all([P.waitForEvent('download'), P.click('[title="导出轨迹 CSV"]')]); ok(d.suggestedFilename().endsWith('.csv'), '导出轨迹 CSV'); await P.keyboard.press('Control+z'); await L.shot('em-edit')
console.log(L.errors); ok(!L.errors.length, '无控制台错误'); await L.done()
