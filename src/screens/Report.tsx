// 口味報告（PRD 7.4）。數字全部來自真實紀錄，不計算熱量，也不評論健康或飲食好壞。

import { FOOD_ART } from '../foods/FoodArt'
import { Hippo } from '../characters/Characters'
import SharePanel from '../components/SharePanel'
import { REPORT_MIN, buildReport } from '../lib/report'
import type { MealRecord } from '../lib/select'

export default function Report({
  meals,
  onToast,
  onAgain,
}: {
  meals: MealRecord[]
  onToast: (msg: string) => void
  onAgain: (foodId: string) => void
}) {
  const r = buildReport(meals)

  if (!r.ready)
    return (
      <section className="page">
        <h1 className="page-title">口味報告</h1>
        <div className="report-art">
          <Hippo mood="thinking" size={118} />
        </div>
        <p className="empty">
          這個月按過 {r.count} 次「就吃這個」，還差 {r.need} 次就會長出報告。
        </p>
        <p className="note">每個自然月重新計算，滿 {REPORT_MIN} 次才開放。紀錄只存在這台裝置，不會上傳。</p>
      </section>
    )

  const star = r.top[0]
  const Art = FOOD_ART[star.food.id]
  const names = r.top.map((t) => t.food.name).join('、')

  return (
    <section className="page">
      <h1 className="page-title">口味報告</h1>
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
    </section>
  )
}
