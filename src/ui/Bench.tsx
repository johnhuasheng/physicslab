import { useEffect, useRef, useState } from 'react'
import { emptyScene, type BodyDoc, type SceneDoc } from '../core/model'
import type { Snap, Want } from '../core/sim/host'
import SimWorker from '../core/sim/sim.worker?worker&inline'
import { save } from '../io/export'
import { Dialog } from './bits'
/** 本机性能测试：在独立线程中实际推进物理世界并计时，结果全部来自本次运行 */
const base = { a: 0, vx: 0, vy: 0, w: 0, material: 'wood', density: 650, friction: 0.4, restitution: 0.2, drag: 1, collide: true, layer: 'L1', name: '块' }
const wall = (id: string, x: number, y: number, w: number, h: number) => ({ ...base, id, x, y, fixed: true, shape: { kind: 'box', w, h } }) as BodyDoc
const piles = (n: number): SceneDoc => ({ ...emptyScene(), bodies: [wall('l', -11, 30, 1, 60), wall('r', 11, 30, 1, 60), ...Array.from({ length: n }, (_, i) => ({ ...base, id: 'b' + i, fixed: false, shape: i % 2 ? { kind: 'circle', r: 0.22 } : { kind: 'box', w: 0.4, h: 0.4 }, x: -10 + (i % 40) * 0.5, y: 0.5 + Math.floor(i / 40) * 0.5 }) as BodyDoc)] })
const pool = (n: number): SceneDoc => { const e = emptyScene(), H = 5, W = n * 0.06 ** 2 * 0.866 / H; return { ...e, bodies: [wall('f', 0, -0.2, W + 2, 0.4), wall('l', -W / 2 - 0.25, 4, 0.4, 9), wall('r', W / 2 + 0.25, 4, 0.4, 9)], fluid: { ...e.fluid, radius: 0.03, max: Math.round(n * 1.1), blocks: [{ id: 'q', fluid: 'water', x: 0, y: H / 2 + 0.02, w: W, h: H }] } } }
type Row = { n: string; dev: string; ms: number }
const CASES: [string, () => SceneDoc, Want['gpu'], number][] = [['500 个刚体', () => piles(500), 'off', 120], ['1000 个刚体', () => piles(1000), 'off', 120], ['2000 个刚体', () => piles(2000), 'off', 60], ['4000 个刚体', () => piles(4000), 'off', 40], ['5000 粒子流体', () => pool(5000), 'off', 40], ['5000 粒子流体', () => pool(5000), 'on', 40], ['20000 粒子流体', () => pool(20000), 'off', 20], ['20000 粒子流体', () => pool(20000), 'on', 40], ['60000 粒子流体', () => pool(60000), 'on', 30]]
const gpuName = () => { try { const g = document.createElement('canvas').getContext('webgl2'), e = g?.getExtension('WEBGL_debug_renderer_info'); const s = e ? String(g!.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '未知'; g?.getExtension('WEBGL_lose_context')?.loseContext(); return s } catch { return '未知' } }
export function Bench({ close }: { close: () => void }) {
  const [rows, setRows] = useState<Row[]>([]), [now, setNow] = useState(''), [info] = useState(() => `${gpuName()}，处理器 ${navigator.hardwareConcurrency ?? '未知'} 线程`), w = useRef<Worker | null>(null); useEffect(() => () => w.current?.terminate(), [])
  const run = async () => {
    const W = w.current = new SimWorker(), step = (n: number, gpu: Want['gpu']) => new Promise<Snap>((ok, no) => { W.onmessage = e => e.data.error ? no(new Error(e.data.error)) : ok(e.data); W.onerror = e => no(new Error(e.message)); W.postMessage({ t: 'step', n, want: { contacts: false, auto: false, gpu } }) }), out: Row[] = []; setRows([])
    try { for (const [n, mk, gpu, k] of CASES) { setNow(n); W.postMessage({ t: 'load', doc: mk(), mats: [] }); await step(8, gpu); const t = performance.now(), s = await step(k, gpu); if (gpu === 'on' && s.fluid?.dev !== 'GPU') { out.push({ n, dev: '显卡不可用', ms: NaN }); setRows([...out]); continue } out.push({ n, dev: gpu === 'on' ? '显卡' : '处理器', ms: (performance.now() - t) / k }); setRows([...out]) } setNow('') } catch (e) { setNow('测试中断：' + (e as Error).message) } W.terminate(); w.current = null
  }
  const text = [info, ...rows.map(r => `${r.n}，${r.dev}${Number.isNaN(r.ms) ? '' : `，${r.ms.toFixed(2)} 毫秒每步，${(1000 / r.ms / 120).toFixed(2)} 倍实时`}`)].join('\n')
  return <Dialog title="本机性能测试" onClose={close}><p>{info}</p><p className="note">在后台线程实际推进物理世界并计时。倍率以 120 Hz 物理频率计算，大于 1 即可实时运行。测试期间请不要运行仿真。</p>
    {rows.length > 0 && <table className="tbl"><thead><tr><th>场景</th><th>设备</th><th>每步耗时</th><th>实时倍率</th></tr></thead><tbody>{rows.map((r, i) => <tr key={i}><td>{r.n}</td><td>{r.dev}</td><td>{Number.isNaN(r.ms) ? '无' : r.ms.toFixed(2) + ' ms'}</td><td>{Number.isNaN(r.ms) ? '无' : (1000 / r.ms / 120).toFixed(2) + '×'}</td></tr>)}</tbody></table>}
    {now && <p role="status">{now.startsWith('测试中断') ? now : `正在测试 ${now}`}</p>}<div className="btns"><button className="btn pri" disabled={!!now && !now.startsWith('测试中断')} onClick={() => void run()}>{rows.length ? '重新测试' : '开始测试'}</button>{rows.length > 0 && !now && <button className="btn" onClick={() => void save('\ufeff' + text, '性能测试.txt')}>保存结果</button>}</div></Dialog>
}
