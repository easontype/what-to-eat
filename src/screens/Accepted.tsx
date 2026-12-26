// 下一步：開地圖（PRD 8.2）。順便問「平常不吃」和「吃哪一家」。

import { foodMapQuery, foodName, type Food } from '../data/foods'
import { FOOD_ART } from '../foods/FoodArt'
import { IconMap } from '../components/Cards'
import SharePanel from '../components/SharePanel'
import { copyText, mapsUrl, searchText, shopMapsUrl } from '../lib/maps'
import { proposalText, proposalUrl } from '../lib/share'
import type { Settings } from '../lib/select'
import { t } from '../i18n'
import type { Dict } from '../i18n'

const DIET: { key: keyof Settings; label: keyof Dict }[] = [
  { key: 'noBeef', label: 'diet.noBeef' },
  { key: 'noPork', label: 'diet.noPork' },
  { key: 'noSeafood', label: 'diet.noSeafood' },
  { key: 'noSpicy', label: 'diet.noSpicy' },
]

const openMap = (url: string) => window.open(url, '_blank', 'noopener')

export default function Accepted({
  food,
  settings,
  lastShopName,
  askDislikes,
  askingShop,
  shopInput,
  shareOpen,
  onToggleDiet,
  onDoneDislikes,
  onShopInput,
  onSaveShop,
  onSkipShop,
  onToggleShare,
  onNewRound,
  onToast,
}: {
  food: Food
  settings: Settings
  lastShopName?: string
  askDislikes: boolean
  askingShop: boolean
  shopInput: string
  shareOpen: boolean
  onToggleDiet: (key: keyof Settings) => void
  onDoneDislikes: () => void
  onShopInput: (v: string) => void
  onSaveShop: () => void
  onSkipShop: () => void
  onToggleShare: () => void
  onNewRound: () => void
  onToast: (msg: string) => void
}) {
  const Art = FOOD_ART[food.id]
  const name = foodName(food)
  // 地圖用的搜尋詞跟著語言走（PRD 19.2 第 4 點），不是直接拿卡片名稱
  const query = searchText(foodMapQuery(food))
  // 還在問店名的時候先不顯示「上次那家」，免得兩塊東西講同一件事
  const been = !askingShop ? lastShopName : undefined

  return (
    <section className="screen">
      <h1 className="big">{t('accepted.title', name)}</h1>
      <p className="lead">{t('accepted.lead')}</p>
      <div className="match-stage">
        <div className="match-food match-food-solo">{Art ? <Art /> : null}</div>
      </div>

      {askDislikes && (
        <div className="ask">
          <p className="lead">{t('accepted.askDislikes')}</p>
          <div className="chips">
            {DIET.map(({ key, label }) => (
              <button
                key={key}
                className={'chip' + (settings[key] ? ' chip-on' : '')}
                aria-pressed={!!settings[key]}
                onClick={() => onToggleDiet(key)}
              >
                {t(label)}
              </button>
            ))}
          </div>
          <button className="btn-text" onClick={onDoneDislikes}>
            {t('app.ok')}
          </button>
        </div>
      )}

      {askingShop && (
        <div className="ask">
          <p className="lead">{t('accepted.askShop', name)}</p>
          <input
            className="text-in"
            type="text"
            inputMode="text"
            maxLength={30}
            placeholder={t('accepted.shopPlaceholder')}
            value={shopInput}
            onChange={(e) => onShopInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSaveShop()
            }}
          />
          <div className="row-links">
            <button className="btn-text" onClick={onSaveShop} disabled={!shopInput.trim()}>
              {t('accepted.shopSave')}
            </button>
            <button className="btn-text" onClick={onSkipShop}>
              {t('accepted.shopSkip')}
            </button>
          </div>
          <p className="note">{t('accepted.shopNote')}</p>
        </div>
      )}

      {been && (
        <>
          <p className="lead">{t('accepted.been', been)}</p>
          <button className="btn-primary" onClick={() => openMap(shopMapsUrl(been))}>
            <IconMap />
            {t('accepted.openShopMap', been)}
          </button>
        </>
      )}

      <p className="note">{t('accepted.mapNote', query)}</p>

      {been ? (
        // 已經有上次那家時，這顆退成文字連結；btn-text 排不下圖示，所以不放
        <button className="btn-text" onClick={() => openMap(mapsUrl(foodMapQuery(food)))}>
          {t('accepted.otherShop')}
        </button>
      ) : (
        <button className="btn-primary" onClick={() => openMap(mapsUrl(foodMapQuery(food)))}>
          <IconMap />
          {t('accepted.openMap')}
        </button>
      )}

      <div className="row-links">
        <button
          className="btn-text"
          onClick={async () => onToast((await copyText(query)) ? t('accepted.copied') : t('accepted.copyFailed', query))}
        >
          {t('accepted.copyQuery')}
        </button>
        <button className="btn-text" onClick={onToggleShare}>
          {t(shareOpen ? 'accepted.shareClose' : 'accepted.shareOpen')}
        </button>
        <button className="btn-text" onClick={onNewRound}>
          {t('accepted.newRound')}
        </button>
      </div>

      {shareOpen && (
        <SharePanel
          foodId={food.id}
          heading={t('accepted.shareHeading')}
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
