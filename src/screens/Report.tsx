// 口味報告（PRD 7.4）。數字全部來自真實紀錄，不計算熱量，也不評論健康或飲食好壞。
// 「越滑越懂你」從設定頁搬到這裡，和報告放在同一頁。

import { useState } from 'react'
import { foodName } from '../data/foods'
import { FOOD_ART } from '../foods/FoodArt'
import { Hippo } from '../characters/Characters'
import Fold from '../components/Fold'
import SharePanel from '../components/SharePanel'
import { REPORT_MIN, buildReport } from '../lib/report'
import {
  WEIGHT_MAX,
  WEIGHT_MIN,
  weightTable,
  type MealRecord,
  type Settings,
  type SwipeRecord,
} from '../lib/select'
import { t } from '../i18n'

type Props = {
  meals: MealRecord[]
  swipes: SwipeRecord[]
  settings: Settings
  onToast: (msg: string) => void
  onAgain: (foodId: string) => void
  onChange: (part: Partial<Settings>) => void
  onResetLearning: () => void
}

/** 越滑越懂你：分數清單、白話解釋、開關與重設 */
function Learning({ settings, swipes, meals, onChange, onResetLearning }: Omit<Props, 'onToast' | 'onAgain'>) {
  const [confirmReset, setConfirmReset] = useState(false)
  const table = weightTable(settings, swipes, meals)
  const top = table.filter((t) => t.weight > 1).slice(0, 5)
  const low = [...table].reverse().filter((t) => t.weight < 1).slice(0, 5)

  return (
    <>
      <div className="chips">
        <button
          className={'chip' + (settings.learning ? ' chip-on' : '')}
          aria-pressed={settings.learning}
          onClick={() => onChange({ learning: !settings.learning })}
        >
          {t(settings.learning ? 'learn.on' : 'learn.off')}
        </button>
        {!confirmReset && (
          <button className="chip" onClick={() => setConfirmReset(true)}>
            {t('learn.reset')}
          </button>
        )}
      </div>
      {confirmReset && (
        <>
          <p className="warn">{t('learn.resetWarn')}</p>
          <div className="chips">
            <button
              className="chip chip-off"
              onClick={() => {
                setConfirmReset(false)
                onResetLearning()
              }}
            >
              {t('learn.resetYes')}
            </button>
            <button className="chip" onClick={() => setConfirmReset(false)}>
              {t('app.cancel')}
            </button>
          </div>
        </>
      )}

      {settings.learning && (
        <div className="two-col">
          <div>
            <h3 className="sub">{t('learn.top')}</h3>
            {top.length ? (
              <ul className="plain">
                {top.map((row) => (
                  <li key={row.food.id}>
                    {foodName(row.food)} <span className="dim">{t('report.times', row.weight.toFixed(2))}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="dim">{t('learn.noData')}</p>
            )}
          </div>
          <div>
            <h3 className="sub">{t('learn.low')}</h3>
            {low.length ? (
              <ul className="plain">
                {low.map((row) => (
                  <li key={row.food.id}>
                    {foodName(row.food)} <span className="dim">{t('report.times', row.weight.toFixed(2))}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="dim">{t('learn.noData')}</p>
            )}
          </div>
        </div>
      )}

      <h3 className="sub">{t('learn.explainTitle')}</h3>
      <ul className="plain note note-list">
        <li>
          <b>{t('learn.explainHowLabel')}</b>
          {t('app.colon')}
          {t('learn.explainHow', WEIGHT_MIN.toFixed(2), WEIGHT_MAX.toFixed(2))}
        </li>
        <li>
          <b>{t('learn.explainUseLabel')}</b>
          {t('app.colon')}
          {t('learn.explainUse')}
        </li>
        <li>
          <b>{t('learn.explainTuneLabel')}</b>
          {t('app.colon')}
          {t('learn.explainTune')}
        </li>
      </ul>
    </>
  )
}

export default function Report({ meals, swipes, settings, onToast, onAgain, onChange, onResetLearning }: Props) {
  const r = buildReport(meals)
  const learning = (
    <Fold title={t('learn.title')} note={t(settings.learning ? 'learn.on' : 'learn.off')}>
      <Learning
        settings={settings}
        swipes={swipes}
        meals={meals}
        onChange={onChange}
        onResetLearning={onResetLearning}
      />
    </Fold>
  )

  if (!r.ready)
    return (
      <section className="page">
        <h1 className="page-title">{t('report.title')}</h1>
        <div className="report-art">
          <Hippo mood="thinking" size={118} />
        </div>
        <p className="empty">{t('report.notReady', r.count, r.need)}</p>
        <p className="note">{t('report.notReadyNote', REPORT_MIN)}</p>
        {learning}
      </section>
    )

  const star = r.top[0]
  const Art = FOOD_ART[star.food.id]
  const names = r.top.map((x) => foodName(x.food)).join(t('app.listSep'))

  return (
    <section className="page">
      <h1 className="page-title">{t('report.title')}</h1>
      <p className="lead">{t('report.badgeLead')}</p>
      <p className="title-badge">{r.title}</p>

      <div className="report-art">{Art ? <Art /> : null}</div>

      <ul className="plain report-nums">
        <li>
          <b>{t('report.mostPicked')}</b>
          {t('app.colon')}
          {names} <span className="dim">{t('report.times', star.count)}</span>
        </li>
        <li>
          <b>{t('report.kinds')}</b>
          {t('app.colon')}
          {t('report.kindsUnit', r.kinds)}
        </li>
        <li>
          <b>{t('report.decided')}</b>
          {t('app.colon')}
          {t('report.decidedUnit', r.count)}
        </li>
      </ul>

      <p className="say-box">{t('report.comment', r.comment)}</p>

      <div className="chips">
        <button className="chip chip-on" onClick={() => onAgain(star.food.id)}>
          {t('report.againWith', foodName(star.food))}
        </button>
      </div>

      <h2 className="sec">{t('report.shareSection')}</h2>
      <SharePanel
        foodId={star.food.id}
        heading={t('report.shareHeading')}
        badge={r.title}
        lead={names}
        filename={t('report.shareFilename', r.title)}
        text={t('report.shareText', r.title)}
        onToast={onToast}
        label={t('report.shareLabel')}
      />

      <p className="note">{t('report.note')}</p>

      {learning}
    </section>
  )
}
