import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { extname, join } from 'node:path'
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.json': 'application/json' }
export async function start({ w = 1440, h = 860, touch = false, args = [] } = {}) {
  await mkdir('e2e/out', { recursive: true })
  const srv = createServer(async (q, r) => { const p = decodeURIComponent(q.url.split('?')[0]); try { const b = await readFile(join('dist', p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': MIME[extname(p)] ?? (p === '/' ? 'text/html' : 'application/octet-stream') }); r.end(b) } catch { r.writeHead(404); r.end() } })
  await new Promise(ok => srv.listen(0, ok)); const url = `http://localhost:${srv.address().port}/`
  const br = await chromium.launch({ env: { ...process.env, LANG: 'C.UTF-8' }, executablePath: process.env.CHROME || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined), args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...args] })
  const ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: touch, acceptDownloads: true, permissions: [] }), page = await ctx.newPage(), errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) }); page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) }); page.on('pageerror', e => errors.push('pageerror ' + e.message))
  await page.goto(url); await page.waitForFunction(() => globalThis.__lab?.inter, null, { timeout: 20000 })
  const lab = {
    page, errors, br, url,
    tool: t => page.click(`[data-tool=${t}]`),
    /** 世界坐标 → 屏幕坐标 */
    s: (x, y) => page.evaluate(([x, y]) => { const s = __lab.stage, p = s.toScreen({ x, y }), r = document.querySelector('.pixi').getBoundingClientRect(); return [p.x + r.left, p.y + r.top] }, [x, y]),
    async stroke(pts) { const q = []; for (const p of pts) q.push(await lab.s(...p)); await page.mouse.move(...q[0]); await page.mouse.down(); for (const p of q.slice(1)) await page.mouse.move(...p); await page.mouse.up() },
    async click(x, y) { const p = await lab.s(x, y); await page.mouse.click(...p) },
    async drag(a, b, n = 8) { const p = await lab.s(...a), q = await lab.s(...b); await page.mouse.move(...p); await page.mouse.down(); await page.mouse.move(...q, { steps: n }); await page.mouse.up() },
    st: f => page.evaluate(f), shot: n => page.screenshot({ path: `e2e/out/${n}.png` }), wait: ms => page.waitForTimeout(ms),
    async done() { await br.close(); srv.close() },
  }
  return lab
}
export const circle = (cx, cy, r, j = 0.03) => Array.from({ length: 44 }, (_, i) => { const a = 0.3 + 2 * Math.PI * i / 42; return [cx + r * Math.cos(a) * (1 + j * Math.sin(3 * a)), cy + r * Math.sin(a) * (1 + j * Math.cos(2 * a))] })
export const rect = (x0, y0, x1, y1, j = 0.02) => { const v = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], o = []; for (let i = 0; i < 4; i++) for (let k = 0; k < 12; k++) { const t = k / 12; o.push([v[i][0] + (v[i + 1][0] - v[i][0]) * t + j * Math.sin(i * 5 + k), v[i][1] + (v[i + 1][1] - v[i][1]) * t + j * Math.cos(i * 3 + k)]) } o.push([x0 + j, y0 + j]); return o }
export const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) process.exitCode = 1 }
