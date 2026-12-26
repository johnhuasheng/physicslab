import type { Body } from 'planck'

/** 只处理物体很多的堆；小场景完全不经过这里的调整 */
export const PILE = 300
const EVERY = 6, BOOST = 25, GIVE_UP = 20
const SLOW2 = 0.1 ** 2, REST2 = 0.03 ** 2, REST_W = 0.2, CALM = 0.85, STILL = 0.5

/**
 * 让大堆静下来。
 * 引擎要求相互接触的全部物体同时静止 0.5 s 才休眠。上千个物体的堆在默认迭代次数下不收敛，
 * 总有个别物体在微滑，于是整堆永远清醒。这里做两件事：
 * 1. 多数物体已经很慢时临时提高速度迭代，让堆真正收敛；超过 GIVE_UP 秒仍不休眠就放弃，避免白白变慢。
 * 2. 整堆都低于 3 cm/s 且 85% 的物体已静止 0.5 s 时，让整堆休眠。残余的微小滑动会被停掉。
 */
export class PileSettler {
  /** 本步应使用的最低速度迭代次数，0 表示不干预 */
  minIter = 0
  private n = 0; private spent = 0

  /** @param held 不允许强制休眠的物体，例如连着关节或弹簧的 */
  update(bodies: Iterable<Body>, dt: number, canSleep: boolean, held: (b: Body) => boolean) {
    if (this.n++ % EVERY) return
    const awake: Body[] = []; let slow = 0
    for (const b of bodies) if (b.isDynamic() && b.isAwake()) { awake.push(b); if (b.getLinearVelocity().lengthSquared() < SLOW2) slow++ }
    if (awake.length <= PILE || slow * 2 <= awake.length) { this.minIter = 0; this.spent = 0; return }
    this.minIter = this.spent < GIVE_UP ? BOOST : 0; this.spent += EVERY * dt
    if (!canSleep) return
    const seen = new Set<Body>()
    for (const b of awake) if (!seen.has(b)) { const pile = this.collect(b, seen, held); if (pile) for (const q of pile) q.setAwake(false) }
  }

  /** 收集与 start 相互接触的动态物体；整堆可以休眠时返回它们，否则返回 null */
  private collect(start: Body, seen: Set<Body>, held: (b: Body) => boolean): Body[] | null {
    const pile = [start]; seen.add(start); let calm = 0, ok = true
    for (let i = 0; i < pile.length; i++) {
      const b = pile[i]
      if (b.getLinearVelocity().lengthSquared() > REST2 || Math.abs(b.getAngularVelocity()) > REST_W || held(b)) ok = false
      if ((b as unknown as { m_sleepTime: number }).m_sleepTime >= STILL) calm++
      for (let e = b.getContactList(); e; e = e.next) {
        if (!e.contact.isTouching() || !e.other) continue
        if (e.contact.getTangentSpeed() || e.other.isKinematic()) ok = false // 传送带
        if (e.other.isDynamic() && !seen.has(e.other)) { seen.add(e.other); pile.push(e.other) }
      }
    }
    return ok && pile.length > PILE && calm > CALM * pile.length ? pile : null
  }
}
