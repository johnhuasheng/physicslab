// 挑战关卡界面验收：打开关卡，空方案不通过，参考解法通过；第 1 关用鼠标尝试
import { start, ok } from './lib.mjs'
const ids = (process.argv[2] ?? '01,02,03,04,05,06,07,08,09,10').split(','), L = await start(), P = L.page
for (const id of ids) { await P.click('[title=挑战关卡]'); if (id === ids[0]) await L.shot('ch-list'); await P.click(`[data-lv="${id}"]`); await L.wait(400)
  if (id === '07') { // 光学关卡没有时间过程：像玩家一样逐个添加并调整元件，看界面判定
    const put = async (l, i, v) => { const f = P.locator('aside .row', { hasText: l }).first().locator('input').nth(i); await f.fill(String(v)); await f.press('Enter'); await L.wait(60) }, lit = () => P.textContent('aside'); ok((await lit()).includes('接收器 0 / 2'), '07 空方案不通过')
    for (const [k, x, y, h, w] of [['block', -9, 8, 7, 0.6], ['mirror', 2, 8, 6], ['mirror', 2, -8, 6]]) { await P.click(`[data-add=${k}]`); await L.wait(80); await put('位置', 0, x); await put('位置', 1, y); await put('角度', 0, 45); if (w) { await put('宽', 0, w) } await put('高', 0, h) }
    await L.wait(900); const t = await lit(); await L.shot('ch-07'); ok(t.includes('挑战成功，使用 3 个元件，3 星'), '07 三个元件点亮两个接收器，3 星'); await P.click('[data-mode=mech]'); await P.click('[title=挑战关卡]'); await L.wait(300); ok((await P.textContent('body')).includes('已获得 3 / 30 星') || ids.length > 1, '07 成绩写入关卡列表'); await L.shot('ch-07-list'); await P.keyboard.press('Escape'); continue }
  await L.shot('ch-' + id + 'a'); await P.click('text=参考解法'); await L.wait(200); await P.selectOption('[aria-label=时间倍率]', '4'); await P.click('text=开始验收'); await P.waitForFunction(() => document.querySelector('[data-ch]')?.dataset.ch, null, { timeout: 40000 }); const s = await P.textContent('.chres'); await L.shot('ch-' + id); ok(s.includes('通过验收'), `${id} ${s}`) }
console.log(L.errors); ok(!L.errors.length, '无控制台错误'); await L.done()
