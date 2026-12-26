// 一輪的狀態機（PRD 5.2、7.3）。
// 純函式：吃「現在的資料」，吐出「要存什麼」和「角色要說什麼」，不碰畫面也不碰儲存。
// 抽出來的主要理由：PRD 第 15 節的「三種結局」原本纏在畫面裡，測不到。

import { foodById, shuffled, type Food } from '../data/foods'
import { t } from '../i18n'
import { twDate, type Meal } from './date'
import { buildDeck, eligibleFoods, pickFinalists, pickRescue, type Dir, type MealRecord } from './select'
import type { AppData, RoundState } from './storage'

/** 一個動作的結果：要存的資料，以及角色要說的話 */
export type Step = {
  patch: Partial<AppData>
  /** undefined 代表台詞不變 */
  say?: string
}

/** 卡組對應的食物。對不上的 id 直接丟掉，不讓畫面爆掉 */
export function deckFoods(r: RoundState): Food[] {
  return r.deck.map((id) => foodById(id)).filter(Boolean) as Food[]
}

/** 發新的一輪。meal 給了就用那個餐期算加成，沒給就照現在的時間 */
export function makeRound(
  d: AppData,
  now: number = Date.now(),
  rnd: () => number = Math.random,
  meal?: Meal,
): RoundState {
  const { cards, explore } = buildDeck({
    settings: d.settings,
    swipes: d.swipe_history,
    meals: d.meals,
    now,
    rnd,
    meal,
  })
  return {
    deck: cards.map((c) => c.id),
    idx: 0,
    picks: [],
    explore,
    phase: 'swiping',
    finalists: [],
    swapped: false,
    at: now,
  }
}

/** 只有一張卡的一輪：「再吃一次」和「收到提案」用 */
export function soloRound(foodId: string, phase: 'matched' | 'accepted', now: number = Date.now()): RoundState {
  return {
    deck: [foodId],
    idx: 0,
    picks: ['yes'],
    explore: [],
    phase,
    finalists: [],
    swapped: true,
    result: { food: foodId, rescue: false, backTo: 'swiping', backIdx: 0 },
    at: now,
  }
}

/** 救援卡：先從這輪沒出現過的卡抽 3 張，不夠才把這輪的放回去湊 */
function rescueOf(d: AppData, r: RoundState, rnd: () => number): string[] {
  const pool = eligibleFoods(d.settings).filter((f) => !r.deck.includes(f.id))
  return pickRescue(pool.length >= 3 ? pool : [...pool, ...deckFoods(r)], rnd).map((f) => f.id)
}

/**
 * 滑完最後一張之後的結局（PRD 5.2）：
 * 右滑 0 種 → 呆呆救援；1 種 → 直接配對；2 種以上 → 決賽。
 */
export function finishRound(
  d: AppData,
  r: RoundState,
  now: number = Date.now(),
  rnd: () => number = Math.random,
): Step {
  const yes = deckFoods(r).filter((_, i) => r.picks[i] === 'yes')
  if (yes.length === 0)
    return {
      patch: { current_round: { ...r, phase: 'rescue', finalists: rescueOf(d, r, rnd) } },
      say: t('say.rescue'),
    }
  if (yes.length === 1)
    return {
      patch: {
        current_round: {
          ...r,
          phase: 'matched',
          result: { food: yes[0].id, rescue: false, backTo: 'swiping', backIdx: r.deck.length - 1 },
        },
      },
    }
  const fin = pickFinalists(yes, d.swipe_history, d.meals, now, rnd, d.settings.learning, d.settings.learningResetAt)
  return {
    patch: { current_round: { ...r, phase: 'finals', finalists: fin.map((f) => f.id) } },
    say: t('say.finals'),
  }
}

