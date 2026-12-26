/** 控制响应分析。rows 每行为 [时间, 设定值, 反馈值, 输出, 误差]，来自 PID 节点的逐步记录 */
export interface Response { /** step 设定值阶跃；hold 设定值不变；track 设定值连续变化 */ kind: 'step' | 'hold' | 'track'; t0: number; from: number; to: number; rise: number | null; overshoot: number; peakT: number | null; settle: number | null; steady: number; rms: number; maxErr: number }
export function analyse(rows: number[][]): Response | null {
  const n = rows.length; if (n < 10) return null; let lo = Infinity, hi = -Infinity; for (const r of rows) { lo = Math.min(lo, r[1], r[2]); hi = Math.max(hi, r[1], r[2]) }
  const eps = Math.max(1e-9, (hi - lo) * 1e-3); let ch = 0, k = 0; for (let i = 1; i < n; i++) if (Math.abs(rows[i][1] - rows[i - 1][1]) > eps) { ch++; k = i }
  const tail = (a: number) => { const q = rows.slice(a), t1 = q[q.length - 1][0], z = q.filter(r => r[0] >= t1 - Math.max(0.2, (t1 - q[0][0]) * 0.1)); return z.reduce((s, r) => s + r[1] - r[2], 0) / z.length }, stat = (a: number) => { let s = 0, m = 0; for (let i = a; i < n; i++) { const e = rows[i][1] - rows[i][2]; s += e * e; m = Math.max(m, Math.abs(e)) } return { rms: Math.sqrt(s / (n - a)), maxErr: m } }
  if (ch > Math.max(4, n * 0.05)) return { kind: 'track', t0: rows[0][0], from: rows[0][1], to: rows[n - 1][1], rise: null, overshoot: 0, peakT: null, settle: null, steady: tail(0), ...stat(0) }
  const t0 = rows[k][0], y0 = rows[Math.max(0, k - 1)][2], to = rows[k][1], d = to - y0
  if (Math.abs(d) < Math.max(1e-6, (hi - lo) * 0.2)) return { kind: 'hold', t0: rows[k][0], from: y0, to, rise: null, overshoot: 0, peakT: null, settle: null, steady: tail(k), ...stat(k) }
  let a: number | null = null, b: number | null = null, pk = -Infinity, pt = t0, st: number | null = t0; for (let i = k; i < n; i++) { const u = (rows[i][2] - y0) / d, t = rows[i][0] - t0; if (a === null && u >= 0.1) a = t; if (b === null && u >= 0.9) b = t; if (u > pk) { pk = u; pt = t } if (Math.abs(u - 1) > 0.02) st = null; else st ??= t }
  return { kind: 'step', t0, from: y0, to, rise: a !== null && b !== null ? b - a : null, overshoot: Math.max(0, pk - 1), peakT: pk > 1 ? pt : null, settle: st === null ? null : Math.max(0, st), steady: tail(k), ...stat(k) }
}
