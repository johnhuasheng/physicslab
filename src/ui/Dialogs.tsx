import { Bench } from './Bench'
import { useEffect, useRef, useState } from 'react'
import { FileImage, FileJson, FileSpreadsheet, FileText, Film, Trash2, Clapperboard, Table } from 'lucide-react'
import { useLab } from '../state/store'
import { Dialog } from './bits'
import { exportCSV, exportGIF, exportJSON, exportPDF, exportPNG, exportSVG, exportXLSX, recording, toggleVideo } from '../io/export'
import { absorbMaterials, del, listSaves, saveScene, type Save } from '../io/storage'
import { stage } from '../render/stage'
import { uid } from '../core/model'
import { ExampleCard, LibraryDlg, wide } from './Library'
import { ChallengeCard, ChallengesDlg } from './Challenges'

export function ExportMenu() { return <><button onClick={exportPNG}><FileImage size={16} />图片 PNG</button><button onClick={exportSVG}><FileImage size={16} />矢量图 SVG</button><button onClick={exportCSV}><Table size={16} />数据 CSV</button><button onClick={exportXLSX}><FileSpreadsheet size={16} />数据 Excel</button><button onClick={() => exportPDF()}><FileText size={16} />实验报告 PDF</button><button onClick={exportJSON}><FileJson size={16} />场景文件 JSON</button><button onClick={toggleVideo}><Film size={16} />{recording() ? '停止录像' : '开始录像'}</button><button onClick={() => exportGIF()}><Clapperboard size={16} />GIF 动画（4 秒）</button></> }
export function Dialogs() {
  const d = useLab(s => s.dialog), close = () => useLab.setState({ dialog: null })
  if (d === 'save') return <SaveDlg close={close} />; if (d === 'open') return <OpenDlg close={close} />; if (d === 'help') return <Help close={close} />; if (d === 'bench') return <Bench close={close} />; if (d === 'library') return <LibraryDlg close={close} />; if (d === 'challenges') return <ChallengesDlg close={close} />; return null
}
function SaveDlg({ close }: { close: () => void }) {
  const [n, setN] = useState(useLab.getState().doc.name); const go = async () => { const s = useLab.getState(), doc = { ...s.doc, name: n.trim() || '未命名场景', view: stage.current?.view }; useLab.setState({ doc }); await saveScene(uid('s'), doc); s.say('已保存到本机'); close() }
  return <Dialog title="保存场景" small onClose={close}><input type="text" aria-label="场景名称" autoFocus value={n} onChange={e => setN(e.target.value)} onKeyDown={e => e.key === 'Enter' && go()} /><p className="note">保存在本机浏览器数据库中，离线可用。要换电脑或分享，请导出场景文件。</p><div className="btns"><button className="btn p" onClick={go}>保存到本机</button><button className="btn" onClick={() => { useLab.setState({ doc: { ...useLab.getState().doc, name: n } }); void exportJSON() }}>导出场景文件</button></div></Dialog>
}
function OpenDlg({ close }: { close: () => void }) {
  const [l, setL] = useState<Save[] | null>(null), f = useRef<HTMLInputElement>(null); const ref = () => listSaves().then(setL); useEffect(() => { void ref() }, [])
  const load = (raw: any) => { try { absorbMaterials(raw); useLab.getState().loadDoc(raw); useLab.setState({ example: null, challenge: null }); if (raw.view) stage.current!.view = { ...raw.view }; else stage.current?.fit(); close() } catch (e) { useLab.getState().say((e as Error).message, true) } }
  return <Dialog title="打开场景" small onClose={close}><div className="btns" style={{ marginTop: 0 }}><button className="btn p" onClick={() => f.current!.click()}>从文件导入</button><input ref={f} type="file" accept=".json,application/json" hidden onChange={async e => { const x = e.target.files?.[0]; if (!x) return; try { load(JSON.parse(await x.text())) } catch { useLab.getState().say('文件不是有效的 JSON', true) } }} /></div>
    <table className="tbl" style={{ marginTop: 10 }}><tbody>{l?.map(s => <tr key={s.id}><td><button style={{ fontWeight: 500 }} onClick={() => load(s.doc)}>{s.auto ? `自动保存：${s.name}` : s.name}</button></td><td>{new Date(s.at).toLocaleString('zh-CN')}</td><td><button className="ib" title="删除存档" onClick={() => del('saves', s.id).then(ref)}><Trash2 size={15} /></button></td></tr>)}</tbody></table>{l && !l.length && <p className="note">还没有存档。</p>}</Dialog>
}
export function InfoCard() { const r = useLab(s => s.rightOpen); return wide() && r ? null : <><ExampleCard /><ChallengeCard /></> }
function Help({ close }: { close: () => void }) {
  return <Dialog title="操作教程" onClose={close}><h3>五分钟造一辆车</h3><ol><li>选“自由手绘”，画两个圆当车轮，再画一个横跨两轮的矩形当车身。</li><li>选“电机”，点一下车轮中心。车轮与车身重叠时会自动连接；不重叠时，从车轮中心拖到车身。</li><li>另一个车轮用同样方法装电机，或用“转动关节”。</li><li>点“运行”。车轮转动、摩擦推动车身前进，都由物理引擎计算。</li><li>点“重置”回到初始状态继续修改。</li></ol>
    <h3>画布</h3><p>滚轮缩放，中键、右键或按住空格拖动平移；触摸屏用双指缩放和平移。Home 键显示全部内容。</p><p>选择工具下，拖动物体会带着整个相连的装配体移动；按住 Alt 只移动选中的部件并保持连接。拖上方圆点旋转，拖右下角方块缩放。运行时拖动物体相当于用弹簧拉它。</p>
    <h3>快捷键</h3><table className="tbl"><tbody>{[['Enter', '运行或暂停'], ['.', '单步'], ['0', '重置'], ['Ctrl+Z / Ctrl+Y', '撤销 / 重做'], ['Ctrl+C / X / V / D', '复制 / 剪切 / 粘贴 / 原地复制'], ['Ctrl+G / Ctrl+Shift+G', '组合 / 解组'], ['Ctrl+A', '全选'], ['Delete', '删除'], ['方向键', '微移选中物体'], ['V H B C R P L', '选择、平移、手绘、圆、矩形、多边形、杆'], ['J M W S G', '关节、电机、固定、弹簧、齿轮'], ['F T E', '液体、测量、橡皮']].map(([k, v]) => <tr key={k}><td><kbd>{k}</kbd></td><td>{v}</td></tr>)}</tbody></table>
    <h3>其他实验室</h3><p><b>光学、电磁</b>：从下拉框选实验，拖动元件，在右侧改参数并读取测量值。</p><p><b>进化</b>：选身体和目标后开始训练，进度保存在本机，可随时暂停和继续。</p><p><b>3D</b>：拖动空白处转动视角，点击选中物体，Shift 再点一个后可用关节连接。G 移动，R 旋转。车辆用方向键或 WASD 驾驶，空格刹车，触摸屏用左下角按钮。相机选“自由飞行”后用 WASD 与 Q、E 移动。点工具栏的“逻辑”可以用传感器、PID 和电机节点编写控制，先试“两轮自平衡车”和“自动升降台”。</p>
    <h3>手势</h3><p>点顶部手掌图标并开启摄像头。食指移动与绘制，捏合抓取，双手张开或捏合可缩放旋转，握拳保持为运行或暂停，三指保持切换工具。图像只在本机处理。</p>
    <h3>本机性能</h3><p>可实测这台电脑能实时运行多少物体与流体粒子。</p><div className="btns"><button className="btn" onClick={() => useLab.setState({ dialog: 'bench' })}>打开性能测试</button></div>
    <h3>使用界限</h3><p className="note">断裂与破碎是简化破坏模型，不能作为真实结构安全计算依据。</p></Dialog>
}
