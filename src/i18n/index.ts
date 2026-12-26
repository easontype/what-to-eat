// 多語（PRD 第 19 節）。只有 zh-TW 與 en 兩種，不做地區變體。
//
// 取字串一律用 `t()`，畫面裡不准出現 `lang === 'en' ? … : …`。
// 目前語言放在這個模組裡，不放 React context：語言存在 settings，
// 一改就會讓 App 整棵樹重畫，`t()` 自然拿到新的那一份。

import { zh, type Dict } from './zh'
import { en } from './en'

export type Lang = 'zh' | 'en'

export const LANGS: Lang[] = ['zh', 'en']

const DICTS: Record<Lang, Dict> = { zh, en }

/** `<html lang>` 與 manifest 用的正式標記 */
const HTML_LANG: Record<Lang, string> = { zh: 'zh-Hant', en: 'en' }

/** 每種語言各一份 manifest（PWA 的 name、description 要跟著語言走） */
const MANIFEST: Record<Lang, string> = { zh: './manifest.webmanifest', en: './manifest-en.webmanifest' }

let current: Lang = 'zh'

export const getLang = (): Lang => current

/**
 * 第一次開啟時用瀏覽器語言判斷：開頭是 zh 就中文，其餘一律英文（PRD 19.2）。
 * 之後以 settings.lang 為準，這個函式就不再被問到。
 */
export function detectLang(): Lang {
  try {
    const l = (navigator?.language ?? '').toLowerCase()
    return l.startsWith('zh') ? 'zh' : 'en'
  } catch {
    return 'zh'
  }
}

/** 換語言。只改顯示用的東西，不碰任何本機資料（PRD 19.2 第 7 點） */
export function setLang(lang: Lang): void {
  current = lang
  applyDocumentLang(lang)
}

/**
 * `<html lang>`、manifest、分頁標題和 description 一起換。
 * 在沒有 DOM 的環境（測試）就什麼都不做。
 */
export function applyDocumentLang(lang: Lang): void {
  if (typeof document === 'undefined') return
  document.documentElement.lang = HTML_LANG[lang]
  const link = document.querySelector('link[rel="manifest"]')
  if (link) link.setAttribute('href', MANIFEST[lang])
  document.title = t('app.brand')
  const desc = document.querySelector('meta[name="description"]')
  if (desc) desc.setAttribute('content', t('app.description'))
}

type Args<K extends keyof Dict> = Dict[K] extends (...a: infer A) => string ? A : []

/** 取一句字串。帶參數的字串在字串表裡是函式，參數型別由中文版決定 */
export function t<K extends keyof Dict>(key: K, ...args: Args<K>): string {
  const v = DICTS[current][key] as unknown
  return typeof v === 'function' ? (v as (...a: unknown[]) => string)(...args) : (v as string)
}

export { zh, en }
export type { Dict }
