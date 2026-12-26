// 口味報告（PRD 7.4）。
// 只算台灣時間的自然月；數字一律來自真實紀錄。
// 不計算熱量，不評論健康、身材或飲食好壞。
// 這一層不碰畫面也不碰儲存，方便測試。

import { FOODS, cuisineLabel, foodById, foodName, type Cuisine, type Food } from '../data/foods'
import { t } from '../i18n'
import { currentMeal, twMonth } from './date'
import type { MealRecord } from './select'

/** 本月至少按過幾次「就吃這個」才開放 */
export const REPORT_MIN = 5

export type TopFood = { food: Food; count: number }

export type Report = {
  /** 台灣時間的自然月 YYYY-MM */
  month: string
  /** 本月接受次數（不含「後來沒吃」） */
  count: number
  /** 還差幾次才開放，0 代表已開放 */
  need: number
  ready: boolean
  /** 選過幾種 */
  kinds: number
  /** 最常選的食物。同票並列，不任意指定 */
  top: TopFood[]
  /** 一次口味稱號 */
  title: string
  /** 呆呆評語 */
  comment: string
}

/** 本月有效的用餐紀錄（排除「後來沒吃」） */
export function monthMeals(meals: readonly MealRecord[], now: number = Date.now()): MealRecord[] {
  const m = twMonth(now)
  return meals.filter((x) => !x.undone && x.date.slice(0, 7) === m)
}

/** 每種食物的次數 */
function countByFood(list: readonly MealRecord[]): Map<string, number> {
  const m = new Map<string, number>()
  for (const x of list) m.set(x.food, (m.get(x.food) ?? 0) + 1)
  return m
}

/**
 * 稱號：規則由上到下，先符合先用。
 * 只用真實紀錄算得出來的條件，不隨機、不臆測，同一份紀錄永遠得到同一個稱號。
 */
function makeTitle(list: readonly MealRecord[], top: TopFood[], kinds: number): string {
  // 1. 單一冠軍且次數夠多
  if (top.length === 1 && top[0].count >= 5) return t('report.titleFan', foodName(top[0].food))
  // 2. 吃得夠雜
  if (kinds >= 8) return t('report.titleOmnivore')
  // 3. 宵夜時段夠多
  const late = list.filter((x) => currentMeal(x.at) === 'latenight').length
  if (late >= 3) return t('report.titleNight')
  // 4. 甜點夠多
  const sweet = list.filter((x) => foodById(x.food)?.sweet).length
  if (sweet >= 3) return t('report.titleSweet')
  // 5. 某一種料理類別占一半以上，且沒有並列
  const byCuisine = new Map<Cuisine, number>()
  for (const x of list) {
    const c = foodById(x.food)?.cuisine
    if (c) byCuisine.set(c, (byCuisine.get(c) ?? 0) + 1)
  }
  const ranked = [...byCuisine.entries()].sort((a, b) => b[1] - a[1])
  if (ranked.length > 0 && ranked[0][1] * 2 >= list.length && (ranked.length === 1 || ranked[0][1] > ranked[1][1]))
    return t('report.titleCuisine', cuisineLabel(ranked[0][0]))
  // 6. 都不符合
  return t('report.titleEasy')
}

/** 呆呆評語。句子裡的數字都來自真實紀錄 */
function makeComment(top: TopFood[], kinds: number): string {
  if (top.length === 1 && top[0].count >= 3)
    return t('report.commentFan', foodName(top[0].food), top[0].count)
  if (top.length >= 2 && top[0].count >= 2)
    return t('report.commentTie', foodName(top[0].food), foodName(top[1].food))
  return t('report.commentKinds', kinds)
}

/** 本月的口味報告 */
export function buildReport(meals: readonly MealRecord[], now: number = Date.now()): Report {
  const list = monthMeals(meals, now)
  const counts = countByFood(list)
  const best = Math.max(0, ...counts.values())
  // 同票並列，順序固定照食物卡的原始順序，不任意指定冠軍
  const top: TopFood[] = FOODS.filter((f) => counts.get(f.id) === best && best > 0).map((f) => ({
    food: f,
    count: best,
  }))
  const kinds = counts.size
  const count = list.length
  return {
    month: twMonth(now),
    count,
    need: Math.max(0, REPORT_MIN - count),
    ready: count >= REPORT_MIN,
    kinds,
    top,
    title: count >= REPORT_MIN ? makeTitle(list, top, kinds) : '',
    comment: count >= REPORT_MIN ? makeComment(top, kinds) : '',
  }
}
