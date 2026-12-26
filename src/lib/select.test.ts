import { describe, expect, it } from 'vitest'
import {
  FOODS,
  cuisineLabel,
  foodById,
  foodIntros,
  foodMapQuery,
  foodName,
  foodTags,
  type Food,
} from '../data/foods'
import { getLang, setLang } from '../i18n'
import {
  DECK_SIZE,
  DEFAULT_SETTINGS,
  buildDeck,
  eligibleFoods,
  foodWeight,
  weightTable,
  pickFinalists,
  POCKET_FREE_LIMIT,
  addShop,
  isLive,
  toggleFood,
  lastShop,
  removeShop,
  type MealRecord,
  type PocketShop,
  type Settings,
  type SwipeRecord,
} from './select'
import { currentMeal, daysBetween, twDate, twMonth, withinDays } from './date'
import { migrate, parseImport, prune, SCHEMA_VERSION } from './storage'
import { APP_BASE, FOOD_CODES, isPreviewLink, parseRoute, proposalText, proposalUrl } from './share'
import { REPORT_MIN, buildReport, monthMeals } from './report'

const NOW = Date.parse('2026-12-25T06:00:00Z') // 台灣時間 2026-12-25 14:00（午餐）
const S = (over: Partial<Settings> = {}): Settings => ({ ...DEFAULT_SETTINGS, ...over })

/** 固定亂數，測試才能重現 */
function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const dayBefore = (n: number) => twDate(NOW - n * 86400000)

describe('日期（台灣時間）', () => {
  it('台灣午夜前後算不同天', () => {
    expect(twDate(Date.parse('2026-12-25T15:59:00Z'))).toBe('2026-12-25') // 台灣 23:59
    expect(twDate(Date.parse('2026-12-25T16:00:00Z'))).toBe('2026-12-26') // 台灣 00:00
  })
  it('跨月、跨年', () => {
    expect(twMonth(Date.parse('2026-12-31T16:00:00Z'))).toBe('2027-01')
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1)
    expect(daysBetween('2026-02-28', '2026-03-01')).toBe(1)
  })
  it('過去 3 天包含今天、昨天、前天', () => {
    expect(withinDays(dayBefore(0), 3, NOW)).toBe(true)
    expect(withinDays(dayBefore(2), 3, NOW)).toBe(true)
    expect(withinDays(dayBefore(3), 3, NOW)).toBe(false)
  })
  it('餐期', () => {
    expect(currentMeal(Date.parse('2026-12-25T00:00:00Z'))).toBe('breakfast') // 台灣 08:00
    expect(currentMeal(Date.parse('2026-12-25T04:00:00Z'))).toBe('lunch') // 12:00
    expect(currentMeal(Date.parse('2026-12-25T10:00:00Z'))).toBe('dinner') // 18:00
    expect(currentMeal(Date.parse('2026-12-25T15:00:00Z'))).toBe('latenight') // 23:00
  })
})

describe('個人權重（PRD 7.2）', () => {
  it('PRD 的測試範例必須是 1.8', () => {
    const swipes: SwipeRecord[] = [
      ...[1, 2, 3, 4].map((d) => ({ food: 'ramen', dir: 'yes' as const, date: dayBefore(d) })),
      ...[5, 6].map((d) => ({ food: 'ramen', dir: 'no' as const, date: dayBefore(d) })),
    ]
    const meals: MealRecord[] = [{ food: 'ramen', at: NOW - 86400000, date: dayBefore(1) }]
    expect(foodWeight('ramen', swipes, meals, NOW)).toBeCloseTo(1.8, 10)
  })

  it('沒有紀錄時是 1', () => {
    expect(foodWeight('ramen', [], [], NOW)).toBe(1)
  })

  it('同一天重複右滑只算一次', () => {
    const same: SwipeRecord[] = Array.from({ length: 9 }, () => ({ food: 'ramen', dir: 'yes' as const, date: dayBefore(1) }))
    expect(foodWeight('ramen', same, [], NOW)).toBeCloseTo(1.15, 10)
  })

  it('敲碗後反悔（undone）不算接受', () => {
    const meals: MealRecord[] = [{ food: 'ramen', at: NOW, date: dayBefore(0), undone: true }]
    expect(foodWeight('ramen', [], meals, NOW)).toBe(1)
  })

  it('超過 60 天的紀錄不算', () => {
    const old: SwipeRecord[] = [{ food: 'ramen', dir: 'yes', date: dayBefore(61) }]
    expect(foodWeight('ramen', old, [], NOW)).toBe(1)
  })

  it('極端紀錄仍在 0.25–3 之間，且不會變成 0', () => {
    const manyYes: SwipeRecord[] = Array.from({ length: 60 }, (_, i) => ({ food: 'ramen', dir: 'yes' as const, date: dayBefore(i) }))
    const manyNo: SwipeRecord[] = Array.from({ length: 60 }, (_, i) => ({ food: 'ramen', dir: 'no' as const, date: dayBefore(i) }))
    const manyAccept: MealRecord[] = Array.from({ length: 60 }, (_, i) => ({ food: 'ramen', at: NOW - i * 86400000, date: dayBefore(i) }))
    expect(foodWeight('ramen', manyYes, manyAccept, NOW)).toBe(3)
    const low = foodWeight('ramen', manyNo, [], NOW)
    expect(low).toBe(0.25)
    expect(low).toBeGreaterThan(0)
  })
})

