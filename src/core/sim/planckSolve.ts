/**
 * Planck 1.4.2 接触岛求解（Solver.solveIsland）的紧凑内存版。
 * 原版把每个接触点的数据分散在许多小对象里，物体上千时大部分时间在等内存。这里把一个岛的数据集中到连续数组再迭代。
 * 算法、计算次序和每个浮点运算都与原版相同，所以结果逐位一致（tests/planckfast.test.ts 核对），改动时不要“化简”算式。
 * 关节仍由各自的对象求解，前后只同步连着关节的物体。
 */
import { Settings as S } from 'planck'

/** 接触少于这个数时直接用原版：数据本来就在缓存里，搬运不划算 */
export const MIN_CONTACTS = 24

// 每个物体：速度 vx vy w，位置 x y a，局部质心 lx ly，按角度缓存的 cos、sin 及其角度
let V = new Float64Array(0), X = new Float64Array(0), L = new Float64Array(0), Q = new Float64Array(0)
// 每个接触 K 个数，次序见下面的下标；B 为两个物体的编号、速度约束点数、流形点数、流形类型
const K = 34, KB = 5, KP = 12
let D = new Float64Array(0), B = new Int32Array(0), P = new Float64Array(0)
const NX = 0, NY = 1, FR = 2, TS = 3, MA = 4, IA = 5, MB = 6, IB = 7
/** 两个接触点各 9 个数 */
const P0 = 8, P1 = 17, RAX = 0, RAY = 1, RBX = 2, RBY = 3, NM = 4, TM = 5, BIAS = 6, NI = 7, TI = 8
const K11 = 26, K12 = 27, K22 = 28, M11 = 29, M12A = 30, M12B = 31, M22 = 32
/** 位置约束：半径和、局部法线、局部点、两个接触点 */
const RA = 0, RB = 1, LNX = 2, LNY = 3, LPX = 4, LPY = 5, LQ = 6

function reserve(bodies: number, contacts: number) {
  if (V.length < bodies * 3) { const n = Math.ceil(bodies * 1.5); V = new Float64Array(n * 3); X = new Float64Array(n * 3); L = new Float64Array(n * 2); Q = new Float64Array(n * 3) }
  if (B.length < contacts * KB) { const n = Math.ceil(contacts * 1.5); D = new Float64Array(n * K); B = new Int32Array(n * KB); P = new Float64Array(n * KP) }
}

/** 按当前角度更新缓存的 cos、sin；角度没变就不重算 */
function turn(i: number) { const a = X[i * 3 + 2], q = i * 3; if (Q[q + 2] !== a) { Q[q] = Math.cos(a); Q[q + 1] = Math.sin(a); Q[q + 2] = a } }

