// 手势验收：用真实手部照片合成的视频代替摄像头，检查识别、握拳运行、食指绘制；摄像头默认不开启
import { start, ok } from './lib.mjs'
const L = await start({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${process.argv[2]}`] }), P = L.page
await P.goto(L.url + '?cpu'); await P.waitForFunction(() => globalThis.__lab?.inter); let cam = 0; await P.exposeFunction('__cam', () => cam++); await P.evaluate(() => { const o = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = c => { __cam(); return o(c) } })
await P.click('[title=手势控制]'); await L.wait(500); ok(cam === 0, '打开面板时不会启动摄像头'); await P.click('text=开启摄像头'); await P.waitForSelector('[data-gs]', { timeout: 25000 }).catch(async () => { console.log(await P.innerText('.gest'), L.errors); process.exit(1) }); ok(cam === 1, '点击后才启动摄像头')
const seen = new Set(), run = new Set(); let shot = 0; for (let i = 0; i < 100; i++) { const s = await P.textContent('[data-gs] b'); if (!seen.has(s)) { seen.add(s); await L.shot('gest-' + shot++) } run.add(await L.st(() => __lab.useLab.getState().running)); await L.wait(150) }
console.log([...seen]); ok(seen.has('保持握拳以运行或暂停'), '识别握拳'); ok(run.size === 2, '握拳切换了运行状态'); ok([...seen].some(s => s.includes('落笔') || s.includes('绘制') || s === '食指'), '识别食指'); ok(seen.has('双指') , '识别双指')
console.log(await P.textContent('[data-gs] span'), await L.st(() => __lab.useLab.getState().doc.bodies.length + ' 物体'))
await P.click('text=关闭摄像头'); await L.wait(200); ok(await P.evaluate(() => !document.querySelector('.gest video').srcObject?.active), '关闭后摄像头已停止'); console.log(L.errors.slice(0, 5)); await L.done()
