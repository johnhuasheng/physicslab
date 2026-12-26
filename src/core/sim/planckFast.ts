/**
 * Planck 1.4.2 的等价加速。只省去不影响结果的工作，计算次序与每个浮点数都和原版相同（e2e/bodies.mjs 与 tests/planckfast.test.ts 逐位核对）。
 * 依赖 Planck 内部字段，因此 package.json 固定了版本；升级 Planck 时要重新核对。
 * 接触岛的求解在 planckSolve.ts。
 */
import { Contact, World } from 'planck'
import { solveIsland } from './planckSolve'

/**
 * 更新一个接触。原版先把整个流形复制到临时对象再清零，这里只记下会用到的旧冲量。
 * 碰撞函数会重写它用到的全部字段，读取方都以 pointCount 为准，不会看到旧值。pre-solve 回调因此收不到旧流形（本项目不用）。
 */
function update(this: any, listener: any) {
  const fA = this.m_fixtureA, fB = this.m_fixtureB
  if (fA.m_isSensor || fB.m_isSensor) return this.update0(listener)
  const bA = fA.m_body, bB = fB.m_body, m = this.m_manifold, P = m.points, had = m.pointCount, was = this.m_touchingFlag
  let k0 = 0, n0 = 0, t0 = 0, k1 = 0, n1 = 0, t1 = 0
  if (had > 0) { const p = P[0]; k0 = p.id.key; n0 = p.normalImpulse; t0 = p.tangentImpulse }
  if (had > 1) { const p = P[1]; k1 = p.id.key; n1 = p.normalImpulse; t1 = p.tangentImpulse }
  this.m_enabledFlag = true; m.type = -1; m.pointCount = 0
  this.m_evaluateFcn(m, bA.m_xf, fA, this.m_indexA, bB.m_xf, fB, this.m_indexB)
  const n = m.pointCount, touching = n > 0
  for (let i = 0; i < n; i++) {
    const p = P[i], k = p.id.key
    if (had > 0 && k === k0) { p.normalImpulse = n0; p.tangentImpulse = t0 } else if (had > 1 && k === k1) { p.normalImpulse = n1; p.tangentImpulse = t1 } else { p.normalImpulse = 0; p.tangentImpulse = 0 }
  }
  if (touching !== was) { bA.setAwake(true); bB.setAwake(true) }
  this.m_touchingFlag = touching
  if (!listener) return
  if (!was && touching) listener.beginContact(this)
  if (was && !touching) listener.endContact(this)
  if (touching) listener.preSolve(this, null)
}

const free = (b: any) => b.isDynamic() && !b.isBullet()

/** 宽相位树的叶子。原版每次都按编号查哈希表，这里记在代理上；代理重建后编号会变，据此判断是否过期 */
const leaf = (tree: any, p: any) => { const n = p.m_leaf; return n && n.id === p.proxyId ? n : (p.m_leaf = tree.m_nodes[p.proxyId]) }

// 本步碰到的接触 T，以及按物体串起来的链表。每个接触 k 有两条边 2k、2k+1，OTHER 为对方物体编号。
// 世界的接触表与每个物体的接触表都是新的在前，所以按前者的次序追加，得到的次序与物体自己的接触表相同
let HEAD = new Int32Array(0), TAIL = new Int32Array(0), NEXT = new Int32Array(0), OTHER = new Int32Array(0), DONE = new Uint8Array(0)
const T: any[] = [], BODY: any[] = []
const link = (b: number, e: number, other: number) => { NEXT[e] = -1; OTHER[e] = other; if (HEAD[b] < 0) HEAD[b] = e; else NEXT[TAIL[b]] = e; TAIL[b] = e }

/**
 * 一个世界的全部相邻对，按产生次序排列（世界的接触表正好是倒序）。A、B 为两个代理的槽位，HIT 为是否碰到。
 * 大堆里约四分之三的相邻对并没有碰到，只读这几个数组就能排除，不必访问接触、物体和包围盒对象。
 */