describe('重設學習（A2）', () => {
  const meals: MealRecord[] = [
    { food: 'ramen', at: NOW - 2 * 86400000, date: dayBefore(2) },
    { food: 'ramen', at: NOW - 1 * 86400000, date: dayBefore(1) },
  ]

  it('沒重設過時，用餐紀錄照常灌權重', () => {
    expect(foodWeight('ramen', [], meals, NOW)).toBeCloseTo(2, 10)
  })

  it('重設之後，更早的用餐紀錄不再計入，權重回到 1', () => {
    expect(foodWeight('ramen', [], meals, NOW, NOW)).toBe(1)
  })

  it('重設之後新增的用餐紀錄照常計算', () => {
    const reset = NOW - 86400000 - 1
    expect(foodWeight('ramen', [], meals, NOW, reset)).toBeCloseTo(1.5, 10)
  })

  it('重設不會刪掉用餐紀錄本身', () => {
    const before = meals.length
    foodWeight('ramen', [], meals, NOW, NOW)
    expect(meals).toHaveLength(before)
  })

  it('設定頁的兩個清單在重設後都會變空', () => {
    const settings = S({ learningResetAt: NOW })
    const table = weightTable(settings, [], meals, NOW)
    expect(table.filter((t) => t.weight > 1)).toHaveLength(0)
    expect(table.filter((t) => t.weight < 1)).toHaveLength(0)
  })
})

describe('不吃設定', () => {
  it('排除的類型不會出現', () => {
    const s = S({ noBeef: true, noSeafood: true })
    const list = eligibleFoods(s)
    expect(list.some((f) => f.contains.includes('beef'))).toBe(false)
    expect(list.some((f) => f.contains.includes('seafood'))).toBe(false)
  })

  it('素食只保留素食卡與手動允許的卡片', () => {
    const veg = eligibleFoods(S({ vegetarian: true })).map((f) => f.id)
    expect(veg.sort()).toEqual(
      FOODS.filter((f) => f.vegetarian)
        .map((f) => f.id)
        .sort(),
    )
    expect(veg).toContain('veggie')
    // 素食卡要夠多，吃素的人才有得滑（M2 A1 的待辦）
    expect(veg.length).toBeGreaterThanOrEqual(6)
    const withSalad = eligibleFoods(S({ vegetarian: true, allowed: ['salad'] })).map((f) => f.id)
    expect(withSalad).toContain('salad')
    expect(withSalad).toHaveLength(veg.length + 1)
  })

  it('自訂排除的卡片不會出現', () => {
    expect(eligibleFoods(S({ excluded: ['ramen'] })).some((f) => f.id === 'ramen')).toBe(false)
  })

  it('排除的食物在 10000 輪隨機測試中都不出現（滑卡、決賽、救援）', () => {
    const s = S({ noBeef: true, noPork: true, excluded: ['dessert'] })
    const rnd = seeded(7)
    const banned = new Set(
      FOODS.filter((f) => f.contains.includes('beef') || f.contains.includes('pork') || f.id === 'dessert').map((f) => f.id),
    )
    for (let i = 0; i < 10000; i++) {
      const { cards } = buildDeck({ settings: s, now: NOW + i * 1000, rnd })
      for (const c of cards) expect(banned.has(c.id)).toBe(false)
      const finals = pickFinalists(cards, [], [], NOW, rnd)
      for (const c of finals) expect(banned.has(c.id)).toBe(false)
    }
  })
})

