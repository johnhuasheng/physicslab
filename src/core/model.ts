/** 场景文档模型：纯 JSON 数据，是编辑器、物理核心、存档三方共享的唯一契约。单位均为 SI（米、千克、秒、弧度）。 */
export interface P { x: number; y: number }

export type Shape =
  | { kind: 'circle'; r: number }
  | { kind: 'box'; w: number; h: number }
  | { kind: 'ellipse'; rx: number; ry: number }
  /** 局部坐标、原点为形心，逆时针；允许凹多边形 */
  | { kind: 'poly'; pts: P[] }
  /** 开放曲线，按 thick 厚度生成碰撞体 */
  | { kind: 'path'; pts: P[]; thick: number }
  | { kind: 'gear'; module: number; teeth: number; pressure: number; contact: boolean }
  | { kind: 'rack'; module: number; teeth: number; pressure: number; contact: boolean }

export interface BodyDoc {
  id: string
  name: string
  shape: Shape
  x: number; y: number; a: number
  vx: number; vy: number; w: number
  material: string
  /** 体密度 kg/m³ */
  density: number
  friction: number
  restitution: number
  /** 空气阻力系数 Cd */
  drag: number
  fixed: boolean
  collide: boolean
  layer: string
  group?: string
  color?: string
  /** 启用简化破坏模型 */
  breakable?: boolean
  /** 断裂能阈值 J/m²（简化） */
  toughness?: number
  /** 传送带表面速度 m/s */
  surface?: number
  /** 自身碰撞组：负数同组不碰撞 */
  cgroup?: number
  /** 固定转动 */
  noRotate?: boolean
}

export type JointType =
  | 'weld' | 'revolute' | 'prismatic' | 'wheel' | 'spring' | 'rope'
  | 'pulley' | 'hydraulic' | 'gear' | 'belt' | 'cardan'

export interface JointDoc {
  id: string
  type: JointType
  /** 基体；null 表示固定在背景上 */
  a: string | null
  b: string
  /** a 的局部锚点（a 为 null 时即世界坐标） */
  la: P
  lb: P
  /** 建立约束时 b 相对 a 的角度 */
  ref: number
  collide?: boolean
  /** 滑动 / 悬挂方向（a 的局部坐标） */
  axis?: P
  /** 角度或位移限位 */
  limit?: { on: boolean; lo: number; hi: number }
  /** 电机。speed 单位：转动为 rpm，滑动为 m/s；dir=1 顺时针 */
  motor?: { on: boolean; speed: number; torque: number; dir: 1 | -1; accel: number }
  /** 轴承摩擦力矩 N·m */
  bearing?: number
  /** 弹簧：刚度 N/m、阻尼 N·s/m、原长 m */
  k?: number; c?: number; rest?: number
  /** 绳长 */
  len?: number
  /** 滑轮：两个定滑轮的世界坐标与传动比 */
  ga?: P; gb?: P; ratio?: number
  /** 液压缸：最小、最大长度，速度 m/s，最大推力 N，目标 0..1 */
  cyl?: { lo: number; hi: number; speed: number; force: number; target: number }
  /** 齿轮 / 皮带 / 万向：联接的两个转动（或滑动）关节 */
  j1?: string; j2?: string
  /** 皮带打滑力矩 */
  slip?: number
  /** 万向节轴夹角（弧度） */
  beta?: number
  /** 可断裂：最大拉力 N 与最大力矩 N·m */
  breakable?: boolean; maxForce?: number; maxTorque?: number
}

export interface FluidDef { id: string; name: string; density: number; viscosity: number; color: string }
export interface FluidBlock { id: string; fluid: string; x: number; y: number; w: number; h: number }
export interface Emitter { id: string; fluid: string; x: number; y: number; a: number; speed: number; rate: number; width: number; on: boolean }
export interface Drain { id: string; x: number; y: number; w: number; h: number; on: boolean }
export interface FluidDoc {
  radius: number
  max: number
  quality: 'fast' | 'fine'
  defs: FluidDef[]
  blocks: FluidBlock[]
  emitters: Emitter[]
  drains: Drain[]
}

