/** 碰撞音效：按材料参数实时合成，音量取决于真实碰撞冲量。 */
import { material } from '../core/materials'
import { sim } from '../state/sim'
import { useLab } from '../state/store'
let ac: AudioContext | null = null, last = 0, noise: AudioBuffer | null = null
export function initAudio() {
  const un = () => { try { ac ??= new AudioContext(); ac.resume() } catch { /* 无音频设备 */ } }; window.addEventListener('pointerdown', un, { passive: true })
  sim.events.push(e => {
    if (!ac || !useLab.getState().sound) return; if (e.type === 'hit') { hit(e.a, e.j); hit(e.b, e.j) } else if (e.type === 'shatter') { for (let i = 0; i < 4; i++) hit(e.parts[0]?.material ?? 'glass', 60, i * 0.03, 1 + Math.random() * 0.6) } else if (e.type === 'joint-break') hit('steel', 80, 0, 0.5)
  })
}
function hit(id: string, j: number, delay = 0, pitch = 1) {
  const a = ac!, t = a.currentTime + delay; if (id === 'ground' || (delay === 0 && t - last < 0.018)) return; last = t
  const s = material(id).sound, v = Math.min(0.22, 0.02 + Math.log10(1 + j) * 0.05), f = s.freq * pitch * Math.pow(Math.max(0.3, j), -0.06)
  s.partials.forEach((p, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f * p; g.gain.setValueAtTime(v / (i + 1.3), t); g.gain.exponentialRampToValueAtTime(1e-4, t + s.decay / (1 + i * 0.5)); o.connect(g).connect(a.destination); o.start(t); o.stop(t + s.decay + 0.02) })
  if (s.noise) { if (!noise) { noise = a.createBuffer(1, a.sampleRate * 0.2, a.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 } const n = a.createBufferSource(), g = a.createGain(), q = a.createBiquadFilter(); n.buffer = noise; q.type = 'lowpass'; q.frequency.value = f * 5; g.gain.setValueAtTime(v * s.noise * 2, t); g.gain.exponentialRampToValueAtTime(1e-4, t + 0.05); n.connect(q).connect(g).connect(a.destination); n.start(t); n.stop(t + 0.07) }
}