/** 对应 initConstraint、initVelocityConstraint：建立约束，初始冲量取上一步的结果 */
function init(C: any[], ratio: number) {
  const threshold = -(S.velocityThreshold * S.lengthUnitsPerMeter)
  for (let j = 0; j < C.length; j++) {
    const c = C[j], fA = c.m_fixtureA, fB = c.m_fixtureB, bA = fA.m_body, bB = fB.m_body, m = c.m_manifold, n = m.pointCount, type = m.type, ln = m.localNormal, lp = m.localPoint
    const a = bA.m_pileIndex as number, b = bB.m_pileIndex as number, rA = fA.m_shape.m_radius as number, rB = fB.m_shape.m_radius as number, mA = bA.m_invMass as number, mB = bB.m_invMass as number, iA = bA.m_invI as number, iB = bB.m_invI as number
    const o = j * K, p = j * KP, k = j * KB
    B[k] = a * 3; B[k + 1] = b * 3; B[k + 2] = n; B[k + 3] = n; B[k + 4] = type
    P[p + RA] = rA; P[p + RB] = rB; P[p + LNX] = ln.x; P[p + LNY] = ln.y; P[p + LPX] = lp.x; P[p + LPY] = lp.y
    D[o + FR] = c.m_friction; D[o + TS] = c.m_tangentSpeed; D[o + MA] = mA; D[o + IA] = iA; D[o + MB] = mB; D[o + IB] = iB
    const e = c.m_restitution as number
    // 物体变换
    turn(a); turn(b)
    const ax = X[a * 3], ay = X[a * 3 + 1], bx = X[b * 3], by = X[b * 3 + 1], ca = Q[a * 3], sa = Q[a * 3 + 1], cb = Q[b * 3], sb = Q[b * 3 + 1]
    const pax = ax - (ca * L[a * 2] - sa * L[a * 2 + 1]), pay = ay - (sa * L[a * 2] + ca * L[a * 2 + 1]), pbx = bx - (cb * L[b * 2] - sb * L[b * 2 + 1]), pby = by - (sb * L[b * 2] + cb * L[b * 2 + 1])
    const vax = V[a * 3], vay = V[a * 3 + 1], wa = V[a * 3 + 2], vbx = V[b * 3], vby = V[b * 3 + 1], wb = V[b * 3 + 2]
    // 世界坐标的法线与接触点，对应 Manifold.getWorldManifold
    let nx = 0, ny = 0, x0 = 0, y0 = 0, x1 = 0, y1 = 0
    if (type === 0) {
      const q = m.points[0].localPoint, ux = ca * lp.x - sa * lp.y + pax, uy = sa * lp.x + ca * lp.y + pay, wx = cb * q.x - sb * q.y + pbx, wy = sb * q.x + cb * q.y + pby, dx = wx - ux, dy = wy - uy, l2 = dx * dx + dy * dy
      nx = 1; ny = 0; if (l2 > 1e-9 * 1e-9) { const s = 1 / Math.sqrt(l2); nx = s * dx; ny = s * dy }
      x0 = 0.5 * (1 * ux + rA * nx) + 0.5 * (1 * wx + -rB * nx); y0 = 0.5 * (1 * uy + rA * ny) + 0.5 * (1 * wy + -rB * ny)
    } else {
      const A = type === 1, c1 = A ? ca : cb, s1 = A ? sa : sb, p1x = A ? pax : pbx, p1y = A ? pay : pby, c2 = A ? cb : ca, s2 = A ? sb : sa, p2x = A ? pbx : pax, p2y = A ? pby : pay, r1 = A ? rA : rB, r2 = A ? rB : rA
      nx = c1 * ln.x - s1 * ln.y; ny = s1 * ln.x + c1 * ln.y
      const px = c1 * lp.x - s1 * lp.y + p1x, py = s1 * lp.x + c1 * lp.y + p1y
      for (let i = 0; i < n; i++) {
        const q = m.points[i].localPoint, kx = c2 * q.x - s2 * q.y + p2x, ky = s2 * q.x + c2 * q.y + p2y, s = r1 - ((kx - px) * nx + (ky - py) * ny)
        // 一侧点在参考面上，另一侧点在对方表面；两者取中点。加法可交换，A、B 两种类型同式
        const x = 0.5 * (1 * kx + s * nx) + 0.5 * (1 * kx + -r2 * nx), y = 0.5 * (1 * ky + s * ny) + 0.5 * (1 * ky + -r2 * ny)
        if (i) { x1 = x; y1 = y } else { x0 = x; y0 = y }
      }
      if (!A) { nx = -nx; ny = -ny }
    }
    D[o + NX] = nx; D[o + NY] = ny
    const tx = 1 * ny, ty = -1 * nx
    for (let i = 0; i < 2; i++) {
      const q = o + (i ? P1 : P0)
      if (i >= n) { D[q + NI] = 0; D[q + TI] = 0; continue }
      const mp = m.points[i], lq = mp.localPoint, x = i ? x1 : x0, y = i ? y1 : y0, rax = x - ax, ray = y - ay, rbx = x - bx, rby = y - by
      P[p + LQ + i * 2] = lq.x; P[p + LQ + i * 2 + 1] = lq.y
      D[q + RAX] = rax; D[q + RAY] = ray; D[q + RBX] = rbx; D[q + RBY] = rby; D[q + NI] = ratio * mp.normalImpulse; D[q + TI] = ratio * mp.tangentImpulse
      const rnA = rax * ny - ray * nx, rnB = rbx * ny - rby * nx, kn = mA + mB + iA * rnA * rnA + iB * rnB * rnB, rtA = rax * ty - ray * tx, rtB = rbx * ty - rby * tx, kt = mA + mB + iA * rtA * rtA + iB * rtB * rtB
      D[q + NM] = kn > 0 ? 1 / kn : 0; D[q + TM] = kt > 0 ? 1 / kt : 0
      let v = 0; v += nx * vbx + ny * vby; v += nx * (-wb * rby) + ny * (wb * rbx); v -= nx * vax + ny * vay; v -= nx * (-wa * ray) + ny * (wa * rax)
      D[q + BIAS] = v < threshold ? -e * v : 0
    }
    if (n === 2) {
      const a1 = D[o + P0 + RAX] * ny - D[o + P0 + RAY] * nx, b1 = D[o + P0 + RBX] * ny - D[o + P0 + RBY] * nx, a2 = D[o + P1 + RAX] * ny - D[o + P1 + RAY] * nx, b2 = D[o + P1 + RBX] * ny - D[o + P1 + RBY] * nx
      const k11 = mA + mB + iA * a1 * a1 + iB * b1 * b1, k22 = mA + mB + iA * a2 * a2 + iB * b2 * b2, k12 = mA + mB + iA * a1 * a2 + iB * b1 * b2
      if (k11 * k11 < 1e3 * (k11 * k22 - k12 * k12)) {
        let det = k11 * k22 - k12 * k12; if (det !== 0) det = 1 / det
        D[o + K11] = k11; D[o + K12] = k12; D[o + K22] = k22; D[o + M11] = det * k22; D[o + M12A] = -det * k12; D[o + M12B] = -det * k12; D[o + M22] = det * k11
      } else B[k + 2] = 1
    }
  }
}

