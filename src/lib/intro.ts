// 自介輪替（PRD 第 17 節：「文案看幾次就膩」的對策）。
// 每張卡有三句，依「這張卡看過幾次」輪流顯示——
// 同一次看到的同一張卡永遠是同一句，不會在眼前跳來跳去。

import { foodIntros, type Food } from '../data/foods'
import type { SwipeRecord } from './select'

/** 每張卡看過幾次（左右滑都算） */
export function seenMap(swipes: readonly SwipeRecord[]): Map<string, number> {
  const m = new Map<string, number>()
  for (const s of swipes) m.set(s.food, (m.get(s.food) ?? 0) + 1)
  return m
}

/** 這張卡這次要顯示哪一句 */
export function introOf(food: Food, seen = 0): string {
  const list = foodIntros(food)
  const n = list.length
  // seen 可能是負的或壞掉的數字，取模之後再轉正，絕不回 undefined
  const i = ((Math.trunc(seen) % n) + n) % n
  return list[i]
}

/** 給一整輪用：食物 id → 這次要顯示的那一句 */
export function introsFor(foods: readonly Food[], swipes: readonly SwipeRecord[]): Map<string, string> {
  const seen = seenMap(swipes)
  return new Map(foods.map((f) => [f.id, introOf(f, seen.get(f.id) ?? 0)]))
}
