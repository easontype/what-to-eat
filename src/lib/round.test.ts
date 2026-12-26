// 一輪的狀態機：PRD 第 15 節「必測情境」的頭兩項就是這裡。
// 這段邏輯原本寫在 App.tsx 裡，和畫面纏在一起，測不到。

import { describe, expect, it } from 'vitest'
import { FOODS, foodById } from '../data/foods'
import { DEFAULT_SETTINGS, type Settings } from './select'
import { EMPTY_DATA, type AppData, type RoundState } from './storage'
import {
  chooseFinalist,
  commitSwipe,
  finishRound,
  knock,
  makeRound,
  recordMeal,
  rethink,
  soloRound,
  stepBack,
  swapOne,
} from './round'

const NOW = Date.parse('2026-12-25T06:00:00Z') // 台灣時間 2026-12-25 14:00（午餐）

/** 固定亂數，測試才能重現 */
function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const S = (over: Partial<Settings> = {}): Settings => ({ ...DEFAULT_SETTINGS, ...over })

/** 一份乾淨的資料，已經發好一輪 */
function fresh(over: Partial<AppData> = {}, rnd = seeded(7)): AppData {
  const base: AppData = { ...EMPTY_DATA, settings: S(), ...over }
  return { ...base, current_round: makeRound(base, NOW, rnd) }
}

/** 連續滑完整輪，前 yesCount 張右滑，其餘左滑 */
function swipeAll(d: AppData, yesCount: number, rnd = seeded(11)): AppData {
  let cur = d
  const total = cur.current_round!.deck.length
  for (let i = 0; i < total; i++) {
    const step = commitSwipe(cur, i < yesCount ? 'yes' : 'no', NOW, rnd)
    expect(step, '第 ' + (i + 1) + ' 張滑不動').not.toBeNull()
    cur = { ...cur, ...step!.patch }
  }
  return cur
}

const phaseOf = (d: AppData) => d.current_round!.phase

describe('一輪的三種結局（PRD 5.2、必測情境）', () => {
  it('第一張就敲碗：立即配對，而且只配對一次', () => {
    const d = fresh()
    const first = d.current_round!.deck[0]
    const after = { ...d, ...knock(d)!.patch }
    expect(phaseOf(after)).toBe('matched')
    expect(after.current_round!.result!.food).toBe(first)
    expect(after.current_round!.result!.rescue).toBe(false)
    // 敲碗不留滑動紀錄，也還沒記成用餐紀錄
    expect(after.swipe_history).toHaveLength(0)
    expect(after.meals).toHaveLength(0)
    // 已經配對之後再敲一次不算數（PRD 6.4：同一張卡只送出一次）
    expect(knock(after)).toBeNull()
  })

  it('敲碗後按「再想想」回到原本那張', () => {
    let d = fresh()
    d = { ...d, ...commitSwipe(d, 'no', NOW, seeded(3))!.patch } // 先滑掉一張，idx = 1
    d = { ...d, ...knock(d)!.patch }
    expect(d.current_round!.result!.backIdx).toBe(1)
    d = { ...d, ...rethink(d)!.patch }
    expect(phaseOf(d)).toBe('swiping')
    expect(d.current_round!.idx).toBe(1)
    expect(d.current_round!.result).toBeUndefined()
  })

  it.each([
    [0, 'rescue'],
    [1, 'matched'],
    [2, 'finals'],
    [3, 'finals'],
    [8, 'finals'],
  ])('右滑 %i 種時的結局是 %s', (yesCount, phase) => {
    const d = swipeAll(fresh(), yesCount as number)
    expect(phaseOf(d)).toBe(phase)
  })

  it('右滑 1 種時直接配對到那一張', () => {
    const d = fresh()
    const first = d.current_round!.deck[0]
    const after = swipeAll(d, 1)
    expect(after.current_round!.result!.food).toBe(first)
  })

  it('右滑 2、3 種時全部進決賽；超過 3 種只抽 3 張', () => {
    for (const n of [2, 3]) {
      const d = swipeAll(fresh(), n)
      expect(d.current_round!.finalists, '右滑 ' + n + ' 種').toHaveLength(n)
    }
    const many = swipeAll(fresh(), 8)
    expect(many.current_round!.finalists).toHaveLength(3)
    expect(new Set(many.current_round!.finalists).size).toBe(3)
  })

  it('決賽的候選一定是自己右滑過的', () => {
    const d = swipeAll(fresh(), 5)
    const yes = d.current_round!.deck.slice(0, 5)
    for (const id of d.current_round!.finalists) expect(yes).toContain(id)
  })

  it('全部左滑時呆呆端出 3 張救援卡，而且都不是這輪看過的', () => {
    const d = swipeAll(fresh(), 0)
    const r = d.current_round!
    expect(r.finalists).toHaveLength(3)
    for (const id of r.finalists) expect(r.deck).not.toContain(id)
  })

  it('救援卡選一張之後，標記成「呆呆牽線」', () => {
    let d = swipeAll(fresh(), 0)
    const pick = d.current_round!.finalists[0]
    d = { ...d, ...chooseFinalist(d, pick)!.patch }
    expect(phaseOf(d)).toBe('matched')
    expect(d.current_round!.result).toMatchObject({ food: pick, rescue: true, backTo: 'rescue' })
  })

  it('決賽選一張不算救援', () => {
    let d = swipeAll(fresh(), 3)
    const pick = d.current_round!.finalists[1]
    d = { ...d, ...chooseFinalist(d, pick)!.patch }
    expect(d.current_round!.result).toMatchObject({ food: pick, rescue: false, backTo: 'finals' })
  })

  it('不在候選名單裡的食物點不動', () => {
    const d = swipeAll(fresh(), 3)
    const outsider = FOODS.find((f) => !d.current_round!.finalists.includes(f.id))!
    expect(chooseFinalist(d, outsider.id)).toBeNull()
  })
})

