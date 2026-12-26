// 配對成功 / 呆呆牽線（PRD 8.1）。

import type { Food } from '../data/foods'
import { FOOD_ART } from '../foods/FoodArt'
import { Hippo, Sheep } from '../characters/Characters'
import SharePanel from '../components/SharePanel'
import { proposalText, proposalUrl } from '../lib/share'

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
  return (
    <section className="screen">
      <h1 className="big">{rescue ? '呆呆牽線' : '配對成功！'}</h1>
      <p className="lead">{rescue ? '先別左滑，給牠一次機會。' : `你和${food.name}今天有緣。`}</p>
      <div className="match-stage">
        <Sheep mood="cheer" size={104} className="come come-left" />
        <div className="match-food">{Art ? <Art /> : null}</div>
        <Hippo mood="happy" size={104} className="come come-right" />
      </div>
      <div className="match-tags">
        <span>{food.tags[0]}</span>
        <span>{food.tags[1]}</span>
      </div>
      {lastShopName && <p className="note">上次吃的是「{lastShopName}」，決定後可直接前往。</p>}
      <button className="btn-primary" onClick={onAccept}>
        就吃這個
      </button>
      <div className="row-links">
        <button className="btn-text" onClick={onRethink}>
          再想想
        </button>
        {canSwap && (
          <button className="btn-text" onClick={onSwap}>
            換一個
          </button>
        )}
        <button className="btn-text" onClick={onToggleShare}>
          {shareOpen ? '不問了' : '問問對方想不想吃'}
        </button>
      </div>
      {shareOpen && (
        <SharePanel
          foodId={food.id}
          heading="今天想吃這個"
          badge={food.name}
          lead={proposalText(food.name)}
          filename={`今天吃什麼-${food.name}`}
          text={proposalText(food.name)}
          url={proposalUrl(food.id, location.href)}
          onToast={onToast}
        />
      )}
    </section>
  )
}
