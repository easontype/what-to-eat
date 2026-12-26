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
        <p className="note">只會擋掉一定含有的，像便當、火鍋、燒肉這種可以換口味的還是會出現。</p>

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
          只留素食卡。{settings.vegetarian ? `目前 ${vegLeft} 張。` : `現在開啟會剩 ${vegLeft} 張。`}
        </p>

        <h3 className="sub">品項（{live}／{FOODS.length}）</h3>
        <p className="note">
          <b>藍色</b>會出現，<b>白色</b>不會。點一下切換。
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
        <p className="warn">這是偏好篩選，不適合處理過敏。請直接向店家確認。</p>
      </Fold>

      <Fold title="口袋名單" note={`${pocket.length}／${POCKET_FREE_LIMIT} 家`}>
        {pocket.length === 0 ? (
          <p className="note">還是空的。決定吃什麼之後會問「吃哪一家」，填過一次下次就直接帶你去。</p>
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
        <p className="note">
          店名自己取，只存在這台裝置，不上傳。免費版 {POCKET_FREE_LIMIT} 家，額滿先移除一家。
        </p>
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
        <p className="note">手機靜音時不會出聲。震動只有 Android 有，iPhone 的瀏覽器不支援。</p>
      </Fold>

      <h2 className="sec">我的資料</h2>
      <p className="note">
        全部只存在這個瀏覽器，不會上傳。清除瀏覽器資料就會消失，建議定期匯出備份。
        {degraded && ' 這個瀏覽器不允許寫入本機儲存，關掉頁面後紀錄不會保留。'}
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
      <a className="chip chip-link" href="#/privacy">
        看隱私說明
      </a>

      <p className="note">
        不保證店家營業狀態與口味，請依實際店家情況為主。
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