describe('選牌（PRD 7.1）', () => {
  const rnd = seeded(42)

  it('卡片足夠時恰好 8 張、沒有重複、恰有 2 張探索卡', () => {
    for (let i = 0; i < 500; i++) {
      const { cards, explore } = buildDeck({ settings: S(), now: NOW, rnd })
      expect(cards).toHaveLength(DECK_SIZE)
      expect(new Set(cards.map((c) => c.id)).size).toBe(DECK_SIZE)
      expect(explore).toHaveLength(2)
      expect(new Set(explore).size).toBe(2)
      for (const id of explore) expect(cards.some((c) => c.id === id)).toBe(true)
    }
  })

  it('盡量涵蓋至少 4 種料理類別', () => {
    for (let i = 0; i < 200; i++) {
      const { cards } = buildDeck({ settings: S(), now: NOW, rnd })
      expect(new Set(cards.map((c) => c.cuisine)).size).toBeGreaterThanOrEqual(4)
    }
  })

  it('過去 3 天接受過的不會出現（可用卡還夠的時候）', () => {
    const meals: MealRecord[] = [
      { food: 'ramen', at: NOW - 86400000, date: dayBefore(1) },
      { food: 'burger', at: NOW, date: dayBefore(0) },
    ]
    for (let i = 0; i < 300; i++) {
      const { cards } = buildDeck({ settings: S(), meals, now: NOW, rnd })
      expect(cards.some((c) => c.id === 'ramen' || c.id === 'burger')).toBe(false)
    }
  })

  it('可用卡不足 8 張時，有幾張就給幾張', () => {
    const only = (ids: string[]) => S({ excluded: FOODS.filter((f) => !ids.includes(f.id)).map((f) => f.id) })
    expect(buildDeck({ settings: only([]), now: NOW, rnd }).cards).toHaveLength(0)
    expect(buildDeck({ settings: only(['ramen']), now: NOW, rnd }).cards).toHaveLength(1)
    expect(buildDeck({ settings: only(FOODS.slice(0, 7).map((f) => f.id)), now: NOW, rnd }).cards).toHaveLength(7)
    expect(buildDeck({ settings: only(FOODS.slice(0, 8).map((f) => f.id)), now: NOW, rnd }).cards).toHaveLength(8)
    expect(buildDeck({ settings: S(), now: NOW, rnd }).cards).toHaveLength(8)
  })

  it('沒有任何篩選時仍然只發 8 張', () => {
    expect(eligibleFoods(S())).toHaveLength(FOODS.length)
    expect(buildDeck({ settings: S(), now: NOW, rnd }).cards).toHaveLength(8)
  })

  it('全部都在 3 天內吃過時，補回最久沒吃的', () => {
    const meals: MealRecord[] = FOODS.map((f, i) => ({ food: f.id, at: NOW - i * 1000, date: dayBefore(1) }))
    const { cards } = buildDeck({ settings: S(), meals, now: NOW, rnd })
    expect(cards).toHaveLength(8)
    // at 最小（最久沒吃）的 8 張
    const oldest = new Set(FOODS.slice(-8).map((f) => f.id))
    for (const c of cards) expect(oldest.has(c.id)).toBe(true)
  })

  it('關掉學習後權重一律視為 1', () => {
    const swipes: SwipeRecord[] = Array.from({ length: 20 }, (_, i) => ({ food: 'ramen', dir: 'yes' as const, date: dayBefore(i) }))
    let withRamen = 0
    const r = seeded(5)
    for (let i = 0; i < 400; i++) {
      const { cards } = buildDeck({ settings: S({ learning: false }), swipes, now: NOW, rnd: r })
      if (cards.some((c) => c.id === 'ramen')) withRamen++
    }
    expect(withRamen).toBeLessThan(400)
  })
})

describe('決賽', () => {
  const rnd = seeded(3)
  const pick = (n: number): Food[] => FOODS.slice(0, n)

  it('3 種以內全部進決賽', () => {
    expect(pickFinalists(pick(1), [], [], NOW, rnd)).toHaveLength(1)
    expect(pickFinalists(pick(2), [], [], NOW, rnd)).toHaveLength(2)
    expect(pickFinalists(pick(3), [], [], NOW, rnd)).toHaveLength(3)
  })

  it('超過 3 種時抽 3 種，不重複', () => {
    for (let i = 0; i < 200; i++) {
      const f = pickFinalists(pick(8), [], [], NOW, rnd)
      expect(f).toHaveLength(3)
      expect(new Set(f.map((x) => x.id)).size).toBe(3)
    }
  })
})

describe('儲存與升級', () => {
  it('舊資料（沒有版本號）升級後不會掉紀錄', () => {
    const old = {
      settings: { noBeef: true },
      swipe_history: [{ food: 'ramen', dir: 'yes' as const, date: '2026-12-01' }],
      meals: [{ food: 'ramen', at: Date.parse('2026-12-01T05:00:00Z'), date: '2026-12-01' }],
    }
    const up = migrate(old)
    expect(up.schema_version).toBe(SCHEMA_VERSION)
    expect(up.settings.noBeef).toBe(true)
    expect(up.settings.learning).toBe(true) // 新欄位補上預設值
    expect(up.swipe_history).toHaveLength(1)
    expect(up.meals).toHaveLength(1)
  })

  it('超過 60 天的滑動紀錄會被清掉，用餐紀錄留著', () => {
    const data = migrate({
      swipe_history: [
        { food: 'ramen', dir: 'yes', date: dayBefore(10) },
        { food: 'ramen', dir: 'yes', date: dayBefore(100) },
      ],
      meals: [{ food: 'ramen', at: NOW - 100 * 86400000, date: dayBefore(100) }],
    })
    const p = prune(data, NOW)
    expect(p.swipe_history).toHaveLength(1)
    expect(p.meals).toHaveLength(1)
  })

  it('匯入壞掉的檔案會失敗，而且不回傳資料', () => {
    expect(parseImport('不是 json')).toEqual({ ok: false, error: '這不是有效的 JSON 檔。' })
    expect(parseImport('[]').ok).toBe(false)
    expect(parseImport('{"swipe_history":"x"}').ok).toBe(false)
    expect(parseImport('{"meals":[{"food":"ramen"}]}').ok).toBe(false)
    expect(parseImport('{"swipe_history":[{"food":"ramen","dir":"maybe","date":"2026-12-01"}]}').ok).toBe(false)
  })

  it('正常的檔案可以匯入', () => {
    const r = parseImport(
      JSON.stringify({
        schema_version: 1,
        settings: { noPork: true },
        swipe_history: [{ food: 'ramen', dir: 'no', date: '2026-12-02' }],
        meals: [{ food: 'sushi', at: 1, date: '2026-12-02' }],
      }),
    )
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.data.settings.noPork).toBe(true)
      expect(r.data.swipe_history).toHaveLength(1)
      expect(r.data.meals).toHaveLength(1)
    }
  })
})