describe('滑卡本身', () => {
  it('每滑一張就多一筆紀錄，位置往前一張', () => {
    let d = fresh()
    const first = d.current_round!.deck[0]
    const step = commitSwipe(d, 'yes', NOW, seeded(5))!
    expect(step.food.id).toBe(first)
    d = { ...d, ...step.patch }
    expect(d.swipe_history).toEqual([{ food: first, dir: 'yes', date: '2026-12-25' }])
    expect(d.current_round!.idx).toBe(1)
    expect(d.settings.seenHint).toBe(true)
  })

  it('返回上一張會把剛才那筆紀錄也收回', () => {
    let d = fresh()
    d = { ...d, ...commitSwipe(d, 'yes', NOW, seeded(5))!.patch }
    d = { ...d, ...commitSwipe(d, 'no', NOW, seeded(5))!.patch }
    expect(d.swipe_history).toHaveLength(2)
    d = { ...d, ...stepBack(d)!.patch }
    expect(d.swipe_history).toHaveLength(1)
    expect(d.current_round!.idx).toBe(1)
    expect(d.current_round!.picks[1]).toBeUndefined()
  })

  it('第一張不能再往回', () => {
    expect(stepBack(fresh())).toBeNull()
  })

  it('沒有牌組的時候所有動作都回 null，不會爆掉', () => {
    const empty: AppData = { ...EMPTY_DATA, current_round: null }
    expect(commitSwipe(empty, 'yes')).toBeNull()
    expect(knock(empty)).toBeNull()
    expect(stepBack(empty)).toBeNull()
    expect(rethink(empty)).toBeNull()
    expect(swapOne(empty)).toBeNull()
  })

  it('滑完最後一張之後就滑不動了，連點不會重複記錄（PRD 6.4）', () => {
    const d = swipeAll(fresh(), 4)
    const before = d.swipe_history.length
    expect(commitSwipe(d, 'yes', NOW, seeded(1))).toBeNull()
    expect(knock(d)).toBeNull()
    expect(stepBack(d)).toBeNull()
    expect(d.swipe_history).toHaveLength(before)
  })

  it('敲碗配對之後，連點滑卡按鈕也不會再記一筆', () => {
    let d = fresh()
    d = { ...d, ...commitSwipe(d, 'yes', NOW, seeded(5))!.patch }
    d = { ...d, ...knock(d)!.patch }
    expect(commitSwipe(d, 'no', NOW, seeded(5))).toBeNull()
    expect(d.swipe_history).toHaveLength(1)
  })
})

describe('換一個（PRD 7.3）', () => {
  it('還有其他右滑的時候換成其中一個，而且每輪只能換一次', () => {
    let d = swipeAll(fresh(), 3)
    d = { ...d, ...chooseFinalist(d, d.current_round!.finalists[0])!.patch }
    const before = d.current_round!.result!.food
    d = { ...d, ...swapOne(d, seeded(2))!.patch }
    const after = d.current_round!.result!.food
    expect(after).not.toBe(before)
    expect(d.current_round!.deck.slice(0, 3)).toContain(after)
    expect(d.current_round!.swapped).toBe(true)
    expect(swapOne(d, seeded(2))).toBeNull()
  })

  it('只右滑一種時，換一個會開救援卡', () => {
    let d = swipeAll(fresh(), 1)
    expect(phaseOf(d)).toBe('matched')
    d = { ...d, ...swapOne(d, seeded(4))!.patch }
    expect(phaseOf(d)).toBe('rescue')
    expect(d.current_round!.finalists).toHaveLength(3)
    expect(d.current_round!.result).toBeUndefined()
  })
})

describe('可用卡很少的時候', () => {
  const only = (ids: string[]) => S({ excluded: FOODS.filter((f) => !ids.includes(f.id)).map((f) => f.id) })

  it.each([1, 2, 7, 8])('只剩 %i 張卡時，一輪就發那幾張，而且滑得完', (n) => {
    const ids = FOODS.slice(0, n).map((f) => f.id)
    const d = fresh({ settings: only(ids) })
    expect(d.current_round!.deck).toHaveLength(n)
    const after = swipeAll(d, 0)
    // 全部左滑：可選的就那幾張，所以救援卡只能從同一批湊，但一定有得選
    expect(phaseOf(after)).toBe('rescue')
    expect(after.current_round!.finalists.length).toBeGreaterThan(0)
  })

  it('一張卡都不剩時，牌組是空的，什麼都點不動', () => {
    const d = fresh({ settings: S({ excluded: FOODS.map((f) => f.id) }) })
    expect(d.current_round!.deck).toHaveLength(0)
    expect(commitSwipe(d, 'yes', NOW, seeded(1))).toBeNull()
    expect(knock(d)).toBeNull()
  })
})

