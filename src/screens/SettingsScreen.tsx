import { useRef, useState } from 'react'
import { FOODS, foodById } from '../data/foods'
import Fold from '../components/Fold'
import { POCKET_FREE_LIMIT, eligibleFoods, isLive, toggleFood, type PocketShop, type Settings } from '../lib/select'

type Props = {
  settings: Settings
  pocket: PocketShop[]
  degraded: boolean
  onDropShop: (food: string, name: string) => void
  onChange: (part: Partial<Settings>) => void
  onExport: () => void
  onImport: (text: string) => void
  onWipe: () => void
}

// 「只吃素」不在這一排。它的語意是「只吃素」，和旁邊四個「不吃○○」相反，
// 放在一起會被誤會成「我不吃素食」（真機回報）。在味覺設定裡自成一小節。
const DIET: { key: keyof Settings; label: string }[] = [
  { key: 'noBeef', label: '不吃牛' },
  { key: 'noPork', label: '不吃豬' },
  { key: 'noSeafood', label: '不吃海鮮' },
  { key: 'noSpicy', label: '不吃辣' },
]

export default function SettingsScreen({
  settings,
  pocket,
  degraded,
  onDropShop,
  onChange,
  onExport,
  onImport,
  onWipe,
}: Props) {
  const [importMsg, setImportMsg] = useState('')
  const [confirmWipe, setConfirmWipe] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const live = eligibleFoods(settings).length
  // 打開「只吃素」之後會剩幾張，按下去之前就先告訴他
  const vegLeft = eligibleFoods({ ...settings, vegetarian: true }).length

  return (
    <section className="page">
      <h1 className="page-title">設定</h1>

      <Fold title="味覺設定" note={`${live}／${FOODS.length} 張會出現`} defaultOpen>
        <h3 className="sub">平常不吃</h3>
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

        <h3 className="sub">只吃素</h3>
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
          開啟後只保留素食卡片，其餘不再出現。
          {settings.vegetarian ? `目前符合的有 ${vegLeft} 張。` : `現在開啟的話會剩下 ${vegLeft} 張。`}
        </p>

        <h3 className="sub">品項（{live}／{FOODS.length}）</h3>
        <p className="note">
          <b>藍色</b>是現在會出現的，<b>白色</b>是不會出現的。上面兩區會直接影響這裡，
          個別想加回來或拿掉，點一下就好。
        </p>
        <div className="chips chips-wrap">
          {FOODS.map((f) => {
            const on = isLive(settings, f)
            return (
              <button
                key={f.id}
                className={'chip ' + (on ? 'chip-live' : 'chip-dim')}
                aria-pressed={on}
                onClick={() => onChange(toggleFood(settings, f.id))}
              >
                {f.name}
              </button>
            )
          })}
        </div>
        {live === 0 && <p className="warn">全部被擋掉了，放寬一項或點亮幾張才有得選。</p>}
        <p className="warn">這是偏好篩選，不等於過敏標示。會過敏請依實際店家提供的資訊為主。</p>
        <p className="note">是否全素、含不含某種食材，請依實際店家情況為主，這裡不代為判斷。</p>
      </Fold>

      <Fold title="口袋名單" note={`${pocket.length}／${POCKET_FREE_LIMIT} 家`}>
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
      </Fold>

      <Fold
        title="聲音與震動"
        note={
          (settings.sound !== false ? '音效開' : '音效關') + '／' + (settings.haptics !== false ? '震動開' : '震動關')
        }
      >
        <div className="chips">
          <button
            className={'chip' + (settings.sound !== false ? ' chip-on' : '')}
            aria-pressed={settings.sound !== false}
            onClick={() => onChange({ sound: settings.sound === false })}
          >
            {settings.sound !== false ? '音效：開著' : '音效：關著'}
          </button>
          <button
            className={'chip' + (settings.haptics !== false ? ' chip-on' : '')}
            aria-pressed={settings.haptics !== false}
            onClick={() => onChange({ haptics: settings.haptics === false })}
          >
            {settings.haptics !== false ? '震動：開著' : '震動：關著'}
          </button>
        </div>
        <ul className="plain note note-list">
          <li>
            <b>沒有音檔</b>：六種聲音都是按下去當場合成的，不會下載任何東西，離線也有聲音。
          </li>
          <li>
            <b>震動只有 Android 有</b>：iPhone 的瀏覽器不支援，開著也不會震。
          </li>
          <li>
            <b>跟著手機走</b>：手機轉靜音或關掉媒體音量時，這裡開著也不會出聲。
          </li>
        </ul>
      </Fold>

      <p className="note">偏好學習搬到「口味」那一頁了，在報告下面。</p>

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
      <h2 className="sec">隱私說明</h2>
      <p className="note">
        資料存在哪裡、會不會上傳、會連到外面的哪些地方，全部寫在這一頁。
      </p>
      <a className="chip chip-link" href="#/privacy">
        看隱私說明
      </a>

      <p className="note">
        本程式不保證店家營業狀態與口味，也不提供過敏安全判斷，一切請依實際店家情況為主。
        {import.meta.env.DEV && (
          <>
            <br />
            角色對照頁（開發用）：<a href="#/dev/characters">#/dev/characters</a>
          </>
        )}
      </p>
    </section>
  )
}