/** 左滑或右滑。回傳 null 代表這個動作現在不成立 */
export function commitSwipe(
  d: AppData,
  dir: Dir,
  now: number = Date.now(),
  rnd: () => number = Math.random,
): (Step & { food: Food }) | null {
  const r = d.current_round
  // 已經滑完或已經配對就不再收。PRD 6.4：同一張卡只送出一次，
  // 連點兩下最後一張不得重複記錄。
  if (!r || r.phase !== 'swiping') return null
  const food = deckFoods(r)[r.idx]
  if (!food) return null
  const picks = [...r.picks]
  picks[r.idx] = dir
  const swipe_history = [...d.swipe_history, { food: food.id, dir, date: twDate(now) }]
  const settings = { ...d.settings, seenHint: true }
  const say = dir === 'yes' ? t('say.yes') : t('say.no')
  if (r.idx + 1 >= r.deck.length) {
    const end = finishRound({ ...d, swipe_history, settings }, { ...r, picks }, now, rnd)
    return { patch: { swipe_history, settings, ...end.patch }, say: end.say ?? say, food }
  }
  return { patch: { swipe_history, settings, current_round: { ...r, picks, idx: r.idx + 1 } }, say, food }
}

/** 敲碗：立即配對，不用滑完（PRD 5.2） */
export function knock(d: AppData): Step | null {
  const r = d.current_round
  // 只在滑卡途中有效，連點兩下不會配對兩次
  if (!r || r.phase !== 'swiping') return null
  const food = deckFoods(r)[r.idx]
  if (!food) return null
  return {
    patch: {
      settings: { ...d.settings, seenHint: true },
      current_round: {
        ...r,
        phase: 'matched',
        result: { food: food.id, rescue: false, backTo: 'swiping', backIdx: r.idx },
      },
    },
    say: t('say.again'),
  }
}

/** 返回上一張。剛才那一筆滑動紀錄也收回，不然反覆上一頁會灌水權重 */
export function stepBack(d: AppData): Step | null {
  const r = d.current_round
  if (!r || r.phase !== 'swiping' || r.idx === 0) return null
  const picks = [...r.picks]
  picks.pop()
  return {
    patch: {
      swipe_history: d.swipe_history.slice(0, -1),
      current_round: { ...r, picks, idx: r.idx - 1 },
    },
    say: t('say.again'),
  }
}

/** 在決賽或救援畫面點一張 */
export function chooseFinalist(d: AppData, foodId: string): Step | null {
  const r = d.current_round
  if (!r || !r.finalists.includes(foodId)) return null
  return {
    patch: {
      current_round: {
        ...r,
        phase: 'matched',
        result: { food: foodId, rescue: r.phase === 'rescue', backTo: r.phase, backIdx: r.idx },
      },
    },
  }
}

/** 再想想：回到剛才的位置 */
export function rethink(d: AppData): Step | null {
  const r = d.current_round
  if (!r?.result) return null
  return { patch: { current_round: { ...r, phase: r.result.backTo, idx: r.result.backIdx, result: undefined } } }
}

/** 換一個（PRD 7.3）。每輪限一次：先用其餘右滑的，沒有才開救援卡 */
export function swapOne(d: AppData, rnd: () => number = Math.random): Step | null {
  const r = d.current_round
  if (!r?.result || r.swapped) return null
  const current = r.result.food
  const others = deckFoods(r).filter((f, i) => r.picks[i] === 'yes' && f.id !== current)
  if (others.length > 0) {
    const pick = shuffled(others, rnd)[0]
    return { patch: { current_round: { ...r, swapped: true, result: { ...r.result, food: pick.id } } }, say: t('say.swap') }
  }
  return {
    patch: {
      current_round: { ...r, swapped: true, phase: 'rescue', finalists: rescueOf(d, r, rnd), result: undefined },
    },
  }
}

/** 記下這一餐。回傳那一餐的時間，畫面用它接著問「吃哪一家？」 */
export function recordMeal(
  d: AppData,
  foodId: string,
  round: RoundState,
  now: number = Date.now(),
): { patch: Partial<AppData>; at: number } {
  const meal: MealRecord = { food: foodId, at: now, date: twDate(now) }
  return { patch: { meals: [...d.meals, meal], current_round: round }, at: now }
}
