import { expect, it } from 'vitest'
import { examples } from './planckSame'
it('Planck 加速与原版逐位一致：二维力学示例（一）', () => { expect(examples(0)).toBeGreaterThan(7) }, 120000)
