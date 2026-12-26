// 液体颜色验收：强制开启液面滤镜，读取画布像素，液体内部必须接近所设颜色（曾因透明度溢出显示成白色）
import { start, ok } from './lib.mjs'
/** 返回示例 35 中水和油内部的实际颜色，以及按 82% 不透明度叠加背景后的应有颜色 */
export const probe = P => P.evaluate(async () => {
  const S = __lab.stage, L = __lab.useLab; S.quality = 1; L.setState({ auto: false }); await new Promise(r => { let n = 0; const f = () => ++n > 5 ? r() : requestAnimationFrame(f); f() })
  const cv = document.querySelector('.pixi canvas'), c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.drawImage(cv, 0, 0); const k = cv.width / S.W, bg = [242, 244, 239]
  const at = (x, y) => { const p = S.toScreen({ x, y }), d = g.getImageData(Math.round(p.x * k) - 6, Math.round(p.y * k) - 6, 13, 13).data, m = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) m[j] += d[i + j] / 169; return m.map(Math.round) }
  const F = __lab.sim.snap.fluid, defs = L.getState().doc.fluid.defs, out = []
  for (let q = 0; q < defs.length; q++) { let best = null; for (let i = 0; i < F.n; i++) if (F.k[i] === q) { let same = 0, other = 0; for (let j = 0; j < F.n; j++) if (Math.hypot(F.p[2 * j] - F.p[2 * i], F.p[2 * j + 1] - F.p[2 * i + 1]) < 0.25) F.k[j] === q ? same++ : other++; if (!best || same - 3 * other > best.s) best = { s: same - 3 * other, x: F.p[2 * i], y: F.p[2 * i + 1] } }
    if (best) { const h = defs[q].color, w = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); out.push({ name: defs[q].name, got: at(best.x, best.y), want: w.map((v, j) => Math.round(v * .82 + bg[j] * .18)) }) } }
  return out })
export const check = l => { ok(l.length >= 2, '找到 ' + l.length + ' 种液体'); for (const q of l) ok(Math.hypot(...q.got.map((v, i) => v - q.want[i])) < 45, `${q.name}内部颜色 ${q.got}，应接近 ${q.want}`) }
if (process.argv[1]?.endsWith('liquid.mjs')) { const L = await start(), P = L.page; await P.click('button[title=示例场景]'); await P.click('[data-ex="35"]'); await L.wait(400); if (!await P.evaluate(() => __lab.sim.active)) await P.click('.top .play'); await P.waitForFunction(() => __lab.sim.snap?.t > 2, null, { timeout: 60000 }); await P.click('.top .play'); check(await probe(P)); await L.shot('liquid'); ok(!L.errors.length, '无控制台错误 ' + L.errors); await L.done() }