describe('食物卡資料', () => {
  it('id 和名稱都不重複，張數夠發一輪', () => {
    expect(FOODS.length).toBeGreaterThanOrEqual(DECK_SIZE)
    expect(new Set(FOODS.map((f) => f.id)).size).toBe(FOODS.length)
    expect(new Set(FOODS.map((f) => f.name)).size).toBe(FOODS.length)
  })

  it('contains 只標一定含有的：可以換口味的卡片不被不吃設定擋掉', () => {
    // 真機回報：按「不吃豬」連便當、燒肉、丼飯、鐵板燒都消失，但這些都點得到別的口味。
    const switchable = ['bento', 'hotpot', 'yakiniku', 'donburi', 'teppanyaki', 'buffet', 'luwei', 'rechao', 'convenience', 'burger', 'pizza', 'brunch']
    for (const id of switchable) {
      const f = foodById(id)
      expect(f, id).toBeDefined()
      expect(f!.contains, f!.name).toEqual([])
    }
    // 反過來，定義上就含有的要留著，不然篩選等於沒用。
    expect(foodById('beefnoodle')!.contains).toContain('beef')
    expect(foodById('luroufan')!.contains).toContain('pork')
    expect(foodById('sushi')!.contains).toContain('seafood')
    expect(foodById('tteokbokki')!.contains).toContain('spicy')
  })

  it('每一種不吃設定都還擋得到東西，也還剩得下一輪的量', () => {
    const keys = [
      ['noBeef', 'beef'],
      ['noPork', 'pork'],
      ['noSeafood', 'seafood'],
      ['noSpicy', 'spicy'],
    ] as const
    for (const [, tag] of keys) {
      const hit = FOODS.filter((f) => f.contains.includes(tag))
      expect(hit.length, tag).toBeGreaterThanOrEqual(3)
      expect(FOODS.length - hit.length, tag).toBeGreaterThanOrEqual(DECK_SIZE)
    }
  })

  it('每一種料理類別至少 6 張', () => {
    const n = new Map<string, number>()
    for (const f of FOODS) n.set(f.cuisine, (n.get(f.cuisine) ?? 0) + 1)
    for (const [cuisine, count] of n) expect(count, cuisine).toBeGreaterThanOrEqual(6)
  })

  it('每個餐期都有足夠的卡可以發', () => {
    for (const meal of ['breakfast', 'lunch', 'dinner', 'latenight'] as const) {
      expect(FOODS.filter((f) => f.meals.includes(meal)).length, meal).toBeGreaterThanOrEqual(DECK_SIZE)
    }
  })
  it('每張卡三句自介、每句最多 18 字，標籤剛好 2 個', () => {
    for (const f of FOODS) {
      // PRD 第 17 節：每張至少 3 句輪替，免得看幾次就膩
      expect(f.intros.length, f.name).toBeGreaterThanOrEqual(3)
      expect(new Set(f.intros).size, f.name).toBe(f.intros.length)
      for (const line of f.intros) {
        expect(line.length, f.name + '：' + line).toBeLessThanOrEqual(18)
        expect(line.length, f.name).toBeGreaterThan(0)
      }
      expect(f.tags).toHaveLength(2)
      expect(f.meals.length, f.name).toBeGreaterThan(0)
    }
  })

  it('自介不寫年齡、身材、外貌，也不攻擊任何飲食', () => {
    const banned = ['歲', '身材', '胖', '瘦', '醜', '美醜', '男生', '女生', '減肥', '噁心', '難吃']
    for (const f of FOODS) for (const line of f.intros) for (const w of banned) expect(line, f.name).not.toContain(w)
  })
})

