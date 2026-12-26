/** 单隐层 tanh 前馈网络，2D 与 3D 生物共用。w 按神经元依次存放：偏置在前，其后是各输入的权重 */
export class Net {
  inp: Float64Array; hid: Float64Array; out: Float64Array
  constructor(public w: number[], public ni: number, public nh: number, public no: number) { this.inp = new Float64Array(ni); this.hid = new Float64Array(nh); this.out = new Float64Array(no) }
  run() { const { w, inp, hid, out, ni, nh, no } = this; let k = 0; for (let j = 0; j < nh; j++) { let s = w[k++]; for (let i = 0; i < ni; i++) s += w[k++] * inp[i]; hid[j] = Math.tanh(s) } for (let j = 0; j < no; j++) { let s = w[k++]; for (let i = 0; i < nh; i++) s += w[k++] * hid[i]; out[j] = Math.tanh(s) } }
}
