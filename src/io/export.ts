/** 导出：CSV / Excel / PNG / SVG / PDF 报告 / JSON / 视频 / GIF。数据取自仿真采样缓冲。 */
import { strToU8, zipSync } from 'fflate'
import { sim } from '../state/sim'
import { useLab } from '../state/store'
import { SAMPLE } from '../core/sim/world'
import { stage } from '../render/stage'
import { outline } from '../core/geometry/shape'
import { toWorld } from '../core/geometry/poly'
import { material } from '../core/materials'
import { JOINT_NAMES } from '../core/model'
import { usedCustom } from './storage'
import { paintChart, type Trace } from '../ui/Chart'

const HEAD: Record<string, string> = { t: '时间 s', x: 'x m', y: 'y m', vx: 'vx m/s', vy: 'vy m/s', ax: 'ax m/s²', ay: 'ay m/s²', angle: '角度 rad', omega: '角速度 rad/s', alpha: '角加速度 rad/s²', ke: '动能 J', pe: '重力势能 J', px: '动量x kg·m/s', py: '动量y kg·m/s', fnet: '合力 N', fcontact: '接触力 N', fjoint: '约束力 N', fdrag: '空气阻力 N', epot: '弹性势能 J' }
const say = (t: string, b?: boolean) => useLab.getState().say(t, b)
const fname = (ext: string) => `${useLab.getState().doc.name.replace(/[\\/:*?"<>|]/g, '_')}.${ext}`
let bridge: any
/** 浏览器内直接下载；嵌入 claude.ai 页面时改用其下载接口 */
export async function save(data: Blob | string, name: string) {
  const b = typeof data === 'string' ? new Blob([data], { type: 'text/plain;charset=utf-8' }) : data, c = (globalThis as any).claude
  if (c?.use) { bridge ??= await c.use('downloads').catch(() => null); if (bridge) { try { await bridge.save({ filename: name, data: b }); say('已保存 ' + name) } catch { say('保存未完成', true) } return } }
  const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); say('已导出 ' + name)
}
const series = () => { const d = useLab.getState().doc; return [...sim.series].filter(([, s]) => s.length).map(([id, s], i) => ({ name: (d.bodies.find(b => b.id === id)?.name ?? id) + (i ? `_${i + 1}` : ''), rows: s })) }
const none = () => { say('还没有数据：请先选中物体，再运行仿真', true) }
export function exportCSV() { const S = series(); if (!S.length) return none(); const h = ['物体', ...SAMPLE.map(k => HEAD[k])].join(','); return save('\ufeff' + [h, ...S.flatMap(s => s.rows.map(r => [`"${s.name.replace(/"/g, '""')}"`, ...r.map(v => +v.toPrecision(8))].join(',')))].join('\r\n'), fname('csv')) }
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))
/** 直接写出 OOXML 最小工作簿 */
export function buildXLSX(S: { name: string; rows: number[][] }[]): Uint8Array {
  const col = (i: number) => (i >= 26 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + i % 26), f: Record<string, Uint8Array> = {}, used = new Set<string>(), names = S.map(s => { let n = s.name.replace(/[\\/*?:[\]]/g, '_').slice(0, 26) || '数据'; while (used.has(n)) n += "'"; used.add(n); return n })
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PK = 'http://schemas.openxmlformats.org/package/2006'
  f['[Content_Types].xml'] = strToU8(`${X}<Types xmlns="${PK}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${S.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`)
  f['_rels/.rels'] = strToU8(`${X}<Relationships xmlns="${PK}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`)
  f['xl/workbook.xml'] = strToU8(`${X}<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${names.map((n, i) => `<sheet name="${esc(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`)
  f['xl/_rels/workbook.xml.rels'] = strToU8(`${X}<Relationships xmlns="${PK}/relationships">${S.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}</Relationships>`)
  S.forEach((s, i) => { f[`xl/worksheets/sheet${i + 1}.xml`] = strToU8(`${X}<worksheet xmlns="${M}"><sheetData><row r="1">${SAMPLE.map((k, c) => `<c r="${col(c)}1" t="inlineStr"><is><t>${esc(HEAD[k])}</t></is></c>`).join('')}</row>${s.rows.map((r, j) => `<row r="${j + 2}">${r.map((v, c) => `<c r="${col(c)}${j + 2}"><v>${Number.isFinite(v) ? +v.toPrecision(10) : 0}</v></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`) })
  return zipSync(f)
}
export function exportXLSX() { const S = series(); if (!S.length) return none(); return save(new Blob([buildXLSX(S) as any], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), fname('xlsx')) }
export function sceneJSON() { const d = useLab.getState().doc, v = stage.current?.view; return JSON.stringify({ ...d, view: v, mats: usedCustom(d) }) }
export const exportJSON = () => save(new Blob([sceneJSON()], { type: 'application/json' }), fname('physicslab.json'))
export async function exportPNG() { const c = stage.current!.screenshot(); const b = await new Promise<Blob | null>(r => c.toBlob(r)); if (b) return save(b, fname('png')) }
export function buildSVG() {
  const s = stage.current!, st = useLab.getState(), W = s.W, H = s.H, o: string[] = [], p = (q: { x: number; y: number }) => { const r = s.toScreen(q); return r.x.toFixed(2) + ',' + r.y.toFixed(2) }
  if (st.doc.settings.ground) { const y = s.toScreen({ x: 0, y: 0 }).y; if (y < H) o.push(`<rect x="0" y="${y.toFixed(1)}" width="${W}" height="${(H - y).toFixed(1)}" fill="#dfe4da"/><path d="M0 ${y.toFixed(1)}H${W}" stroke="#22313a" stroke-width="2"/>`) }
  for (const b of s.list()) { const q = s.pose(b); o.push(`<polygon points="${outline(b.shape).map(v => p(toWorld(q, v))).join(' ')}" fill="${b.color ?? material(b.material).color}" fill-opacity=".75" stroke="#22313a" stroke-width="1.5" stroke-linejoin="round"><title>${esc(b.name)}</title></polygon>`) }
  for (const j of s.jointList()) { const a = s.anchors(j); if (!a || ['gear', 'belt', 'cardan'].includes(j.type)) continue; const [A, B] = a.map(p); if (['spring', 'rope', 'hydraulic'].includes(j.type)) o.push(`<path d="M${A}L${B}" stroke="#22313a" stroke-width="2"${j.type === 'spring' ? ' stroke-dasharray="4 3"' : ''}/>`); const [x, y] = B.split(','); o.push(`<circle cx="${x}" cy="${y}" r="4.500" fill="${j.motor?.on ? '#d1432f' : '#fff'}" stroke="#22313a" stroke-width="2"/>`) }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#f2f4ef"/>${o.join('')}</svg>`
}
export const exportSVG = () => save(new Blob([buildSVG()], { type: 'image/svg+xml' }), fname('svg'))
/** PDF 报告：页面先在 Canvas 上排版（中文字体由系统提供），再写入 PDF */
export async function buildPDF(note = ''): Promise<Blob> {
  const { jsPDF } = await import('jspdf'), pdf = new jsPDF({ unit: 'mm', format: 'a4' }), W = 1240, H = 1754, d = useLab.getState().doc, S = series(), M = 90; let pg = 0
  const F = '"PingFang SC","Microsoft YaHei UI","Microsoft YaHei","Noto Sans CJK SC","Noto Sans SC","WenQuanYi Zen Hei",sans-serif'; let c!: HTMLCanvasElement, g!: CanvasRenderingContext2D, y = M
  const page = () => { if (c) flush(); c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#22313a'; y = M }, flush = () => { g.fillStyle = '#5d6d70'; g.font = `20px ${F}`; g.fillText(`PhysicsLab 实验报告 · 第 ${pg + 1} 页`, M, H - 50); if (pg++) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297) }
  const text = (s: string, z = 24, w = 400, col = '#22313a') => { g.font = `${w} ${z}px ${F}`; g.fillStyle = col; let l = ''; const put = () => { if (y + z * 1.6 > H - 90) page(); g.font = `${w} ${z}px ${F}`; g.fillStyle = col; y += z * 1.25; g.fillText(l, M, y); y += z * 0.35; l = '' }; for (const ch of s) { if (ch === '\n' || g.measureText(l + ch).width > W - 2 * M) put(); if (ch !== '\n') l += ch } if (l) put() }
  page(); text(d.name, 46, 600); text(`生成时间 ${new Date().toLocaleString('zh-CN')}`, 20, 400, '#5d6d70'); y += 10; if (note) { text('实验说明', 30, 600); text(note) }
  const sh = stage.current?.screenshot(); if (sh) { const w = W - 2 * M, h = Math.min(620, w * sh.height / sh.width), sw = h * sh.width / sh.height; if (y + h > H - 100) page(); y += 10; g.drawImage(sh, M + (w - sw) / 2, y, sw, h); g.strokeStyle = '#ccd4ca'; g.strokeRect(M + (w - sw) / 2, y, sw, h); y += h + 16 }
  text('仿真条件', 30, 600); const s = d.settings; text(`重力 ${s.gravity} m/s²，方向 ${s.gravityAngle}°；空气密度 ${s.airDensity} kg/m³；物体厚度 ${s.depth} m；固定步长 1/${s.hz} s；速度迭代 ${s.velIter}，位置迭代 ${s.posIter}；仿真时长 ${(sim.snap?.t ?? 0).toFixed(3)} s。`); text(`物体 ${d.bodies.length} 个，连接件 ${d.joints.length} 个${d.joints.length ? '（' + [...new Set(d.joints.map(j => JOINT_NAMES[j.type]))].join('、') + '）' : ''}。`)
  if (S.length) { text('统计结果', 30, 600); for (const q of S.slice(0, 6)) { const mm = (k: string) => { const i = SAMPLE.indexOf(k as any); let a = Infinity, b = -Infinity; for (const r of q.rows) { a = Math.min(a, r[i]); b = Math.max(b, r[i]) } return `${+a.toPrecision(4)} ~ ${+b.toPrecision(4)}` }; text(`${q.name}：x ${mm('x')} m；y ${mm('y')} m；vx ${mm('vx')} m/s；vy ${mm('vy')} m/s；合力 ${mm('fnet')} N；动能 ${mm('ke')} J（${q.rows.length} 个采样点）`) }
    const plots: [string, [string, string, number][]][] = [['位移 – 时间', [['x', 'm', 1], ['y', 'm', 2]]], ['速度 – 时间', [['vx', 'm/s', 3], ['vy', 'm/s', 4]]], ['加速度 – 时间', [['ax', 'm/s²', 5], ['ay', 'm/s²', 6]]], ['能量变化', [['动能', 'J', 10], ['重力势能', 'J', 11], ['弹性势能', 'J', 18]]], ['受力', [['合力', 'N', 14], ['接触力', 'N', 15], ['约束力', 'N', 16]]]]
    for (const [nm, cs] of plots) { if (y + 330 > H - 100) page(); text(`${S[0].name}：${nm}`, 24, 600); const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;left:-9999px;top:0;width:1060px;height:270px'; document.body.appendChild(cv); const R = S[0].rows; paintChart(cv, cs.map(([n, u, i]) => ({ name: n, unit: u, n: R.length, xs: R.map(r => r[0]), ys: R.map(r => r[i]) } as Trace)), { theme: 'paper' }); g.drawImage(cv, M, y, 1060, 270); cv.remove(); y += 285 } } else text('本次未记录物体数据。选中物体并运行后再导出，可包含曲线与统计。')
  text('说明', 30, 600); text('全部数据来自刚体动力学数值积分的逐步采样。破碎与断裂采用简化能量/力阈值模型，不能作为真实结构安全计算依据。', 22); flush(); return pdf.output('blob')
}
export async function exportPDF(note?: string) { say('正在生成报告…'); return save(await buildPDF(note), fname('报告.pdf')) }
let rec: MediaRecorder | null = null, halt = false
/** 首次录像时编码器约需 2 秒启动，此前停止会得到空文件。因此等第一段画面写出后再停，最多等 8 秒 */
const stopRec = () => { if (halt) return; halt = true; const r = rec!; r.requestData(); setTimeout(() => { if (r.state !== 'inactive') r.stop() }, 8000) }
export const recording = () => !!rec
export function toggleVideo() {
  if (rec) { stopRec(); return } const c = stage.current!.app.canvas as HTMLCanvasElement; if (!c.captureStream || typeof MediaRecorder === 'undefined') return say('当前环境不支持录像', true)
  const type = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) ?? '', st = c.captureStream(60), ch: Blob[] = []; rec = new MediaRecorder(st, { mimeType: type || undefined, videoBitsPerSecond: 12e6 }); rec.ondataavailable = e => { if (!e.data.size) return; ch.push(e.data); if (halt && rec?.state === 'recording') rec.stop() }; halt = false; rec.onstart = () => say('开始录像，再次点击停止'); rec.onstop = () => { st.getTracks().forEach(t => t.stop()); rec = null; if (!ch.length) return say('录像失败：编码器没有输出画面', true); void save(new Blob(ch, { type: type.split(';')[0] || 'video/webm' }), fname(type.includes('mp4') ? 'mp4' : 'webm')) }; rec.start(500); say('正在准备录像')
}
export async function exportGIF(sec = 4, fps = 15) {
  const st = useLab.getState(); if (!st.running) st.play(); say(`正在录制 ${sec} 秒 GIF…`); const { GIFEncoder, quantize, applyPalette } = await import('gifenc'), src = stage.current!.app.canvas as HTMLCanvasElement, W = Math.min(640, src.width), H = Math.round(W * src.height / src.width), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true })!, frames: Uint8ClampedArray[] = [], t0 = performance.now()
  await new Promise<void>(ok => { const f = () => { const t = performance.now() - t0; if (t >= frames.length * 1000 / fps) { g.drawImage(src, 0, 0, W, H); frames.push(g.getImageData(0, 0, W, H).data) } if (t < sec * 1000) requestAnimationFrame(f); else ok() }; f() })
  const enc = GIFEncoder(); for (const f of frames) { const p = quantize(f, 128); enc.writeFrame(applyPalette(f, p), W, H, { palette: p, delay: Math.round(1000 / fps) }); await new Promise(r => setTimeout(r)) } enc.finish(); return save(new Blob([enc.bytes()], { type: 'image/gif' }), fname('gif'))
}