describe('記下這一餐', () => {
  it('接受後寫入用餐紀錄，日期用台灣時間', () => {
    const d = swipeAll(fresh(), 1)
    const food = d.current_round!.result!.food
    const { patch, at } = recordMeal(d, food, { ...d.current_round!, phase: 'accepted' }, NOW)
    expect(at).toBe(NOW)
    expect(patch.meals).toEqual([{ food, at: NOW, date: '2026-12-25' }])
    expect(patch.current_round!.phase).toBe('accepted')
  })

  it('只有一張卡的一輪（再吃一次、收到提案）狀態正確', () => {
    const r: RoundState = soloRound('ramen', 'accepted', NOW)
    expect(r.deck).toEqual(['ramen'])
    expect(r.swapped).toBe(true) // 不給「換一個」
    expect(r.result).toMatchObject({ food: 'ramen', rescue: false })
    expect(foodById(r.result!.food)).toBeTruthy()
  })
})

describe('手動切餐期', () => {
  const NIGHT = Date.parse('2026-12-25T15:00:00Z') // 台灣時間 23:00，宵夜

  it('沒指定時照現在的時間算，指定了就用指定的', () => {
    const base: AppData = { ...EMPTY_DATA, settings: S() }
    // 同一組亂數、同一個時間，只差在餐期，發出來的牌組應該不同
    const auto = makeRound(base, NIGHT, seeded(21))
    const asBreakfast = makeRound(base, NIGHT, seeded(21), 'breakfast')
    expect(auto.deck).not.toEqual(asBreakfast.deck)
  })

  it('指定早餐時，牌組裡的早餐卡比照時間算的多', () => {
    const base: AppData = { ...EMPTY_DATA, settings: S() }
    const countBreakfast = (deck: string[]) =>
      deck.filter((id) => foodById(id)?.meals.includes('breakfast')).length
    let picked = 0
    let autoed = 0
    // 單一輪會受亂數影響，跑 40 輪看整體趨勢
    for (let i = 0; i < 40; i++) {
      picked += countBreakfast(makeRound(base, NIGHT, seeded(i), 'breakfast').deck)
      autoed += countBreakfast(makeRound(base, NIGHT, seeded(i)).deck)
    }
    expect(picked).toBeGreaterThan(autoed)
  })

  it('指定餐期不會讓不吃設定失效', () => {
    const base: AppData = { ...EMPTY_DATA, settings: S({ noPork: true, noBeef: true }) }
    for (const meal of ['breakfast', 'lunch', 'dinner', 'latenight'] as const) {
      const r = makeRound(base, NIGHT, seeded(5), meal)
      for (const id of r.deck) {
        const f = foodById(id)!
        expect(f.contains.includes('pork'), f.name).toBe(false)
        expect(f.contains.includes('beef'), f.name).toBe(false)
      }
    }
  })

  it('指定的餐期沒有專屬卡時，還是發得出一整輪', () => {
    const base: AppData = { ...EMPTY_DATA, settings: S() }
    for (const meal of ['breakfast', 'lunch', 'dinner', 'latenight'] as const) {
      expect(makeRound(base, NIGHT, seeded(3), meal).deck, meal).toHaveLength(8)
    }
  })
})

describe('舊資料升級（PWA 新增的設定欄位）', () => {
  it('舊備份沒有 rounds／installHintDone 時補上預設值，其餘不動', async () => {
    const { migrate } = await import('./storage')
    const d = migrate({ settings: { noBeef: true }, meals: [], swipe_history: [] })
    expect(d.settings.rounds).toBe(0)
    expect(d.settings.installHintDone).toBe(false)
    expect(d.settings.noBeef).toBe(true)
  })

  it('舊備份沒有 sound／haptics 時補上預設值（都開著）', async () => {
    const { migrate } = await import('./storage')
    const d = migrate({ settings: { noPork: true }, meals: [], swipe_history: [] })
    expect(d.settings.sound).toBe(true)
    expect(d.settings.haptics).toBe(true)
    expect(d.settings.noPork).toBe(true)
  })

  it('舊備份如果把音效關著，升級後仍然是關著', async () => {
    const { migrate } = await import('./storage')
    const d = migrate({ settings: { sound: false }, meals: [], swipe_history: [] })
    expect(d.settings.sound).toBe(false)
    expect(d.settings.haptics).toBe(true)
  })
})

describe('結局不受畫面影響', () => {
  it('同一份資料、同一組亂數，算兩次結果一樣', () => {
    const d = swipeAll(fresh(), 5)
    const a = finishRound(d, d.current_round!, NOW, seeded(9))
    const b = finishRound(d, d.current_round!, NOW, seeded(9))
    expect(a).toEqual(b)
  })
})
