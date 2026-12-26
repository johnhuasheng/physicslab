import { describe, it } from 'vitest'
import { emptyScene } from '../src/core/model'
import { body, pile, rand, same } from './planckSame'
describe('Planck 加速与原版逐位一致', () => {
  it('混乱坍塌的堆叠', () => { const r = rand(5); same(pile(Array.from({ length: 160 }, (_, i) => body('b' + i, -2 + r() * 4, 0.5 + i * 0.12, { a: r() * 6, w: r() * 8 - 4, shape: i % 3 ? { kind: 'box', w: 0.2 + r() * 0.3, h: 0.3 } : { kind: 'circle', r: 0.15 + r() * 0.1 } }))), 500) }, 60000)
  it('高速子弹击穿与破碎', () => { same({ ...emptyScene(), bodies: [...Array.from({ length: 40 }, (_, i) => body('b' + i, 4 + (i % 4) * 0.41, 0.2 + Math.floor(i / 4) * 0.41, { material: 'glass', breakable: true })), ...[0, 1, 2].map(i => body('s' + i, -8 - i * 3, 1 + i * 0.7, { vx: 90, density: 7800, shape: { kind: 'circle', r: 0.12 } }))] }, 240) }, 60000)
  it('接触会睡眠后再被唤醒', () => { same({ ...emptyScene(), bodies: [...Array.from({ length: 12 }, (_, i) => body('b' + i, i * 0.6, 0.2)), body('late', 3, 30)] }, 500) }, 60000)
})
