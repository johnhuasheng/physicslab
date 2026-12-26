import type { ReactNode } from 'react'
const I = (c: ReactNode) => (p: { size?: number }) => <svg width={p.size ?? 20} height={p.size ?? 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>{c}</svg>
const g = (cx: number, cy: number, r: number, n: number) => { let d = ''; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, w = Math.PI / n / 2; for (const [k, q] of [[r, -1.5 * w], [r + 2.2, -0.8 * w], [r + 2.2, 0.8 * w], [r, 1.5 * w]]) d += (d ? 'L' : 'M') + (cx + k * Math.cos(a + q)).toFixed(1) + ' ' + (cy + k * Math.sin(a + q)).toFixed(1) } return d + 'Z' }
export const Ico = {
  logo: I(<><circle cx="7" cy="17" r="3.4" /><circle cx="18" cy="17" r="3.4" /><path d="M3 11.5h18v2H3zM12 11.5 16.5 4" /><circle cx="17" cy="3.6" r="1.2" /></>),
  revolute: I(<><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r=".8" fill="currentColor" /><path d="M2 12h6M16 12h6" /></>),
  motor: I(<><circle cx="12" cy="12" r="3.2" /><path d="M20 12a8 8 0 1 1-2.6-5.9M20.4 3.4l-.6 4-4-.5" /></>),
  weld: I(<><path d="M3 9h10v6H3zM11 9h10v6H11z" /><path d="m9.5 7 5 10M14.5 7l-5 10" /></>),
  prismatic: I(<><path d="M2 8h20M2 16h20M9 9.5h6v5H9zM5 12H2.5M19 12h2.5" /></>),
  wheel: I(<><circle cx="12" cy="17" r="4.4" /><path d="M12 17v-4l-2.5-1 5-2-5-2 5-2L12 5V2M7 2h10" /></>),
  spring: I(<path d="M2 12h3l1.5-5 3 10 3-10 3 10 3-10L20 12h2" />),
  rope: I(<><path d="M3 5c2 13 16 13 18 0" /><circle cx="3" cy="4" r="1.5" /><circle cx="21" cy="4" r="1.5" /></>),
  chain: I(<><rect x="1.5" y="9.5" width="8.5" height="5" rx="2.5" /><rect x="14" y="9.5" width="8.5" height="5" rx="2.5" /><path d="M7.5 12h9" /></>),
  pulley: I(<><circle cx="12" cy="7" r="4.5" /><circle cx="12" cy="7" r=".8" fill="currentColor" /><path d="M7.5 7v10M16.5 7v6M5 17h5v4H5zM14.5 13h4v4h-4z" /></>),
  hydraulic: I(<><path d="M2 8.5h11v7H2zM13 12h8M7 8.5v7" /><circle cx="21.5" cy="12" r="1" /></>),
  gear: I(<><path d={g(12, 12, 7, 9)} /><circle cx="12" cy="12" r="2.4" /></>),
  rack: I(<path d="M2 20h20v-6l-1.5-4h-2L17 14h-2l-1.5-4h-2L10 14H8l-1.500-4h-2L3 14H2z" />),
  gearlink: I(<><path d={g(7, 9, 3.6, 7)} /><path d={g(17, 15, 3.6, 7)} /></>),
  belt: I(<><circle cx="6.500" cy="12" r="4" /><circle cx="18.500" cy="12" r="2.500" /><path d="m7 8 11.800 1.500M7 16l11.800-1.500" /></>),
  cardan: I(<><path d="M2 8v8M2 12h6M22 5v7M22 8.500 16 11" /><path d="M8 8.500v7l8-1.500V8z" /></>),
  poly: I(<path d="m4 9 8-6 8 5-2 12-11 1z" />),
  smart: I(<><path d="M4 19 14.500 8.500l2 2L6 21H4z" /><path d="M18 3v4M16 5h4M8 4v3M6.500 5.500h3" /></>),
  fluid: I(<><path d="M4 4v16h16V4" /><path d="M4 11c2.700-2 5.300 2 8 0s5.300 2 8 0" /></>),
  emitter: I(<><path d="M3 5h8v5H8v3H4v-3H3zM11 7h4a2 2 0 0 1 2 2v2" /><path d="M17 14c1.500 2 2 2.800 2 3.800a2 2 0 0 1-4 0c0-1 .5-1.800 2-3.800z" /></>),
  drain: I(<><path d="M3 6h18l-6 8v6l-6-2v-4z" /></>),
  line: I(<path d="m4 18 14-14 2.500 2.500-14 14z" />),
}
