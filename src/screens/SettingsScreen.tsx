import { useRef, useState } from 'react'
import { FOODS, foodById } from '../data/foods'
import {
  POCKET_FREE_LIMIT,
  eligibleFoods,
  weightTable,
  type MealRecord,
  type PocketShop,
  type Settings,
  type SwipeRecord,
} from '../lib/select'

type Props = {
  settings: Settings
  swipes: SwipeRecord[]
  meals: MealRecord[]
  pocket: PocketShop[]
  degraded: boolean
  onDropShop: (food: string, name: string) => void
  onChange: (part: Partial<Settings>) => void
  onResetLearning: () => void
  onExport: () => void
  onImport: (text: string) => void
  onWipe: () => void
}

// 「素食」不在這一排。它的語意是「只吃素」，和旁邊四個「不吃○○」相反，
// 放在一起會被誤會成「我不吃素食」（真機回報）。獨立成一區。
const DIET: { key: keyof Settings; label: string }[] = [
  { key: 'noBeef', label: '不吃牛' },
  { key: 'noPork', label: '不吃豬' },
  { key: 'noSeafood', label: '不吃海鮮' },
  { key: 'noSpicy', label: '不吃辣' },
]

export default function SettingsScreen({
  settings,
  swipes,
  meals,
  pocket,
  degraded,
  onDropShop,
  onChange,
  onResetLearning,
  onExport,
  onImport,
  onWipe,
}: Props) {
  const [openCards, setOpenCards] = useState(false)
  const [importMsg, setImportMsg] = useState('')
  const [confirmWipe, setConfirmWipe] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const table = weightTable(settings, swipes, meals)
  const top = table.filter((t) => t.weight > 1).slice(0, 5)
  const low = [...table].reverse().filter((t) => t.weight < 1).slice(0, 5)
  const left = eligibleFoods(settings).length
  // 打開「只吃素」之後會剩幾張，按下去之前就先告訴他
  const vegLeft = eligibleFoods({ ...settings, vegetarian: true }).length
  const nonVeg = FOODS.filter((f) => !f.vegetarian)
  const vegCount = FOODS.length - nonVeg.length

  const toggleExcluded = (id: string) => {
    const has = settings.excluded.includes(id)
    onChange({ excluded: has ? settings.excluded.filter((x) => x !== id) : [...settings.excluded, id] })
  }
  const toggleAllowed = (id: string) => {
    const has = settings.allowed.includes(id)
    onChange({ allowed: has ? settings.allowed.filter((x) => x !== id) : [...settings.allowed, id] })
  }

  return (
    <section className="page">
      <h1 className="page-title">設定</h1>

      <h2 className="sec">平常不吃</h2>
      <div className="chips">
        {DIET.map(({ key, label }) => (
          <button
            key={key}
            className={'chip' + (settings[key] ? ' chip-on' : '')}
            aria-pressed={!!settings[key]}
            onClick={() => onChange({ [key]: !settings[key] } as Partial<Settings>)}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="warn">這是偏好篩選，不等於過敏標示。會過敏請依實際店家提供的資訊為主。</p>
      <p className="note">目前有 {left} 張卡可以出現。{left === 0 && '全部被擋掉了，放寬一項才有得選。'}</p>

      <h2 className="sec">只吃素</h2>
      <div className="veg-box">
        <div className="chips">
          <button
            className={'chip' + (settings.vegetarian ? ' chip-on' : '')}
            aria-pressed={settings.vegetarian}
            onClick={() => onChange({ vegetarian: !settings.vegetarian })}
          >
            {settings.vegetarian ? '只吃素：開著' : '我只吃素'}
          </button>
        </div>
        <p className="note">
          開啟後<strong>只保留素食卡片</strong>，其餘不再出現。
          {settings.vegetarian ? `目前符合的有 ${vegLeft} 張。` : `現在開啟的話會剩下 ${vegLeft} 張。`}
        </p>
        {vegLeft < 4 && (
          <p className="warn">
            純素食卡目前只有 {vegCount} 張，數量偏少。請在下方加選你吃素時仍可接受的品項，牌組才夠用。
          </p>
        )}
        <h3 className="sub">吃素時仍可出現的品項（已選 {settings.allowed.length} 張）</h3>
        <div className="chips chips-wrap">
          {nonVeg.map((f) => (
            <button
              key={f.id}
              className={'chip' + (settings.allowed.includes(f.id) ? ' chip-on' : '')}
              aria-pressed={settings.allowed.includes(f.id)}
              onClick={() => toggleAllowed(f.id)}
            >
              {f.name}
            </button>
          ))}
        </div>
        <p className="note">以上品項在「只吃素」開啟時照常出現。是否全素請依實際店家情況為主，這裡不代為判斷。</p>
      </div>

      <h2 className="sec">
        <button className="sec-toggle" aria-expanded={openCards} onClick={() => setOpenCards(!openCards)}>
          自訂排除的卡片（{settings.excluded.length}）{openCards ? '　收起' : '　打開'}
        </button>
      </h2>
      {openCards && (
        <div className="chips chips-wrap">
          {FOODS.map((f) => (
            <button
              key={f.id}
              className={'chip' + (settings.excluded.includes(f.id) ? ' chip-off' : '')}
              aria-pressed={settings.excluded.includes(f.id)}
              onClick={() => toggleExcluded(f.id)}
            >
              {f.name}
            </button>
          ))}
        </div>
      )}

      <h2 className="sec">口袋名單（{pocket.length}／{POCKET_FREE_LIMIT}）</h2>
      {pocket.length === 0 ? (
        <p className="note">
          還是空的。決定吃什麼之後會問你「吃哪一家」，填過一次，下次配到同一種就直接帶你去那家。
        </p>
      ) : (
        <ul className="plain">
          {[...pocket]
            .sort((a, b) => b.at - a.at)
            .map((p) => (
              <li key={p.food + '|' + p.name} className="shop-row">
                <span>
                  {p.name} <span className="dim">／{foodById(p.food)?.name ?? p.food}</span>
                </span>
                <button className="btn-text" onClick={() => onDropShop(p.food, p.name)} aria-label={`移掉 ${p.name}`}>
                  移掉
                </button>
              </li>
            ))}
        </ul>
      )}
      <ul className="plain note note-list">
        <li>
          <b>自由命名</b>：店名由你自訂，可以是招牌、代號或只有你看得懂的簡稱。
        </li>
        <li>
          <b>純本機儲存</b>：只留在這台裝置，不上傳、不聯網查詢，也不追蹤你去了哪裡。
        </li>
        <li>
          <b>免費版 {POCKET_FREE_LIMIT} 家</b>：額滿後先移除一家，即可繼續新增。
        </li>
      </ul>

      <h2 className="sec">越滑越懂你</h2>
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
          <p className="warn">
            重設後，下面兩個清單會清空，偏好從頭重新學起。用餐紀錄不受影響。
          </p>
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

      <h2 className="sec">我的資料</h2>
      <p className="note">
        用餐紀錄、偏好與篩選設定只存在這台裝置的這個瀏覽器，不會上傳。清除瀏覽器資料會一併消失，建議定期匯出備份。
        {degraded && ' 這個瀏覽器目前不允許寫入本機儲存，關閉頁面後紀錄不會保留。'}
      </p>
      <div className="chips">
        <button className="chip" onClick={onExport}>
          匯出備份
        </button>
        <button className="chip" onClick={() => fileRef.current?.click()}>
          匯入備份
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          const text = await file.text()
          onImport(text)
          setImportMsg('')
        }}
      />
      {importMsg && <p className="warn">{importMsg}</p>}

      <h2 className="sec">刪除全部資料</h2>
      {confirmWipe ? (
        <div className="chips">
          <button className="chip chip-off" onClick={onWipe}>
            確定刪除，無法復原
          </button>
          <button className="chip" onClick={() => setConfirmWipe(false)}>
            算了
          </button>
        </div>
      ) : (
        <button className="chip" onClick={() => setConfirmWipe(true)}>
          刪除全部資料
        </button>
      )}
      <p className="note">
        本程式不保證店家營業狀態與口味，也不提供過敏安全判斷，一切請依實際店家情況為主。
        <br />
        角色對照頁（開發用）：<a href="#/dev/characters">#/dev/characters</a>
      </p>
    </section>
  )
}