function warm(count: number) {
  for (let j = 0; j < count; j++) {
    const o = j * K, a = B[j * KB], b = B[j * KB + 1], n = B[j * KB + 2], nx = D[o + NX], ny = D[o + NY], tx = 1 * ny, ty = -1 * nx, mA = D[o + MA], iA = D[o + IA], mB = D[o + MB], iB = D[o + IB]
    let vax = V[a], vay = V[a + 1], wa = V[a + 2], vbx = V[b], vby = V[b + 1], wb = V[b + 2]
    for (let i = 0; i < n; i++) {
      const q = o + (i ? P1 : P0), px = D[q + NI] * nx + D[q + TI] * tx, py = D[q + NI] * ny + D[q + TI] * ty
      wa -= iA * (D[q + RAX] * py - D[q + RAY] * px); vax -= mA * px; vay -= mA * py
      wb += iB * (D[q + RBX] * py - D[q + RBY] * px); vbx += mB * px; vby += mB * py
    }
    V[a] = vax; V[a + 1] = vay; V[a + 2] = wa; V[b] = vbx; V[b + 1] = vby; V[b + 2] = wb
  }
}

/** 一次速度迭代，对应 solveVelocityConstraint：先摩擦，后法向；两个接触点时联立求解 */
function velocity(count: number) {
  const D_ = D, V_ = V, B_ = B
  for (let j = 0, o = 0, k = 0; j < count; j++, o += K, k += KB) {
    const a = B_[k], b = B_[k + 1], n = B_[k + 2], nx = D_[o + NX], ny = D_[o + NY], tx = 1 * ny, ty = -1 * nx, fr = D_[o + FR], ts = D_[o + TS], mA = D_[o + MA], iA = D_[o + IA], mB = D_[o + MB], iB = D_[o + IB]
    let vax = V_[a], vay = V_[a + 1], wa = V_[a + 2], vbx = V_[b], vby = V_[b + 1], wb = V_[b + 2]
    for (let i = 0, q = o + P0; i < n; i++, q += P1 - P0) {
      const rax = D_[q + RAX], ray = D_[q + RAY], rbx = D_[q + RBX], rby = D_[q + RBY], old = D_[q + TI]
      const dx = 0 + vbx + -wb * rby - vax - -wa * ray, dy = 0 + vby + wb * rbx - vay - wa * rax
      const vt = dx * tx + dy * ty - ts, max = fr * D_[q + NI], t = old + D_[q + TM] * -vt, s = t < -max ? -max : t > max ? max : t, l = s - old, px = l * tx, py = l * ty
      D_[q + TI] = s
      vax -= mA * px; vay -= mA * py; wa -= iA * (rax * py - ray * px); vbx += mB * px; vby += mB * py; wb += iB * (rbx * py - rby * px)
    }
    const r1x = D_[o + P0 + RAX], r1y = D_[o + P0 + RAY], s1x = D_[o + P0 + RBX], s1y = D_[o + P0 + RBY]
    if (n === 1) {
      const old = D_[o + P0 + NI], dx = 0 + vbx + -wb * s1y - vax - -wa * r1y, dy = 0 + vby + wb * s1x - vay - wa * r1x
      const vn = dx * nx + dy * ny, s = Math.max(old + -D_[o + P0 + NM] * (vn - D_[o + P0 + BIAS]), 0), l = s - old, px = l * nx, py = l * ny
      D_[o + P0 + NI] = s
      vax -= mA * px; vay -= mA * py; wa -= iA * (r1x * py - r1y * px); vbx += mB * px; vby += mB * py; wb += iB * (s1x * py - s1y * px)
    } else {
      const r2x = D_[o + P1 + RAX], r2y = D_[o + P1 + RAY], s2x = D_[o + P1 + RBX], s2y = D_[o + P1 + RBY], a1 = D_[o + P0 + NI], a2 = D_[o + P1 + NI], k11 = D_[o + K11], k12 = D_[o + K12], k22 = D_[o + K22]
      const d1x = 0 + vbx + -wb * s1y - vax - -wa * r1y, d1y = 0 + vby + wb * s1x - vay - wa * r1x, d2x = 0 + vbx + -wb * s2y - vax - -wa * r2y, d2y = 0 + vby + wb * s2x - vay - wa * r2x
      let b1 = d1x * nx + d1y * ny - D_[o + P0 + BIAS], b2 = d2x * nx + d2y * ny - D_[o + P1 + BIAS]
      b1 -= k11 * a1 + k12 * a2; b2 -= k12 * a1 + k22 * a2
      // 依次试四种接触状态：两点都压紧、只有一点压紧、都分离
      let x1 = -(D_[o + M11] * b1 + D_[o + M12A] * b2), x2 = -(D_[o + M12B] * b1 + D_[o + M22] * b2), ok = x1 >= 0 && x2 >= 0
      if (!ok) {
        x1 = -D_[o + P0 + NM] * b1; x2 = 0; ok = x1 >= 0 && k12 * x1 + b2 >= 0
        if (!ok) { x1 = 0; x2 = -D_[o + P1 + NM] * b2; ok = x2 >= 0 && k12 * x2 + b1 >= 0; if (!ok) { x1 = 0; x2 = 0; ok = b1 >= 0 && b2 >= 0 } }
      }
      if (ok) {
        const e1 = x1 - a1, e2 = x2 - a2, p1x = e1 * nx, p1y = e1 * ny, p2x = e2 * nx, p2y = e2 * ny
        vax = -mA * p1x + -mA * p2x + 1 * vax; vay = -mA * p1y + -mA * p2y + 1 * vay; wa -= iA * (r1x * p1y - r1y * p1x + (r2x * p2y - r2y * p2x))
        vbx = mB * p1x + mB * p2x + 1 * vbx; vby = mB * p1y + mB * p2y + 1 * vby; wb += iB * (s1x * p1y - s1y * p1x + (s2x * p2y - s2y * p2x))
        D_[o + P0 + NI] = x1; D_[o + P1 + NI] = x2
      }
    }
    V_[a] = vax; V_[a + 1] = vay; V_[a + 2] = wa; V_[b] = vbx; V_[b + 1] = vby; V_[b + 2] = wb
  }
}

