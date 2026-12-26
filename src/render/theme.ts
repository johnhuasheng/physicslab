import type { Theme } from '../state/store'
import { BOARD } from './chalk'
export const isDark = (t: string) => t === 'dark' || t === 'board'
export interface Pal { bg: number; bgCss: string; gridA: number; gridB: number; aA: number; aB: number; axis: number; ink: number; accent: number; sel: number; ground: number; groundLine: number; joint: number; vel: number; acc: number; force: number; trail: number; warn: number; rulerBg: string; rulerInk: string; shadow: boolean }
export const PAL: Record<Theme, Pal> = {
  paper: { bg: 0xf2f4ef, bgCss: '#f2f4ef', gridA: 0x9db9b4, gridB: 0x6f9a95, aA: 0.32, aB: 0.5, axis: 0x4b7d79, ink: 0x22313a, accent: 0xd1432f, sel: 0xd1432f, ground: 0xdfe4da, groundLine: 0x22313a, joint: 0x22313a, vel: 0x1e7fb8, acc: 0xc0501f, force: 0x8a2f9e, trail: 0xd1432f, warn: 0xd1432f, rulerBg: '#e7ebe3', rulerInk: '#4c5f62', shadow: false },
  dark: { bg: 0x16181a, bgCss: '#16181a', gridA: 0xffffff, gridB: 0xffffff, aA: 0.035, aB: 0.08, axis: 0x7d8a86, ink: 0xd9dedb, accent: 0xb9e34b, sel: 0xb9e34b, ground: 0x1f2326, groundLine: 0x69736f, joint: 0xe7ebe8, vel: 0x57b8ff, acc: 0xff9a5c, force: 0xd68cff, trail: 0xb9e34b, warn: 0xff6b57, rulerBg: '#1d2023', rulerInk: '#8d9793', shadow: false },
  board: { bg: 0x22372e, bgCss: BOARD, gridA: 0xdfeadf, gridB: 0xdfeadf, aA: 0.05, aB: 0.13, axis: 0xdfeadf, ink: 0xf1f2e8, accent: 0xffd75e, sel: 0xffd75e, ground: 0x1b2d25, groundLine: 0xf1f2e8, joint: 0xf1f2e8, vel: 0x8fd0ff, acc: 0xffab7a, force: 0xe3a8ff, trail: 0xff9db0, warn: 0xff8d7a, rulerBg: '#1c2f27', rulerInk: '#b3c5b8', shadow: false },
  real: { bg: 0xa9b3ae, bgCss: '#a9b3ae', gridA: 0x4d5b56, gridB: 0x3b4843, aA: 0.1, aB: 0.2, axis: 0x33413c, ink: 0x1d2422, accent: 0xe0561f, sel: 0xf4f7f5, ground: 0x59625e, groundLine: 0x2a312e, joint: 0x23292a, vel: 0x0b5fa8, acc: 0xb03b0a, force: 0x6b1f86, trail: 0xe0561f, warn: 0xc22a12, rulerBg: '#8f9a95', rulerInk: '#27302d', shadow: true },
}
