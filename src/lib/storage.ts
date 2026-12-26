// 本機儲存（PRD 第 10 節）。資料只留在這台裝置，不上傳。
// 用 IndexedDB；開不起來時退回只存在記憶體的一次性模式，功能照樣可以用。

import { DEFAULT_SETTINGS, type MealRecord, type PocketShop, type Settings, type SwipeRecord } from './select'
import { twDate, withinDays } from './date'
import { t } from '../i18n'

export const SCHEMA_VERSION = 1
const DB_NAME = 'what-to-eat'
const STORE = 'kv'
const SWIPE_KEEP_DAYS = 60

export type RoundState = {
  /** 卡組的食物 id */
  deck: string[]
  idx: number
  /** 和 deck 同順序的選擇 */
  picks: ('yes' | 'no' | undefined)[]
  explore: string[]
  phase: 'swiping' | 'finals' | 'rescue' | 'matched' | 'accepted'
  finalists: string[]
  result?: { food: string; rescue: boolean; backTo: RoundState['phase']; backIdx: number }
  /** 這輪換過一次了（PRD 7.3） */
  swapped: boolean
  /** 開這一輪的時間 */
  at: number
}

export type AppData = {
  schema_version: number
  settings: Settings
  current_round: RoundState | null
  swipe_history: SwipeRecord[]
  meals: MealRecord[]
  /** 口袋名單：使用者自己打的店名（PRD P1 提前到 M2） */
  pocket: PocketShop[]
}

export const EMPTY_DATA: AppData = {
  schema_version: SCHEMA_VERSION,
  settings: { ...DEFAULT_SETTINGS },
  current_round: null,
  swipe_history: [],
  meals: [],
  pocket: [],
}

let memory: AppData | null = null
let degraded = false

export const isDegraded = () => degraded

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('no indexedDB'))
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('indexedDB error'))
    req.onblocked = () => reject(new Error('indexedDB blocked'))
  })
}

async function idbGetAll(): Promise<Partial<AppData>> {
  const db = await open()
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly')
      const store = tx.objectStore(STORE)
      const out: Record<string, unknown> = {}
      const keys = ['schema_version', 'settings', 'current_round', 'swipe_history', 'meals', 'pocket']
      let left = keys.length
      for (const k of keys) {
        const r = store.get(k)
        r.onsuccess = () => {
          if (r.result !== undefined) out[k] = r.result
          if (--left === 0) resolve(out as Partial<AppData>)
        }
        r.onerror = () => reject(r.error)
      }
    })
  } finally {
    db.close()
  }
}

async function idbPut(entries: [string, unknown][]): Promise<void> {
  const db = await open()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite')
      const store = tx.objectStore(STORE)
      for (const [k, v] of entries) store.put(v, k)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
      tx.onabort = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}

/** 丟掉超過 60 天的滑動紀錄（用餐紀錄不動，由使用者自己刪） */
export function prune(data: AppData, now: number = Date.now()): AppData {
  return { ...data, swipe_history: data.swipe_history.filter((s) => withinDays(s.date, SWIPE_KEEP_DAYS, now)) }
}

/** 舊資料升級 */
export type RawData = Omit<Partial<AppData>, 'settings'> & { settings?: Partial<Settings> }

export function migrate(raw: RawData): AppData {
  const version = typeof raw.schema_version === 'number' ? raw.schema_version : 0
  const data: AppData = {
    schema_version: SCHEMA_VERSION,
    settings: { ...DEFAULT_SETTINGS, ...(raw.settings ?? {}) },
    current_round: raw.current_round ?? null,
    swipe_history: Array.isArray(raw.swipe_history) ? raw.swipe_history : [],
    meals: Array.isArray(raw.meals) ? raw.meals : [],
    pocket: Array.isArray(raw.pocket) ? raw.pocket : [],
  }
  // version 0（還沒有版本號的舊資料）→ 1：補上缺少的欄位，不丟任何紀錄
  if (version < 1) {
    data.meals = data.meals.map((m) => ({ ...m, date: m.date ?? twDate(m.at) }))
  }
  return data
}