class Pairs {
  list: any[] = []; A = new Int32Array(64); B = new Int32Array(64); HIT = new Uint8Array(64); holes = 0; slots = 0; live = 0; refilter = true
  constructor(w: any) { const l: any[] = []; for (let c = w.m_contactList; c; c = c.m_next) l.push(c); for (let i = l.length - 1; i >= 0; i--) this.add(l[i]) }
  slot(p: any) { if (p.m_pairs !== this) { p.m_pairs = this; p.m_slot = this.slots++ } return p.m_slot as number }
  add(c: any) {
    const k = this.list.length
    if (k >= this.A.length) { const g = (a: any, T: any) => { const b = new T(a.length * 2); b.set(a); return b }; this.A = g(this.A, Int32Array); this.B = g(this.B, Int32Array); this.HIT = g(this.HIT, Uint8Array) }
    this.list.push(c); c.m_at = k; this.A[k] = this.slot(c.m_fixtureA.m_proxies[c.m_indexA]); this.B[k] = this.slot(c.m_fixtureB.m_proxies[c.m_indexB]); this.HIT[k] = c.m_touchingFlag ? 1 : 0
  }
  drop(c: any) { if (this.list[c.m_at] === c) { this.list[c.m_at] = null; this.holes++ } }
}
/** 空位或废弃槽位过多时重建，保持紧凑 */
const pairs = (w: any): Pairs => { const p = w.m_pairs as Pairs | undefined; return p && p.holes < 256 + p.list.length / 4 && p.slots < 1024 + 4 * p.live ? p : (w.m_pairs = new Pairs(w)) }
function createContact(this: any, a: any, b: any) { const head = this.m_contactList; this.createContact0(a, b); if (this.m_pairs && this.m_contactList !== head) this.m_pairs.add(this.m_contactList) }
function destroyContact(this: any, c: any) { this.m_pairs?.drop(c); this.destroyContact0(c) }
function flagForFiltering(this: any) { this.m_filterFlag = true; const p = this.m_fixtureA?.m_body.m_world.m_pairs; if (p) p.refilter = true }

// 每个槽位：代理包围盒 4 个数、宽相位包围盒 4 个数，所属物体的编号。每个物体：1 清醒且非静态，2 不参与连续碰撞
let BOX = new Float64Array(0), OWNER = new Int32Array(0), STATE = new Uint8Array(0)
const state = (b: any) => (b.m_awakeFlag && !b.isStatic() ? 1 : 0) | (free(b) ? 2 : 0)

/**
 * 更新全部接触，同时记下碰到的接触（供划分接触岛）和连续碰撞检测要用的接触，省去之后几次遍历。
 * 代理的包围盒含本步起止两个位置和碰撞半径 r，两盒分离得够远时形状必然没有碰到，不必做细查。
 * 圆按真实距离判断，盒分离就够了。两个多边形沿边的法线判断，侧向又放宽 2r，尖角处真实距离可达 √2·2r，比盒多出 0.83r，因此余量取最大的 r。
 */
function updateContacts(this: any) {
  const tree = this.m_broadPhase.m_tree, keep: any[] = [], P = pairs(this), list = P.list, most = list.length
  let nb = 0, nt = 0, live = 0, exact = true, margin = 0
  if (HEAD.length < this.m_bodyCount) { const n = Math.ceil(this.m_bodyCount * 1.5); HEAD = new Int32Array(n); TAIL = new Int32Array(n); STATE = new Uint8Array(n) }
  if (DONE.length < most) { const n = Math.ceil(most * 1.5); NEXT = new Int32Array(n * 2); OTHER = new Int32Array(n * 2); DONE = new Uint8Array(n) }
  for (let b = this.m_bodyList; b; b = b.m_next) {
    b.m_order = nb; HEAD[nb] = -1; STATE[nb] = state(b); BODY[nb] = b
    if (b.isKinematic()) exact = false // 运动学物体在连续碰撞之后不更新包围盒，有它们时不走捷径
    for (let f = b.m_fixtureList; f; f = f.m_next) {
      if (f.m_shape.m_type === 'polygon' && f.m_shape.m_radius > margin) margin = f.m_shape.m_radius
      for (let i = 0; i < f.m_proxyCount; i++) {
        const p = f.m_proxies[i], s = P.slot(p), q = s * 8
        if (s >= OWNER.length) { const n = Math.ceil((s + 1) * 1.5), x = new Float64Array(n * 8), o = new Int32Array(n); x.set(BOX); o.set(OWNER); BOX = x; OWNER = o }
        live++; const l = p.aabb.lowerBound, u = p.aabb.upperBound, F = leaf(tree, p).aabb
        OWNER[s] = nb; BOX[q] = l.x; BOX[q + 1] = l.y; BOX[q + 2] = u.x; BOX[q + 3] = u.y; BOX[q + 4] = F.lowerBound.x; BOX[q + 5] = F.lowerBound.y; BOX[q + 6] = F.upperBound.x; BOX[q + 7] = F.upperBound.y
      }
    }
    nb++
  }
  BODY.length = nb; T.length = 0; margin += 1e-6 // 另留 1 微米避开舍入
  const A = P.A, B = P.B, HIT = P.HIT, X = BOX, quick = exact && !P.refilter
  for (let k = most - 1; k >= 0; k--) {
    const a = A[k] * 8, b = B[k] * 8, ia = OWNER[A[k]], ib = OWNER[B[k]]
    if (quick && !HIT[k] && (STATE[ia] & STATE[ib] & 2)) {
      if (!((STATE[ia] | STATE[ib]) & 1)) continue
      if (X[b] - X[a + 2] > margin || X[a] - X[b + 2] > margin || X[b + 1] - X[a + 3] > margin || X[a + 1] - X[b + 3] > margin) {
        if (X[b + 4] - X[a + 6] > 0 || X[a + 4] - X[b + 6] > 0 || X[b + 5] - X[a + 7] > 0 || X[a + 5] - X[b + 7] > 0) { const c = list[k]; if (c) { this.destroyContact(c); STATE[ia] = state(BODY[ia]); STATE[ib] = state(BODY[ib]) } }
        continue
      }
    }
    const c = list[k]; if (!c) continue
    const fA = c.m_fixtureA, fB = c.m_fixtureB, bA = fA.m_body, bB = fB.m_body
    if (c.m_filterFlag) {
      if (!bB.shouldCollide(bA) || !fB.shouldCollide(fA)) { this.destroyContact(c); STATE[ia] = state(bA); STATE[ib] = state(bB); continue }
      c.m_filterFlag = false
    }
    if ((STATE[ia] | STATE[ib]) & 1) {
      const gone = X[b + 4] - X[a + 6] > 0 || X[a + 4] - X[b + 6] > 0 || X[b + 5] - X[a + 7] > 0 || X[a + 5] - X[b + 7] > 0
      if (gone) this.destroyContact(c); else { c.update(this); HIT[k] = c.m_touchingFlag ? 1 : 0 }
      // 开始或停止接触会唤醒物体，后面的接触要看到
      STATE[ia] = state(bA); STATE[ib] = state(bB); if (gone) continue
    }
    if (c.m_touchingFlag && c.m_enabledFlag && !fA.m_isSensor && !fB.m_isSensor) { T.push(c); DONE[nt] = 0; link(ia, nt * 2, ib); link(ib, nt * 2 + 1, ia); nt++ }
    if (!(STATE[ia] & STATE[ib] & 2)) keep.push(c)
  }
  P.refilter = false; P.live = live; this.m_keep = keep; this.m_keepHead = this.m_contactList; this.m_keepCount = this.m_contactCount
}

