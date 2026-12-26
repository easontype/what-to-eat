// 下一步：開地圖（PRD 8.2）。順便問「平常不吃」和「吃哪一家」。

import type { Food } from '../data/foods'
import { FOOD_ART } from '../foods/FoodArt'
import { IconMap } from '../components/Cards'
import SharePanel from '../components/SharePanel'
import { copyText, mapsUrl, searchText, shopMapsUrl } from '../lib/maps'
import { proposalText, proposalUrl } from '../lib/share'
import type { Settings } from '../lib/select'

const DIET: { key: keyof Settings; label: string }[] = [
  { key: 'noBeef', label: '不吃牛' },
  { key: 'noPork', label: '不吃豬' },
  { key: 'noSeafood', label: '不吃海鮮' },
  { key: 'noSpicy', label: '不吃辣' },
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
  // 還在問店名的時候先不顯示「上次那家」，免得兩塊東西講同一件事
  const been = !askingShop ? lastShopName : undefined

  return (
    <section className="screen">
      <h1 className="big">今天就吃{food.name}</h1>
      <p className="lead">今天先和食物約會。</p>
      <div className="match-stage">
        <div className="match-food match-food-solo">{Art ? <Art /> : null}</div>
      </div>

      {askDislikes && (
        <div className="ask">
          <p className="lead">有什麼平常不吃的嗎？選了之後就不再出現。</p>
          <div className="chips">
            {DIET.map(({ key, label }) => (
              <button
                key={key}
                className={'chip' + (settings[key] ? ' chip-on' : '')}
                aria-pressed={!!settings[key]}
                onClick={() => onToggleDiet(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <button className="btn-text" onClick={onDoneDislikes}>
            好了
          </button>
        </div>
      )}

      {askingShop && (
        <div className="ask">
          <p className="lead">吃哪一家？填過一次，下次配到{food.name}就會直接帶出。</p>
          <input
            className="text-in"
            type="text"
            inputMode="text"
            maxLength={30}
            placeholder="例如：巷口那家麵店"
            value={shopInput}
            onChange={(e) => onShopInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSaveShop()
            }}
          />
          <div className="row-links">
            <button className="btn-text" onClick={onSaveShop} disabled={!shopInput.trim()}>
              記起來
            </button>
            <button className="btn-text" onClick={onSkipShop}>
              不用了
            </button>
          </div>
          <p className="note">店名由你自訂，只存在這台裝置，不會上傳，也不會自動查詢店家資訊。</p>
        </div>
      )}

      {been && (
        <>
          <p className="lead">上次：{been}</p>
          <button className="btn-primary" onClick={() => openMap(shopMapsUrl(been))}>
            <IconMap />
            開「{been}」的地圖
          </button>
        </>
      )}

      <p className="note">
        以「{searchText(food.name)}」開啟 Google 地圖搜尋。不取用你的定位，營業時間與店況請依實際店家資訊為主。
      </p>

      {been ? (
        // 已經有上次那家時，這顆退成文字連結；btn-text 排不下圖示，所以不放
        <button className="btn-text" onClick={() => openMap(mapsUrl(food.name))}>
          改找別家
        </button>
      ) : (
        <button className="btn-primary" onClick={() => openMap(mapsUrl(food.name))}>
          <IconMap />
          打開地圖
        </button>
      )}

      <div className="row-links">
        <button
          className="btn-text"
          onClick={async () =>
            onToast(
              (await copyText(searchText(food.name)))
                ? '搜尋文字已複製'
                : '無法複製，請手動輸入：' + searchText(food.name),
            )
          }
        >
          複製搜尋文字
        </button>
        <button className="btn-text" onClick={onToggleShare}>
          {shareOpen ? '收起分享圖' : '分享這一餐'}
        </button>
        <button className="btn-text" onClick={onNewRound}>
          再滑一輪
        </button>
      </div>

      {shareOpen && (
        <SharePanel
          foodId={food.id}
          heading="今天就吃這個"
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
