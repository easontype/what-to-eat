// 選牌與個人偏好（PRD 7.1、7.2、7.3）。
// 這一層不碰畫面也不碰儲存，方便測試。

import { FOODS, shuffled, type Cuisine, type Food, type Meal } from '../data/foods'
import { detectLang, type Lang } from '../i18n'
import { currentMeal, twDate, withinDays } from './date'

export type Dir = 'yes' | 'no'

export type SwipeRecord = {
  food: string
  dir: Dir
  /** 台灣日期 YYYY-MM-DD */
  date: string
}

export type MealRecord = {
  food: string
  /** 接受的時間（毫秒） */
  at: number
  /** 台灣日期 YYYY-MM-DD */
  date: string
  /** 後來沒吃 */
  undone?: boolean
  /** 使用者自己打的店名（口袋名單）。沒填就是空的 */
  shop?: string
}

/** 口袋名單的一家店。店名由使用者自己輸入，不抓任何店家資料。 */
export type PocketShop = {
  /** 對應的食物 id */
  food: string
  /** 使用者自己打的店名 */
  name: string
  /** 最後一次用這家的時間（毫秒），新的排前面 */
  at: number
}

/** 免費版上限（DECISIONS.md：買斷才不限數量） */
export const POCKET_FREE_LIMIT = 5

/**
 * 把一家店放進口袋名單：同食物同店名就只更新時間，不重複存。
 * 已經滿 5 家又是新的一家時，原樣回傳（不偷偷擠掉舊的，由畫面請使用者先刪一家）。
 */
export function addShop(
  pocket: readonly PocketShop[],
  food: string,
  name: string,
  at = Date.now(),
): { pocket: PocketShop[]; added: boolean; full: boolean } {
  const clean = name.trim()
  if (!clean) return { pocket: [...pocket], added: false, full: false }
  const known = pocket.some((p) => p.food === food && p.name === clean)
  if (!known && pocket.length >= POCKET_FREE_LIMIT) return { pocket: [...pocket], added: false, full: true }
  const rest = pocket.filter((p) => !(p.food === food && p.name === clean))
  return { pocket: [{ food, name: clean, at }, ...rest], added: true, full: false }
}

/** 從口袋名單移掉一家 */
export function removeShop(pocket: readonly PocketShop[], food: string, name: string): PocketShop[] {
  return pocket.filter((p) => !(p.food === food && p.name === name))
}

/** 這個食物最近存過的店，沒有就回 undefined */
export function lastShop(pocket: readonly PocketShop[], food: string): PocketShop | undefined {
  return [...pocket].sort((a, b) => b.at - a.at).find((p) => p.food === food)
}

export type Settings = {
  /** 介面語言（PRD 19.2）。第一次用瀏覽器語言判斷，之後以這裡為準 */
  lang: Lang
  noBeef: boolean
  noPork: boolean
  noSeafood: boolean
  noSpicy: boolean
  vegetarian: boolean
  /** 手動關掉的卡片，一定不出現 */
  excluded: string[]
  /** 手動打開的卡片，蓋過吃素與不吃○○等自動篩選 */
  allowed: string[]
  learning: boolean
  /** 按下「重設學習」的時間（毫秒）。權重只計算這個時間之後的紀錄 */
  learningResetAt: number
  seenHint: boolean
  askedDislikes: boolean
  /** 總共發過幾輪，用來決定什麼時候提示「加到主畫面」（PRD 11） */
  rounds: number
  /** 「加到主畫面」的提示已經關掉了 */
  installHintDone: boolean
  /** 音效（全部用 Web Audio 當場合成，沒有音檔） */
  sound: boolean
  /** 震動回饋（只有 Android 有效，iOS 一律忽略） */
  haptics: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  // 第一次開啟（或舊備份沒有這個欄位）時照瀏覽器語言，之後使用者改過就以儲存的為準
  lang: detectLang(),
  noBeef: false,
  noPork: false,
  noSeafood: false,
  noSpicy: false,
  vegetarian: false,
  excluded: [],
  allowed: [],
  learning: true,
  learningResetAt: 0,
  seenHint: false,
  askedDislikes: false,
  rounds: 0,
  installHintDone: false,
  sound: true,
  haptics: true,
}

export const DECK_SIZE = 8
export const EXPLORE_COUNT = 2
export const WEIGHT_MIN = 0.25
export const WEIGHT_MAX = 3
const LEARN_DAYS = 60
const RECENT_MEAL_DAYS = 3

/**
 * 套用不吃設定。排除的食物不得出現在滑卡、決賽或救援。
 * 順序就是優先順序：
 * 1. `excluded`：手動關掉的，一定不出現。
 * 2. `allowed`：手動打開的，蓋過下面所有自動篩選（吃素、不吃牛…）。
 * 3. 自動篩選。
 */
