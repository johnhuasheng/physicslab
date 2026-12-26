/** 二维信号流引擎：在公共核心上实现二维世界的传感器与执行器。 */
import { Vec2, WeldJoint, type Fixture } from 'planck'
import type { SimWorld } from '../sim/world'
import { LogicCore, hi, type In, type RT } from './core'
import { NODE_TYPES } from './nodes'

export class LogicEngine extends LogicCore {
  constructor(private w: SimWorld) { super(NODE_TYPES); this.load() }
  protected graph() { return this.w.doc.logic }
  protected drop(r: RT) { if (r.st.hold && this.held(r.st.hold)) this.w.world.destroyJoint(r.st.hold.j) }
  step(dt: number) { this.run(dt, this.w.t, this.w.steps) }
  /** 吸附约束是否仍有效（物体可能已被删除或打碎） */
  private held(h: { j: any }) { for (let j = this.w.world.getJointList(); j; j = j.getNext()) if (j === h.j) return true; return false }
  private ray(b: any, lx: number, ly: number, ang: number, max: number) {
    const o = b.getWorldPoint(new Vec2(lx, ly)), a = b.getAngle() + ang, e = new Vec2(o.x + Math.cos(a) * max, o.y + Math.sin(a) * max); let best = 1, hit: any = null
    this.w.world.rayCast(o, e, (f: Fixture, _p: any, _n: any, fr: number) => { if (f.getBody() === b || f.isSensor() || f.getFilterCategoryBits() === 0) return -1; best = fr; hit = f.getBody(); return fr })
    return { d: best * max, hit }
  }
  protected io(r: RT, I: In, wired: (i: number) => boolean, dt: number) {
    const w = this.w, p = r.n.p, s = r.st, o = r.out
    const rb = p.body ? w.bodies.get(p.body) : undefined, b = rb?.body
      switch (r.n.type) {
        // —— 传感器
        case 'pos': if (b) { const q = b.getPosition(); o[0] = q.x; o[1] = q.y } break
        case 'vel': if (b) { const v = b.getLinearVelocity(); o[0] = v.x; o[1] = v.y; o[2] = v.length() } break
        case 'angle': if (b) { o[0] = b.getAngle() * 180 / Math.PI; o[1] = b.getAngularVelocity() * 180 / Math.PI } break
        case 'jangle': { const j = w.joints.get(p.joint); const k = j?.doc.type === 'prismatic' || j?.doc.type === 'hydraulic' ? 1 : 180 / Math.PI; o[0] = w.jointAngle(p.joint) * k; o[1] = w.jointSpeed(p.joint) * (k === 1 ? 1 : 30 / Math.PI); break }
        case 'range': if (b) { const h = this.ray(b, p.lx ?? 0, p.ly ?? 0, (p.dir ?? 0) * Math.PI / 180, p.max ?? 5); o[0] = h.d; o[1] = h.hit ? 1 : 0; s.len = h.d } break
        case 'photo': if (b) { const h = this.ray(b, p.lx ?? 0, p.ly ?? 0, (p.dir ?? -90) * Math.PI / 180, p.max ?? 3); const id = h.hit?.getUserData(); const d = id && w.bodies.get(id)?.doc; o[0] = d && (!p.filter || d.name.includes(p.filter) || d.material === p.filter) ? 1 : 0; s.len = h.d } break
        case 'force': if (rb) { const c = w.contactForce(rb); o[0] = Math.hypot(c.fx, c.fy); o[1] = c.n > 0 ? 1 : 0 } break
        case 'touch': if (b) { let q = 0; for (let c = b.getContactList(); c; c = c.next) if (c.contact.isTouching() && (!p.other || c.other?.getUserData() === p.other)) q = 1; o[0] = q } break
        case 'jforce': { const j = w.joints.get(p.joint); o[0] = j ? Math.hypot(j.fx, j.fy) : 0; o[1] = j?.torque ?? 0; break }
        case 'zone': { let q = 0; for (const x of w.bodies.values()) { const c = x.body.getPosition(); if (!x.doc.fixed && Math.abs(c.x - p.x) < p.w / 2 && Math.abs(c.y - p.y) < p.h / 2 && (!p.filter || x.doc.name.includes(p.filter) || x.doc.material === p.filter)) q++ } o[0] = q > 0 ? 1 : 0; o[1] = q; break }
        // —— 执行器
        case 'motor': { const j = w.joints.get(p.joint); if (!j) break; if (wired(1) && !hi(I(1))) { j.cmd = 0; j.torqueCmd = undefined; if (p.free) j.torqueCmd = 0; break } if (p.mode === 'torque') { const u = I(0) * (+p.gain || 1); j.cmd = Math.sign(u) * 3000; j.torqueCmd = Math.abs(u); } else { j.cmd = wired(0) ? I(0) * (+p.gain || 1) : undefined; j.torqueCmd = undefined } break }
        case 'dcmotor': { const j = w.joints.get(p.joint); if (!j) break; const U = Math.max(-p.Um, Math.min(p.Um, I(0))), om = w.jointSpeed(p.joint), L = Math.max(1e-5, +p.L); s.i = ((s.i ?? 0) + dt / L * (U - p.K * om)) / (1 + dt * p.R / L); const T = p.K * s.i; j.cmd = Math.sign(T) * 3000; j.torqueCmd = Math.abs(T); o[0] = s.i; o[1] = om * 30 / Math.PI; break }
        case 'cyl': { const j = w.joints.get(p.joint); if (j) j.cmd = Math.max(0, Math.min(1, I(0))); break }
        case 'brake': { const j = w.joints.get(p.joint); if (j) j.brake = hi(I(0)); break }
        case 'switch': { const on = hi(I(0)) !== !!p.inv; if (s.on !== on) { s.on = on; w.setJointEnabled(p.joint, on) } break }
        case 'thrust': if (b) { const u = I(0) * (+p.F || 0); s.u = u; if (u) { const a = b.getAngle() + (p.dir ?? 90) * Math.PI / 180; b.applyForce(new Vec2(Math.cos(a) * u, Math.sin(a) * u), b.getWorldPoint(new Vec2(p.lx ?? 0, p.ly ?? 0)), true) } } break
        case 'magnet': {
          s.on = hi(I(0)); if (s.hold && !this.held(s.hold)) s.hold = null
          if (!b || !s.on) { if (s.hold) { w.world.destroyJoint(s.hold.j); s.hold = null } break }
          const q = b.getWorldPoint(new Vec2(p.lx ?? 0, p.ly ?? 0)), R = +p.range || 1.5, Fm = +p.F || 500
          if (s.hold) { const f = s.hold.j.getReactionForce(1 / dt).length(); if (f <= Fm) break;; w.world.destroyJoint(s.hold.j); s.hold = null; s.cool = 0.3 }
          s.cool = (s.cool ?? 0) - dt; if (s.cool > 0) break
          for (const x of w.bodies.values()) {
            if (x === rb || !x.body.isDynamic() || x.doc.material !== 'steel') continue
            const c = x.body.getWorldCenter(), dx = q.x - c.x, dy = q.y - c.y, d = Math.hypot(dx, dy); if (d > R || d < 1e-3) continue
            const F = Fm / (1 + (d / (R * 0.3)) ** 2), f = new Vec2(dx / d * F, dy / d * F); x.body.applyForce(f, c, true); b.applyForce(new Vec2(-f.x, -f.y), q, true)
            // 贴合后吸住：用焊接约束表示静吸附，拉脱力超过最大吸力即松开
            let touch = 0; for (let e = b.getContactList(); e; e = e.next) if (e.other === x.body && e.contact.isTouching()) touch = 1
            const va = b.getLinearVelocityFromWorldPoint(c), vb = x.body.getLinearVelocity()
            if (touch && Math.hypot(va.x - vb.x, va.y - vb.y) < 1.5) { s.hold = { j: w.world.createJoint(new WeldJoint({ collideConnected: true }, b, x.body, q)) }; break }
          }
          break
        }
        case 'conveyor': if (rb) { const v = I(0) * (+p.v || 1); if (rb.doc.surface !== v) { rb.doc = { ...rb.doc, surface: v || undefined }; for (let c = b!.getContactList(); c; c = c.next) c.other?.setAwake(true) } } break
        case 'collider': { const on = hi(I(0)); if (s.on !== on) { s.on = on; w.setCollide(p.body, on) } break }
        case 'spawner': {
          const x = hi(I(0)); if (x && !s.p && (s.n ?? 0) < (+p.max || 200) && p.items?.length) { const it = p.items[(s.n ?? 0) % p.items.length]; w.spawn({ ...it, id: w.newId('sp'), x: p.x, y: p.y }); s.n = (s.n ?? 0) + 1 } s.p = x; o[0] = s.n ?? 0; break
        }
        case 'remover': { let n = 0; for (const [id, x] of [...w.bodies]) { const c = x.body.getPosition(); if (!x.doc.fixed && id.includes('~') && Math.abs(c.x - p.x) < p.w / 2 && Math.abs(c.y - p.y) < p.h / 2) { w.despawn(id); n++ } } s.n = (s.n ?? 0) + n; o[0] = s.n; break }
      }
  }
}