describe('英文卡面（PRD 19.1、19.2）', () => {
  it('74 張卡每一張都有英文名稱、三句自介、兩個標籤', () => {
    for (const f of FOODS) {
      expect(f.en, f.name).toBeTruthy()
      expect(f.en.name.trim().length, f.name).toBeGreaterThan(0)
      expect(f.en.intros, f.name).toHaveLength(3)
      expect(new Set(f.en.intros).size, f.name).toBe(3)
      expect(f.en.tags, f.name).toHaveLength(2)
      for (const tag of f.en.tags) expect(tag.trim().length, f.name).toBeGreaterThan(0)
    }
  })

  it('英文自介每句最多 36 個字元', () => {
    for (const f of FOODS)
      for (const line of f.en.intros) {
        expect(line.length, f.en.name + '：' + line).toBeLessThanOrEqual(36)
        expect(line.trim().length, f.en.name).toBeGreaterThan(0)
      }
  })

  it('英文卡面裡不該留下中文', () => {
    const cjk = /[一-鿿]/
    for (const f of FOODS) {
      expect(cjk.test(f.en.name), f.id).toBe(false)
      expect(cjk.test(f.en.intros.join('')), f.id).toBe(false)
      expect(cjk.test(f.en.tags.join('')), f.id).toBe(false)
      expect(cjk.test(f.mapQuery.en), f.id).toBe(false)
    }
  })

  it('英文名稱不重複，而且不是中文那一欄照抄', () => {
    expect(new Set(FOODS.map((f) => f.en.name)).size).toBe(FOODS.length)
    for (const f of FOODS) expect(f.en.name, f.id).not.toBe(f.name)
  })

  it('英文自介也不寫年齡、身材、外貌，不攻擊任何飲食', () => {
    const banned = ['years old', 'skinny', 'fat', 'ugly', 'diet', 'calorie', 'disgusting', 'gross']
    for (const f of FOODS)
      for (const line of f.en.intros)
        for (const w of banned) expect(line.toLowerCase(), f.id).not.toContain(w)
  })

  it('語言切換之後，取用口回傳的是另一種語言', () => {
    const ramen = foodById('ramen')!
    const before = getLang()
    setLang('zh')
    expect(foodName(ramen)).toBe(ramen.name)
    expect(foodIntros(ramen)[0]).toBe(ramen.intros[0])
    expect(foodTags(ramen)[0]).toBe(ramen.tags[0])
    expect(foodMapQuery(ramen)).toBe(ramen.mapQuery.zh)
    setLang('en')
    expect(foodName(ramen)).toBe(ramen.en.name)
    expect(foodIntros(ramen)[0]).toBe(ramen.en.intros[0])
    expect(foodTags(ramen)[0]).toBe(ramen.en.tags[0])
    expect(foodMapQuery(ramen)).toBe(ramen.mapQuery.en)
    setLang(before)
  })

  it('10 種料理類別兩種語言都翻得出來，英文那邊沒有中文', () => {
    const cuisines = [...new Set(FOODS.map((f) => f.cuisine))]
    expect(cuisines).toHaveLength(10)
    const before = getLang()
    for (const c of cuisines) {
      setLang('zh')
      expect(cuisineLabel(c)).toBe(c)
      setLang('en')
      const label = cuisineLabel(c)
      expect(label.trim().length, c).toBeGreaterThan(0)
      expect(/[一-鿿]/.test(label), c).toBe(false)
    }
    setLang(before)
  })
})

describe('食物圖', () => {
  it('每張卡都有對應的圖，也沒有多餘的圖', async () => {
    const { FOOD_ART } = await import('../foods/FoodArt')
    for (const f of FOODS) expect(FOOD_ART[f.id], f.name).toBeTypeOf('function')
    expect(Object.keys(FOOD_ART).sort()).toEqual(FOODS.map((f) => f.id).sort())
  })
})

