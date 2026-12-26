/** 在 Box2D 速度约束求解器内部实现的自定义约束（与其他约束一起迭代，因此力和反作用力自洽）。 */
import { Joint, Vec2, type Body } from 'planck'

const rotv = (a: number, x: number, y: number): [number, number] => { const c = Math.cos(a), s = Math.sin(a); return [c * x - s * y, s * x + c * y] }

/** 液压缸：两端铰接，沿轴向做限速、限力的长度伺服 */
export class LinearActuator extends (Joint as any) {
  la: Vec2; lb: Vec2; speed: number; force: number; target: number; load = 0
  constructor(o: { la: Vec2; lb: Vec2; speed: number; force: number; target: number; collideConnected?: boolean }, a: Body, b: Body) {
    super({ collideConnected: o.collideConnected ?? false }, a, b)
    const t = this as any; t.m_type = 'lab-actuator'
    this.la = o.la; this.lb = o.lb; this.speed = o.speed; this.force = o.force; this.target = o.target; t.imp = 0
  }
  _reset() {}
  getAnchorA() { return (this as any).m_bodyA.getWorldPoint(this.la) }
  getAnchorB() { return (this as any).m_bodyB.getWorldPoint(this.lb) }
  getReactionForce(inv: number) { const t = this as any; return new Vec2((t.ux || 0) * t.imp * inv, (t.uy || 0) * t.imp * inv) }
  getReactionTorque() { return 0 }
  length() { const a = this.getAnchorA(), b = this.getAnchorB(); return Math.hypot(b.x - a.x, b.y - a.y) }
  initVelocityConstraints(step: any) {
    const t = this as any, A = t.m_bodyA, B = t.m_bodyB, pa = A.c_position, pb = B.c_position, ca = A.m_sweep.localCenter, cb = B.m_sweep.localCenter
    ;[t.ax, t.ay] = rotv(pa.a, this.la.x - ca.x, this.la.y - ca.y);[t.bx, t.by] = rotv(pb.a, this.lb.x - cb.x, this.lb.y - cb.y)
    let ux = pb.c.x + t.bx - pa.c.x - t.ax, uy = pb.c.y + t.by - pa.c.y - t.ay
    const L = Math.hypot(ux, uy); if (L < 1e-4) { t.mass = 0; t.imp = 0; t.ux = t.uy = 0; return }
    ux /= L; uy /= L; t.ux = ux; t.uy = uy
    t.crA = t.ax * uy - t.ay * ux; t.crB = t.bx * uy - t.by * ux
    const k = A.m_invMass + B.m_invMass + A.m_invI * t.crA ** 2 + B.m_invI * t.crB ** 2
    t.mass = k > 0 ? 1 / k : 0
    t.v = Math.max(-this.speed, Math.min(this.speed, (this.target - L) * 0.2 * step.inv_dt)); t.max = this.force * step.dt
    if (step.warmStarting) { t.imp = Math.max(-t.max, Math.min(t.max, t.imp * step.dtRatio)); this.apply(t.imp) } else t.imp = 0
  }
  apply(p: number) {
    const t = this as any, A = t.m_bodyA, B = t.m_bodyB, va = A.c_velocity, vb = B.c_velocity
    va.v.x -= A.m_invMass * p * t.ux; va.v.y -= A.m_invMass * p * t.uy; va.w -= A.m_invI * p * t.crA
    vb.v.x += B.m_invMass * p * t.ux; vb.v.y += B.m_invMass * p * t.uy; vb.w += B.m_invI * p * t.crB
  }
  solveVelocityConstraints() {
    const t = this as any; if (!t.mass) return
    const va = t.m_bodyA.c_velocity, vb = t.m_bodyB.c_velocity
    const cd = t.ux * (vb.v.x - vb.w * t.by - va.v.x + va.w * t.ay) + t.uy * (vb.v.y + vb.w * t.bx - va.v.y - va.w * t.ax) - t.v
    const old = t.imp; t.imp = Math.max(-t.max, Math.min(t.max, old - t.mass * cd)); this.apply(t.imp - old)
  }
  solvePositionConstraints() { return true }
}

