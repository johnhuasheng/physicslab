/** 程序化材质纹理。全部在本地生成，无外部图片。 */
import { Texture } from 'pixi.js'
import type { Material } from '../core/materials'
import { BOARD } from './chalk'
import type { Theme } from '../state/store'

export const TEX = 256 // 每米像素
const cache = new Map<string, Texture>()
let seed = 1
const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255] }
export const mixc = (h: string, t: string, k: number) => { const a = rgb(h), b = rgb(t); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('') }

function paint(g: CanvasRenderingContext2D, m: Material, color: string, theme: Theme) {
  const S = TEX; seed = 1234 + m.id.length * 77
  const wrap = (f: (dx: number, dy: number) => void) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) f(dx, dy) }
  if (theme === 'dark') { g.fillStyle = mixc(color, '#16181a', 0.62); g.fillRect(0, 0, S, S); return }
  const board = theme === 'board', paper = theme === 'paper' || board // 黑板与绘图纸都用线条表示材料
  g.fillStyle = board ? mixc(color, BOARD, 0.8) : paper ? mixc(color, '#fbfbf6', 0.62) : color; g.fillRect(0, 0, S, S)
  const line = board ? mixc(color, '#ffffff', 0.5) : paper ? mixc(color, '#22313a', 0.45) : mixc(color, '#000000', 0.35), lite = mixc(color, '#ffffff', 0.5)
  g.globalAlpha = paper ? 0.42 : 0.5; g.strokeStyle = line; g.lineWidth = board ? 2.6 : paper ? 1.4 : 1.6
  if (board) { g.globalAlpha = 0.1; g.lineWidth = 20; for (let i = -S; i < S; i += 42.6667) { g.beginPath(); g.moveTo(i, S); g.lineTo(i + S, 0); g.stroke() } g.globalAlpha = 0.5; g.lineWidth = 2.6 } // 粉笔侧锋打底
  switch (m.texture) {
    case 'wood': for (let i = 0; i < 12; i++) { const y = (i + 0.5) * S / 12, a = 2 + R() * 4, p = R() * 6; g.globalAlpha = (paper ? 0.25 : 0.2) + R() * 0.25; g.beginPath(); for (let x = 0; x <= S; x += 8) g.lineTo(x, y + a * Math.sin(2 * Math.PI * x / S + p) + a * 0.4 * Math.sin(4 * Math.PI * x / S)); g.stroke() } break
    case 'metal': if (paper) { for (let i = -S; i < S; i += 32) { g.beginPath(); g.moveTo(i, S); g.lineTo(i + S, 0); g.stroke() } } else for (let y = 0; y < S; y += 1) { g.globalAlpha = R() * 0.16; g.strokeStyle = R() > 0.5 ? lite : line; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(S, y + 0.5); g.stroke() } break
    case 'rubber': for (let i = -S; i < S; i += 21.333) { g.globalAlpha = 0.28; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + S, S); g.moveTo(i + S, 0); g.lineTo(i, S); g.stroke() } break
    case 'glass': case 'ice': g.strokeStyle = m.texture === 'ice' ? '#ffffff' : lite; g.globalAlpha = 0.7; for (const [x, w] of [[40, 10], [64, 4], [180, 6]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x, S); g.lineTo(x + S, 0); g.moveTo(x - S, S); g.lineTo(x, 0); g.stroke() } break
    case 'stone': case 'concrete': case 'foam': for (let i = 0; i < (m.texture === 'foam' ? 70 : 150); i++) { const x = R() * S, y = R() * S, r = m.texture === 'foam' ? 3 + R() * 7 : 0.8 + R() * (m.texture === 'stone' ? 5 : 2.4); g.globalAlpha = 0.15 + R() * 0.3; g.fillStyle = R() > 0.5 ? line : lite; wrap((dx, dy) => { g.beginPath(); g.ellipse(x + dx, y + dy, r, r * (0.6 + R() * 0.4), 0, 0, 7); if (m.texture === 'foam') g.stroke(); else g.fill() }) } break
    case 'plastic': if (paper) for (let y = 8; y < S; y += 32) { g.globalAlpha = 0.2; g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke() } break
  }
  g.globalAlpha = 1
}
export function matTexture(m: Material, theme: Theme, color = m.color): Texture {
  const k = `${m.id}|${m.texture}|${color}|${theme}`; let t = cache.get(k); if (t) return t
  const c = document.createElement('canvas'); c.width = c.height = TEX; paint(c.getContext('2d')!, m, color, theme)
  t = Texture.from(c); t.source.addressMode = 'repeat'; t.source.autoGenerateMipmaps = true; t.source.updateMipmaps?.(); cache.set(k, t); return t
}
export function swatch(m: Material, theme: Theme): string { const c = document.createElement('canvas'); c.width = c.height = TEX; paint(c.getContext('2d')!, m, m.color, theme); return c.toDataURL() }
