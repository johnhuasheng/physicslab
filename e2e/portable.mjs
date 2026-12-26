// 免安装 exe 冒烟检查：自解压后运行，经调试端口确认 3D 自平衡车能运行。用法：node e2e/portable.mjs <exe 路径>。只结束自己启动的进程树
import { chromium } from 'playwright'
import { spawn, spawnSync } from 'node:child_process'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ok } from './lib.mjs'
const exe = process.argv[2], port = 9347, data = await mkdtemp(join(tmpdir(), 'physicslab-')), t0 = Date.now(), c = spawn(exe, [`--remote-debugging-port=${port}`, `--user-data-dir=${data}`], { stdio: 'ignore' })
let b = null; for (let i = 0; i < 120 && !b; i++) { b = await chromium.connectOverCDP(`http://127.0.0.1:${port}`, { timeout: 2000 }).catch(() => null); if (!b) await new Promise(r => setTimeout(r, 500)) }
try {
  ok(!!b, `自解压并启动，用时 ${Date.now() - t0} ms`); const P = b.contexts()[0].pages()[0]; await P.waitForFunction(() => globalThis.__lab?.inter, null, { timeout: 60000 }); ok((await P.evaluate(() => location.href)).startsWith('app://'), '界面从本地协议加载')
  await P.click('[data-mode=three]'); await P.waitForFunction(() => globalThis.__three?.l.link?.ready, null, { timeout: 30000 }); await P.selectOption('[aria-label="3D 场景"]', 'balance'); await P.waitForTimeout(500); await P.click('[title="逻辑控制"]'); await P.click('.lbar .play'); await P.waitForFunction(() => __three.l.sim.t > 5, null, { timeout: 30000 }); const r = await P.evaluate(() => ({ a: __three.l.sim.lv.an[0], fps: __three.l.fps })); ok(Math.abs(r.a) < 3, `自平衡车站稳 5 秒，倾角 ${r.a.toFixed(3)}°，${r.fps.toFixed(0)} 帧/秒`); await P.screenshot({ path: 'e2e/out/real-portable.png' })
} catch (e) { ok(false, '中断：' + e.message) } finally { spawnSync('taskkill', ['/PID', String(c.pid), '/T', '/F'], { stdio: 'ignore' }) }
process.exit(process.exitCode ?? 0)