/** 寻找接触岛并求解。次序与原版相同，只是沿 updateContacts 记下的链表走，不再逐个检查没有碰到的接触 */
function solveWorld(this: any, step: any) {
  const w = this.m_world, stack = this.m_stack
  for (const b of BODY) b.m_islandFlag = false
  for (let j = w.m_jointList; j; j = j.m_next) j.m_islandFlag = false
  for (const seed of BODY) {
    if (seed.m_islandFlag || !seed.m_awakeFlag || !seed.isActive() || seed.isStatic()) continue
    this.clear(); stack.push(seed); seed.m_islandFlag = true
    const B = this.m_bodies, C = this.m_contacts
    while (stack.length > 0) {
      const b = stack.pop(); B.push(b); b.m_awakeFlag = true
      if (b.isStatic()) continue
      for (let e = HEAD[b.m_order]; e >= 0; e = NEXT[e]) {
        const k = e >> 1; if (DONE[k]) continue
        DONE[k] = 1; C.push(T[k])
        const o = BODY[OTHER[e]]; if (o.m_islandFlag) continue
        stack.push(o); o.m_islandFlag = true
      }
      for (let e = b.m_jointList; e; e = e.next) {
        const o = e.other; if (e.joint.m_islandFlag || !o.isActive()) continue
        this.addJoint(e.joint); e.joint.m_islandFlag = true
        if (o.m_islandFlag) continue
        stack.push(o); o.m_islandFlag = true
      }
    }
    this.solveIsland(step)
    for (const b of B) if (b.isStatic()) b.m_islandFlag = false
  }
  T.length = BODY.length = 0 // 不留引用，世界销毁后可以回收
}

/** 为移动过的代理寻找新的相邻对。遍历次序与原版相同，直接用树节点，不查哈希表、不逐个回调 */
function findNewContacts(this: any) {
  const tree = this.m_broadPhase.m_tree, moved: any[] = this.m_broadPhase.m_moveBuffer, stack: any[] = []
  while (moved.length > 0) {
    const id = moved.pop(); if (id === null) continue
    const me = tree.m_nodes[id], box = me.aabb, lx = box.lowerBound.x, ly = box.lowerBound.y, ux = box.upperBound.x, uy = box.upperBound.y
    stack.push(tree.m_root)
    while (stack.length > 0) {
      const n = stack.pop(); if (!n) continue
      const l = n.aabb.lowerBound, u = n.aabb.upperBound
      if (lx - u.x > 0 || ly - u.y > 0 || l.x - ux > 0 || l.y - uy > 0) continue
      if (!n.isLeaf()) stack.push(n.child1, n.child2)
      else if (n !== me) { if (n.id < id) this.createContact(n.userData, me.userData); else this.createContact(me.userData, n.userData) }
    }
  }
}

