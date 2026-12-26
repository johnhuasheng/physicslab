import { it } from 'vitest'
import { appendFileSync } from 'node:fs'
import { Sim3, init3 } from '../src/labs/three/phys3'
import { Evo3, PLANS, buildCreature, evalBrain, feet, muscles } from '../src/labs/three/creature3'
/** 对照实验：同一随机种子下，有无触地输入的训练结果。TOUCH=种子 npx vitest run tests/touch.bench.test.ts */
it.runIf(process.env.TOUCH)('触地传感对照', async () => {
  await init3(); const seed = +process.env.TOUCH!, G = +(process.env.GEN ?? 25)
  for (const k of ['quad', 'hexa']) for (const c of [0, 1]) { let a = seed * 7919; const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 }, d = buildCreature(PLANS[k].p), V = new Evo3(muscles(d).length, r, null, 3, 16, false, c ? feet(d).length : 0); for (let i = 0; i < G; i++) { const T = V.T; V.next(V.pop.map(g => evalBrain(Sim3, d, g, T))) } const g = (V.best ?? V.top)!.g; appendFileSync('touch.log', `${k} 种子${seed} 触地${c} 14秒得分 ${evalBrain(Sim3, d, g, 14).toFixed(3)}\n`) }
}, 3600000)
