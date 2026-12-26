// 收到提案（PRD 5.3、8.1）。網址是 #/eat/<食物代碼>，
// 代碼在 lib/share 的 parseRoute 就已經比對過白名單，到這裡一定是合法的卡。

import type { Food } from '../data/foods'
import { FOOD_ART } from '../foods/FoodArt'
import { Hippo, Sheep } from '../characters/Characters'
import { t } from '../i18n'
import { foodName, foodTags } from '../data/foods'

export default function Proposal({
  food,
  intro,
  onAccept,
  onOwnRound,
}: {
  food: Food
  intro: string
  onAccept: () => void
  onOwnRound: () => void
}) {
  const Art = FOOD_ART[food.id]
  const tags = foodTags(food)
  return (
    <section className="screen">
      <h1 className="big">{t('proposal.title', foodName(food))}</h1>
      <p className="lead">{intro}</p>
      <div className="match-stage">
        <Sheep mood="shy" size={96} />
        <div className="match-food">{Art ? <Art /> : null}</div>
        <Hippo mood="happy" size={96} />
      </div>
      <div className="match-tags">
        <span>{tags[0]}</span>
        <span>{tags[1]}</span>
      </div>
      <button className="btn-primary" onClick={onAccept}>
        {t('proposal.accept')}
      </button>
      <button className="btn-text" onClick={onOwnRound}>
        {t('proposal.own')}
      </button>
      <p className="note">{t('proposal.note')}</p>
    </section>
  )
}
