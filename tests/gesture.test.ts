import { expect, it, describe } from 'vitest'
import { GCFG, Gestures, classify, synth, type Pose, type Sink } from '../src/labs/gesture/gesture'
const mk = (drawing = false) => { const ev: string[] = [], s: Sink = { size: () => ({ w: 1000, h: 800 }), move() { }, down: k => ev.push('down ' + k), up: () => ev.push('up'), toggleRun: () => ev.push('run'), nextTool: () => ev.push('tool'), pinch2: (z, a) => ev.push(`z${z.toFixed(2)} a${a.toFixed(2)}`), drawing: () => drawing }; let t = 1000; const g = new Gestures({ ...GCFG }, s); return { ev, g, play: (p: Pose | null, ms: number, x = 0.5, y = 0.5) => { for (let i = 0; i < ms / 33; i++) { t += 33; g.update(p ? [synth(p, x, y)] : [], 1, t) } }, two: (d: number, ms: number, p: Pose = 'pinch') => { for (let i = 0; i < ms / 33; i++) { t += 33; g.update([synth(p, 0.5 - d, 0.5), synth(p, 0.5 + d, 0.5)], 1, t) } } } }
describe('手势', () => {
  it('七种手形分类', () => { for (const p of ['point', 'two', 'three', 'pinch', 'open', 'fist'] as Pose[]) expect(classify(synth(p, 0.5, 0.5), 1, 0.3, false)).toBe(p) })
  it('捏合抓取，张开释放', () => { const m = mk(); m.play('open', 300); m.play('pinch', 400); m.play('open', 300); expect(m.ev).toEqual(['down grab', 'up']) })
  it('单帧误识别不触发', () => { const m = mk(); m.play('open', 300); m.play('pinch', 34); m.play('open', 200); m.play('fist', 34); m.play('open', 300); expect(m.ev).toEqual([]) })
  it('握拳保持只切换一次', () => { const m = mk(); m.play('fist', 2500); expect(m.ev).toEqual(['run']); m.play('open', 300); m.play('fist', 1000); expect(m.ev).toEqual(['run', 'run']) })
  it('三指切换工具', () => { const m = mk(); m.play('three', 1000); expect(m.ev).toEqual(['tool']) })
  it('食指停留后落笔，双指抬笔', () => { const m = mk(true); m.play('point', 800); expect(m.ev).toEqual(['down draw']); m.play('two', 300); expect(m.ev).toEqual(['down draw', 'up']) })
  it('手离开画面时自动松开', () => { const m = mk(); m.play('pinch', 300); m.play(null, 600); expect(m.ev).toEqual(['down grab', 'up']) })
  it('双手张开也能缩放，切换手形时不跳变', () => { const m = mk(); m.two(0.1, 300, 'open'); m.two(0.2, 600, 'open'); const f = () => m.ev.filter(e => e.startsWith('z')).map(e => parseFloat(e.slice(1))).reduce((a, b) => a * b, 1), z = f(); expect(z).toBeGreaterThan(1.3); m.two(0.2, 600, 'pinch'); expect(f() / z).toBeGreaterThan(0.9); expect(f() / z).toBeLessThan(1.15) })
  it('双手拉开时放大', () => { const m = mk(); m.two(0.1, 300); m.two(0.2, 600); const z = m.ev.filter(e => e.startsWith('z')).map(e => parseFloat(e.slice(1))).reduce((a, b) => a * b, 1); expect(z).toBeGreaterThan(1.3) })
})
