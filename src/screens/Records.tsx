import { foodById } from '../data/foods'
import { FOOD_ART } from '../foods/FoodArt'
import type { MealRecord } from '../lib/select'

export default function Records({
  meals,
  onToggleUndone,
  onAgain,
}: {
  meals: MealRecord[]
  onToggleUndone: (at: number) => void
  onAgain: (foodId: string) => void
}) {
  const list = [...meals].sort((a, b) => b.at - a.at)

  return (
    <section className="page">
      <h1 className="page-title">紀錄</h1>
      {list.length === 0 ? (
        <p className="empty">還沒有紀錄。配對後按「就吃這個」，這裡就會長出來。</p>
      ) : (
        <ul className="rec-list">
          {list.map((m) => {
            const f = foodById(m.food)
            const Art = f ? FOOD_ART[f.id] : null
            return (
              <li key={m.at} className={'rec' + (m.undone ? ' rec-undone' : '')}>
                <div className="rec-art">{Art ? <Art /> : null}</div>
                <div className="rec-main">
                  <b>{f?.name ?? m.food}</b>
                  <span className="rec-date">
                    {m.date}
                    {m.shop ? '・' + m.shop : ''}
                    {m.undone ? '・後來沒吃' : ''}
                  </span>
                </div>
                <div className="rec-acts">
                  <button className="chip" onClick={() => onToggleUndone(m.at)}>
                    {m.undone ? '其實有吃' : '後來沒吃'}
                  </button>
                  <button className="chip chip-on" onClick={() => onAgain(m.food)}>
                    再吃一次
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <p className="note">紀錄只存在這台裝置的這個瀏覽器，不會上傳。清除瀏覽器資料會一併消失。</p>
    </section>
  )
}
