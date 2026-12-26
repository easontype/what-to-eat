// 配對成功 / 呆呆牽線（PRD 8.1）。

import { foodName, foodTags, type Food } from '../data/foods'
import { FOOD_ART } from '../foods/FoodArt'
import { Hippo, Sheep } from '../characters/Characters'
import SharePanel from '../components/SharePanel'
import { proposalText, proposalUrl } from '../lib/share'
import { t } from '../i18n'

export default function Match({
  food,
  rescue,
  lastShopName,
  canSwap,
  shareOpen,
  onAccept,
  onRethink,
  onSwap,
  onToggleShare,
  onToast,
}: {
  food: Food
  rescue: boolean
  /** 上次吃的那一家，沒有就是空的 */
  lastShopName?: string
  canSwap: boolean
  shareOpen: boolean
  onAccept: () => void
  onRethink: () => void
  onSwap: () => void
  onToggleShare: () => void
  onToast: (msg: string) => void
}) {
  const Art = FOOD_ART[food.id]
  const name = foodName(food)
  const tags = foodTags(food)
  return (
    <section className="screen">
      <h1 className="big">{t(rescue ? 'match.rescueTitle' : 'match.title')}</h1>
      <p className="lead">{rescue ? t('match.rescueLead') : t('match.lead', name)}</p>
      <div className="match-stage">
        <Sheep mood="cheer" size={104} className="come come-left" />
        <div className="match-food">{Art ? <Art /> : null}</div>
        <Hippo mood="happy" size={104} className="come come-right" />
      </div>
      <div className="match-tags">
        <span>{tags[0]}</span>
        <span>{tags[1]}</span>
      </div>
      {lastShopName && <p className="note">{t('match.lastShop', lastShopName)}</p>}
      <button className="btn-primary" onClick={onAccept}>
        {t('match.accept')}
      </button>
      <div className="row-links">
        <button className="btn-text" onClick={onRethink}>
          {t('match.rethink')}
        </button>
        {canSwap && (
          <button className="btn-text" onClick={onSwap}>
            {t('match.swap')}
          </button>
        )}
        <button className="btn-text" onClick={onToggleShare}>
          {t(shareOpen ? 'match.askClose' : 'match.askOpen')}
        </button>
      </div>
      {shareOpen && (
        <SharePanel
          foodId={food.id}
          heading={t('match.shareHeading')}
          badge={name}
          lead={proposalText(name)}
          filename={t('share.filename', name)}
          text={proposalText(name)}
          url={proposalUrl(food.id, location.href)}
          onToast={onToast}
        />
      )}
    </section>
  )
}