/** 一次位置修正，返回最大穿透（负数），对应 solvePositionConstraint */
function position(count: number) {
  const slop = S.linearSlop * S.lengthUnitsPerMeter, maxC = -(S.maxLinearCorrection * S.lengthUnitsPerMeter), beta = S.baumgarte
  let min = 0
  for (let j = 0; j < count; j++) {
    const k = j * KB, a = B[k], b = B[k + 1], n = B[k + 3], type = B[k + 4], p = j * KP, o = j * K, mA = D[o + MA], iA = D[o + IA], mB = D[o + MB], iB = D[o + IB], ia = a / 3, ib = b / 3, la = ia * 2, lb = ib * 2, rA = P[p + RA], rB = P[p + RB]
    let least = 0
    for (let i = 0; i < n; i++) {
      turn(ia); turn(ib)
      const ax = X[a], ay = X[a + 1], bx = X[b], by = X[b + 1], ca = Q[a], sa = Q[a + 1], cb = Q[b], sb = Q[b + 1]
      const pax = ax - (ca * L[la] - sa * L[la + 1]), pay = ay - (sa * L[la] + ca * L[la + 1]), pbx = bx - (cb * L[lb] - sb * L[lb + 1]), pby = by - (sb * L[lb] + cb * L[lb + 1])
      const lx = P[p + LPX], ly = P[p + LPY], qx = P[p + LQ + i * 2], qy = P[p + LQ + i * 2 + 1]
      let nx = 0, ny = 0, x = 0, y = 0, sep = 0
      if (type === 0) {
        const q0 = P[p + LQ], q1 = P[p + LQ + 1], ux = ca * lx - sa * ly + pax, uy = sa * lx + ca * ly + pay, wx = cb * q0 - sb * q1 + pbx, wy = sb * q0 + cb * q1 + pby
        nx = wx - ux; ny = wy - uy; const l = Math.sqrt(nx * nx + ny * ny); if (l > 0) { const s = 1 / l; nx *= s; ny *= s }
        x = 0.5 * ux + 0.5 * wx; y = 0.5 * uy + 0.5 * wy; sep = wx * nx + wy * ny - (ux * nx + uy * ny) - rA - rB
      } else if (type === 1) {
        nx = ca * P[p + LNX] - sa * P[p + LNY]; ny = sa * P[p + LNX] + ca * P[p + LNY]
        const ux = ca * lx - sa * ly + pax, uy = sa * lx + ca * ly + pay; x = cb * qx - sb * qy + pbx; y = sb * qx + cb * qy + pby
        sep = x * nx + y * ny - (ux * nx + uy * ny) - rA - rB
      } else {
        nx = cb * P[p + LNX] - sb * P[p + LNY]; ny = sb * P[p + LNX] + cb * P[p + LNY]
        const ux = cb * lx - sb * ly + pbx, uy = sb * lx + cb * ly + pby; x = ca * qx - sa * qy + pax; y = sa * qx + ca * qy + pay
        sep = x * nx + y * ny - (ux * nx + uy * ny) - rA - rB; nx = -nx; ny = -ny
      }
      const rax = x - ax, ray = y - ay, rbx = x - bx, rby = y - by; least = Math.min(least, sep)
      const t = beta * (sep + slop), c = t < maxC ? maxC : t > 0 ? 0 : t, rnA = rax * ny - ray * nx, rnB = rbx * ny - rby * nx, kn = mA + mB + iA * rnA * rnA + iB * rnB * rnB, f = kn > 0 ? -c / kn : 0, px = f * nx, py = f * ny
      X[a] = ax - mA * px; X[a + 1] = ay - mA * py; X[a + 2] -= iA * (rax * py - ray * px); X[b] = bx + mB * px; X[b + 1] = by + mB * py; X[b + 2] += iB * (rbx * py - rby * px)
    }
    min = Math.min(min, least)
  }
  return min
}