export interface LogicNode { id: string; type: string; x: number; y: number; p: Record<string, any> }
export interface Wire { id: string; from: string; fp: number; to: string; tp: number }
export interface LogicDoc { nodes: LogicNode[]; wires: Wire[] }

export interface Layer { id: string; name: string; visible: boolean; locked: boolean; isolated: boolean }

export interface Settings {
  gravity: number
  gravityAngle: number
  airDensity: number
  frictionScale: number
  hz: number
  velIter: number
  posIter: number
  timeScale: number
  ground: boolean
  /** 场景厚度（米），用于把二维面积换算为质量 */
  depth: number
  destruct: boolean
}

export interface SceneDoc {
  version: 1
  name: string
  settings: Settings
  layers: Layer[]
  bodies: BodyDoc[]
  joints: JointDoc[]
  fluid: FluidDoc
  logic: LogicDoc
  view?: { x: number; y: number; zoom: number }
}

let seq = 0
export const uid = (p = 'b') => p + (++seq).toString(36) + Math.floor(Math.random() * 1679616).toString(36)

export const DEFAULT_SETTINGS: Settings = {
  gravity: 9.81, gravityAngle: -90, airDensity: 1.225, frictionScale: 1,
  hz: 120, velIter: 10, posIter: 4, timeScale: 1, ground: true, depth: 0.1, destruct: true,
}
export const DEFAULT_FLUIDS: FluidDef[] = [
  { id: 'water', name: '水', density: 1000, viscosity: 0.02, color: '#2f8fd8' },
  { id: 'honey', name: '高黏度液体', density: 1400, viscosity: 0.6, color: '#d9962a' },
  { id: 'oil', name: '轻油', density: 700, viscosity: 0.08, color: '#b8a83a' },
]

export function emptyScene(name = '未命名场景'): SceneDoc {
  return {
    version: 1, name, settings: { ...DEFAULT_SETTINGS },
    layers: [{ id: 'L1', name: '主图层', visible: true, locked: false, isolated: false }],
    bodies: [], joints: [],
    fluid: { radius: 0.05, max: 4000, quality: 'fast', defs: DEFAULT_FLUIDS.map(d => ({ ...d })), blocks: [], emitters: [], drains: [] },
    logic: { nodes: [], wires: [] },
  }
}

/** 载入外部 JSON 时补齐缺省字段并剔除无效引用 */
export function normalizeScene(raw: any): SceneDoc {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.bodies)) throw new Error('不是有效的 PhysicsLab 场景文件')
  const e = emptyScene(String(raw.name ?? '导入的场景'))
  const s: SceneDoc = {
    ...e, ...raw, version: 1,
    settings: { ...e.settings, ...raw.settings },
    layers: raw.layers?.length ? raw.layers : e.layers,
    fluid: { ...e.fluid, ...raw.fluid },
    logic: { nodes: raw.logic?.nodes ?? [], wires: raw.logic?.wires ?? [] },
    joints: raw.joints ?? [],
  }
  const num = (v: any) => typeof v === 'number' && Number.isFinite(v)
  s.bodies = s.bodies.filter(b => b?.id && b.shape && num(b.x) && num(b.y) && num(b.a))
  const ids = new Set(s.bodies.map(b => b.id))
  s.joints = s.joints.filter(j => j?.id && ids.has(j.b) && (j.a === null || ids.has(j.a)))
  const jids = new Set(s.joints.map(j => j.id))
  s.joints = s.joints.filter(j => !['gear', 'belt', 'cardan'].includes(j.type) || (jids.has(j.j1!) && jids.has(j.j2!)))
  return s
}

export const GRAVITIES = [
  { name: '地球', g: 9.81, air: 1.225 },
  { name: '月球', g: 1.62, air: 0 },
  { name: '火星', g: 3.72, air: 0.02 },
  { name: '零重力', g: 0, air: 0 },
]
export const JOINT_NAMES: Record<JointType, string> = {
  weld: '固定连接', revolute: '转动关节', prismatic: '滑动关节', wheel: '悬挂轮轴', spring: '弹簧阻尼器', rope: '绳索',
  pulley: '滑轮组', hydraulic: '液压缸', gear: '齿轮啮合', belt: '皮带传动', cardan: '万向连接',
}
