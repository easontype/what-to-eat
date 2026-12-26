// 三強決賽與呆呆救援（PRD 5.2、7.3）。

import type { Food } from '../data/foods'
import { Hippo, Sheep } from '../characters/Characters'
import { MiniPick } from '../components/Cards'
import { t } from '../i18n'

export default function Finals({
  foods,
  rescue,
  onPick,
  onRestart,
}: {
  foods: Food[]
  rescue: boolean
  onPick: (foodId: string) => void
  onRestart: () => void
}) {
  return (
    <section className="screen">
      <h1 className="big">{t(rescue ? 'rescue.title' : 'finals.title')}</h1>
      <p className="lead">{t(rescue ? 'rescue.lead' : 'finals.lead')}</p>
      <div className="finals-char">
        {rescue ? <Hippo mood="thinking" size={118} /> : <Sheep mood="thinking" size={118} />}
      </div>
      <MiniPick foods={foods} onPick={(f) => onPick(f.id)} />
      <button className="btn-text" onClick={onRestart}>
        {t('app.restart')}
      </button>
    </section>
  )
}
