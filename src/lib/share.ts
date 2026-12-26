// 提案連結（PRD 8.1）。
// 連結只帶食物代碼，不帶姓名、紀錄或偏好。
// 代碼一定要通過白名單（就是 36 張卡的 id），無效代碼導回首頁。
// 這一層是純字串處理，不碰畫面，方便測試。

import { FOODS, foodById, type Food } from '../data/foods'
import { t } from '../i18n'

/** 白名單：只有這些代碼可以出現在連結裡 */
export const FOOD_CODES: readonly string[] = FOODS.map((f) => f.id)

/**
 * 提案連結要用的正式網址。
 * 這是對外公開的那一個，分享出去別人打得開。
 * 留空的話連結會指向「目前開著的這一頁」（例如 Artifact 的私人連結），
 * 那種連結傳給別人只會回到同一個預覽頁。
 * 換網址只要改這一行，整個 App 的分享連結就會一起換過去。
 */
export const APP_BASE: string = 'https://aibazhaocat.com/what-to-eat/'

/** 現在的連結是不是只對自己有效（還沒設定正式網址） */
export const isPreviewLink = () => APP_BASE === ''

export type Route = { kind: 'home' } | { kind: 'dev' } | { kind: 'privacy' } | { kind: 'eat'; food: Food }

/**
 * 解析網址的 hash。
 * 任何不認得的字串、含標籤或奇怪字元的代碼，一律當成首頁，絕不塞進畫面。
 */
export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, '')
  if (path === '/dev/characters') return { kind: 'dev' }
  // 隱私說明要有固定網址，之後可以直接給商店或測試者（PRD 12）
  if (path === '/privacy') return { kind: 'privacy' }
  const m = /^\/eat\/([A-Za-z]{1,30})$/.exec(path)
  if (!m) return { kind: 'home' }
  const food = foodById(m[1].toLowerCase())
  // 代碼不在白名單裡就回首頁（PRD 8.1）
  if (!food || !FOOD_CODES.includes(food.id)) return { kind: 'home' }
  return { kind: 'eat', food }
}

/**
 * 組出提案連結：去掉既有的 hash 與查詢字串，只留網址本體加上食物代碼。
 * 有設定 APP_BASE 就用它，沒有就用目前這一頁。
 */
export function proposalUrl(foodId: string, href: string, appBase: string = APP_BASE): string {
  if (!FOOD_CODES.includes(foodId)) return href
  const base = (appBase || href).replace(/[#?].*$/, '')
  // 只有網域、後面沒有路徑時要補一條斜線，不然會變成 example.com#/eat/…
  const slash = /^[a-z][a-z0-9+.-]*:\/\/[^/]+$/i.test(base) ? '/' : ''
  return `${base}${slash}#/eat/${foodId}`
}

/** 分享文字（PRD 8.1） */
export function proposalText(foodName: string): string {
  return t('proposal.text', foodName)
}
