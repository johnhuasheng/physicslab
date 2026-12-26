// 逐个打开示例并运行，检查无错误、物体在动，截图留档
import { start, ok } from './lib.mjs'
const only = process.argv[2]?.split(','), L = await start(), ids = await (async () => { await L.page.click('button[title=示例场景]'); await L.shot('library'); return L.page.$$eval('[data-ex]', e => e.map(x => x.dataset.ex)) })()
await L.page.keyboard.press('Escape'); ok(ids.length === 35, `示例库 ${ids.length} 个`)
for (const id of ids) { if ((+id >= 28 && +id <= 30) || (only && !only.includes(id))) continue
  await L.page.click('button[title=示例场景]'); await L.page.click(`[data-ex="${id}"]`); await L.wait(250); await L.page.click('button.play'); await L.wait(+process.argv[3] || 2200)
  const r = await L.st(() => ({ t: __lab.sim.snap?.t, n: __lab.sim.bodies.size, rate: __lab.sim.snap?.rate, ms: __lab.sim.snap?.ms, s: [...__lab.sim.series.values()].map(q => q.length) })); await L.shot('ex-' + id)
  const d = await L.page.$eval('.kv2', e => e.innerText.replace(/\n/g, ' ')); ok(r.t > 0.5 && r.s.every(n => n > 10), `${id} t=${r.t?.toFixed(2)} ${r.n}体 ${r.ms?.toFixed(2)}ms 速率${(r.rate * 100).toFixed(0)}% ${d}`) }
console.log(L.errors); ok(!L.errors.length, '无控制台错误'); await L.done()
