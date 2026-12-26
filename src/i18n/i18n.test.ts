// 字串表的對齊檢查（PRD 19.3）。規格比照 select.test.ts 檢查 FOOD_ART 的 id：
// 兩種語言的鍵必須完全一樣，一個不多一個不少。
// 型別已經擋掉大部分情況，這裡再擋執行期才看得出來的（空字串、函式參數個數不同）。

import { describe, expect, it } from 'vitest'
import { en, getLang, setLang, t, zh } from './index'

const zhKeys = Object.keys(zh).sort()
const enKeys = Object.keys(en).sort()

describe('字串表', () => {
  it('兩種語言的鍵完全對齊', () => {
    expect(enKeys).toEqual(zhKeys)
  })

  it('每一個鍵的型別一致（字串對字串、函式對函式）', () => {
    for (const k of zhKeys) {
      const a = (zh as Record<string, unknown>)[k]
      const b = (en as Record<string, unknown>)[k]
      expect(typeof b, k).toBe(typeof a)
    }
  })

  it('帶參數的字串，兩邊收一樣多的參數', () => {
    for (const k of zhKeys) {
      const a = (zh as Record<string, unknown>)[k]
      const b = (en as Record<string, unknown>)[k]
      if (typeof a === 'function' && typeof b === 'function') {
        expect(b.length, k).toBe(a.length)
      }
    }
  })

  it('沒有空字串，也沒有只有空白的字串', () => {
    for (const k of zhKeys) {
      for (const dict of [zh, en]) {
        const v = (dict as Record<string, unknown>)[k]
        if (typeof v === 'string') expect(v.trim().length, k).toBeGreaterThan(0)
      }
    }
  })

  it('英文字串表裡不該留下中文', () => {
    const cjk = /[一-鿿]/
    // 語言切換鈕上的「中文」兩個字是故意的：英文介面也要看得懂那顆按鈕
    const allowed = new Set(['settings.langZh'])
    for (const k of enKeys) {
      if (allowed.has(k)) continue
      const v = (en as Record<string, unknown>)[k]
      if (typeof v === 'string') expect(cjk.test(v), k).toBe(false)
    }
  })
})

describe('t()', () => {
  it('跟著目前語言走，不用在畫面裡自己判斷', () => {
    const before = getLang()
    setLang('zh')
    expect(t('nav.settings')).toBe(zh['nav.settings'])
    setLang('en')
    expect(t('nav.settings')).toBe(en['nav.settings'])
    setLang(before)
  })

  it('帶參數的字串會把參數代進去', () => {
    const before = getLang()
    setLang('en')
    expect(t('accepted.been', 'Corner Noodles')).toContain('Corner Noodles')
    setLang('zh')
    expect(t('accepted.been', '巷口麵店')).toContain('巷口麵店')
    setLang(before)
  })
})
