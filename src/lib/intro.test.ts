// 自介輪替（PRD 第 17 節）

import { describe, expect, it } from 'vitest'
import { FOODS, foodById } from '../data/foods'
import { introOf, introsFor, seenMap } from './intro'
import type { SwipeRecord } from './select'

const ramen = foodById('ramen')!
const swipe = (food: string, n: number): SwipeRecord[] =>
  Array.from({ length: n }, () => ({ food, dir: 'yes' as const, date: '2026-12-25' }))

describe('自介輪替', () => {
  it('看過 0、1、2 次分別是第一、二、三句', () => {
    expect(introOf(ramen, 0)).toBe(ramen.intros[0])
    expect(introOf(ramen, 1)).toBe(ramen.intros[1])
    expect(introOf(ramen, 2)).toBe(ramen.intros[2])
  })

  it('看過第 4 次又轉回第一句', () => {
    expect(introOf(ramen, 3)).toBe(ramen.intros[0])
    expect(introOf(ramen, 4)).toBe(ramen.intros[1])
  })

  it('同一次看到的同一張卡，算幾次都是同一句', () => {
    const swipes = swipe('ramen', 5)
    const a = introsFor([ramen], swipes).get('ramen')
    const b = introsFor([ramen], swipes).get('ramen')
    expect(a).toBe(b)
  })

  it('壞掉的次數也不會回 undefined', () => {
    for (const n of [-1, -7, 1.5, 0]) expect(typeof introOf(ramen, n)).toBe('string')
    expect(introOf(ramen)).toBe(ramen.intros[0])
  })

  it('每張卡在前三次都會看到不一樣的句子', () => {
    for (const f of FOODS) {
      const seen = [0, 1, 2].map((n) => introOf(f, n))
      expect(new Set(seen).size, f.name).toBe(3)
    }
  })

  it('一輪裡每張卡各自算自己的次數', () => {
    const swipes = [...swipe('ramen', 1), ...swipe('sushi', 2)]
    const map = introsFor(FOODS, swipes)
    expect(map.get('ramen')).toBe(foodById('ramen')!.intros[1])
    expect(map.get('sushi')).toBe(foodById('sushi')!.intros[2])
    expect(map.get('curry')).toBe(foodById('curry')!.intros[0])
  })

  it('左右滑都算一次', () => {
    const swipes: SwipeRecord[] = [
      { food: 'ramen', dir: 'yes', date: '2026-12-25' },
      { food: 'ramen', dir: 'no', date: '2026-12-25' },
    ]
    expect(seenMap(swipes).get('ramen')).toBe(2)
  })
})
