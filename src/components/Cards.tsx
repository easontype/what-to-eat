import { useLayoutEffect, useRef } from 'react'
import { t } from '../i18n'
import type { CSSProperties, PointerEvent as RPointerEvent } from 'react'
import { foodIntros, foodName, foodTags, type Food } from '../data/foods'
import { FOOD_ART } from '../foods/FoodArt'

export type Dir = 'yes' | 'no'

export const prefersReduced = () =>
  typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)

/* ---------- 小圖示（同色粗線 SVG，不用 emoji） ---------- */

export function IconNo() {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}
export function IconYes() {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d="M12 20S3 14 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 14 12 20 12 20Z" />
    </svg>
  )
}
export function IconBowl() {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d="M3 10h18c0 6-4 9-9 9s-9-3-9-9Z" />
      <path d="M8 6c0-2 2-2 2-4M14 6c0-2 2-2 2-4" />
    </svg>
  )
}
export function IconBook() {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4Z" />
      <path d="M8 9h6M8 13h6" />
    </svg>
  )
}
export function IconGear() {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
    </svg>
  )
}
export function IconChart() {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d="M4 20V10M10 20V5M16 20v-7M22 20H3" />
    </svg>
  )
}
export function IconMap() {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d="M12 21s7-7.1 7-12a7 7 0 1 0-14 0c0 4.9 7 12 7 12Z" />
      <circle cx="12" cy="9" r="2.5" />
    </svg>
  )
}

/* ---------- 卡面 ---------- */

export function CardFace({ food, explore, intro }: { food: Food; explore?: boolean; intro?: string }) {
  const Art = FOOD_ART[food.id]
  return (
    <div className="card-face">
      {explore && <span className="explore-tag">{t('card.explore')}</span>}
      <div className="card-art">{Art ? <Art /> : null}</div>
      <h2 className="card-name">{foodName(food)}</h2>
      <p className="card-intro">{intro ?? foodIntros(food)[0]}</p>
      <ul className="card-tags">
        {foodTags(food).map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
    </div>
  )
}

function Stamps() {
  return (
    <>
      <div className="stamp stamp-yes" aria-hidden="true">
        <IconYes />
        <span>{t('card.stampYes')}</span>
      </div>
      <div className="stamp stamp-no" aria-hidden="true">
        <IconNo />
        <span>{t('card.stampNo')}</span>
      </div>
    </>
  )
}

/**
 * 一張牌。depth 0 是最上面那張，只有它吃手勢。
 * 手一放開就立刻換下一張（PRD 6.4：下一張立即可操作），
 * 飛出去的動畫交給獨立的 FlyAway 圖層，不卡住換牌。
 */
export function SwipeCard({
  food,
  depth,
  explore,
  intro,
  onCommit,
}: {
  food: Food
  depth: number
  explore?: boolean
  /** 這次要顯示的自介（三句輪替）。沒給就用第一句 */
  intro?: string
  onCommit: (d: Dir, fromX: number) => void
}) {
  const el = useRef<HTMLDivElement>(null)
  const st = useRef({ active: false, x0: 0, y0: 0, t0: 0, dx: 0, off: false, done: false })
  const top = depth === 0

  useLayoutEffect(() => {
    st.current = { active: false, x0: 0, y0: 0, t0: 0, dx: 0, off: false, done: false }
    const n = el.current
    if (!n) return
    n.style.transition = ''
    n.style.transform = ''
    n.style.setProperty('--yes', '0')
    n.style.setProperty('--no', '0')
  }, [depth, food.id])

  const width = () => el.current?.offsetWidth ?? 320

  function paint(dx: number) {
    const n = el.current
    if (!n) return
    const deg = startDeg(dx, width())
    n.style.transform = `translateX(${dx}px) rotate(${deg}deg)`
    const p = Math.min(1, Math.abs(dx) / (width() * 0.3))
    n.style.setProperty('--yes', dx > 0 ? String(p) : '0')
    n.style.setProperty('--no', dx < 0 ? String(p) : '0')
  }

  function springBack() {
    const n = el.current
    st.current.active = false
    if (!n) return
    n.style.transition = 'transform .25s cubic-bezier(.3,1.4,.5,1)'
    n.style.transform = ''
    n.style.setProperty('--yes', '0')
    n.style.setProperty('--no', '0')
  }

  function onPointerDown(e: RPointerEvent) {
    if (!top || st.current.done) return
    // 螢幕左右邊緣 24px 內不觸發，避免和手機返回手勢衝突
    if (e.clientX < 24 || window.innerWidth - e.clientX < 24) return
    st.current = { active: true, x0: e.clientX, y0: e.clientY, t0: performance.now(), dx: 0, off: false, done: false }
    el.current?.setPointerCapture?.(e.pointerId)
    if (el.current) el.current.style.transition = 'none'
  }

  function onPointerMove(e: RPointerEvent) {
    const s = st.current
    if (!s.active || s.off) return
    const dx = e.clientX - s.x0
    const dy = e.clientY - s.y0
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 12) {
      s.off = true
      springBack()
      return
    }
    s.dx = dx
    paint(dx)
  }

  function onPointerUp(e: RPointerEvent) {
    const s = st.current
    if (!s.active) return
    const dt = Math.max(1, performance.now() - s.t0)
    const far = Math.abs(s.dx) > width() * 0.3
    const flick = Math.abs(s.dx) / dt > 0.6 && Math.abs(s.dx) > 40
    el.current?.releasePointerCapture?.(e.pointerId)
    if ((far || flick) && !s.done) {
      s.done = true
      s.active = false
      onCommit(s.dx > 0 ? 'yes' : 'no', s.dx)
    } else {
      springBack()
    }
  }

  return (
    <div
      ref={el}
      className={'card ' + (top ? 'card-top' : 'card-behind')}
      style={{ '--i': depth } as CSSProperties}
      aria-hidden={!top}
      onPointerDown={top ? onPointerDown : undefined}
      onPointerMove={top ? onPointerMove : undefined}
      onPointerUp={top ? onPointerUp : undefined}
      onPointerCancel={top ? springBack : undefined}
    >
      <CardFace food={food} explore={explore} intro={intro} />
      <Stamps />
    </div>
  )
}

