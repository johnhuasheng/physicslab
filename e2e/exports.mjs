// 四种主题截图、逻辑连线、全部导出
import { start, ok } from './lib.mjs'
import { readFile } from 'node:fs/promises'
const L = await start(), P = L.page
const open = async id => { await P.click('button[title=示例场景]'); await P.click(`[data-ex="${id}"]`); await L.wait(200) }
for (const [t, id] of [['工业设计深色', '16'], ['机械实验室', '18'], ['黑板', '04'], ['工程绘图纸', '12']]) { await P.click('button[title=视觉主题]'); await P.click(`.menu button:has-text("${t}")`); await open(id); await P.click('button.play'); await L.wait(700); await L.shot('theme-' + id)
  if (t === '黑板') { ok(await L.st(() => __lab.stage.app.stage.children.filter(c => c.tilePosition && c.visible).length === 2 && document.documentElement.dataset.t === 'board'), '黑板主题：板面与粉笔颗粒已启用'); await L.wait(600); ok(await L.st(() => { const s = __lab.stage; return s.list && [...s.list()].every(b => { const p = s.toScreen(s.pose(b)); return p.x > 0 && p.x < s.W && p.y > 0 && p.y < s.H }) }), '双摆摆到低处仍在画面内') } }
ok(await L.st(() => __lab.stage.app.stage.children.every(c => !c.tilePosition || !c.visible)), '切回绘图纸后粉笔层关闭')
// 逻辑编辑：正弦信号 → 电机，示波器
await P.click('button[title=新建场景]'); await L.tool('circle'); await L.drag([0, 2.5], [0.5, 2.5]); await L.tool('motor'); await L.click(0, 2.5); await P.click('.bt button:has-text("逻辑控制")'); await P.click('.pal button:has-text("信号发生器")').catch(async () => { console.log(await P.$$eval('.pal button', b => b.map(x => x.textContent).join(' '))) })
await P.click('.pal button:has-text("电机")').catch(async () => console.log(await P.$$eval('.pal button', b => b.map(x => x.textContent).join(' ')))); await P.click('.pal button:has-text("示波器")')
const pos = await L.st(() => __lab.useLab.getState().doc.logic.nodes.map(n => [n.type, n.id])); console.log(JSON.stringify(pos))
await L.st(() => { const s = __lab.useLab.getState(); s.edit(d => ({ ...d, logic: { ...d.logic, nodes: d.logic.nodes.map((n, i) => ({ ...n, x: 20 + i * 190, y: 20 })) } })) }); await L.wait(100)
const port = async (i, out, k = 0) => { const g = await P.$(`.logic svg g g:nth-of-type(1)`); void g; const r = await P.$eval('.logic svg', e => { const b = e.getBoundingClientRect(); return [b.x, b.y] }); return [r[0] + 20 + i * 190 + (out ? 132 : 0), r[1] + 20 + 22 + 8.5 + 17 * k] }
const wire = async (a, b) => { await P.mouse.move(...a); await P.mouse.down(); await P.mouse.move((a[0] + b[0]) / 2, a[1] + 10, { steps: 4 }); await P.mouse.move(...b, { steps: 4 }); await P.mouse.up() }
await wire(await port(0, true), await port(1, false)); await wire(await port(0, true), await port(2, false)); ok(await L.st(() => __lab.useLab.getState().doc.logic.wires.length === 2), '鼠标连线 2 条')
await L.st(() => { const s = __lab.useLab.getState(); s.edit(d => ({ ...d, logic: { ...d.logic, nodes: d.logic.nodes.map(n => n.type === 'wave' ? { ...n, p: { ...n.p, amp: 60, f: 0.5 } } : n) } })) })
await P.click('button.play'); await L.wait(1500); await L.shot('logic'); await P.click('.bt button:has-text("示波器")'); await L.wait(900); await L.shot('scope'); const w = await L.st(() => [...__lab.sim.scopes.values()][0]?.length); ok(w > 60, `示波器 ${w} 个采样`); const om = await L.st(() => __lab.sim.pose(__lab.useLab.getState().doc.bodies[0].id).w); ok(Math.abs(om) > 0.2, `信号驱动电机，ω=${om.toFixed(2)}`)
// 导出
await open('03'); await P.click('button.play'); await L.wait(2500)
const dl = async (name, after) => { await P.click('button[title=导出]'); const [d] = await Promise.all([P.waitForEvent('download', { timeout: 40000 }), (async () => { await P.click(`.menu button:has-text("${name}")`); if (after) await after() })()]); const f = 'e2e/out/dl-' + d.suggestedFilename().replace(/^.*\./, "x."); await d.saveAs(f); const b = await readFile(f); return { f, b, n: d.suggestedFilename() } }
const head = b => b.subarray(0, 4).toString('latin1')
let q = await dl('图片 PNG'); ok(head(q.b).includes('PNG') && q.b.length > 9000, `PNG ${q.b.length} 字节`)
q = await dl('矢量图'); ok(q.b.toString().includes('<polygon') && q.b.toString().includes('摆球'), `SVG ${q.b.length}`)
q = await dl('数据 CSV'); { const rows = q.b.toString().trim().split('\n'); ok(rows.length > 150 && rows[0].includes('物体'), `CSV ${rows.length} 行`) }
q = await dl('数据 Excel'); ok(head(q.b).startsWith('PK'), `XLSX ${q.b.length} ${q.f}`)
q = await dl('实验报告'); ok(head(q.b) === '%PDF', `PDF ${q.b.length} ${q.f}`)
q = await dl('场景文件'); ok(JSON.parse(q.b).bodies.length === 2, 'JSON')
q = await dl('GIF'); ok(head(q.b) === 'GIF8', `GIF ${q.b.length} ${q.f}`)
await P.click('button[title=导出]'); await P.click('.menu button:has-text("开始录像")'); await L.wait(1800); q = await dl('停止录像'); { const v = await P.evaluate(async ([b, t]) => { const e = document.createElement('video'); e.muted = true; e.src = URL.createObjectURL(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type: t })); return new Promise(r => { e.onloadeddata = () => r([e.videoWidth, e.videoHeight]); e.onerror = () => r([0, 0]) }) }, [q.b.toString('base64'), q.n.endsWith('mp4') ? 'video/mp4' : 'video/webm']); ok(q.b.length > 5000 && v[0] > 100, `录像 ${q.n} ${q.b.length} 字节，可播放，${v.join('×')}`) }
console.log(L.errors); ok(!L.errors.length, '无控制台错误'); await L.done()
