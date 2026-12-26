/** 本地存档：IndexedDB。不可用时（私密模式等）退化为内存。 */
import type { SceneDoc } from '../core/model'
import { registerMaterial, type Material } from '../core/materials'
export interface Save { id: string; name: string; at: number; doc: SceneDoc; auto?: boolean }
let dbp: Promise<IDBDatabase> | null = null; const mem = new Map<string, any>()
const db = () => dbp ??= new Promise((ok, no) => { const r = indexedDB.open('physicslab', 2); r.onupgradeneeded = () => { for (const s of ['saves', 'kv']) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s) }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) })
async function run<T>(store: string, m: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> { const d = await db(); return new Promise((ok, no) => { const q = f(d.transaction(store, m).objectStore(store)); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error) }) }
export const put = async (s: string, k: string, v: any) => { try { await run(s, 'readwrite', o => o.put(v, k)) } catch { mem.set(s + k, v) } }
export const get = async <T,>(s: string, k: string): Promise<T | undefined> => { try { return await run(s, 'readonly', o => o.get(k)) as T } catch { return mem.get(s + k) } }
export const del = async (s: string, k: string) => { try { await run(s, 'readwrite', o => o.delete(k)) } catch { mem.delete(s + k) } }
export const listSaves = async (): Promise<Save[]> => { let l: Save[]; try { l = await run('saves', 'readonly', o => o.getAll()) } catch { l = [...mem].filter(([k]) => k.startsWith('saves')).map(([, v]) => v) } return l.sort((a, b) => b.at - a.at) }
export const saveScene = (id: string, doc: SceneDoc, auto = false) => put('saves', id, { id, name: doc.name, at: Date.now(), doc: { ...doc, mats: usedCustom(doc) }, auto })
export const saveMaterials = (m: Material[]) => put('kv', 'materials', m)
export const loadMaterials = async () => (await get<Material[]>('kv', 'materials'))?.forEach(registerMaterial)
import { customMaterials } from '../core/materials'
/** 场景引用到的自定义材料随场景一起保存 */
export const usedCustom = (d: SceneDoc) => { const s = new Set(d.bodies.map(b => b.material)); return customMaterials().filter(m => s.has(m.id)) }
export const absorbMaterials = (raw: any) => { if (Array.isArray(raw?.mats)) for (const m of raw.mats) if (m?.id && m.texture && m.sound) registerMaterial(m) }