describe('口袋名單（B1）', () => {
  const P = (food: string, name: string, at: number): PocketShop => ({ food, name, at })

  it('存一家店，之後查得到', () => {
    const r = addShop([], 'ramen', '巷口拉麵', 1000)
    expect(r.added).toBe(true)
    expect(r.pocket).toHaveLength(1)
    expect(lastShop(r.pocket, 'ramen')?.name).toBe('巷口拉麵')
  })

  it('同一種食物同一家店不會存兩次，只更新時間', () => {
    const one = addShop([], 'ramen', '巷口拉麵', 1000).pocket
    const two = addShop(one, 'ramen', '巷口拉麵', 2000)
    expect(two.pocket).toHaveLength(1)
    expect(two.pocket[0].at).toBe(2000)
  })

  it('前後空白會去掉，空字串不存', () => {
    expect(addShop([], 'ramen', '  巷口拉麵  ', 1).pocket[0].name).toBe('巷口拉麵')
    const blank = addShop([], 'ramen', '   ', 1)
    expect(blank.added).toBe(false)
    expect(blank.pocket).toHaveLength(0)
  })

  it('同一種食物可以存不同家，最新的排前面', () => {
    let p = addShop([], 'ramen', 'A 店', 1000).pocket
    p = addShop(p, 'ramen', 'B 店', 2000).pocket
    expect(p).toHaveLength(2)
    expect(lastShop(p, 'ramen')?.name).toBe('B 店')
  })

  it('沒存過的食物回 undefined', () => {
    expect(lastShop([P('ramen', 'A 店', 1)], 'sushi')).toBeUndefined()
  })

  it(`滿 ${POCKET_FREE_LIMIT} 家之後不再新增，也不會偷偷擠掉舊的`, () => {
    let p: PocketShop[] = []
    for (let i = 0; i < POCKET_FREE_LIMIT; i++) p = addShop(p, 'f' + i, '店' + i, i + 1).pocket
    expect(p).toHaveLength(POCKET_FREE_LIMIT)
    const over = addShop(p, 'ramen', '新的一家', 999)
    expect(over.added).toBe(false)
    expect(over.full).toBe(true)
    expect(over.pocket).toHaveLength(POCKET_FREE_LIMIT)
    expect(over.pocket.map((x) => x.name)).not.toContain('新的一家')
  })

  it('滿了還是可以更新已經存過的那一家', () => {
    let p: PocketShop[] = []
    for (let i = 0; i < POCKET_FREE_LIMIT; i++) p = addShop(p, 'f' + i, '店' + i, i + 1).pocket
    const again = addShop(p, 'f0', '店0', 9999)
    expect(again.added).toBe(true)
    expect(again.full).toBe(false)
    expect(again.pocket).toHaveLength(POCKET_FREE_LIMIT)
    expect(lastShop(again.pocket, 'f0')?.at).toBe(9999)
  })

  it('移掉一家只移掉那一家', () => {
    const p = [P('ramen', 'A 店', 1), P('ramen', 'B 店', 2), P('sushi', 'A 店', 3)]
    const left = removeShop(p, 'ramen', 'A 店')
    expect(left).toHaveLength(2)
    expect(left.some((x) => x.food === 'ramen' && x.name === 'A 店')).toBe(false)
    expect(left.some((x) => x.food === 'sushi' && x.name === 'A 店')).toBe(true)
  })

  it('店名用自己的搜尋連結，不加「附近」', async () => {
    const { shopMapsUrl } = await import('./maps')
    expect(shopMapsUrl('巷口拉麵')).toBe(
      'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('巷口拉麵'),
    )
  })

  it('舊資料沒有 pocket 欄位時升級成空陣列', () => {
    expect(migrate({ meals: [], swipe_history: [] }).pocket).toEqual([])
  })

  it('匯入會保留口袋名單，壞掉的資料擋下來', () => {
    const good = parseImport(JSON.stringify({ pocket: [P('ramen', 'A 店', 1)] }))
    expect(good.ok && good.data.pocket).toHaveLength(1)
    const bad = parseImport(JSON.stringify({ pocket: [{ food: 'ramen' }] }))
    expect(bad.ok).toBe(false)
  })
})

