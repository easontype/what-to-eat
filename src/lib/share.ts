// 提案連結（PRD 8.1）。
// 連結只帶食物代碼，不帶姓名、紀錄或偏好。
// 代碼一定要通過白名單（就是 36 張卡的 id），無效代碼導回首頁。
// 這一層是純字串處理，不碰畫面，方便測試。

import { FOODS, foodById, type Food } from '../data/foods'

/** 白名單：只有這些代碼可以出現在連結裡 */
export const FOOD_CODES: readonly string[] = FOODS.map((f) => f.id)

export type Route = { kind: 'home' } | { kind: 'dev' } | { kind: 'eat'; food: Food }

/**
 * 解析網址的 hash。
 * 任何不認得的字串、含標籤或奇怪字元的代碼，一律當成首頁，絕不塞進畫面。
 */
export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, '')
  if (path === '/dev/characters') return { kind: 'dev' }
  const m = /^\/eat\/([A-Za-z]{1,30})$/.exec(path)
  if (!m) return { kind: 'home' }
  const food = foodById(m[1].toLowerCase())
  // 代碼不在白名單裡就回首頁（PRD 8.1）
  if (!food || !FOOD_CODES.includes(food.id)) return { kind: 'home' }
  return { kind: 'eat', food }
}

/** 去掉既有 hash 與查詢字串，組出提案連結 */
export function proposalUrl(foodId: string, href: string): string {
  if (!FOOD_CODES.includes(foodId)) return href
  const base = href.split('#')[0]
  return `${base}#/eat/${foodId}`
}

/** 分享文字（PRD 8.1） */
export function proposalText(foodName: string): string {
  return `我想吃${foodName}，你想嗎？`
}
