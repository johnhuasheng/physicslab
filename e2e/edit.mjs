// 编辑、破坏、时间轴、图层、存档：鼠标键盘验收
import { start, ok } from './lib.mjs'
const L = await start(), P = L.page, doc = f => P.evaluate(f, null), n = () => L.st(() => __lab.useLab.getState().doc.bodies.length)
const box = async (a, b) => { await L.tool('box'); await L.drag(a, b) }
await box([-3, 1], [-2, 2]); await box([-1, 1], [0, 2]); await box([1, 1], [2, 2]); ok(await n() === 3, '拖出 3 个矩形')
await L.tool('select'); await L.drag([-3.6, 2.6], [0.4, 0.5]); ok((await L.st(() => __lab.useLab.getState().sel.length)) === 2, '框选两个物体')
await P.keyboard.press('Control+g'); ok(await L.st(() => { const b = __lab.useLab.getState().doc.bodies; return !!b[0].group && b[0].group === b[1].group && !b[2].group }), '组合')
await L.click(1.5, 1.5); await L.click(-2.5, 1.5); ok((await L.st(() => __lab.useLab.getState().sel.length)) === 2, '点选组内一个会选中整组')
await P.keyboard.press('Control+c'); await P.keyboard.press('Control+v'); ok(await n() === 5, '复制粘贴'); await P.keyboard.press('Control+z'); ok(await n() === 3, '撤销'); await P.keyboard.press('Control+y'); ok(await n() === 5, '重做'); await P.keyboard.press('Control+v'); await P.keyboard.press('Delete'); ok(await n() === 5, '删除选中'); await P.keyboard.press('Control+z'); await P.keyboard.press('Control+z'); await P.keyboard.press('Control+z'); ok(await n() === 3, '连续撤销')
await L.click(-2.5, 1.5); await P.keyboard.press('Control+Shift+g'); ok(await L.st(() => __lab.useLab.getState().doc.bodies.every(b => !b.group)), '解组')
await L.click(1.5, 1.5); const x0 = await L.st(() => __lab.useLab.getState().doc.bodies[2].x); await L.drag([1.5, 1.5], [2.7, 2.5]); const p = await L.st(() => __lab.useLab.getState().doc.bodies[2]); ok(p.x > x0 + 0.9 && p.y > 2.2, `拖动移动到 ${p.x.toFixed(2)}, ${p.y.toFixed(2)}`)
// 改材料为玻璃后抬高，落地破碎，重置恢复
await P.click('.right .mats button:has-text("玻璃")'); await L.st(() => { const s = __lab.useLab.getState(); s.edit(d => ({ ...d, bodies: d.bodies.map((b, i) => i === 2 ? { ...b, y: 6 } : b) })) }); await P.click('button.play'); await L.wait(1700); await L.shot('edit-shatter')
let r = await L.st(() => ({ n: __lab.sim.bodies.size, s: __lab.sim.shattered })); ok(r.s >= 1 && r.n > 6, `玻璃落地碎成 ${r.n - 2} 块（真实冲量触发）`)
// 运行中撤销 / 编辑
await P.keyboard.press('Enter'); await L.wait(80); const T = await L.st(() => __lab.sim.snap.t); await P.fill('.tl input[type=range]', '0.5'); { const [t, d] = await L.st(() => { const S = __lab.sim, F = S.frames; return [S.scrub.t, Math.min(...F.map(f => Math.abs(f.t - 0.5)))] }); ok(Math.abs(Math.abs(t - 0.5) - d) < 1e-6 && d < 0.1, `时间轴回看 0.5 s：显示最近的一帧 ${t.toFixed(3)} s`) }; await P.click('button[title^=重置]')
ok(await L.st(() => __lab.sim.active === false && __lab.useLab.getState().doc.bodies.length === 3), `运行 ${T.toFixed(1)} s 后重置恢复 3 个物体`)
await P.click('.right .mats button:has-text("木材")'); await P.click('button.play'); await L.wait(900); await P.keyboard.press('Enter'); await P.fill('.tl input[type=range]', '0.4'); const y4 = await L.st(() => __lab.sim.scrub.poses[1]); void y4; await P.click('text=从此处继续'); await L.wait(150); r = await L.st(() => ({ t: __lab.sim.snap.t, y: __lab.sim.pose(__lab.useLab.getState().doc.bodies[2].id).y })); ok(r.y > 3.4, `从回看处继续：高度 ${r.y.toFixed(2)} m`)
await L.st(() => __lab.useLab.getState().edit(d => ({ ...d, settings: { ...d.settings, gravity: 0 } }))); await L.wait(200); const v1 = await L.st(() => __lab.sim.pose(__lab.useLab.getState().doc.bodies[2].id).vy); await L.wait(300); const v2 = await L.st(() => __lab.sim.pose(__lab.useLab.getState().doc.bodies[2].id).vy); ok(Math.abs(v1 - v2) < 0.2, `运行中改为零重力：vy ${v1.toFixed(2)} 与 ${v2.toFixed(2)}`)
await P.click('button[title^=重置]')
// 图层
await P.keyboard.press('Escape'); await L.click(5, 5); await P.click('button[title=新建图层]'); await box([-4.5, 3], [-4, 3.5]); ok(await L.st(() => { const d = __lab.useLab.getState().doc; return d.layers.length === 2 && d.bodies.at(-1).layer === d.layers[1].id }), '新物体进入新图层')
await L.tool('select'); await L.click(5, 5); await P.click('button[title=显示或隐藏] >> nth=0'); await L.wait(100); await L.shot('edit-layer'); await L.click(-4.25, 3.25); ok(await L.st(() => __lab.useLab.getState().sel.length === 0), '隐藏图层不可选中')
// 存档
await P.keyboard.press('Control+s'); await P.fill('[role=dialog] input', '我的场景'); await P.click('text=保存到本机'); await P.click('button[title=新建场景]'); ok(await n() === 0, '新建空场景'); await P.click('button[title^=打开]'); await P.click('text=我的场景'); ok(await n() === 4, '从本机存档打开')
// 自定义材料
await L.click(5, 5); await P.click('text=自定义材料'); await P.fill('.right input[type=text] >> nth=0', '超级球'); await L.shot('edit-mat')
console.log(L.errors); ok(!L.errors.length, '无控制台错误'); await L.done()
