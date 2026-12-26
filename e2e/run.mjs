// 依次运行全部浏览器验收。用法：node e2e/run.mjs [名称…]，先执行 npm run build
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
const L = [['car'], ['touch'], ['phone'], ['edit'], ['tools'], ['exports'], ['examples'], ['liquid'], ['optics'], ['em'], ['evo'], ['challenges'], ['three'], ['creature3'], ['logic3'], ['response'], ['gpu']], want = process.argv.slice(2), bad = []
if (!existsSync('dist/index.html')) { console.error('请先运行 npm run build'); process.exit(1) }
for (const [n, ...a] of L.filter(x => !want.length || want.includes(x[0]))) { console.log(`\n== ${n}`); if (spawnSync(process.execPath, [`e2e/${n}.mjs`, ...a], { stdio: 'inherit' }).status) bad.push(n) }
console.log(bad.length ? `\n未通过：${bad.join('、')}` : '\n全部通过'); process.exitCode = bad.length ? 1 : 0
