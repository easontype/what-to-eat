import { describe, expect, it } from 'vitest'
import { SFX, VIBE, type SfxName } from './sfx'
import { DEFAULT_SETTINGS } from './select'

const NAMES: SfxName[] = ['tap', 'swipeYes', 'swipeNo', 'knock', 'match', 'nope']

describe('音效表', () => {
  it('六種聲音都有定義，也都有對應的震動', () => {
    expect(Object.keys(SFX).sort()).toEqual([...NAMES].sort())
    for (const n of NAMES) {
      expect(SFX[n].length).toBeGreaterThan(0)
      expect(VIBE[n]).toBeDefined()
    }
  })

  it('每個音的長度都在可接受範圍，不會變成長音或吵人', () => {
    for (const n of NAMES) {
      for (const t of SFX[n]) {
        expect(t.d).toBeGreaterThan(0)
        expect(t.d).toBeLessThanOrEqual(0.3)
        expect(t.g ?? 0.12).toBeLessThanOrEqual(0.5)
        expect(t.f).toBeGreaterThan(20)
      }
    }
  })

  it('整組聲音在 0.6 秒內結束，不會蓋到下一個動作', () => {
    for (const n of NAMES) {
      const end = Math.max(...SFX[n].map((t) => (t.at ?? 0) + t.d))
      expect(end).toBeLessThanOrEqual(0.6)
    }
  })

  it('敲碗的兩下和震動一樣是兩段，動畫才對得上', () => {
    const hits = SFX.knock.filter((t) => (t.at ?? 0) === 0).length
    expect(hits).toBeGreaterThanOrEqual(1)
    expect(SFX.knock.some((t) => (t.at ?? 0) > 0)).toBe(true)
    expect(Array.isArray(VIBE.knock)).toBe(true)
  })

  it('右滑往上、左滑往下，兩個方向聽得出差別', () => {
    const yes = SFX.swipeYes[0]
    const no = SFX.swipeNo[0]
    expect(yes.to!).toBeGreaterThan(yes.f)
    expect(no.to!).toBeLessThan(no.f)
  })
})

describe('預設值', () => {
  it('音效和震動預設都開著', () => {
    expect(DEFAULT_SETTINGS.sound).toBe(true)
    expect(DEFAULT_SETTINGS.haptics).toBe(true)
  })
})
