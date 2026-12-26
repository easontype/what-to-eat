// 滑卡（首頁）。卡組與手勢在 components/Cards，這裡只負責排版。

import { useState } from 'react'
import type { Food } from '../data/foods'
import { Hippo } from '../characters/Characters'
import { FlyAway, IconBowl, IconNo, IconYes, SwipeCard, type Dir } from '../components/Cards'
import InstallHint from '../components/InstallHint'
import { MEALS, mealLabel, type Meal } from '../lib/date'
import { t } from '../i18n'

export type FlyState = { food: Food; dir: Dir; fromX: number; seq: number } | null

export default function Swipe({
  foods,
  idx,
  total,
  explore,
  say,
  flyAway,
  meal,
  mealIsAuto,
  onCommit,
  onKnock,
  onBack,
  onFlyEnd,
  onFixSettings,
  onPickMeal,
  intros,
  showInstall,
  onInstallDone,
}: {
  foods: Food[]
  idx: number
  total: number
  explore: string[]
  say: string
  flyAway: FlyState
  /** 現在算的是哪一個餐期 */
  meal: Meal
  /** 是照時間自己判斷的，還是使用者自己挑的 */
  mealIsAuto: boolean
  onCommit: (d: Dir, fromX?: number) => void
  onKnock: () => void
  onBack: () => void
  onFlyEnd: (seq: number) => void
  onFixSettings: () => void
  /** 挑一個餐期；null 代表交還給時間自己判斷 */
  onPickMeal: (m: Meal | null) => void
  /** 食物 id → 這次要顯示的那一句自介（三句輪替） */
  intros: Map<string, string>
  /** 要不要顯示「加到主畫面」的提示（第二輪之後，PRD 11） */
  showInstall: boolean
  onInstallDone: () => void
}) {
  const [pickerOpen, setPickerOpen] = useState(false)
  if (foods.length === 0)
    return (
      <section className="screen">
        <h1 className="big">{t('swipe.emptyTitle')}</h1>
        <p className="lead">{t('swipe.emptyLead')}</p>
        <div className="finals-char">
          <Hippo mood="thinking" size={130} />
        </div>
        <button className="btn-primary" onClick={onFixSettings}>
          {t('swipe.emptyFix')}
        </button>
      </section>
    )

  const visible = foods.slice(idx, idx + 3)

  return (
    <>
      <header className="bar">
        <span className="brand">{t('app.brand')}</span>
        <button
          className={'meal-chip' + (mealIsAuto ? '' : ' meal-chip-manual')}
          aria-expanded={pickerOpen}
          aria-label={t('swipe.mealAria', mealLabel(meal))}
          onClick={() => setPickerOpen(!pickerOpen)}
        >
          {mealLabel(meal)}
          {mealIsAuto ? '' : t('swipe.mealManual')}
        </button>
        <span className="count" aria-label={t('swipe.countAria', idx + 1, total)}>
          {idx + 1}/{total}
        </span>
      </header>

      {pickerOpen ? (
        <div className="meal-pick">
          <p className="note">{t('swipe.mealAsk')}</p>
          <div className="chips">
            {MEALS.map((m) => (
              <button
                key={m}
                className={'chip' + (m === meal && !mealIsAuto ? ' chip-on' : '')}
                aria-pressed={m === meal && !mealIsAuto}
                onClick={() => {
                  onPickMeal(m)
                  setPickerOpen(false)
                }}
              >
                {mealLabel(m)}
              </button>
            ))}
            {!mealIsAuto && (
              <button
                className="chip"
                onClick={() => {
                  onPickMeal(null)
                  setPickerOpen(false)
                }}
              >
                {t('swipe.mealAuto')}
              </button>
            )}
          </div>
        </div>
      ) : (
        <p className="say" aria-live="polite">
          {say}
        </p>
      )}

      {showInstall && <InstallHint onDone={onInstallDone} />}

      <div className="deck">
        {visible.map((f, i) => (
          <SwipeCard
            key={f.id}
            food={f}
            depth={i}
            explore={explore.includes(f.id)}
            intro={intros.get(f.id)}
            onCommit={onCommit}
          />
        ))}
        {flyAway && (
          <FlyAway
            key={flyAway.seq}
            food={flyAway.food}
            dir={flyAway.dir}
            fromX={flyAway.fromX}
            intro={intros.get(flyAway.food.id)}
            onEnd={() => onFlyEnd(flyAway.seq)}
          />
        )}
      </div>

      <div className="actions">
        <button className="act act-no" data-sfx="off" onClick={() => onCommit('no')} aria-label={t('swipe.noAria')}>
          <IconNo />
          <span>{t('swipe.no')}</span>
        </button>
        <button className="act act-knock" data-sfx="off" onClick={onKnock} aria-label={t('swipe.knockAria')}>
          <IconBowl />
          <span>{t('swipe.knock')}</span>
        </button>
        <button className="act act-yes" data-sfx="off" onClick={() => onCommit('yes')} aria-label={t('swipe.yesAria')}>
          <IconYes />
          <span>{t('swipe.yes')}</span>
        </button>
      </div>

      <button className="btn-text" data-sfx="off" onClick={onBack} disabled={idx === 0}>
        {t('swipe.back')}
      </button>
    </>
  )
}
