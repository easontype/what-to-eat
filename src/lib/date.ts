// 日期一律用台灣時間（UTC+8）判斷，避免跨午夜、跨月、跨年算錯。

const TW_OFFSET_MS = 8 * 60 * 60 * 1000

/** 台灣時間的 YYYY-MM-DD */
export function twDate(at: number | Date = Date.now()): string {
  const ms = at instanceof Date ? at.getTime() : at
  return new Date(ms + TW_OFFSET_MS).toISOString().slice(0, 10)
}

/** 台灣時間的 YYYY-MM（自然月） */
export function twMonth(at: number | Date = Date.now()): string {
  return twDate(at).slice(0, 7)
}

/** 兩個 YYYY-MM-DD 相差幾天 */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000)
}

/** date 是否在今天（含）往前 n 天之內。n=3 代表今天、昨天、前天 */
export function withinDays(date: string, n: number, now: number | Date = Date.now()): boolean {
  const d = daysBetween(date, twDate(now))
  return d >= 0 && d < n
}

import { t } from '../i18n'

export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'latenight'

/** 四個餐期，照一天的順序 */
export const MEALS: Meal[] = ['breakfast', 'lunch', 'dinner', 'latenight']

const MEAL_KEY = {
  breakfast: 'meal.breakfast',
  lunch: 'meal.lunch',
  dinner: 'meal.dinner',
  latenight: 'meal.latenight',
} as const

export const mealLabel = (m: Meal): string => t(MEAL_KEY[m])

/** 目前的餐期（台灣時間）。宵夜從 21:00 到隔天 4:59 */
export function currentMeal(at: number | Date = Date.now()): Meal {
  const ms = at instanceof Date ? at.getTime() : at
  const h = new Date(ms + TW_OFFSET_MS).getUTCHours()
  if (h >= 5 && h < 11) return 'breakfast'
  if (h >= 11 && h < 15) return 'lunch'
  if (h >= 15 && h < 21) return 'dinner'
  return 'latenight'
}
