import { useEffect, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
/** 数字输入：回车或失焦提交，方向键微调，拖动标签调节 */
export function Num({ v, on, unit = '', step = 0.1, min = -Infinity, max = Infinity, d = 4 }: { v: number | undefined; on: (n: number) => void; unit?: string; step?: number; min?: number; max?: number; d?: number }) {
  const f = (x: number | undefined) => x === undefined || Number.isNaN(x) ? '' : String(+x.toFixed(d)); const [t, setT] = useState(f(v)), foc = useRef(false)
  useEffect(() => { if (!foc.current) setT(f(v)) }, [v])
  const put = (s: string) => { const n = parseFloat(s); if (Number.isFinite(n)) { const c = Math.max(min, Math.min(max, n)); on(c); setT(f(c)) } else setT(f(v)) }
  return <span className={'num' + (unit ? ' u' : '')} style={{ ['--u' as any]: unit.length }}><input type="text" inputMode="decimal" value={t} placeholder={v === undefined ? '多个值' : ''} onFocus={e => { foc.current = true; e.target.select() }} onChange={e => setT(e.target.value)} onBlur={e => { foc.current = false; if (e.target.value !== f(v)) put(e.target.value) }} onKeyDown={e => { if (e.key === 'Enter') put(t); const k = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; if (k) { e.preventDefault(); put(String((parseFloat(t) || 0) + k * step * (e.shiftKey ? 10 : 1))) } }} />{unit && <i>{unit}</i>}</span>
}
export const Row = ({ l, children, title }: { l: string; children: ReactNode; title?: string }) => <div className="row" title={title}><label>{l}</label>{children}</div>
export const Chk = ({ v, on, children, title }: { v: boolean; on: (b: boolean) => void; children: ReactNode; title?: string }) => <label className="chk" title={title}><input type="checkbox" checked={v} onChange={e => on(e.target.checked)} />{children}</label>
export const Slide = ({ v, on, min, max, step = 0.01 }: { v: number; on: (n: number) => void; min: number; max: number; step?: number }) => <input type="range" value={v} min={min} max={max} step={step} onChange={e => on(+e.target.value)} />
export const Sec = ({ t, children, right }: { t: ReactNode; children: ReactNode; right?: ReactNode }) => <section className="sec"><h3>{t}{right && <><span className="grow" />{right}</>}</h3>{children}</section>
export function Dialog({ title, onClose, children, small, extra }: { title: string; onClose: () => void; children: ReactNode; small?: boolean; extra?: ReactNode }) {
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }; window.addEventListener('keydown', f, true); return () => window.removeEventListener('keydown', f, true) }, [onClose])
  return <div className={'dlg' + (small ? ' s' : '')} onPointerDown={e => { if (e.target === e.currentTarget) onClose() }}><div role="dialog" aria-label={title}><header><h2>{title}</h2><span style={{ flex: 1 }} />{extra}<button className="ib" onClick={onClose} aria-label="关闭"><X size={18} /></button></header><div className="body">{children}</div></div></div>
}
export function useTick(ms = 125) { const [, s] = useState(0); useEffect(() => { const i = setInterval(() => s(x => x + 1), ms); return () => clearInterval(i) }, [ms]) }
export const fmt = (v: number, d = 2) => { if (!Number.isFinite(v)) return '—'; const a = Math.abs(v); return a >= 1e5 || (a > 0 && a < 1e-3) ? v.toExponential(2) : v.toFixed(a >= 1000 ? 0 : a >= 100 ? 1 : d) }