/** 滑了 dx 之後卡片該有的傾斜角，和拖曳中的 paint() 用同一條公式 */
function startDeg(dx: number, width = 320): number {
  return Math.max(-12, Math.min(12, (dx / (width || 320)) * 24))
}

/** 已經決定、正在飛出畫面的那張。它不擋住下一張。 */
export function FlyAway({
  food,
  dir,
  fromX,
  intro,
  onEnd,
}: {
  food: Food
  dir: Dir
  fromX: number
  intro?: string
  onEnd: () => void
}) {
  const el = useRef<HTMLDivElement>(null)
  // useLayoutEffect：useEffect 會晚一個畫面，那一瞬間卡片會出現在正中央
  useLayoutEffect(() => {
    const n = el.current
    if (!n) return
    const go = dir === 'yes' ? 1 : -1
    // .card 本身有 transition，不先關掉的話，卡片會先從中央「滑回」放手的位置
    // 再飛出去（真機回報）。關掉 → 直接站到放手的位置 → 下一幀才開始飛。
    n.style.transition = 'none'
    n.style.transform = `translateX(${fromX}px) rotate(${startDeg(fromX, n.offsetWidth)}deg)`
    n.style.setProperty(dir === 'yes' ? '--yes' : '--no', '1')
    void n.offsetWidth // 強迫瀏覽器先套用起點
    const raf = requestAnimationFrame(() => {
      n.style.transition = 'transform .25s ease-out, opacity .25s ease-out'
      n.style.transform = `translateX(${go * 140}%) rotate(${go * 14}deg)`
      n.style.opacity = '0'
    })
    const id = setTimeout(onEnd, 300)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div
      ref={el}
      className="card card-fly"
      aria-hidden="true"
      // 第一次繪製就站在放手的位置，不經過中央
      style={{ transform: `translateX(${fromX}px) rotate(${startDeg(fromX)}deg)`, transition: 'none' }}
    >
      <CardFace food={food} intro={intro} />
      <Stamps />
    </div>
  )
}

/** 決賽、救援用的小卡 */
export function MiniPick({ foods, onPick }: { foods: Food[]; onPick: (f: Food) => void }) {
  return (
    <div className="mini-row">
      {foods.map((f) => {
        const Art = FOOD_ART[f.id]
        return (
          <button key={f.id} className="mini" onClick={() => onPick(f)}>
            {Art ? <Art /> : null}
            <span>{foodName(f)}</span>
          </button>
        )
      })}
    </div>
  )
}
