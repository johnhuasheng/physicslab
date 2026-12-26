/** 材料库。密度取常见工程近似值；toughness 为“简化破坏模型”的单位面积断裂能阈值，不可用于真实结构安全计算。 */
export interface Material {
  id: string; name: string
  density: number; friction: number; restitution: number
  /** J/m²，Infinity 用 0 表示不破碎 */
  toughness: number
  color: string
  texture: 'wood' | 'metal' | 'rubber' | 'plastic' | 'glass' | 'stone' | 'ice' | 'foam' | 'concrete'
  sound: { freq: number; decay: number; noise: number; partials: number[] }
  magnetic?: boolean
  custom?: boolean
}
const m = (id: string, name: string, density: number, friction: number, restitution: number, toughness: number, color: string,
  texture: Material['texture'], sound: Material['sound'], magnetic = false): Material =>
  ({ id, name, density, friction, restitution, toughness, color, texture, sound, magnetic })

export const BUILTIN_MATERIALS: Material[] = [
  m('wood', '木材', 650, 0.45, 0.3, 25000, '#c99a5b', 'wood', { freq: 240, decay: 0.09, noise: 0.35, partials: [1, 2.6] }),
  m('steel', '钢铁', 7850, 0.4, 0.35, 0, '#8b98a5', 'metal', { freq: 880, decay: 0.5, noise: 0.05, partials: [1, 2.76, 5.4] }, true),
  m('aluminum', '铝合金', 2700, 0.35, 0.3, 0, '#c3cbd2', 'metal', { freq: 1250, decay: 0.32, noise: 0.05, partials: [1, 2.76] }),
  m('rubber', '橡胶', 1150, 1.0, 0.75, 0, '#3f4247', 'rubber', { freq: 90, decay: 0.07, noise: 0.15, partials: [1] }),
  m('plastic', '塑料', 1050, 0.35, 0.45, 40000, '#e0685a', 'plastic', { freq: 520, decay: 0.06, noise: 0.25, partials: [1, 2.1] }),
  m('glass', '玻璃', 2500, 0.25, 0.2, 900, '#9fd4d6', 'glass', { freq: 2100, decay: 0.35, noise: 0.05, partials: [1, 2.3, 4.2] }),
  m('stone', '石头', 2600, 0.6, 0.15, 18000, '#8f8a80', 'stone', { freq: 170, decay: 0.05, noise: 0.7, partials: [1, 1.7] }),
  m('ice', '冰', 917, 0.03, 0.15, 2200, '#c4e4f2', 'ice', { freq: 1500, decay: 0.1, noise: 0.3, partials: [1, 2.5] }),
  m('foam', '泡沫', 40, 0.6, 0.25, 0, '#f0e3b2', 'foam', { freq: 110, decay: 0.03, noise: 0.6, partials: [1] }),
  m('concrete', '混凝土', 2400, 0.7, 0.1, 12000, '#a9a9a4', 'concrete', { freq: 130, decay: 0.05, noise: 0.8, partials: [1] }),
]
const custom = new Map<string, Material>()
export const allMaterials = () => [...BUILTIN_MATERIALS, ...custom.values()]
export const material = (id: string): Material => BUILTIN_MATERIALS.find(x => x.id === id) ?? custom.get(id) ?? BUILTIN_MATERIALS[0]
export function registerMaterial(x: Material) { custom.set(x.id, { ...x, custom: true }) }
export function removeMaterial(id: string) { custom.delete(id) }
export const customMaterials = () => [...custom.values()]
