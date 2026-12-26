// 手机视口 + 触摸：手绘造车、双指缩放
import { start, circle, rect, ok } from './lib.mjs'
const L = await start({ w: 412, h: 860, touch: true }); const cdp = await L.page.context().newCDPSession(L.page)
const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) })
const stroke = async w => { const q = []; for (const p of w) q.push(await L.s(...p)); await T('touchStart', [q[0]]); for (const p of q.slice(1)) await T('touchMove', [p]); await T('touchEnd', []) }
const tap = async (x, y) => { const p = await L.s(x, y); await T('touchStart', [p]); await T('touchEnd', []) }
await stroke(rect(-1.8, 0.5, 1.8, 1.2)); await stroke(circle(-1.1, 0.5, 0.45)); await stroke(circle(1.1, 0.5, 0.45))
await L.page.tap('[data-tool=motor]'); await tap(-1.1, 0.5); await tap(1.1, 0.5); const d = await L.st(() => ({ b: __lab.useLab.getState().doc.bodies.map(b => b.shape.kind), j: __lab.useLab.getState().doc.joints.length })); console.log(d); ok(d.b.join() === 'box,circle,circle' && d.j === 2, '触摸手绘并装电机')
const z0 = await L.st(() => __lab.stage.view.zoom); await T('touchStart', [[150, 300], [250, 300]]); await T('touchMove', [[100, 300], [300, 300]]); await T('touchEnd', []); const z1 = await L.st(() => __lab.stage.view.zoom); ok(z1 > z0 * 1.7, `双指缩放 ${z0.toFixed(0)}→${z1.toFixed(0)}`); await L.st(() => __lab.stage.fit()); await L.wait(200); await L.shot('touch-0')
await L.page.tap('button.play'); await L.wait(2500); await L.shot('touch-1'); const x = await L.st(() => __lab.sim.pose([...__lab.sim.bodies.keys()][0]).x); ok(x > 1.5, `行驶到 x=${x.toFixed(2)}`); ok(!L.errors.length, '无错误 ' + L.errors); await L.done()
