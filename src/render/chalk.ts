/** 黑板主题的粉笔质感。颗粒贴图的颜色与板面完全一致：盖在板面上看不出来，盖在线条上就露出粉笔的断续。 */
export const BOARD = '#22372e'
const noise = (n: number, seed: number) => { let s = seed; const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) { s = (s * 16807) % 2147483647; a[i] = s / 2147483647 } return a }
/** n×n 的可平铺值噪声，格子数为 c */
function smooth(n: number, c: number, seed: number) {
  const g = noise(c, seed), o = new Float32Array(n * n), f = (t: number) => t * t * (3 - 2 * t)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * c, v = y / n * c, i = u | 0, j = v | 0, p = f(u - i), q = f(v - j), I = (i + 1) % c, J = (j + 1) % c; o[y * n + x] = (g[j * c + i] * (1 - p) + g[j * c + I] * p) * (1 - q) + (g[J * c + i] * (1 - p) + g[J * c + I] * p) * q }
  return o
}
const make = (n: number, rgb: [number, number, number], alpha: (i: number) => number) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d')!, I = g.createImageData(n, n); for (let i = 0; i < n * n; i++) { I.data[4 * i] = rgb[0]; I.data[4 * i + 1] = rgb[1]; I.data[4 * i + 2] = rgb[2]; I.data[4 * i + 3] = 255 * Math.max(0, Math.min(1, alpha(i))) } g.putImageData(I, 0, 0); return c }
let gr: HTMLCanvasElement | null = null, sm: HTMLCanvasElement | null = null
/** 粉笔颗粒，512 像素对应屏幕 256 px */
export function grain() { if (gr) return gr; const n = 512, a = smooth(n, 256, 11), b = smooth(n, 72, 23), v = parseInt(BOARD.slice(1), 16); return gr = make(n, [v >> 16, (v >> 8) & 255, v & 255], i => { const q = a[i] * 0.68 + b[i] * 0.32; return (q - 0.5) * 3.2 * 0.8 }) }
/** 没擦干净的粉笔灰：一道道黑板擦的宽痕，512 px 平铺 */
export function smudge() {
  if (sm) return sm; const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d')!; let s = 77; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
  for (let i = 0; i < 34; i++) {
    const x = R() * n, y = R() * n, a = -0.5 + R() * 0.7, L = 90 + R() * 130, w = 22 + R() * 34, k = 0.02 + R() * 0.035
    for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { g.setTransform(L * Math.cos(a), L * Math.sin(a), -w * Math.sin(a), w * Math.cos(a), x + dx, y + dy); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(226,236,226,${k})`); q.addColorStop(0.55, `rgba(226,236,226,${k * 0.6})`); q.addColorStop(1, 'rgba(226,236,226,0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2) }
  }
  return sm = c
}
let pat: CanvasPattern | null = null
/** 给 Canvas 2D 已画出的内容加粉笔颗粒。ox、oy 为世界原点的屏幕位置，颗粒随画面平移 */
export function chalk2d(g: CanvasRenderingContext2D, w: number, h: number, r: number, ox: number, oy: number, k = 1) {
  pat ??= g.createPattern(grain(), 'repeat'); if (!pat) return
  const X = ox % 256, Y = oy % 256; g.save(); g.setTransform(r / 2, 0, 0, r / 2, X * r, Y * r); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = k; g.fillStyle = pat; g.fillRect(-2 * X, -2 * Y, 2 * w, 2 * h); g.restore()
}