export function eligibleFoods(settings: Settings, foods: readonly Food[] = FOODS): Food[] {
  return foods.filter((f) => {
    if (settings.excluded.includes(f.id)) return false
    if (settings.allowed.includes(f.id)) return true
    if (settings.vegetarian && !f.vegetarian) return false
    if (settings.noBeef && f.contains.includes('beef')) return false
    if (settings.noPork && f.contains.includes('pork')) return false
    if (settings.noSeafood && f.contains.includes('seafood')) return false
    if (settings.noSpicy && f.contains.includes('spicy')) return false
    return true
  })
}

/** 這張卡現在會不會出現 */
export function isLive(settings: Settings, food: Food): boolean {
  return eligibleFoods(settings, [food]).length > 0
}

/**
 * 設定頁「品項」那一排按一下：亮的關掉、暗的打開。
 * 回傳要改的設定，不直接改畫面。
 */
export function toggleFood(settings: Settings, id: string, foods: readonly Food[] = FOODS): Partial<Settings> {
  const food = foods.find((f) => f.id === id)
  if (!food) return {}
  const off = (list: string[]) => list.filter((x) => x !== id)
  const on = (list: string[]) => (list.includes(id) ? list : [...list, id])
  if (isLive(settings, food)) {
    // 要關掉：手動放行先拿掉，再明確擋起來
    return { allowed: off(settings.allowed), excluded: on(settings.excluded) }
  }
  // 要打開：先解除手動擋掉；還是過不了自動篩選的話，再手動放行
  const excluded = off(settings.excluded)
  const passes = isLive({ ...settings, excluded, allowed: [] }, food)
  return { excluded, allowed: passes ? settings.allowed : on(settings.allowed) }
}

/**
 * 個人權重（PRD 7.2）
 * 權重 = 限制在 0.25–3 之間(1 + 0.15×右滑天數 + 0.5×接受天數 − 0.15×左滑天數)
 * 只算最近 60 天；同一種食物每天最多各計一次右滑、左滑與接受。
 * since：按過「重設學習」的時間，更早的用餐紀錄不列入計算（紀錄本身不刪）。
 */
export function foodWeight(
  foodId: string,
  swipes: readonly SwipeRecord[],
  meals: readonly MealRecord[],
  now: number = Date.now(),
  since = 0,
): number {
  const right = new Set<string>()
  const left = new Set<string>()
  const accept = new Set<string>()
  for (const s of swipes) {
    if (s.food !== foodId || !withinDays(s.date, LEARN_DAYS, now)) continue
    ;(s.dir === 'yes' ? right : left).add(s.date)
  }
  for (const m of meals) {
    if (m.food !== foodId || m.undone || m.at < since || !withinDays(m.date, LEARN_DAYS, now)) continue
    accept.add(m.date)
  }
  const raw = 1 + 0.15 * right.size + 0.5 * accept.size - 0.15 * left.size
  return Math.min(WEIGHT_MAX, Math.max(WEIGHT_MIN, raw))
}

/** 設定頁用：最近常選 / 最近較少出現 */
export function weightTable(
  settings: Settings,
  swipes: readonly SwipeRecord[],
  meals: readonly MealRecord[],
  now: number = Date.now(),
): { food: Food; weight: number }[] {
  return eligibleFoods(settings)
    .map((food) => ({ food, weight: foodWeight(food.id, swipes, meals, now, settings.learningResetAt) }))
    .sort((a, b) => b.weight - a.weight)
}

/** 看過幾次（左右滑都算），用來挑探索卡 */
function seenCounts(swipes: readonly SwipeRecord[]): Map<string, number> {
  const m = new Map<string, number>()
  for (const s of swipes) m.set(s.food, (m.get(s.food) ?? 0) + 1)
  return m
}

/** 依權重不重複抽 n 張 */
function drawWeighted(pool: Food[], weights: Map<string, number>, n: number, rnd: () => number): Food[] {
  const left = [...pool]
  const out: Food[] = []
  while (out.length < n && left.length > 0) {
    const total = left.reduce((s, f) => s + (weights.get(f.id) ?? 1), 0)
    let r = rnd() * total
    let i = 0
    for (; i < left.length - 1; i++) {
      r -= weights.get(left[i].id) ?? 1
      if (r <= 0) break
    }
    out.push(left.splice(i, 1)[0])
  }
  return out
}

export type DeckResult = {
  cards: Food[]
  /** 探索卡的 id */
  explore: string[]
}

