/** 实时曲线（Canvas 2D）。数据全部来自物理步采样，不做插值造点。 */
import { useEffect, useRef, useState } from 'react'
import { useLab } from '../state/store'
import { fmt } from './bits'
const COL: Record<string, string[]> = { paper: ['#d1432f', '#1e6fa8', '#1f7f5b', '#8a5a00'], dark: ['#b9e34b', '#57b8ff', '#ff9a5c', '#d68cff'], board: ['#ffd75e', '#8fd0ff', '#ff9db0', '#a9e3a0'], real: ['#b83c0a', '#0b5fa8', '#1b6b46', '#6b1f86'] }
export interface Trace { name: string; unit?: string; xs: ArrayLike<number>; ys: ArrayLike<number>; n: number }
const nice = (r: number, n: number) => { const e = Math.pow(10, Math.floor(Math.log10(r / n))), m = r / n / e; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e }
export function paintChart(c: HTMLCanvasElement, tr: Trace[], o: { window?: number; xl?: string; cursor?: number | null; theme: string; equal?: boolean; empty?: string }) {
  const r = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight; if (!W || !H) return; if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r) }
  const g = c.getContext('2d')!; g.setTransform(r, 0, 0, r, 0, 0); const cs = getComputedStyle(document.documentElement), ink = cs.getPropertyValue('--ink'), dim = cs.getPropertyValue('--dim'), line = cs.getPropertyValue('--line'); g.fillStyle = cs.getPropertyValue('--bg'); g.fillRect(0, 0, W, H); g.font = '12px Barlow, "Microsoft YaHei UI", sans-serif'
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const t of tr) if (t.n) x1 = Math.max(x1, t.xs[t.n - 1])
  const from = o.window ? x1 - o.window : -Infinity
  for (const t of tr) for (let i = 0; i < t.n; i++) { const x = t.xs[i], y = t.ys[i]; if (x < from || !Number.isFinite(y)) continue; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  if (!(x1 > x0)) { g.fillStyle = dim; g.fillText(o.empty ?? '选中一个物体并运行，这里会画出实测曲线', 16, H / 2); return }
  if (y1 - y0 < 1e-9) { y0 -= 0.5; y1 += 0.5 } const pd = (y1 - y0) * 0.08; y0 -= pd; y1 += pd; const L = 52, B = 20, T = 8, R = 10, X = (x: number) => L + (x - x0) / (x1 - x0) * (W - L - R), Y = (y: number) => H - B - (y - y0) / (y1 - y0) * (H - B - T)
  g.strokeStyle = line; g.fillStyle = dim; g.lineWidth = 1; g.textAlign = 'right'; const sy = nice(y1 - y0, Math.max(2, H / 45)); for (let v = Math.ceil(y0 / sy) * sy; v <= y1; v += sy) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillText(fmt(Math.abs(v) < sy * 1e-6 ? 0 : v, sy < 0.1 ? 3 : sy < 1 ? 2 : 1), L - 5, Y(v) + 4) }
  g.textAlign = 'center'; const sx = nice(x1 - x0, W / 110); for (let v = Math.ceil(x0 / sx) * sx; v <= x1; v += sx) { g.beginPath(); g.moveTo(X(v), T); g.lineTo(X(v), H - B); g.stroke(); g.fillText(fmt(Math.abs(v) < sx * 1e-6 ? 0 : v, sx < 0.1 ? 2 : sx < 1 ? 1 : sx < 10 ? 1 : 0), X(v), H - 6) }
  const cols = COL[o.theme]; tr.forEach((t, k) => { g.strokeStyle = cols[k % 4]; g.lineWidth = 1.8; g.lineJoin = 'round'; g.beginPath(); let pen = false; const st = Math.max(1, Math.floor(t.n / 4000)); for (let i = 0; i < t.n; i += st) { if (t.xs[i] < from) continue; const x = X(t.xs[i]), y = Y(t.ys[i]); if (pen) g.lineTo(x, y); else g.moveTo(x, y); pen = true } g.stroke() })
  g.textAlign = 'left'; let lx = L + 8; tr.forEach((t, k) => { if (!t.n) return; let v = t.ys[t.n - 1]; if (o.cursor != null && !o.equal) { const cx = x0 + (o.cursor - L) / (W - L - R) * (x1 - x0); let lo = 0, hi = t.n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (t.xs[m] < cx) lo = m + 1; else hi = m } v = t.ys[lo] } const s = `${t.name} ${fmt(v)}${t.unit ? ' ' + t.unit : ''}`; g.fillStyle = cs.getPropertyValue('--bg'); g.globalAlpha = 0.8; const w = g.measureText(s).width; g.fillRect(lx - 3, T + 1, w + 20, 17); g.globalAlpha = 1; g.fillStyle = cols[k % 4]; g.fillRect(lx, T + 7, 9, 3.5); g.fillStyle = ink; g.fillText(s, lx + 13, T + 14); lx += w + 30 })
  if (o.cursor != null && o.cursor > L) { g.strokeStyle = dim; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(o.cursor, T); g.lineTo(o.cursor, H - B); g.stroke(); g.setLineDash([]); if (!o.equal) { g.fillStyle = dim; g.fillText(fmt(x0 + (o.cursor - L) / (W - L - R) * (x1 - x0)) + ' s', o.cursor + 4, H - B - 4) } }
}
export function LiveChart({ get, window: w, equal, id, empty }: { get: () => Trace[]; window?: number; equal?: boolean; id?: string; empty?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), cur = useRef<number | null>(null), th = useLab(s => s.theme), gr = useRef(get); gr.current = get
  useEffect(() => { let raf = 0, n = 0; const f = () => { raf = requestAnimationFrame(f); if (n++ % 3 === 0 && ref.current) paintChart(ref.current, gr.current(), { window: w, theme: th, cursor: cur.current, equal, empty }) }; f(); return () => cancelAnimationFrame(raf) }, [th, w, equal, empty])
  return <canvas id={id} ref={ref} onPointerMove={e => { cur.current = e.clientX - e.currentTarget.getBoundingClientRect().left }} onPointerLeave={() => { cur.current = null }} />
}
export const useOne = <T,>(v: T) => useState(v)