export async function loadAll(): Promise<AppData> {
  if (memory) return memory
  try {
    const raw = await idbGetAll()
    memory = prune(migrate(raw))
  } catch {
    degraded = true
    memory = { ...EMPTY_DATA }
  }
  return memory
}

export async function patch(part: Partial<AppData>): Promise<AppData> {
  memory = { ...(memory ?? EMPTY_DATA), ...part }
  if (!degraded) {
    try {
      await idbPut(Object.entries({ ...part, schema_version: SCHEMA_VERSION }))
    } catch {
      degraded = true
    }
  }
  return memory
}

export async function wipe(): Promise<AppData> {
  memory = { ...EMPTY_DATA, settings: { ...DEFAULT_SETTINGS }, pocket: [] }
  if (!degraded) {
    try {
      await idbPut([
        ['settings', memory.settings],
        ['current_round', null],
        ['swipe_history', []],
        ['meals', []],
        ['pocket', []],
        ['schema_version', SCHEMA_VERSION],
      ])
    } catch {
      degraded = true
    }
  }
  return memory
}

/* ---------- 匯出 / 匯入 ---------- */

export function toJSON(data: AppData): string {
  return JSON.stringify({ ...data, exported_at: new Date().toISOString() }, null, 2)
}

/** 匯入前先驗證；失敗時回傳錯誤訊息，絕不動到現有資料。 */
export function parseImport(text: string): { ok: true; data: AppData } | { ok: false; error: string } {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: t('import.notJson') }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: t('import.badShape') }
  const o = raw as Record<string, unknown>
  if (o.swipe_history !== undefined && !Array.isArray(o.swipe_history))
    return { ok: false, error: t('import.badSwipes') }
  if (o.meals !== undefined && !Array.isArray(o.meals)) return { ok: false, error: t('import.badMeals') }
  if (o.pocket !== undefined && !Array.isArray(o.pocket)) return { ok: false, error: t('import.badPocket') }
  if (o.settings !== undefined && (typeof o.settings !== 'object' || o.settings === null))
    return { ok: false, error: t('import.badSettings') }

  const dateOk = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
  const swipes = ((o.swipe_history as unknown[]) ?? []).filter(
    (s): s is SwipeRecord =>
      !!s &&
      typeof s === 'object' &&
      typeof (s as SwipeRecord).food === 'string' &&
      ((s as SwipeRecord).dir === 'yes' || (s as SwipeRecord).dir === 'no') &&
      dateOk((s as SwipeRecord).date),
  )
  const meals = ((o.meals as unknown[]) ?? []).filter(
    (m): m is MealRecord =>
      !!m &&
      typeof m === 'object' &&
      typeof (m as MealRecord).food === 'string' &&
      typeof (m as MealRecord).at === 'number' &&
      dateOk((m as MealRecord).date),
  )
  if (swipes.length !== ((o.swipe_history as unknown[]) ?? []).length)
    return { ok: false, error: t('import.brokenSwipes') }
  if (meals.length !== ((o.meals as unknown[]) ?? []).length) return { ok: false, error: t('import.brokenMeals') }
  const pocket = ((o.pocket as unknown[]) ?? []).filter(
    (p): p is PocketShop =>
      !!p &&
      typeof p === 'object' &&
      typeof (p as PocketShop).food === 'string' &&
      typeof (p as PocketShop).name === 'string' &&
      typeof (p as PocketShop).at === 'number',
  )
  if (pocket.length !== ((o.pocket as unknown[]) ?? []).length)
    return { ok: false, error: t('import.brokenPocket') }

  return {
    ok: true,
    data: migrate({
      schema_version: typeof o.schema_version === 'number' ? o.schema_version : 0,
      settings: o.settings as Partial<Settings> | undefined,
      current_round: null,
      swipe_history: swipes,
      meals,
      pocket,
    }),
  }
}

/** 測試用 */
export function __resetForTests() {
  memory = null
  degraded = false
}