/**
 * 產生一輪的卡組（PRD 7.1）。
 * rnd 可以傳入固定亂數，方便測試。
 */
export function buildDeck(opts: {
  settings: Settings
  swipes?: readonly SwipeRecord[]
  meals?: readonly MealRecord[]
  now?: number
  rnd?: () => number
  size?: number
  /** 手動指定餐期；沒給就照現在的時間 */
  meal?: Meal
}): DeckResult {
  const { settings, swipes = [], meals = [], now = Date.now(), rnd = Math.random, size = DECK_SIZE } = opts

  // 1. 套用不吃設定
  const pool = eligibleFoods(settings)
  if (pool.length === 0) return { cards: [], explore: [] }

  // 2. 排除過去 3 天接受過的；不夠 8 張時依最久沒吃的順序補回
  const lastEaten = new Map<string, number>()
  for (const m of meals) {
    if (m.undone) continue
    lastEaten.set(m.food, Math.max(lastEaten.get(m.food) ?? 0, m.at))
  }
  const recent = new Set(meals.filter((m) => !m.undone && withinDays(m.date, RECENT_MEAL_DAYS, now)).map((m) => m.food))
  let base = pool.filter((f) => !recent.has(f.id))
  if (base.length < size) {
    const back = pool
      .filter((f) => recent.has(f.id))
      .sort((a, b) => (lastEaten.get(a.id) ?? 0) - (lastEaten.get(b.id) ?? 0))
    base = [...base, ...back.slice(0, size - base.length)]
  }
  if (base.length <= size) return { cards: shuffled(base, rnd), explore: [] }

  // 3. 目前餐期的卡權重乘 1.5；4. 依個人權重抽 6 張
  const meal: Meal = opts.meal ?? currentMeal(now)
  const weights = new Map<string, number>()
  for (const f of base) {
    const w = settings.learning ? foodWeight(f.id, swipes, meals, now, settings.learningResetAt) : 1
    weights.set(f.id, w * (f.meals.includes(meal) ? 1.5 : 1))
  }
  const exploreCount = Math.min(EXPLORE_COUNT, Math.max(0, size - 1))
  const picked = drawWeighted(base, weights, size - exploreCount, rnd)

  // 5. 從最少看到的食物中抽 2 張探索卡
  const seen = seenCounts(swipes)
  const rest = base.filter((f) => !picked.includes(f))
  const explore = shuffled(rest, rnd)
    .sort((a, b) => (seen.get(a.id) ?? 0) - (seen.get(b.id) ?? 0))
    .slice(0, exploreCount)

  let cards = [...picked, ...explore]

  // 6. 盡量涵蓋至少 4 種料理類別（不得放寬不吃設定）
  cards = widenCuisines(cards, base, explore, rnd)

  return { cards: shuffled(cards, rnd), explore: explore.map((f) => f.id) }
}

/** 類別太集中時，把重複最多的類別換成還沒出現的類別 */
function widenCuisines(cards: Food[], base: Food[], keep: Food[], rnd: () => number): Food[] {
  const target = 4
  const out = [...cards]
  const used = () => new Set(out.map((f) => f.cuisine))
  let guard = 0
  while (used().size < target && guard++ < 20) {
    const have = used()
    const missing = shuffled(
      base.filter((f) => !out.includes(f) && !have.has(f.cuisine)),
      rnd,
    )
    if (missing.length === 0) break
    // 找出數量最多的類別，從裡面換掉一張（探索卡不動）
    const byCuisine = new Map<Cuisine, Food[]>()
    for (const f of out) byCuisine.set(f.cuisine, [...(byCuisine.get(f.cuisine) ?? []), f])
    const biggest = [...byCuisine.values()].sort((a, b) => b.length - a.length)[0]
    const victim = biggest.find((f) => !keep.includes(f))
    if (!victim || biggest.length < 2) break
    out[out.indexOf(victim)] = missing[0]
  }
  return out
}

/** 決賽候選（PRD 5.2、7.3） */
export function pickFinalists(
  yes: Food[],
  swipes: readonly SwipeRecord[],
  meals: readonly MealRecord[],
  now: number = Date.now(),
  rnd: () => number = Math.random,
  learning = true,
  since = 0,
): Food[] {
  if (yes.length <= 3) return yes
  const weights = new Map(yes.map((f) => [f.id, learning ? foodWeight(f.id, swipes, meals, now, since) : 1]))
  return drawWeighted(yes, weights, 3, rnd)
}

/** 全部左滑時的救援卡 */
export function pickRescue(pool: Food[], rnd: () => number = Math.random): Food[] {
  return shuffled(pool, rnd).slice(0, 3)
}

export { twDate }
