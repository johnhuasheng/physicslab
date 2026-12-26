/**
 * 二维 Position Based Fluids（Macklin & Müller 2013）。空间哈希采用计数排序的均匀网格。
 * 每种流体有各自静止密度：约束作用于“数密度”，位置修正按质量反比加权，从而自然分层。
 * 与刚体双向耦合：粒子被推出碰撞体时，等量反向冲量施加到刚体，浮力由此产生。
 */
import { Vec2, AABB, type Body, type Fixture } from 'planck'
import type { SimWorld } from '../sim/world'

const MAXN = 48
export class Fluid {
  n = 0; cap = 0
  x!: Float32Array; y!: Float32Array; vx!: Float32Array; vy!: Float32Array; kind!: Uint8Array
  private px!: Float32Array; private py!: Float32Array; private lam!: Float32Array; private dx!: Float32Array; private dy!: Float32Array; private w!: Float32Array
  private nb!: Int32Array; private nc!: Uint8Array; private cellOf!: Int32Array; private sorted!: Int32Array; private start = new Int32Array(1)
  private gb!: Float32Array; readonly tab = new Float32Array(64)
  h = 0.1; sp = 0.1; rho0 = 1; /** 数组被外部改动过，GPU 需要重新上传 */ dirty = true; private acc: Record<string, number> = {}
  drained = 0; ms = 0; iters = 3
  constructor(readonly W: SimWorld) { this.reload(true) }
  reload(full: boolean) {
    const f = this.W.doc.fluid
    if (full || this.cap !== f.max || Math.abs(this.sp - f.radius * 2) > 1e-9) {
      this.cap = f.max; this.n = 0; this.dirty = true; const N = f.max
      this.x = new Float32Array(N); this.y = new Float32Array(N); this.vx = new Float32Array(N); this.vy = new Float32Array(N); this.kind = new Uint8Array(N)
      this.px = new Float32Array(N); this.py = new Float32Array(N); this.lam = new Float32Array(N); this.dx = new Float32Array(N); this.dy = new Float32Array(N); this.w = new Float32Array(N); this.gb = new Float32Array(N)
      this.nb = new Int32Array(N * MAXN); this.nc = new Uint8Array(N); this.cellOf = new Int32Array(N); this.sorted = new Int32Array(N)
      this.sp = f.radius * 2; this.h = this.sp * 2.1
      // 以规则六角排布的核函数求和标定静止数密度
      let r = 0; const s = this.sp; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const d = Math.hypot((i + (j & 1) / 2) * s, j * s * 0.8660254); if (d < this.h) r += this.poly(d * d) }
      this.rho0 = r
      for (let q = 0; q < 64; q++) { const d = (q + 0.5) / 64 * this.h; let t = 0; for (let j = 0; j < 4; j++) for (let i = -4; i <= 4; i++) { const e = Math.hypot((i + (j & 1) / 2) * s, d + s / 2 + j * s * 0.8660254); t += this.poly(e * e) } this.tab[q] = t }
      for (const b of f.blocks) this.fill(b.x, b.y, b.w, b.h, this.idx(b.fluid))
    }
    this.iters = f.quality === 'fine' ? 6 : 3
  }
  private idx(id: string) { return Math.max(0, this.W.doc.fluid.defs.findIndex(d => d.id === id)) }
  mass(k: number) { const d = this.W.doc.fluid.defs[k]; return (d?.density ?? 1000) * this.sp * this.sp * 0.8660254 * this.W.doc.settings.depth }
  fill(cx: number, cy: number, w: number, h: number, k: number) {
    const s = this.sp, ry = s * 0.8660254; let row = 0
    for (let y = cy - h / 2 + s / 2; y <= cy + h / 2 - s / 2 + 1e-6; y += ry, row++) for (let x = cx - w / 2 + s / 2 + (row & 1) * s / 2; x <= cx + w / 2 - s / 2 + 1e-6; x += s) this.add(x, y, 0, 0, k)
  }
  add(x: number, y: number, vx: number, vy: number, k: number) { if (this.n >= this.cap) return; const i = this.n++; this.x[i] = x; this.y[i] = y; this.vx[i] = vx; this.vy[i] = vy; this.kind[i] = k }
  private kill(i: number) { const j = --this.n; this.x[i] = this.x[j]; this.y[i] = this.y[j]; this.vx[i] = this.vx[j]; this.vy[i] = this.vy[j]; this.kind[i] = this.kind[j] }
  poly(r2: number) { const h2 = this.h * this.h, d = h2 - r2; return d > 0 ? 4 / (Math.PI * h2 * h2 * h2 * h2) * d * d * d : 0 }
  /** 喷射器按时间步产生粒子 */
  emit(dt: number) {
    const D = this.W.doc.fluid
    for (const e of D.emitters) if (e.on) {
      const c = Math.cos(e.a), s = Math.sin(e.a); // 不可压缩：流量不超过 口径 × 流速 能容纳的粒子数
      const cap = Math.max(0.1, e.speed) * e.width / (this.sp * this.sp * 0.8660254); let a = (this.acc[e.id] ?? 0) + Math.min(e.rate, cap) * dt
      while (a >= 1) { a--; const u = (Math.random() - 0.5) * e.width; this.add(e.x - s * u, e.y + c * u, c * e.speed, s * e.speed, this.idx(e.fluid)) }
      this.acc[e.id] = a
    }
  }
  /** 排水口与越界粒子 */
  drain() {
    const D = this.W.doc.fluid, k0 = this.n
    for (const d of D.drains) if (d.on) for (let i = this.n - 1; i >= 0; i--) if (Math.abs(this.x[i] - d.x) < d.w / 2 && Math.abs(this.y[i] - d.y) < d.h / 2) { this.kill(i); this.drained++ }
    for (let i = this.n - 1; i >= 0; i--) if (!(Math.abs(this.x[i]) < 300 && this.y[i] > -60 && this.y[i] < 300)) this.kill(i)
    if (this.n !== k0) this.dirty = true
  }
  /** GPU 子步使用的碰撞体：范围取上次读回的粒子包围盒并留出一帧的运动余量 */
  shapes() { this.px.set(this.x.subarray(0, this.n)); this.py.set(this.y.subarray(0, this.n)); return this.collect(1.5) }
  push(b: Body, fx: number, fy: number, tq: number) { if (fx || fy || tq) { b.applyLinearImpulse(new Vec2(fx, fy), b.getWorldCenter(), true); b.applyAngularImpulse(tq, true) } }
  step(dt: number) {
    this.emit(dt); this.drain(); this.dirty = true; const D = this.W.doc.fluid
    if (!this.n) return
    const t0 = performance.now(), g = this.W.gvec(), n = this.n, { x, y, vx, vy, px, py, lam, dx, dy, w, kind, nb, nc } = this, h = this.h, h2 = h * h
    const vm = h * 0.4 / dt, ms = D.defs.map((_, k) => this.mass(k)), wm = ms.map(m => ms[0] / m)
    for (let i = 0; i < n; i++) {
      vx[i] += g.x * dt; vy[i] += g.y * dt; const s = Math.hypot(vx[i], vy[i]); if (s > vm) { vx[i] *= vm / s; vy[i] *= vm / s }
      px[i] = x[i] + vx[i] * dt; py[i] = y[i] + vy[i] * dt; w[i] = wm[kind[i]] ?? 1
    }
    this.neighbors()
    if (D.defs.length > 1) this.settle(dt, g.x, g.y, D.defs.map(d => d.density))
    const cand = this.collect(); this.wall(cand); const gb = this.gb
    const k6 = 4 / (Math.PI * h2 ** 4), kg = -30 / (Math.PI * h ** 5), r0 = this.rho0, eps = 30 / h2 * 0.02, wq = this.poly((0.2 * h) ** 2)
    for (let it = 0; it < this.iters; it++) {
      for (let i = 0; i < n; i++) {
        let rho = k6 * h2 * h2 * h2 + gb[i], gx = 0, gy = 0, sum = 0; const o = i * MAXN
        for (let q = 0; q < nc[i]; q++) {
          const j = nb[o + q], ax = px[i] - px[j], ay = py[i] - py[j], r2 = ax * ax + ay * ay; if (r2 >= h2) continue
          const d = h2 - r2; rho += k6 * d * d * d; const r = Math.sqrt(r2) + 1e-9, k = kg * (h - r) * (h - r) / r / r0
          gx += k * ax; gy += k * ay; sum += (k * ax * k * ax + k * ay * k * ay) * w[j]
        }
        const C = rho / r0 - 1; lam[i] = C > 0 ? -C / (sum + (gx * gx + gy * gy) * w[i] + eps) : 0
      }
      for (let i = 0; i < n; i++) {
        let ax = 0, ay = 0; const o = i * MAXN
        for (let q = 0; q < nc[i]; q++) {
          const j = nb[o + q], ex = px[i] - px[j], ey = py[i] - py[j], r2 = ex * ex + ey * ey; if (r2 >= h2) continue
          const d = h2 - r2, r = Math.sqrt(r2) + 1e-9, c = k6 * d * d * d / wq, sc = -0.00002 * h2 * c * c * c * c
          const k = (lam[i] + lam[j] + sc) * kg * (h - r) * (h - r) / r / r0; ax += k * ex; ay += k * ey
        }
        dx[i] = ax * w[i]; dy[i] = ay * w[i]
      }
      for (let i = 0; i < n; i++) { px[i] += dx[i]; py[i] += dy[i] }
      this.collide(cand, dt, ms)
    }
    for (let i = 0; i < n; i++) { vx[i] = (px[i] - x[i]) / dt; vy[i] = (py[i] - y[i]) / dt; x[i] = px[i]; y[i] = py[i] }
    // XSPH 黏性（对称、动量守恒）
    const vis = D.defs.map(d => Math.min(0.5, d.viscosity * dt * 60))
    for (let i = 0; i < n; i++) {
      let ax = 0, ay = 0; const o = i * MAXN
      for (let q = 0; q < nc[i]; q++) { const j = nb[o + q], ex = x[i] - x[j], ey = y[i] - y[j], r2 = ex * ex + ey * ey; if (r2 >= h2) continue; const d = h2 - r2, k = k6 * d * d * d / r0 * (vis[kind[i]] + vis[kind[j]]) / 2; ax += k * (vx[j] - vx[i]); ay += k * (vy[j] - vy[i]) }
      dx[i] = ax; dy[i] = ay
    }
    for (let i = 0; i < n; i++) { vx[i] += dx[i]; vy[i] += dy[i] }
    this.ms = this.ms * 0.9 + (performance.now() - t0) * 0.1
  }
  /** 密度分层：等间距粒子会排成晶格而卡住，使轻液体困在壁面与底部。这里让紧邻且上重下轻的异种粒子按自由沉降的时间尺度随机换位（连同速度），粒子数与动量不变，重力势能只减不增 */
  private settle(dt: number, gx: number, gy: number, den: number[]) {
    const G = Math.hypot(gx, gy); if (G < 1e-6) return; const { px, py, vx, vy, kind, nb, nc, n } = this, s = this.sp, m2 = (1.35 * s) ** 2
    for (let i = 0; i < n; i++) {
      if (!nc[i]) continue; const j = nb[i * MAXN + Math.floor(Math.random() * nc[i])], a = den[kind[i]], b = den[kind[j]]; if (a <= b) continue
      const ex = px[i] - px[j], ey = py[i] - py[j]; if (ex * ex + ey * ey > m2) continue; const up = -(ex * gx + ey * gy) / G; if (up < 0.15 * s) continue
      if (Math.random() < dt * nc[i] * Math.sqrt(G * (a - b) / (a + b) / s) * 0.5) { const k = kind[i]; kind[i] = kind[j]; kind[j] = k; const u = vx[i], v = vy[i]; vx[i] = vx[j]; vy[i] = vy[j]; vx[j] = u; vy[j] = v; const X = px[i] - this.x[i], Y = py[i] - this.y[i]; this.x[i] = px[i] - (px[j] - this.x[j]); this.y[i] = py[i] - (py[j] - this.y[j]); this.x[j] = px[j] - X; this.y[j] = py[j] - Y; const w = this.w[i]; this.w[i] = this.w[j]; this.w[j] = w }
    }
  }
  /** 壁面虚粒子密度：壁内按同一六角排布填充时对粒子的核函数贡献，避免近壁粒子过密而使浮力偏小 */
  private wall(cand: ReturnType<Fluid['collect']>) {
    const { px, py, n, gb, h, tab } = this, max = tab[0] * 1.5; gb.fill(0, 0, n)
    for (const c of cand) for (let i = 0; i < n; i++) {
      const X = px[i], Y = py[i]; if (X < c.x0 - h || X > c.x1 + h || Y < c.y0 - h || Y > c.y1 + h) continue; let d: number
      if (c.circ) d = Math.hypot(X - c.vs[0].x, Y - c.vs[0].y) - c.r
      else {
        let k = 0; d = -Infinity; for (let q = 0; q < c.vs.length; q++) { const v = (X - c.vs[q].x) * c.ns[q].x + (Y - c.vs[q].y) * c.ns[q].y; if (v > d) { d = v; k = q } }
        if (d > 0) { const a = c.vs[k], b = c.vs[(k + 1) % c.vs.length], ex = b.x - a.x, ey = b.y - a.y, t = ((X - a.x) * ex + (Y - a.y) * ey) / (ex * ex + ey * ey), q = t < 0 ? a : t > 1 ? b : null; if (q) d = Math.hypot(X - q.x, Y - q.y) }
      }
      if (d < h) gb[i] = Math.min(max, gb[i] + tab[Math.max(0, Math.min(63, Math.floor(d / h * 64)))])
    }
  }
  private neighbors() {
    const { px, py, n, h, nb, nc, cellOf, sorted } = this
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    for (let i = 0; i < n; i++) { if (px[i] < x0) x0 = px[i]; if (px[i] > x1) x1 = px[i]; if (py[i] < y0) y0 = py[i]; if (py[i] > y1) y1 = py[i] }
    // 稀疏场景下用取模散列控制网格内存
    const W = Math.min(1024, Math.floor((x1 - x0) / h) + 3), H = Math.min(1024, Math.floor((y1 - y0) / h) + 3), M = W * H
    if (this.start.length < M + 1) this.start = new Int32Array(M + 1); const st = this.start; st.fill(0, 0, M + 1)
    const cx = (v: number) => (Math.floor((v - x0) / h) + 1) % W, cy = (v: number) => (Math.floor((v - y0) / h) + 1) % H
    for (let i = 0; i < n; i++) { const c = cy(py[i]) * W + cx(px[i]); cellOf[i] = c; st[c + 1]++ }
    for (let c = 0; c < M; c++) st[c + 1] += st[c]
    for (let i = n - 1; i >= 0; i--) sorted[--st[cellOf[i] + 1]] = i
    // 计数排序后 st[c+1] 为单元 c 的起点
    const r2 = h * h * 1.1
    for (let i = 0; i < n; i++) {
      const X = cellOf[i] % W, Y = (cellOf[i] / W) | 0, o = i * MAXN; let k = 0
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
        const c = ((Y + b + H) % H) * W + (X + a + W) % W, s = st[c + 1], e = c + 1 < M ? st[c + 2] : n
        for (let q = s; q < e && k < MAXN; q++) { const j = sorted[q]; if (j === i) continue; const ex = px[i] - px[j], ey = py[i] - py[j]; if (ex * ex + ey * ey < r2) nb[o + k++] = j }
      }
      nc[i] = k
    }
  }
  private collect(pad = 0) {
    const { px, py, n } = this; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    for (let i = 0; i < n; i++) { if (px[i] < x0) x0 = px[i]; if (px[i] > x1) x1 = px[i]; if (py[i] < y0) y0 = py[i]; if (py[i] > y1) y1 = py[i] }
    const r = this.sp + pad, out: { b: Body; circ: boolean; vs: { x: number; y: number }[]; ns: { x: number; y: number }[]; r: number; x0: number; y0: number; x1: number; y1: number }[] = []
    this.W.world.queryAABB(new AABB(new Vec2(x0 - r, y0 - r), new Vec2(x1 + r, y1 + r)), (f: Fixture) => {
      if (f.getFilterCategoryBits() === 0) return true
      const b = f.getBody(), s = f.getShape() as any
      if (s.getType() === 'circle') { const c = b.getWorldPoint(s.m_p); out.push({ b, circ: true, vs: [c], ns: [], r: s.m_radius, x0: c.x - s.m_radius, x1: c.x + s.m_radius, y0: c.y - s.m_radius, y1: c.y + s.m_radius }) }
      else if (s.getType() === 'polygon') { const vs = s.m_vertices.slice(0, s.m_count).map((v: Vec2) => b.getWorldPoint(v)), ns = s.m_normals.slice(0, s.m_count).map((v: Vec2) => b.getWorldVector(v)); out.push({ b, circ: false, vs, ns, r: 0, x0: Math.min(...vs.map((v: any) => v.x)), x1: Math.max(...vs.map((v: any) => v.x)), y0: Math.min(...vs.map((v: any) => v.y)), y1: Math.max(...vs.map((v: any) => v.y)) }) }
      return true
    })
    return out
  }
  private collide(cand: ReturnType<Fluid['collect']>, dt: number, ms: number[]) {
    const { px, py, n, kind, x: ox, y: oy } = this, pad = this.sp * 0.5
    for (const c of cand) {
      const X0 = c.x0 - pad, X1 = c.x1 + pad, Y0 = c.y0 - pad, Y1 = c.y1 + pad, dyn = c.b.isDynamic(); let fx = 0, fy = 0, tq = 0; const o = c.b.getWorldCenter(), bv = c.b.getLinearVelocity(), bw = c.b.getAngularVelocity()
      for (let i = 0; i < n; i++) {
        const X = px[i], Y = py[i]; if (X < X0 || X > X1 || Y < Y0 || Y > Y1) continue
        let nx = 0, ny = 0, d = 0
        if (c.circ) { const ax = X - c.vs[0].x, ay = Y - c.vs[0].y, r = Math.hypot(ax, ay) || 1e-6; d = r - c.r - pad; if (d >= 0) continue; nx = ax / r; ny = ay / r }
        else {
          let m = -Infinity, k = 0; for (let q = 0; q < c.vs.length; q++) { const s = (X - c.vs[q].x) * c.ns[q].x + (Y - c.vs[q].y) * c.ns[q].y; if (s > m) { m = s; k = q } }
          if (m >= pad) continue
          if (m > 0) { // 顶点区域按最近点处理
            const a = c.vs[k], b = c.vs[(k + 1) % c.vs.length], ex = b.x - a.x, ey = b.y - a.y, t = ((X - a.x) * ex + (Y - a.y) * ey) / (ex * ex + ey * ey), q = t < 0 ? a : t > 1 ? b : null
            if (q) { const ax = X - q.x, ay = Y - q.y, r = Math.hypot(ax, ay) || 1e-6; if (r >= pad) continue; nx = ax / r; ny = ay / r; d = r - pad } else { nx = c.ns[k].x; ny = c.ns[k].y; d = m - pad }
          } else { nx = c.ns[k].x; ny = c.ns[k].y; d = m - pad }
        }
        const mvx = -d * nx, mvy = -d * ny; px[i] += mvx; py[i] += mvy
        // 切向粘附：削弱沿壁面的相对滑动
        const rx = X - o.x, ry = Y - o.y, sx = (px[i] - ox[i]) - (bv.x - bw * ry) * dt, sy = (py[i] - oy[i]) - (bv.y + bw * rx) * dt, st = -(sx * -ny + sy * nx) * 0.02; px[i] += -ny * st; py[i] += nx * st
        if (dyn) { const m = ms[kind[i]] / dt, jx = (mvx - ny * st) * m, jy = (mvy + nx * st) * m; fx -= jx; fy -= jy; tq -= rx * jy - ry * jx }
      }
      if (dyn && (fx || fy)) { c.b.applyLinearImpulse(new Vec2(fx, fy), o, true); c.b.applyAngularImpulse(tq, true) }
    }
  }
  snapshot() { const n = this.n, p = new Float32Array(n * 2); for (let i = 0; i < n; i++) { p[2 * i] = this.x[i]; p[2 * i + 1] = this.y[i] } return { n, p, k: this.kind.slice(0, n) } }
}
