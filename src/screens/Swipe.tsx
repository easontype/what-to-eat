// 滑卡（首頁）。卡組與手勢在 components/Cards，這裡只負責排版。

import type { Food } from '../data/foods'
import { Hippo } from '../characters/Characters'
import { FlyAway, IconBowl, IconNo, IconYes, SwipeCard, type Dir } from '../components/Cards'

export type FlyState = { food: Food; dir: Dir; fromX: number; seq: number } | null

export default function Swipe({
  foods,
  idx,
  total,
  explore,
  say,
  flyAway,
  onCommit,
  onKnock,
  onBack,
  onFlyEnd,
  onFixSettings,
}: {
  foods: Food[]
  idx: number
  total: number
  explore: string[]
  say: string
  flyAway: FlyState
  onCommit: (d: Dir, fromX?: number) => void
  onKnock: () => void
  onBack: () => void
  onFlyEnd: (seq: number) => void
  onFixSettings: () => void
}) {
  if (foods.length === 0)
    return (
      <section className="screen">
        <h1 className="big">一張卡都不剩</h1>
        <p className="lead">目前的篩選條件把所有卡片都擋掉了。</p>
        <div className="finals-char">
          <Hippo mood="thinking" size={130} />
        </div>
        <button className="btn-primary" onClick={onFixSettings}>
          去改設定
        </button>
      </section>
    )

  const visible = foods.slice(idx, idx + 3)

  return (
    <>
      <header className="bar">
        <span className="brand">今天吃什麼</span>
        <span className="count" aria-label={`第 ${idx + 1} 張，共 ${total} 張`}>
          {idx + 1}/{total}
        </span>
      </header>

      <p className="say" aria-live="polite">
        {say}
      </p>

      <div className="deck">
        {visible.map((f, i) => (
          <SwipeCard key={f.id} food={f} depth={i} explore={explore.includes(f.id)} onCommit={onCommit} />
        ))}
        {flyAway && (
          <FlyAway
            key={flyAway.seq}
            food={flyAway.food}
            dir={flyAway.dir}
            fromX={flyAway.fromX}
            onEnd={() => onFlyEnd(flyAway.seq)}
          />
        )}
      </div>

      <div className="actions">
        <button className="act act-no" onClick={() => onCommit('no')} aria-label="今天不要">
          <IconNo />
          <span>不要</span>
        </button>
        <button className="act act-knock" onClick={onKnock} aria-label="敲碗，就吃這個">
          <IconBowl />
          <span>敲碗</span>
        </button>
        <button className="act act-yes" onClick={() => onCommit('yes')} aria-label="可以吃">
          <IconYes />
          <span>可以吃</span>
        </button>
      </div>

      <button className="btn-text" onClick={onBack} disabled={idx === 0}>
        返回上一張
      </button>
    </>
  )
}
