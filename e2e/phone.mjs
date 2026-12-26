// 手机布局：全部用触摸完成菜单、选中、属性、逻辑连线和切换实验室
import { start, ok } from './lib.mjs'
const L = await start({ w: 390, h: 760, touch: true }), P = L.page, cdp = await P.context().newCDPSession(P)
const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) })
const drag = async (a, b, n = 6) => { await T('touchStart', [a]); for (let i = 1; i <= n; i++) await T('touchMove', [[a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]]); await T('touchEnd', []); await L.wait(200) } // 手指抬起后立刻再点会被浏览器当作滑动的余势忽略，留出真人的间隔
const tap = t => P.tap(`button[title="${t}"]`, { timeout: 5000 }), menu = async t => { await tap('更多'); await P.locator('.menu.more button', { hasText: t }).first().tap() }
const doc = () => L.st(() => { const d = __lab.useLab.getState().doc; return { b: d.bodies.length, n: d.logic.nodes.length, w: d.logic.wires.length, ts: d.settings.timeScale } })
const inside = () => P.$$eval('.top button, .top select', l => l.every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth }))
ok(await inside(), '顶栏按钮全部在屏幕内')
await P.tap('[data-tool=box]'); const o = await L.s(0, 2), r = await L.s(1.2, 1.4); await drag(o, r); await P.tap('[data-tool=select]'); await P.touchscreen.tap(...await L.s(0.6, 1.7)); await L.wait(150)
ok((await doc()).b === 1 && await P.isVisible('.selbar'), '画出方块，点选后出现快捷条')
await P.locator('.selbar .btn', { hasText: '复制' }).tap(); await L.wait(100); ok((await doc()).b === 2, '复制')
await P.locator('.selbar .btn', { hasText: '删除' }).tap(); await L.wait(100); ok((await doc()).b === 1, '删除')
await P.touchscreen.tap(...await L.s(0.6, 1.7)); await L.wait(100); await P.locator('.selbar .btn', { hasText: '属性' }).tap(); await L.wait(300)
const vis = await L.st(() => { const s = __lab.stage, b = __lab.useLab.getState().doc.bodies[0], r = document.querySelector('.pixi').getBoundingClientRect(), a = document.querySelector('.right').getBoundingClientRect(); return { y: s.toScreen(b).y + r.top, top: a.top, w: a.width } })
ok(vis.y < vis.top && vis.w === 390, `属性面板在下半屏，物体仍可见 y=${vis.y.toFixed(0)} 面板顶 ${vis.top.toFixed(0)}`)
await P.locator('.right .mats button', { hasText: '钢铁' }).tap(); await L.wait(100); ok(await L.st(() => __lab.useLab.getState().doc.bodies[0].material) === 'steel', '改为钢铁'); await L.shot('phone-1'); await P.locator('.selbar .btn', { hasText: '收起' }).tap()
await tap('更多'); await P.locator('.menu.more .btn', { hasText: '2×' }).tap(); ok((await doc()).ts === 2, '菜单里调倍速'); await P.touchscreen.tap(20, 600); await L.wait(100); ok(!await P.isVisible('.menu.more'), '点空白处关闭菜单')
await menu('撤销').catch(() => {}); await P.touchscreen.tap(20, 600)
// 逻辑：添加两个节点并用手指连线
await tap('展开数据面板'); await P.locator('button.t', { hasText: '逻辑控制' }).tap(); await L.wait(200)
await P.locator('.logic .pal button', { hasText: '滑块' }).first().tap(); await P.locator('.logic .pal button', { hasText: '比较' }).first().tap(); await L.wait(100); ok((await doc()).n === 2, '添加两个节点')
const pos = () => L.st(() => { const l = __lab.useLab.getState().doc.logic, r = document.querySelector('.logic>svg').getBoundingClientRect(), m = document.querySelector('.logic>svg>g').getAttribute('transform').match(/-?[\d.]+/g).map(Number); return l.nodes.map(n => ({ x: r.left + m[0] + n.x * m[2], y: r.top + m[1] + n.y * m[2], k: m[2] })) })
let q = await pos(); await drag([q[1].x + 30, q[1].y + 10], [q[1].x - 20, q[1].y + 110]); q = await pos(); await P.touchscreen.tap(20, 700 - 30); await L.wait(100)
await drag([q[0].x + 132 + 8, q[0].y + 30 + 5], [q[1].x + 6, q[1].y + 30]); ok((await doc()).w === 1, '手指连线'); await L.shot('phone-2')
const c = await P.$eval('.logic>svg', e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }), n0 = await doc()
await T('touchStart', [[c[0] - 90, c[1] + 40]]); await T('touchStart', [[c[0] - 90, c[1] + 40], [c[0] + 90, c[1] + 40]]); for (const d of [70, 55, 45]) await T('touchMove', [[c[0] - d, c[1] + 40], [c[0] + d, c[1] + 40]]); await T('touchEnd', []); await L.wait(120)
const k = (await pos())[0].k; ok(k > 0.4 && k < 0.62, `双指缩放逻辑图 ${k.toFixed(2)} 倍`); ok(JSON.stringify(await doc()) === JSON.stringify(n0), '缩放没有误改节点与连线')
for (const [m, s] of [['optics', '.lbar'], ['em', '.lbar'], ['evo', '.lbar'], ['three', '.pad']]) { await P.selectOption('.modes', m); await P.waitForSelector(s, { timeout: 20000 }); await L.wait(300); const h = await P.$eval('.lbar', e => e.getBoundingClientRect().height); ok(h < 56 && await inside(), `${m} 工具栏一行 ${h.toFixed(0)}px`) }
await L.shot('phone-3')
// 3D 逻辑面板：打开后让出属性区，手指添加、连线、双指缩放，关闭后恢复
await P.waitForFunction(() => globalThis.__three?.l.link?.ready, null, { timeout: 30000 }); await P.selectOption('[aria-label="3D 场景"]', 'free'); await L.st(() => __lab.useLab.setState({ theme: 'board' })); await P.locator('[title="逻辑控制"]').tap(); await L.wait(300)
const svg = await P.$eval('.lg3 .logic>svg', e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }); ok(svg.h > 200 && svg.w > 380, `3D 逻辑图有足够空间 ${svg.w.toFixed(0)}×${svg.h.toFixed(0)}`)
for (const n of ['常数', '推进器']) await P.locator('.lg3 .pal button', { hasText: n }).first().tap()
const g3 = () => L.st(() => { const l = [...document.querySelectorAll('.lg3 .logic>svg circle')].map(c => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }); return { l, n: document.querySelectorAll('.lg3 .logic>svg g[transform] rect').length, w: document.querySelectorAll('.lg3 .logic path title').length, k: +document.querySelector('.lg3 .logic>svg>g').getAttribute('transform').match(/scale\(([\d.]+)/)[1] } })
const hd = async n => { const b = await P.locator('.lg3 .logic svg text', { hasText: n }).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
const blank = async () => { await P.touchscreen.tap(20, svg.y + svg.h - 15); await L.wait(150) } // 点空白处取消选中，收起参数面板
await blank(); const h = await hd('推进器'); await drag(h, [h[0] + 60, h[1] + 90]); await blank(); let a = await g3(); await drag(a.l[0], a.l[1]); a = await g3(); ok(a.w === 1, `3D 手指连线 ${a.w}`)
const m = [svg.x + svg.w / 2, svg.y + svg.h - 50]; await T('touchStart', [[m[0] - 90, m[1]]]); await T('touchStart', [[m[0] - 90, m[1]], [m[0] + 90, m[1]]]); for (const d of [70, 55, 45]) await T('touchMove', [[m[0] - d, m[1]], [m[0] + d, m[1]]]); await T('touchEnd', []); await L.wait(150)
const z = await g3(); ok(z.k > 0.4 && z.k < 0.62 && z.w === 1, `3D 双指缩放 ${z.k.toFixed(2)} 倍`); await L.shot('phone-4')
await P.locator('[title="逻辑控制"]').tap(); await L.wait(200); ok(await P.$eval('.labwrap aside', e => e.getBoundingClientRect().height) > 200, '关闭后属性区恢复')
ok(!L.errors.length, '无错误 ' + L.errors); await L.done()
