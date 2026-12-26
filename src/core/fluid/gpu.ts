/// <reference types="@webgpu/types" />
/**
 * PBF 流体的 WebGPU 计算实现，与 pbf.ts 的公式一致。
 * 每个物理子步在 GPU 上完成邻域搜索、密度约束、碰撞与黏性，再读回对刚体的冲量，
 * 因此与刚体的耦合次序和 CPU 版相同。粒子状态每帧读回一次，供渲染、排水和逻辑使用。
 */
import type { Fluid } from './pbf'
const NB = 49, G = 256, WG = 64
const WGSL = /* wgsl */`
struct U { n: u32, shapes: u32, frame: u32, multi: u32, dt: f32, h: f32, sp: f32, r0: f32, g: vec2f, vm: f32, eps: f32, k6: f32, kg: f32, wq: f32, imp: f32 }
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read_write> S: array<vec4f>;   // x y vx vy
@group(0) @binding(2) var<storage, read_write> P: array<vec4f>;   // 预测 x y、种类、壁面密度
@group(0) @binding(3) var<storage, read_write> L: array<f32>;
@group(0) @binding(4) var<storage, read_write> D: array<vec2f>;
@group(0) @binding(5) var<storage, read_write> N: array<u32>;
@group(0) @binding(6) var<storage, read_write> C: array<atomic<u32>>; // 前 65536 项为链表头，其后为 next
@group(0) @binding(7) var<storage, read> T: array<vec4f>;          // 0..15 壁面表，16..31 液体，32.. 碰撞体
@group(0) @binding(8) var<storage, read_write> I: array<atomic<i32>>;
const NONE = 0xffffffffu;
fn kd(i: u32) -> vec4f { return T[16u + u32(P[i].z)]; } // 密度 质量 黏度 权重
fn cell(p: vec2f) -> vec2i { return vec2i(floor(p / u.h)); }
fn slot(c: vec2i) -> u32 { return u32(c.y & 255) * 256u + u32(c.x & 255); }
fn hash(a: u32) -> u32 { var v = a * 747796405u + 2891336453u; v = ((v >> ((v >> 28u) + 4u)) ^ v) * 277803737u; return (v >> 22u) ^ v; }
fn rnd(a: u32) -> f32 { return f32(hash(a) >> 8u) / 16777216.; }
@compute @workgroup_size(64) fn predict(@builtin(global_invocation_id) q: vec3u) { let i = q.x; if (i >= u.n) { return; } var s = S[i]; var v = s.zw + u.g * u.dt; let l = length(v); if (l > u.vm) { v *= u.vm / l; } P[i] = vec4f(s.xy + v * u.dt, P[i].z, 0.); S[i] = vec4f(s.xy, v); }
@compute @workgroup_size(64) fn clear(@builtin(global_invocation_id) q: vec3u) { atomicStore(&C[q.x], NONE); }
@compute @workgroup_size(64) fn insert(@builtin(global_invocation_id) q: vec3u) { let i = q.x; if (i >= u.n) { return; } let o = atomicExchange(&C[slot(cell(P[i].xy))], i); atomicStore(&C[65536u + i], o); }
fn dist(k: u32, p: vec2f) -> f32 { // 到碰撞体表面的有符号距离
  let a = T[k]; let m = u32(a.x); let o = u32(a.y); if (m == 0u) { return distance(p, T[o].xy) - a.z; }
  var d = -1e9; var b = 0u; for (var j = 0u; j < m; j++) { let v = T[o + j]; let s = dot(p - v.xy, v.zw); if (s > d) { d = s; b = j; } }
  if (d > 0.) { let A = T[o + b].xy; let e = T[o + (b + 1u) % m].xy - A; let t = dot(p - A, e) / dot(e, e); if (t < 0.) { d = distance(p, A); } else if (t > 1.) { d = distance(p, A + e); } } return d; }
@compute @workgroup_size(64) fn near(@builtin(global_invocation_id) q: vec3u) { let i = q.x; if (i >= u.n) { return; } let p = P[i].xy; let c = cell(p); var k = 0u; let o = i * 49u; let r2 = u.h * u.h * 1.1;
  for (var b = -1; b <= 1; b++) { for (var a = -1; a <= 1; a++) { var j = atomicLoad(&C[slot(c + vec2i(a, b))]); var guard = 0u; while (j != NONE && k < 48u && guard < 4096u) { guard++; if (j != i) { let e = p - P[j].xy; if (dot(e, e) < r2) { k++; N[o + k] = j; } } j = atomicLoad(&C[65536u + j]); } } } N[o] = k;
  var gb = 0.; for (var s = 0u; s < u.shapes; s++) { let B = T[33u + s * 4u]; if (p.x < B.x - u.h || p.x > B.z + u.h || p.y < B.y - u.h || p.y > B.w + u.h) { continue; } let d = dist(32u + s * 4u, p); if (d < u.h) { let t = u32(clamp(floor(d / u.h * 64.), 0., 63.)); gb = min(T[0].x * 1.5, gb + T[t / 4u][t % 4u]); } } L[i] = gb; }
@compute @workgroup_size(64) fn wall(@builtin(global_invocation_id) q: vec3u) { let i = q.x; if (i < u.n) { P[i].w = L[i]; } }
fn chance(i: u32, j: u32) -> f32 { let a = kd(i).x; let b = kd(j).x; if (a == b) { return 0.; } let g = length(u.g); let e = (P[i].xy - P[j].xy) * select(-1., 1., a > b); if (dot(e, e) > 1.8225 * u.sp * u.sp || -dot(e, u.g) / g < .15 * u.sp) { return 0.; } return u.dt * sqrt(g * abs(a - b) / (a + b) / u.sp) * .5; }
@compute @workgroup_size(64) fn pick(@builtin(global_invocation_id) q: vec3u) { let i = q.x; if (i >= u.n) { return; } var best = NONE; var bh = 0u; let o = i * 49u; for (var k = 1u; k <= N[o]; k++) { let j = N[o + k]; let c = chance(i, j); if (c <= 0.) { continue; } let z = hash(hash(min(i, j)) ^ (max(i, j) * 2654435761u) ^ (u.frame * 40503u)); if (rnd(z) < c && z >= bh) { bh = z; best = j; } } atomicStore(&C[65536u + i], best); }
@compute @workgroup_size(64) fn swapA(@builtin(global_invocation_id) q: vec3u) { let i = q.x; if (i >= u.n) { return; } let j = atomicLoad(&C[65536u + i]); L[i] = -1.; if (j != NONE && atomicLoad(&C[65536u + j]) == i) { L[i] = P[j].z; D[i] = P[j].xy - S[j].xy; } }
@compute @workgroup_size(64) fn swapB(@builtin(global_invocation_id) q: vec3u) { let i = q.x; if (i >= u.n || L[i] < 0.) { return; } P[i].z = L[i]; S[i] = vec4f(P[i].xy - D[i], S[i].zw); }
@compute @workgroup_size(64) fn lambda(@builtin(global_invocation_id) q: vec3u) { let i = q.x; if (i >= u.n) { return; } let p = P[i].xy; let h2 = u.h * u.h; var rho = u.k6 * h2 * h2 * h2 + P[i].w; var g = vec2f(0.); var sum = 0.; let o = i * 49u;
  for (var k = 1u; k <= N[o]; k++) { let j = N[o + k]; let e = p - P[j].xy; let r2 = dot(e, e); if (r2 >= h2) { continue; } let d = h2 - r2; rho += u.k6 * d * d * d; let r = sqrt(r2) + 1e-9; let c = u.kg * (u.h - r) * (u.h - r) / r / u.r0; g += c * e; sum += c * c * r2 * kd(j).w; }
  let E = rho / u.r0 - 1.; L[i] = select(0., -E / (sum + dot(g, g) * kd(i).w + u.eps), E > 0.); }
@compute @workgroup_size(64) fn delta(@builtin(global_invocation_id) q: vec3u) { let i = q.x; if (i >= u.n) { return; } let p = P[i].xy; let h2 = u.h * u.h; var a = vec2f(0.); let o = i * 49u;
  for (var k = 1u; k <= N[o]; k++) { let j = N[o + k]; let e = p - P[j].xy; let r2 = dot(e, e); if (r2 >= h2) { continue; } let d = h2 - r2; let r = sqrt(r2) + 1e-9; let c = u.k6 * d * d * d / u.wq; a += (L[i] + L[j] - .00002 * h2 * c * c * c * c) * u.kg * (u.h - r) * (u.h - r) / r / u.r0 * e; } D[i] = a * kd(i).w; }
@compute @workgroup_size(64) fn apply(@builtin(global_invocation_id) q: vec3u) { let i = q.x; if (i >= u.n) { return; } var p = P[i].xy + D[i]; let old = S[i].xy; let pad = u.sp * .5;
  for (var s = 0u; s < u.shapes; s++) { let k = 32u + s * 4u; let B = T[k + 1u]; if (p.x < B.x - pad || p.x > B.z + pad || p.y < B.y - pad || p.y > B.w + pad) { continue; } let a = T[k]; let m = u32(a.x); let o = u32(a.y); var n = vec2f(0.); var d = 0.;
    if (m == 0u) { let e = p - T[o].xy; let r = max(length(e), 1e-6); d = r - a.z - pad; if (d >= 0.) { continue; } n = e / r; }
    else { var z = -1e9; var b = 0u; for (var j = 0u; j < m; j++) { let v = T[o + j]; let w = dot(p - v.xy, v.zw); if (w > z) { z = w; b = j; } } if (z >= pad) { continue; } n = T[o + b].zw; d = z - pad;
      if (z > 0.) { let A = T[o + b].xy; let e = T[o + (b + 1u) % m].xy - A; let t = dot(p - A, e) / dot(e, e); if (t < 0. || t > 1.) { let c = p - select(A + e, A, t < 0.); let r = max(length(c), 1e-6); if (r >= pad) { continue; } n = c / r; d = r - pad; } } }
    let M = T[k + 2u]; let w = T[k + 3u].x; let r = p - M.xy; var mv = -d * n; let q2 = p + mv; let sl = q2 - old - (M.zw + w * vec2f(-r.y, r.x)) * u.dt; let t = vec2f(-n.y, n.x); mv -= t * dot(sl, t) * .02; p += mv;
    if (a.w >= 0.) { let b = u32(a.w) * 3u; let J = mv * kd(i).y / u.dt; atomicAdd(&I[b], i32(round(-J.x * u.imp))); atomicAdd(&I[b + 1u], i32(round(-J.y * u.imp))); atomicAdd(&I[b + 2u], i32(round(-(r.x * J.y - r.y * J.x) * u.imp))); } }
  D[i] = p; }
@compute @workgroup_size(64) fn commit(@builtin(global_invocation_id) q: vec3u) { let i = q.x; if (i < u.n) { P[i] = vec4f(D[i], P[i].zw); } }
@compute @workgroup_size(64) fn finish(@builtin(global_invocation_id) q: vec3u) { let i = q.x; if (i < u.n) { let p = P[i].xy; S[i] = vec4f(p, (p - S[i].xy) / u.dt); } }
@compute @workgroup_size(64) fn visc(@builtin(global_invocation_id) q: vec3u) { let i = q.x; if (i >= u.n) { return; } let s = S[i]; let h2 = u.h * u.h; var a = vec2f(0.); let o = i * 49u; let vi = kd(i).z; for (var k = 1u; k <= N[o]; k++) { let j = N[o + k]; let t = S[j]; let e = s.xy - t.xy; let r2 = dot(e, e); if (r2 >= h2) { continue; } let d = h2 - r2; a += u.k6 * d * d * d / u.r0 * (vi + kd(j).z) * .5 * (t.zw - s.zw); } D[i] = a; }
@compute @workgroup_size(64) fn viscB(@builtin(global_invocation_id) q: vec3u) { let i = q.x; if (i < u.n) { S[i] = vec4f(S[i].xy, S[i].zw + D[i]); } }
`
type K = 'predict' | 'clear' | 'insert' | 'near' | 'wall' | 'pick' | 'swapA' | 'swapB' | 'lambda' | 'delta' | 'apply' | 'commit' | 'finish' | 'visc' | 'viscB'
const KS: K[] = ['predict', 'clear', 'insert', 'near', 'wall', 'pick', 'swapA', 'swapB', 'lambda', 'delta', 'apply', 'commit', 'finish', 'visc', 'viscB']
export class GpuFluid {
  lost = false; name = ''; ms = 0; private cap = 0; private b: Record<string, GPUBuffer> = {}; private bg!: GPUBindGroup; private frame = 0; private tcap = 0; private bcap = 0; private f = new Float32Array(16); private u = new Uint32Array(this.f.buffer)
  private constructor(private d: GPUDevice, private pl: Record<K, GPUComputePipeline>, private lay: GPUBindGroupLayout, public software: boolean) { void d.lost.then(() => { this.lost = true }) }
  /** 没有 WebGPU 或创建失败时返回 null，由 CPU 版继续工作 */
  static async create(): Promise<GpuFluid | null> {
    try {
      const gpu = (globalThis.navigator as Navigator | undefined)?.gpu, a = await gpu?.requestAdapter({ powerPreference: 'high-performance' }); if (!a || a.limits.maxStorageBuffersPerShaderStage < 8) return null
      const L = a.limits.maxStorageBufferBindingSize, d = await a.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: L, maxBufferSize: a.limits.maxBufferSize } }); d.pushErrorScope('validation')
      const m = d.createShaderModule({ code: WGSL }), lay = d.createBindGroupLayout({ entries: Array.from({ length: 9 }, (_, i) => ({ binding: i, visibility: GPUShaderStage.COMPUTE, buffer: { type: i === 0 ? 'uniform' : i === 7 ? 'read-only-storage' : 'storage' } as GPUBufferBindingLayout })) }), layout = d.createPipelineLayout({ bindGroupLayouts: [lay] })
      const ps = await Promise.all(KS.map(k => d.createComputePipelineAsync({ layout, compute: { module: m, entryPoint: k } }))), e = await d.popErrorScope(); if (e) throw new Error(e.message)
      const g = new GpuFluid(d, Object.fromEntries(KS.map((k, i) => [k, ps[i]])) as Record<K, GPUComputePipeline>, lay, !!a.info?.isFallbackAdapter); g.name = [a.info?.vendor, a.info?.architecture, a.info?.description].filter(Boolean).join(' '); return g
    } catch (e) { console.warn('GPU 流体不可用：' + (e as Error).message); return null }
  }
  destroy() { for (const b of Object.values(this.b)) b.destroy(); this.d.destroy() }
  private buf(k: string, size: number, usage: number) { this.b[k]?.destroy(); this.b[k] = this.d.createBuffer({ size: Math.max(16, Math.ceil(size / 16) * 16), usage }) }
  private ensure(cap: number, t: number, bodies: number) {
    const B = GPUBufferUsage, st = B.STORAGE | B.COPY_DST | B.COPY_SRC; if (cap <= this.cap && t <= this.tcap && bodies <= this.bcap) return false; const full = cap !== this.cap
    if (full) { this.cap = cap; this.buf('S', cap * 16, st); this.buf('P', cap * 16, st); this.buf('L', cap * 4, st); this.buf('D', cap * 8, st); this.buf('N', cap * NB * 4, st); this.buf('C', (G * G + cap) * 4, st); this.buf('rs', cap * 32, B.MAP_READ | B.COPY_DST) }
    if (t > this.tcap) { this.tcap = t * 2; this.buf('T', this.tcap * 16, st) } if (bodies > this.bcap) { this.bcap = bodies * 2; this.buf('I', this.bcap * 12, st); this.buf('ri', this.bcap * 12, B.MAP_READ | B.COPY_DST) } if (!this.b.U) this.buf('U', 64, B.UNIFORM | B.COPY_DST)
    this.bg = this.d.createBindGroup({ layout: this.lay, entries: ['U', 'S', 'P', 'L', 'D', 'N', 'C', 'T', 'I'].map((k, i) => ({ binding: i, resource: { buffer: this.b[k] } })) }); return full
  }
  /** 把 CPU 数组 [from, n) 写入 GPU */
  private upload(F: Fluid, from: number) { const m = F.n - from; if (m <= 0) return; const s = new Float32Array(m * 4), p = new Float32Array(m * 4); for (let k = 0; k < m; k++) { const i = from + k; s[4 * k] = F.x[i]; s[4 * k + 1] = F.y[i]; s[4 * k + 2] = F.vx[i]; s[4 * k + 3] = F.vy[i]; p[4 * k + 2] = F.kind[i] } this.d.queue.writeBuffer(this.b.S, from * 16, s); this.d.queue.writeBuffer(this.b.P, from * 16, p) }
  private up = 0
  /** 推进一个子步。first：CPU 数组是权威数据；last：把粒子状态读回 */
  async step(F: Fluid, dt: number, first: boolean, last: boolean) {
    const t0 = performance.now(), W = F.W, defs = W.doc.fluid.defs, sh = F.shapes(), bodies = [...new Set(sh.filter(c => c.b.isDynamic()).map(c => c.b))], idx = new Map(bodies.map((b, i) => [b, i])), vn = sh.reduce((a, c) => a + c.vs.length, 0), T = new Float32Array((32 + sh.length * 4 + vn) * 4)
    if (this.ensure(F.cap, T.length / 4, Math.max(1, bodies.length))) first = true; if (first) this.up = 0; this.upload(F, this.up); this.up = F.n; const n = F.n; if (!n) return
    T.set(F.tab, 0); defs.slice(0, 16).forEach((q, k) => T.set([q.density, F.mass(k), Math.min(0.5, q.viscosity * dt * 60), F.mass(0) / F.mass(k)], 64 + k * 4))
    let vo = 32 + sh.length * 4; sh.forEach((c, i) => { const o = (32 + i * 4) * 4, m = c.b.getWorldCenter(), v = c.b.getLinearVelocity(); T.set([c.circ ? 0 : c.vs.length, vo, c.r, idx.get(c.b) ?? -1, c.x0, c.y0, c.x1, c.y1, m.x, m.y, v.x, v.y, c.b.getAngularVelocity()], o); c.vs.forEach((p, k) => T.set([p.x, p.y, c.ns[k]?.x ?? 0, c.ns[k]?.y ?? 0], (vo + k) * 4)); vo += c.vs.length })
    const g = W.gvec(), h = F.h, h2 = h * h, m0 = Math.max(...defs.map((_, k) => F.mass(k))), imp = 2e4 / Math.max(m0, 1e-3), multi = defs.length > 1 && Math.hypot(g.x, g.y) > 1e-6
    this.u.set([n, sh.length, this.frame++, 0]); this.f.set([dt, h, F.sp, F.rho0, g.x, g.y, h * 0.4 / dt, 30 / h2 * 0.02, 4 / (Math.PI * h2 ** 4), -30 / (Math.PI * h ** 5), F.poly((0.2 * h) ** 2), imp], 4)
    const q = this.d.queue; q.writeBuffer(this.b.U, 0, this.f); q.writeBuffer(this.b.T, 0, T); const e = this.d.createCommandEncoder(); e.clearBuffer(this.b.I); const p = e.beginComputePass(), run = (k: K, c = Math.ceil(n / WG)) => { p.setPipeline(this.pl[k]); p.dispatchWorkgroups(c) }; p.setBindGroup(0, this.bg)
    run('predict'); run('clear', G * G / WG); run('insert'); run('near'); run('wall'); if (multi) { run('pick'); run('swapA'); run('swapB') }
    for (let i = 0; i < F.iters; i++) { run('lambda'); run('delta'); run('apply'); run('commit') } run('finish'); run('visc'); run('viscB'); p.end()
    const wait: Promise<void>[] = []; if (bodies.length) e.copyBufferToBuffer(this.b.I, 0, this.b.ri, 0, bodies.length * 12); if (last) { e.copyBufferToBuffer(this.b.S, 0, this.b.rs, 0, n * 16); e.copyBufferToBuffer(this.b.P, 0, this.b.rs, this.cap * 16, n * 16) } q.submit([e.finish()])
    if (bodies.length) wait.push(this.b.ri.mapAsync(GPUMapMode.READ, 0, bodies.length * 12)); if (last) wait.push(this.b.rs.mapAsync(GPUMapMode.READ)); await Promise.all(wait)
    if (bodies.length) { const I = new Int32Array(this.b.ri.getMappedRange(0, bodies.length * 12)); bodies.forEach((b, i) => F.push(b, I[3 * i] / imp, I[3 * i + 1] / imp, I[3 * i + 2] / imp)); this.b.ri.unmap() }
    if (last) { const R = this.b.rs.getMappedRange(), s = new Float32Array(R, 0, n * 4), k = new Float32Array(R, this.cap * 16, n * 4); for (let i = 0; i < n; i++) { F.x[i] = s[4 * i]; F.y[i] = s[4 * i + 1]; F.vx[i] = s[4 * i + 2]; F.vy[i] = s[4 * i + 3]; F.kind[i] = k[4 * i + 2] } this.b.rs.unmap() }
    this.ms = this.ms * 0.9 + (performance.now() - t0) * 0.1
  }
}
