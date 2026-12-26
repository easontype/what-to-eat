// 用 Google 官方 Maps URLs 開「附近＋食物名稱」搜尋。
// 不串接 Places API，不取得位置，也不保存任何餐廳資料。

import { t } from '../i18n'

export function searchText(foodName: string): string {
  return t('maps.near', foodName)
}

export function mapsUrl(foodName: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchText(foodName))}`
}

/** 回傳是否成功複製；不支援時交給呼叫端顯示「複製搜尋文字」的備案 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/** 口袋名單用：店名已經夠明確，直接用店名搜尋，不加「附近」 */
export function shopMapsUrl(shopName: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shopName)}`
}