/**
 * 连续碰撞检测只处理至少一方是静态、运动学或子弹物体的接触，但原版每处理一次撞击都要把全部接触扫一遍。
 * 这里临时换成只含这些接触的链表，原算法运行后恢复。被跳过的接触本来就不会参与计算，它们的标志也会在下一步开始时重置。
 */
function toi(this: any, step: any) {
  const w = this.m_world, solve = this.solveTOI0
  if (!w.m_stepComplete) return solve.call(this, step)
  const keep: any[] = [], prev: any[] = [], next: any[] = [], first = w.m_contactList, add = (c: any) => { keep.push(c); prev.push(c.m_prev); next.push(c.m_next) }
  // 更新接触之后新出现的都在表头，只需检查它们；数目对不上（中途有接触被删）时老实地扫一遍
  let c = first, fresh = 0; for (; c && c !== w.m_keepHead; c = c.m_next) { fresh++; if (!free(c.m_fixtureA.m_body) || !free(c.m_fixtureB.m_body)) add(c) }
  if (w.m_keep && c === w.m_keepHead && fresh + w.m_keepCount === w.m_contactCount) for (const k of w.m_keep) add(k)
  else { keep.length = prev.length = next.length = 0; for (let k = first; k; k = k.m_next) if (!free(k.m_fixtureA.m_body) || !free(k.m_fixtureB.m_body)) add(k) }
  w.m_keep = null
  const n = keep.length, head = n ? keep[0] : null
  for (let i = 0; i < n; i++) { keep[i].m_prev = i ? keep[i - 1] : null; keep[i].m_next = i + 1 < n ? keep[i + 1] : null }
  w.m_contactList = head; const P = w.m_pairs as Pairs | undefined, before = P?.list.length ?? 0
  try { solve.call(this, step) } finally {
    // 运行中新产生的接触加在表头，接回原链表之前
    let last: any = null; for (let c = w.m_contactList; c && c !== head; c = c.m_next) last = c
    for (let i = 0; i < n; i++) { keep[i].m_prev = prev[i]; keep[i].m_next = next[i] }
    if (last) { last.m_next = first; if (first) first.m_prev = last } else w.m_contactList = first
    if (P) { for (const c of keep) P.HIT[c.m_at] = c.m_touchingFlag ? 1 : 0; for (let k = before; k < P.list.length; k++) if (P.list[k]) P.HIT[k] = P.list[k].m_touchingFlag ? 1 : 0 }
  }
}
/** 小接触岛与连续碰撞的 post-solve 回调：与 planckSolve.ts 相同，速度变化明显不足的不回调 */
function postSolveIsland(this: any) {
  const w = this.m_world, least = (w.m_hitSpeed ?? -1) * 0.999
  for (const c of this.m_contacts) { const v = c.v_points; if ((v[0].normalImpulse + v[1].normalImpulse) * (c.v_invMassA + c.v_invMassB) < least) continue; w.postSolve(c, c.m_impulse) }
}
let on = false
/** 启用或停用（停用只供对照测试） */
export function planckFast(use = true) {
  if (use === on) return; on = use
  const C = Contact.prototype as any, W = World.prototype as any, S = Object.getPrototypeOf((new World() as any).m_solver)
  C.update0 ??= C.update; C.flag0 ??= C.flagForFiltering; W.createContact0 ??= W.createContact; W.destroyContact0 ??= W.destroyContact; W.updateContacts0 ??= W.updateContacts; W.findNewContacts0 ??= W.findNewContacts; S.solveWorld0 ??= S.solveWorld; S.solveTOI0 ??= S.solveWorldTOI; S.solveIsland0 ??= S.solveIsland; S.post0 ??= S.postSolveIsland
  C.flagForFiltering = use ? flagForFiltering : C.flag0; W.createContact = use ? createContact : W.createContact0; W.destroyContact = use ? destroyContact : W.destroyContact0
  C.update = use ? update : C.update0; W.updateContacts = use ? updateContacts : W.updateContacts0; W.findNewContacts = use ? findNewContacts : W.findNewContacts0
  S.solveWorld = use ? solveWorld : S.solveWorld0; S.solveWorldTOI = use ? toi : S.solveTOI0; S.solveIsland = use ? solveIsland : S.solveIsland0; S.postSolveIsland = use ? postSolveIsland : S.post0
}
