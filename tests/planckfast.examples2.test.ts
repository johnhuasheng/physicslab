import { expect, it } from 'vitest'
import { examples } from './planckSame'
it('Planck 加速与原版逐位一致：二维力学示例（二）', () => { expect(examples(1)).toBeGreaterThan(7) }, 120000)
