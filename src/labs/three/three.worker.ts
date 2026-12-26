import { init3 } from './phys3'
import { Runner, type Cmd } from './host3'
const run = new Runner(), ok = init3().then(() => postMessage({ ready: true }), e => postMessage({ err: '3D 物理引擎加载失败：' + String(e?.message ?? e), fatal: true }))
onmessage = async (e: MessageEvent<Cmd>) => { await ok; try { const r = run.handle(e.data); if (!r) return; if ('P' in r) (postMessage as any)(r, [r.P.buffer, r.jf.buffer]); else postMessage(r) } catch (x) { run.sim = null; postMessage({ err: '3D 物理计算中断：' + String((x as Error)?.message ?? x), i: e.data.k === 'eval' ? e.data.i : undefined, f: 0 }) } }