// 与关节对象交换数据：只涉及连着关节的物体
const putV = (T: any[]) => { for (const b of T) { const i = b.m_pileIndex * 3, v = b.c_velocity; v.v.x = V[i]; v.v.y = V[i + 1]; v.w = V[i + 2] } }
const getV = (T: any[]) => { for (const b of T) { const i = b.m_pileIndex * 3, v = b.c_velocity; V[i] = v.v.x; V[i + 1] = v.v.y; V[i + 2] = v.w } }
const putX = (T: any[]) => { for (const b of T) { const i = b.m_pileIndex * 3, p = b.c_position; p.c.x = X[i]; p.c.y = X[i + 1]; p.a = X[i + 2] } }
const getX = (T: any[]) => { for (const b of T) { const i = b.m_pileIndex * 3, p = b.c_position; X[i] = p.c.x; X[i + 1] = p.c.y; X[i + 2] = p.a } }

/** 替换 Solver.solveIsland；小岛和少见设置仍交给原版（solveIsland0） */
export function solveIsland(this: any, step: any): void {
  const A: any[] = this.m_bodies, C: any[] = this.m_contacts, J: any[] = this.m_joints, nb = A.length, nc = C.length
  if (nc < MIN_CONTACTS || !step.warmStarting || !step.blockSolve) return this.solveIsland0(step)
  const w = this.m_world, g = w.m_gravity, h = step.dt as number, tied: any[] = []
  reserve(nb, nc)
  for (let i = 0; i < nb; i++) {
    const b = A[i], s = b.m_sweep, q = i * 3; b.m_pileIndex = i
    let vx = b.m_linearVelocity.x, vy = b.m_linearVelocity.y, r = b.m_angularVelocity
    s.c0.x = s.c.x; s.c0.y = s.c.y; s.a0 = s.a
    if (b.isDynamic()) {
      const kg = h * b.m_gravityScale, kf = h * b.m_invMass; vx += kg * g.x; vy += kg * g.y; vx += kf * b.m_force.x; vy += kf * b.m_force.y; r += h * b.m_invI * b.m_torque
      const d = 1 / (1 + h * b.m_linearDamping); vx = d * vx; vy = d * vy; r *= 1 / (1 + h * b.m_angularDamping)
    }
    V[q] = vx; V[q + 1] = vy; V[q + 2] = r; X[q] = s.c.x; X[q + 1] = s.c.y; X[q + 2] = s.a; L[i * 2] = s.localCenter.x; L[i * 2 + 1] = s.localCenter.y; Q[q + 2] = NaN
    if (J.length && b.m_jointList) tied.push(b)
  }
  init(C, step.dtRatio); warm(nc)
  if (J.length) { putX(tied); putV(tied); for (const j of J) j.initVelocityConstraints(step); getV(tied) }
  for (let i = 0; i < step.velocityIterations; i++) {
    if (J.length) { if (i) putV(tied); for (const j of J) j.solveVelocityConstraints(step); getV(tied) }
    velocity(nc)
  }
  // 冲量写回流形，作为下一步的初值
  for (let j = 0; j < nc; j++) {
    const c = C[j], o = j * K, n = B[j * KB + 2], m = c.m_manifold.points
    m[0].normalImpulse = D[o + P0 + NI]; m[0].tangentImpulse = D[o + P0 + TI]; if (n > 1) { m[1].normalImpulse = D[o + P1 + NI]; m[1].tangentImpulse = D[o + P1 + TI] }
  }
  const u = S.lengthUnitsPerMeter, maxT = S.maxTranslation * u, maxT2 = S.maxTranslation * u * S.maxTranslation * u, maxR = S.maxRotation, maxR2 = maxR * maxR
  for (let q = 0; q < nb * 3; q += 3) {
    let vx = V[q], vy = V[q + 1], r = V[q + 2]; const tx = h * vx, ty = h * vy, t2 = tx * tx + ty * ty
    if (t2 > maxT2) { const k = maxT / Math.sqrt(t2); vx *= k; vy *= k }
    const t = h * r; if (t * t > maxR2) r *= maxR / Math.abs(t)
    X[q] += h * vx; X[q + 1] += h * vy; X[q + 2] += h * r; V[q] = vx; V[q + 1] = vy; V[q + 2] = r
  }
  let solved = false
  if (J.length) putV(tied)
  for (let i = 0; i < step.positionIterations; i++) {
    const min = position(nc); let ok = true
    if (J.length) { putX(tied); for (const j of J) { const v = j.solvePositionConstraints(step); ok = ok && v } getX(tied) }
    if (min >= -3 * (S.linearSlop * u) && ok) { solved = true; break }
  }
  if (J.length) getV(tied)
  for (let i = 0; i < nb; i++) {
    const b = A[i], q = i * 3, s = b.m_sweep, p = b.c_position, v = b.c_velocity
    p.c.x = s.c.x = X[q]; p.c.y = s.c.y = X[q + 1]; p.a = s.a = X[q + 2]; v.v.x = b.m_linearVelocity.x = V[q]; v.v.y = b.m_linearVelocity.y = V[q + 1]; v.w = b.m_angularVelocity = V[q + 2]
    b.synchronizeTransform()
  }
  // post-solve 回调从 v_points 读冲量。世界设了 m_hitSpeed 时，速度变化明显不足的接触不必回调（留 0.1% 余量，临界的仍交给回调判断）
  const least = (w.m_hitSpeed ?? -1) * 0.999
  for (let j = 0, o = 0; j < nc; j++, o += K) {
    if ((D[o + P0 + NI] + D[o + P1 + NI]) * (D[o + MA] + D[o + MB]) < least) continue
    const c = C[j], v = c.v_points; v[0].normalImpulse = D[o + P0 + NI]; v[0].tangentImpulse = D[o + P0 + TI]; v[1].normalImpulse = D[o + P1 + NI]; v[1].tangentImpulse = D[o + P1 + TI]
    w.postSolve(c, c.m_impulse)
  }
  if (!w.m_allowSleep) return
  const lin = S.linearSleepTolerance * u * S.linearSleepTolerance * u, ang = S.angularSleepTolerance * S.angularSleepTolerance; let still = Infinity
  for (let i = 0; i < nb; i++) {
    const b = A[i]; if (b.isStatic()) continue
    const v = b.m_linearVelocity
    if (b.m_autoSleepFlag == false || b.m_angularVelocity * b.m_angularVelocity > ang || v.x * v.x + v.y * v.y > lin) { b.m_sleepTime = 0; still = 0 } else { b.m_sleepTime += h; still = Math.min(still, b.m_sleepTime) }
  }
  if (still >= S.timeToSleep && solved) for (const b of A) b.setAwake(false)
}
