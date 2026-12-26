/** 三维逻辑节点定义，界面与物理线程共用。信号源与逻辑运算直接取自二维定义 */
import { NODE_TYPES, type NodeType, type Param } from '../../core/logic/nodes'
import type { LogicDoc } from '../../core/model'
import { MATS, type Doc3 } from './kin3'
const n = (k: string, label: string, unit = '', step = 0.1): Param => ({ k, label, type: 'num', unit, step }), B: Param = { k: 'body', label: '物体', type: 'body' }, J: Param = { k: 'joint', label: '关节', type: 'joint' }, dir: Param = { k: 'dir', label: '方向（随物体）', type: 'select', opts: ['+X', '-X', '+Y', '-Y', '+Z', '-Z'] }, at = [n('lx', '安装点 x', 'm'), n('ly', '安装点 y', 'm'), n('lz', '安装点 z', 'm')], filter: Param = { k: 'filter', label: '只响应名称或材料', type: 'text' }
const S = (name: string, outs: string[], params: Param[], help: string, def = {}): NodeType => ({ name, cat: '传感器', ins: [], outs, def, params, help }), X = (name: string, ins: string[], outs: string[], params: Param[], help: string, def = {}): NodeType => ({ name, cat: '执行器', ins, outs, def, params, help }), pick = (...k: string[]) => Object.fromEntries(k.map(i => [i, NODE_TYPES[i]]))
export const LOGIC3: Record<string, NodeType> = {
  pos: S('位置传感器', ['x', 'y', 'z'], [B], '输出物体位置（米），y 轴向上'),
  vel: S('速度传感器', ['vx', 'vy', 'vz', '|v|', '前向'], [B], '速度分量与速率（m/s）。“前向”是沿物体自身 x 轴水平方向的速度，转弯后仍然有效'),
  tilt: S('姿态传感器', ['俯仰°', '侧倾°', '偏航°'], [B], '俯仰为绕 z 轴，前端抬起为正；侧倾绕 x 轴；偏航绕 y 轴，俯视逆时针为正'),
  gyro: S('陀螺仪', ['俯仰率', '侧倾率', '偏航率'], [B], '绕物体自身三轴的角速度（°/s）'),
  jangle: S('关节编码器', ['角度', '转速'], [J], '转动关节输出角度(°)与转速(rpm)，滑动关节输出位移(m)与速度(m/s)'),
  range: S('距离传感器', ['d', '命中'], [B, ...at, dir, n('max', '量程', 'm'), filter], '从安装点射出测距射线，忽略自身与同组零件。填写名称或材料后，“命中”只响应符合的物体', { lx: 0, ly: 0, lz: 0, dir: '+X', max: 5, filter: '' }),
  touch: S('碰撞传感器', ['接触'], [B, { k: 'other', label: '仅与此物体', type: 'body' }], '与地面或其他物体有接触时输出 1'),
  force: S('压力传感器', ['N', '接触'], [B], '物体所受接触法向合力（牛），不含摩擦'),
  jforce: S('关节测力计', ['F'], [J], '关节约束力（牛），由牛顿第二定律反求，接触摩擦未计入'),
  zone: S('区域传感器', ['有', '数量'], [n('x', '中心 x', 'm'), n('y', '中心 y', 'm'), n('z', '中心 z', 'm'), n('w', '长 x', 'm'), n('h', '高 y', 'm'), n('d', '宽 z', 'm'), filter], '统计中心位于长方体区域内的活动物体', { x: 0, y: 0.5, z: 0, w: 1, h: 1, d: 1, filter: '' }),
  ...pick('const', 'slider', 'button'),
  key: { ...NODE_TYPES.key, def: { key: 'w' }, params: [{ k: 'key', label: '按键', type: 'select', opts: ['w', 's', 'a', 'd', 'q', 'e', '空格'] }], help: '按住时输出 1。方向键等同于 W、A、S、D' },
  ...pick('wave', 'seq', 'time', 'and', 'or', 'not', 'xor', 'cmp', 'timer', 'counter', 'latch', 'pid', 'math', 'mix'),
  motor: X('电机驱动', ['给定', '使能'], [], [J, { k: 'mode', label: '模式', type: 'select', opts: ['speed', 'pos', 'torque'] }, n('gain', '增益')], '转动关节：speed 为 rpm，pos 为角度°，torque 为 N·m。滑动关节：m/s、m、N。绕关节轴右手方向为正，输出不超过关节的最大扭矩。使能为 0 时关节自由', { mode: 'speed', gain: 1 }),
  thrust: X('推进器', ['推力'], [], [B, n('F', '最大推力', 'N', 10), dir, ...at], '在安装点施加随物体转动的推力，推力等于输入乘最大推力', { F: 100, dir: '+Y', lx: 0, ly: 0, lz: 0 }),
  magnet: X('电磁铁', ['通电'], ['吸住'], [B, n('range', '作用距离', 'm', 0.01)], '通电时吸住作用距离内最近的钢铁物体，断电释放（近似模型，不计吸力上限）', { range: 0.3 }),
  release: X('分离器', ['断开'], [], [J], '输入为 1 时断开关节，重置后恢复'),
  spawner: X('物料发生器', ['触发'], ['数'], [n('x', 'x', 'm'), n('y', 'y', 'm'), n('z', 'z', 'm'), { k: 'shape', label: '形状', type: 'select', opts: ['长方体', '球', '圆柱'] }, n('size', '尺寸', 'm', 0.05), { k: 'mat', label: '材料', type: 'select', opts: Object.values(MATS).map(m => m.n) }, n('max', '上限', '', 1)], '上升沿时生成一个物料', { x: 0, y: 3, z: 0, shape: '长方体', size: 0.3, mat: '木材', max: 50 }),
  ...pick('scope'),
}
/** 身体按参数重建后零件编号会变，按名称把逻辑节点重新指到对应零件 */
export function relink(lg: LogicDoc | undefined, a: Doc3, b: Doc3): LogicDoc | undefined { if (!lg) return lg; const mp = (id: string, A: { id: string; name?: string }[], C: { id: string; name?: string }[]) => { const m = A.find(q => q.id === id)?.name; return (m && C.find(q => q.name === m)?.id) || id }; return { ...lg, nodes: lg.nodes.map(q => { const p = { ...q.p }; for (const k of ['body', 'other']) if (p[k]) p[k] = mp(p[k], a.bodies, b.bodies); if (p.joint) p.joint = mp(p.joint, a.joints, b.joints); return { ...q, p } }) } }