describe('地圖連結', () => {
  it('用官方 Maps URLs，搜尋詞有正確編碼，不帶位置', async () => {
    const { mapsUrl, searchText } = await import('./maps')
    expect(searchText('拉麵')).toBe('附近 拉麵')
    const u = mapsUrl('拉麵')
    expect(u.startsWith('https://www.google.com/maps/search/?api=1&query=')).toBe(true)
    expect(u).toBe('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('附近 拉麵'))
    expect(u).not.toMatch(/lat|lng|location/)
  })
  it('每張卡兩種語言的地圖搜尋詞都不是空的', () => {
    for (const f of FOODS) {
      expect(f.mapQuery.zh.trim().length, f.name + ' zh').toBeGreaterThan(0)
      expect(f.mapQuery.en.trim().length, f.name + ' en').toBeGreaterThan(0)
    }
  })
})

describe('提案連結（PRD 8.1）', () => {
  it('合法的食物代碼解析得出來', () => {
    const r = parseRoute('#/eat/ramen')
    expect(r.kind).toBe('eat')
    expect(r.kind === 'eat' && r.food.name).toBe('拉麵')
  })

  it('大小寫不同也認得', () => {
    expect(parseRoute('#/eat/Ramen').kind).toBe('eat')
  })

  it('不在白名單的代碼一律導回首頁', () => {
    for (const bad of [
      '#/eat/nope',
      '#/eat/',
      '#/eat/ramen/extra',
      '#/eat/ramen?x=1',
      '#/eat/__proto__',
      '#/eat/constructor',
      '#/eat/toString',
      '#/eat/' + encodeURIComponent('<img src=x onerror=alert(1)>'),
      '#/eat/<script>',
      '#/eat/' + 'a'.repeat(200),
      '#/dev/ad',
      '#/privacy/x',
      '#',
      '',
    ]) {
      expect(parseRoute(bad).kind, bad).toBe('home')
    }
  })

  it('開發用的角色對照頁還認得', () => {
    expect(parseRoute('#/dev/characters').kind).toBe('dev')
  })

  it('隱私說明有自己的固定網址', () => {
    expect(parseRoute('#/privacy').kind).toBe('privacy')
    // 多一層或少一層都不算
    expect(parseRoute('#/privacy/x').kind).toBe('home')
    expect(parseRoute('#privacy').kind).toBe('home')
  })

  it('白名單就是全部食物卡的代碼', () => {
    expect([...FOOD_CODES].sort()).toEqual(FOODS.map((f) => f.id).sort())
    expect(FOOD_CODES).toHaveLength(FOODS.length)
  })

  it('連結只帶食物代碼，舊的 hash 和查詢字串都拿掉', () => {
    // 第三個參數留空＝還沒設定正式網址，連結要指向目前這一頁
    const u = proposalUrl('ramen', 'https://example.com/app/?a=1#/eat/sushi', '')
    expect(u).toBe('https://example.com/app/#/eat/ramen')
    expect(u).not.toMatch(/name|meal|pocket|history/)
  })

  it('設定了正式網址就改用它；只有網域時會補斜線', () => {
    expect(proposalUrl('ramen', 'https://preview.test/x', 'https://example.com/eat')).toBe(
      'https://example.com/eat#/eat/ramen',
    )
    expect(proposalUrl('ramen', 'https://preview.test/x', 'https://example.com')).toBe(
      'https://example.com/#/eat/ramen',
    )
  })

  it('已經設定公開網址，分享連結就指向它', () => {
    expect(APP_BASE).not.toBe('')
    expect(isPreviewLink()).toBe(false)
    const u = proposalUrl('ramen', 'https://whatever.local/preview')
    expect(u).toBe(APP_BASE + '#/eat/ramen')
    expect(u).not.toMatch(/name|meal|pocket|history/)
    expect(parseRoute(new URL(u).hash)).toMatchObject({ kind: 'eat' })
  })

  it('組出來的連結自己解析得回同一張卡', () => {
    const u = proposalUrl('beefnoodle', 'https://example.com/')
    const r = parseRoute(new URL(u).hash)
    expect(r.kind === 'eat' && r.food.id).toBe('beefnoodle')
  })

  it('代碼不在白名單時不組連結，原樣回傳', () => {
    expect(proposalUrl('nope', 'https://example.com/')).toBe('https://example.com/')
  })

  it('分享文字照 PRD 的句型', () => {
    expect(proposalText('拉麵')).toBe('我想吃拉麵，你想嗎？')
  })
})

describe('口味報告（PRD 7.4）', () => {
  /** 本月的一筆用餐紀錄 */
  const R = (food: string, day: number, over: Partial<MealRecord> = {}): MealRecord => {
    const at = Date.parse(`2026-12-${String(day).padStart(2, '0')}T06:00:00Z`)
    return { food, at, date: twDate(at), ...over }
  }

  it('本月不足 5 次時不開放，並說還差幾次', () => {
    const r = buildReport([R('ramen', 1), R('sushi', 2)], NOW)
    expect(r.ready).toBe(false)
    expect(r.count).toBe(2)
    expect(r.need).toBe(3)
    expect(r.title).toBe('')
  })

  it('滿 5 次就開放', () => {
    const meals = [R('ramen', 1), R('sushi', 2), R('curry', 3), R('pizza', 4), R('salad', 5)]
    const r = buildReport(meals, NOW)
    expect(r.ready).toBe(true)
    expect(r.need).toBe(0)
    expect(r.kinds).toBe(5)
  })

  it('只算台灣時間的自然月，上個月和下個月都不算', () => {
    const last = Date.parse('2026-11-30T20:00:00Z') // 台灣時間 12-01 04:00，算 12 月
    const nov = Date.parse('2026-11-30T10:00:00Z') // 台灣時間 11-30，算 11 月
    const meals: MealRecord[] = [
      { food: 'ramen', at: last, date: twDate(last) },
      { food: 'ramen', at: nov, date: twDate(nov) },
    ]
    expect(monthMeals(meals, NOW)).toHaveLength(1)
    expect(buildReport(meals, NOW).count).toBe(1)
  })

  it('「後來沒吃」的那幾筆不算進去', () => {
    const meals = [
      R('ramen', 1),
      R('ramen', 2, { undone: true }),
      R('sushi', 3),
      R('curry', 4),
      R('pizza', 5),
      R('salad', 6),
    ]
    const r = buildReport(meals, NOW)
    expect(r.count).toBe(5)
    // 五筆各一次，全部同票並列
    expect(r.top.map((t) => t.food.id).sort()).toEqual(['curry', 'pizza', 'ramen', 'salad', 'sushi'])
  })

  it('同票並列，不任意指定第一名', () => {
    const meals = [R('ramen', 1), R('ramen', 2), R('sushi', 3), R('sushi', 4), R('curry', 5)]
    const r = buildReport(meals, NOW)
    expect(r.top).toHaveLength(2)
    expect(r.top.map((t) => t.food.id).sort()).toEqual(['ramen', 'sushi'])
    expect(r.top.every((t) => t.count === 2)).toBe(true)
  })

  it('評語裡的數字來自真實紀錄', () => {
    const meals = [R('ramen', 1), R('ramen', 2), R('ramen', 3), R('ramen', 4), R('ramen', 5), R('ramen', 6)]
    const r = buildReport(meals, NOW)
    expect(r.top[0].count).toBe(6)
    expect(r.comment).toBe('你這個月和拉麵配對 6 次，是認真的嗎？')
    expect(r.title).toBe('拉麵鐵粉')
  })

  it('同一份紀錄永遠得到同一個稱號', () => {
    const meals = [R('ramen', 1), R('sushi', 2), R('curry', 3), R('pizza', 4), R('salad', 5)]
    const a = buildReport(meals, NOW)
    const b = buildReport([...meals].reverse(), NOW)
    expect(a.title).toBe(b.title)
    expect(a.comment).toBe(b.comment)
  })

  it('吃得夠雜會拿到雜食稱號', () => {
    const ids = ['ramen', 'sushi', 'curry', 'pizza', 'salad', 'burger', 'pasta', 'dumpling']
    const r = buildReport(
      ids.map((id, i) => R(id, i + 1)),
      NOW,
    )
    expect(r.kinds).toBe(8)
    expect(r.title).toBe('雜食探險家')
  })

  it('報告不提熱量、健康或身材', () => {
    const meals = [R('ramen', 1), R('ramen', 2), R('ramen', 3), R('sushi', 4), R('curry', 5)]
    const r = buildReport(meals, NOW)
    const text = r.title + r.comment
    for (const w of ['熱量', '卡路里', '健康', '身材', '減肥', '瘦']) expect(text).not.toContain(w)
  })

  it('沒有任何紀錄時不會爆掉', () => {
    const r = buildReport([], NOW)
    expect(r.count).toBe(0)
    expect(r.top).toEqual([])
    expect(r.need).toBe(REPORT_MIN)
  })
})


describe('品項清單（M3，設定頁合併成一排）', () => {
  const foodOf = (id: string) => FOODS.find((f) => f.id === id)!

  it('亮的點一下就變暗，再點一下又亮回來', () => {
    let s = S()
    expect(isLive(s, foodOf('ramen'))).toBe(true)
    s = { ...s, ...toggleFood(s, 'ramen') }
    expect(isLive(s, foodOf('ramen'))).toBe(false)
    s = { ...s, ...toggleFood(s, 'ramen') }
    expect(isLive(s, foodOf('ramen'))).toBe(true)
  })

  it('被「不吃牛」擋掉的也能手動點亮，再點一下又暗回去', () => {
    let s = S({ noBeef: true })
    expect(isLive(s, foodOf('beefnoodle'))).toBe(false)
    s = { ...s, ...toggleFood(s, 'beefnoodle') }
    expect(isLive(s, foodOf('beefnoodle'))).toBe(true)
    // 其他牛肉卡不受影響，只有手動點的那一張變亮
    expect(isLive(s, foodOf('steak'))).toBe(false)
    s = { ...s, ...toggleFood(s, 'beefnoodle') }
    expect(isLive(s, foodOf('beefnoodle'))).toBe(false)
  })

  it('吃素時手動點亮非素食卡，不會把其他非素食卡一起放進來', () => {
    let s = S({ vegetarian: true })
    const before = eligibleFoods(s).length
    s = { ...s, ...toggleFood(s, 'salad') }
    expect(eligibleFoods(s)).toHaveLength(before + 1)
    expect(isLive(s, foodOf('salad'))).toBe(true)
    expect(isLive(s, foodOf('ramen'))).toBe(false)
  })

  it('手動點亮之後再開「不吃○○」，那張卡仍然亮著（手動優先）', () => {
    let s = S()
    s = { ...s, ...toggleFood(s, 'ramen') } // 先關掉
    s = { ...s, ...toggleFood(s, 'ramen') } // 再打開，這時只是把 excluded 拿掉
    s = { ...s, noPork: true }
    expect(isLive(s, foodOf('ramen'))).toBe(false)
    s = { ...s, ...toggleFood(s, 'ramen') }
    s = { ...s, noSpicy: true }
    expect(isLive(s, foodOf('ramen'))).toBe(true)
  })

  it('手動關掉的優先於手動打開的', () => {
    const s = S({ allowed: ['ramen'], excluded: ['ramen'] })
    expect(isLive(s, foodOf('ramen'))).toBe(false)
  })

  it('每一張卡都能從暗切到亮、再切回暗', () => {
    for (const f of FOODS) {
      let s = S({ vegetarian: true, noBeef: true, noPork: true, noSeafood: true, noSpicy: true })
      const start = isLive(s, f)
      s = { ...s, ...toggleFood(s, f.id) }
      expect(isLive(s, f), f.name).toBe(!start)
      s = { ...s, ...toggleFood(s, f.id) }
      expect(isLive(s, f), f.name).toBe(start)
    }
  })

  it('不認得的代碼不會改到設定', () => {
    expect(toggleFood(S(), 'nope')).toEqual({})
  })
})
