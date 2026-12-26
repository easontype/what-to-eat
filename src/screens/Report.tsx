// 口味報告（PRD 7.4）。數字全部來自真實紀錄，不計算熱量，也不評論健康或飲食好壞。
// 「越滑越懂你」從設定頁搬到這裡，和報告放在同一頁。

import { useState } from 'react'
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
          {settings.learning ? '學習中' : '已關閉'}
        </button>
        {!confirmReset && (
          <button className="chip" onClick={() => setConfirmReset(true)}>
            重設學習
          </button>
        )}
      </div>
      {confirmReset && (
        <>
          <p className="warn">重設後，下面兩個清單會清空，偏好從頭重新學起。用餐紀錄不受影響。</p>
          <div className="chips">
            <button
              className="chip chip-off"
              onClick={() => {
                setConfirmReset(false)
                onResetLearning()
              }}
            >
              確定清除
            </button>
            <button className="chip" onClick={() => setConfirmReset(false)}>
              算了
            </button>
          </div>
        </>
      )}

      {settings.learning && (
        <div className="two-col">
          <div>
            <h3 className="sub">最近常選</h3>
            {top.length ? (
              <ul className="plain">
                {top.map((t) => (
                  <li key={t.food.id}>
                    {t.food.name} <span className="dim">×{t.weight.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="dim">還沒有資料，多滑幾次就會長出來</p>
            )}
          </div>
          <div>
            <h3 className="sub">最近較少出現</h3>
            {low.length ? (
              <ul className="plain">
                {low.map((t) => (
                  <li key={t.food.id}>
                    {t.food.name} <span className="dim">×{t.weight.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="dim">還沒有資料，多滑幾次就會長出來</p>
            )}
          </div>
        </div>
      )}

      <h3 className="sub">×1.00 是什麼意思</h3>
      <ul className="plain note note-list">
        <li>
          <b>每張卡都從 ×1.00 開始</b>：右滑加一點、按下「就吃這個」加比較多、左滑減一點。
          只看最近 60 天，同一種食物同一天最多各算一次。分數最低 ×{WEIGHT_MIN.toFixed(2)}、最高 ×
          {WEIGHT_MAX.toFixed(2)}。
        </li>
        <li>
          <b>分數高只是比較容易被抽到</b>：不保證一定出現，分數低的也不會永遠消失。
          每一輪固定留 2 張「探索卡」，從你最少看到的裡面挑。
        </li>
        <li>
          <b>還有時段加成</b>：符合現在餐期的卡會再乘 1.5 倍，所以同一張卡早上和半夜的機會不一樣。
        </li>
        <li>
          <b>想調整</b>：關掉「學習中」就一律照 ×1.00 平等看待；按「重設學習」讓分數全部歸零重學。
          不想看到某幾張，到「設定 → 味覺設定 → 品項」把它點暗就好。
        </li>
      </ul>
    </>
  )
}

export default function Report({ meals, swipes, settings, onToast, onAgain, onChange, onResetLearning }: Props) {
  const r = buildReport(meals)
  const learning = (
    <Fold title="越滑越懂你" note={settings.learning ? '學習中' : '已關閉'}>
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
        <h1 className="page-title">口味</h1>
        <div className="report-art">
          <Hippo mood="thinking" size={118} />
        </div>
        <p className="empty">
          這個月按過 {r.count} 次「就吃這個」，還差 {r.need} 次就會長出報告。
        </p>
        <p className="note">每個自然月重新計算，滿 {REPORT_MIN} 次才開放。紀錄只存在這台裝置，不會上傳。</p>
        {learning}
      </section>
    )

  const star = r.top[0]
  const Art = FOOD_ART[star.food.id]
  const names = r.top.map((t) => t.food.name).join('、')

  return (
    <section className="page">
      <h1 className="page-title">口味</h1>
      <p className="lead">本月稱號</p>
      <p className="title-badge">{r.title}</p>

      <div className="report-art">{Art ? <Art /> : null}</div>

      <ul className="plain report-nums">
        <li>
          <b>最常選</b>：{names} <span className="dim">×{star.count}</span>
        </li>
        <li>
          <b>選過幾種</b>：{r.kinds} 種
        </li>
        <li>
          <b>這個月決定了</b>：{r.count} 次
        </li>
      </ul>

      <p className="say-box">「{r.comment}」—— 呆呆</p>

      <div className="chips">
        <button className="chip chip-on" onClick={() => onAgain(star.food.id)}>
          再吃一次{star.food.name}
        </button>
      </div>

      <h2 className="sec">分享報告</h2>
      <SharePanel
        foodId={star.food.id}
        heading="口味報告"
        badge={r.title}
        lead={names}
        filename={`口味報告-${r.title}`}
        text={`我這個月的口味稱號是「${r.title}」。`}
        onToast={onToast}
        label="做一張報告圖"
      />

      <p className="note">
        只計算這個月、而且沒有標記「後來沒吃」的紀錄。同票時並列顯示，不任意指定第一名。
        報告不計算熱量，也不評論健康或身材。
      </p>

      {learning}
    </section>
  )
}