/**
 * 转角耦合约束：θ2 = f(θ1)，θ 均为各自铰链的相对转角。
 * 皮带：f = k·θ1（超过打滑力矩时打滑）；万向节：tanθ2 = tanθ1·cosβ 的真实不等速关系。
 */
export class AngleCoupling extends (Joint as any) {
  f: (a: number) => number; df: (a: number) => number; maxTorque: number; j1: any; j2: any; offset: number
  constructor(o: { f: (a: number) => number; df: (a: number) => number; maxTorque: number }, j1: any, j2: any) {
    super({ collideConnected: true }, j1.getBodyB(), j2.getBodyB())
    const t = this as any; t.m_type = 'lab-coupling'; t.C = j1.getBodyA(); t.D = j2.getBodyA()
    this.f = o.f; this.df = o.df; this.maxTorque = o.maxTorque; this.j1 = j1; this.j2 = j2; t.imp = 0
    this.offset = j2.getJointAngle() - o.f(j1.getJointAngle())
  }
  _reset() {}
  getAnchorA() { return (this as any).m_bodyA.getPosition() }
  getAnchorB() { return (this as any).m_bodyB.getPosition() }
  getReactionForce() { return new Vec2(0, 0) }
  getReactionTorque(inv: number) { return (this as any).imp * inv }
  initVelocityConstraints(step: any) {
    const t = this as any, a = t.m_bodyA, b = t.m_bodyB, c = t.C, d = t.D
    const th1 = a.c_position.a - (c.c_position?.a ?? c.getAngle()) - this.j1.m_referenceAngle, th2 = b.c_position.a - (d.c_position?.a ?? d.getAngle()) - this.j2.m_referenceAngle
    t.k = this.df(th1); t.max = this.maxTorque * step.dt
    if (Math.abs(t.imp) >= t.max * 0.999 && t.max > 0) this.offset = th2 - this.f(th1)
    const err = th2 - this.f(th1) - this.offset
    t.bias = Math.max(-4, Math.min(4, err * 0.15 * step.inv_dt))
    const K = b.m_invI + d.m_invI + t.k * t.k * (a.m_invI + c.m_invI); t.mass = K > 0 ? 1 / K : 0
    if (step.warmStarting) { t.imp *= step.dtRatio; this.apply(t.imp) } else t.imp = 0
  }
  apply(p: number) {
    const t = this as any
    t.m_bodyB.c_velocity.w += t.m_bodyB.m_invI * p; if (t.D.m_invI) t.D.c_velocity.w -= t.D.m_invI * p
    t.m_bodyA.c_velocity.w -= t.k * t.m_bodyA.m_invI * p; if (t.C.m_invI) t.C.c_velocity.w += t.k * t.C.m_invI * p
  }
  solveVelocityConstraints() {
    const t = this as any, w = (b: any) => b.m_invI ? b.c_velocity.w : b.getAngularVelocity()
    const cd = w(t.m_bodyB) - w(t.D) - t.k * (w(t.m_bodyA) - w(t.C)) + t.bias
    const old = t.imp; t.imp = Math.max(-t.max, Math.min(t.max, old - t.mass * cd)); this.apply(t.imp - old)
  }
  solvePositionConstraints() { return true }
}
/** 万向节输出角：连续展开的 atan2(sinθ·cosβ, cosθ) */
export const cardanF = (beta: number) => (a: number) => { const q = Math.atan2(Math.sin(a) * Math.cos(beta), Math.cos(a)); return q + 2 * Math.PI * Math.round((a - q) / (2 * Math.PI)) }
export const cardanDf = (beta: number) => (a: number) => { const c = Math.cos(beta), s = Math.sin(a), k = Math.cos(a); return c / (k * k + c * c * s * s) }
