import { foodById, foodName } from '../data/foods'
import { FOOD_ART } from '../foods/FoodArt'
import type { MealRecord } from '../lib/select'
import { t } from '../i18n'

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
      <h1 className="page-title">{t('records.title')}</h1>
      {list.length === 0 ? (
        <p className="empty">{t('records.empty')}</p>
      ) : (
        <ul className="rec-list">
          {list.map((m) => {
            const f = foodById(m.food)
            const Art = f ? FOOD_ART[f.id] : null
            return (
              <li key={m.at} className={'rec' + (m.undone ? ' rec-undone' : '')}>
                <div className="rec-art">{Art ? <Art /> : null}</div>
                <div className="rec-main">
                  <b>{f ? foodName(f) : m.food}</b>
                  <span className="rec-date">
                    {m.date}
                    {m.shop ? t('records.sep') + m.shop : ''}
                    {m.undone ? t('records.undoneTag') : ''}
                  </span>
                </div>
                <div className="rec-acts">
                  <button className="chip" onClick={() => onToggleUndone(m.at)}>
                    {t(m.undone ? 'records.redo' : 'records.undone')}
                  </button>
                  <button className="chip chip-on" onClick={() => onAgain(m.food)}>
                    {t('records.again')}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <p className="note">{t('records.note')}</p>
    </section>
  )
}
