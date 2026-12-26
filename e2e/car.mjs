// 第一阶段验收：用真实鼠标轨迹手绘两个圆和一个矩形，装电机，运行，小车行驶
import { start, circle, rect, ok } from './lib.mjs'
const L = await start()
await L.tool('draw'); await L.stroke(rect(-4.6, 0.55, -1.4, 1.35)); await L.stroke(circle(-3.9, 0.55, 0.5)); await L.stroke(circle(-2.1, 0.55, 0.5))
const b = await L.st(() => __lab.useLab.getState().doc.bodies.map(b => [b.name, b.shape.kind, b.material, +b.x.toFixed(2), +b.y.toFixed(2)])); console.log(JSON.stringify(b))
ok(b.length === 3 && b[0][1] === 'box' && b[1][1] === 'circle' && b[2][1] === 'circle', '识别为 1 个矩形和 2 个圆')
await L.tool('motor'); for (const w of [1, 2]) await L.click(b[w][3], b[w][4])
const j = await L.st(() => { const d = __lab.useLab.getState().doc; return d.joints.map(j => [j.type, d.bodies.find(b => b.id === j.a)?.name, d.bodies.find(b => b.id === j.b)?.name, j.motor]) }); console.log(JSON.stringify(j)); ok(j.length === 2 && j.every(q => q[1] === '矩形' && q[2] === '圆形' && q[3].on), '两个车轮用带电机的转动关节连到车身')
await L.shot('car-0'); const x0 = b[0][3]; await L.page.click('button.play'); await L.wait(5000); await L.shot('car-1')
const r = await L.st(() => { const l = __lab.sim, id = [...l.bodies.keys()], p = id.map(i => l.pose(i)); return { t: l.snap.t, x: p[0].x, vx: p[0].vx, a: p[0].a, wheel: p[1].w, mode: l.mode, ms: l.snap.ms, rate: l.snap.rate, fps: __lab.useLab.getState().fps } }); console.log(r)
ok(r.x - x0 > 3, `小车前进 ${(r.x - x0).toFixed(2)} m`); ok(Math.abs(r.vx - -r.wheel * 0.5) < 0.6, `车速 ${r.vx.toFixed(2)} 与轮缘线速度 ${(-r.wheel * 0.5).toFixed(2)} 吻合（滚动）`); ok(Math.abs(r.a) < 0.2, '车身未翻倒')
await L.page.click('button[title^=重置]'); const back = await L.st(() => __lab.sim.active); ok(back === false, '重置')
console.log(L.errors); ok(!L.errors.length, '无控制台错误'); await L.done()
