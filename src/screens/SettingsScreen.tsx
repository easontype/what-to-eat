import { useRef, useState } from 'react'
import { FOODS, foodById, foodName } from '../data/foods'
import Fold from '../components/Fold'
import { POCKET_FREE_LIMIT, eligibleFoods, isLive, toggleFood, type PocketShop, type Settings } from '../lib/select'
import { t, type Dict, type Lang } from '../i18n'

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
const DIET: { key: keyof Settings; label: keyof Dict }[] = [
  { key: 'noBeef', label: 'diet.noBeef' },
  { key: 'noPork', label: 'diet.noPork' },
  { key: 'noSeafood', label: 'diet.noSeafood' },
  { key: 'noSpicy', label: 'diet.noSpicy' },
]

// 語言切換放在設定頁最上面，不收在摺疊區裡（PRD 19.2 第 3 點）：
// 英語使用者如果一開始被判成中文，要能馬上找到怎麼切。
const LANG_CHOICES: { lang: Lang; label: keyof Dict }[] = [
  { lang: 'zh', label: 'settings.langZh' },
  { lang: 'en', label: 'settings.langEn' },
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
      <h1 className="page-title">{t('settings.title')}</h1>

      <h2 className="sec">{t('settings.language')}</h2>
      <div className="chips">
        {LANG_CHOICES.map(({ lang, label }) => (
          <button
            key={lang}
            className={'chip' + (settings.lang === lang ? ' chip-on' : '')}
            aria-pressed={settings.lang === lang}
            lang={lang === 'zh' ? 'zh-Hant' : 'en'}
            onClick={() => onChange({ lang })}
          >
            {t(label)}
          </button>
        ))}
      </div>

      <Fold title={t('settings.taste')} note={t('settings.tasteNote', live, FOODS.length)} defaultOpen>
        <h3 className="sub">{t('settings.dislikes')}</h3>
        <div className="chips">
          {DIET.map(({ key, label }) => (
            <button
              key={key}
              className={'chip' + (settings[key] ? ' chip-on' : '')}
              aria-pressed={!!settings[key]}
              onClick={() => onChange({ [key]: !settings[key] } as Partial<Settings>)}
            >
              {t(label)}
            </button>
          ))}
        </div>
        <p className="note">{t('settings.dislikesNote')}</p>

        <h3 className="sub">{t('settings.vegTitle')}</h3>
        <div className="chips">
          <button
            className={'chip' + (settings.vegetarian ? ' chip-on' : '')}
            aria-pressed={settings.vegetarian}
            onClick={() => onChange({ vegetarian: !settings.vegetarian })}
          >
            {t(settings.vegetarian ? 'settings.vegOn' : 'settings.vegOff')}
          </button>
        </div>
        <p className="note">
          {settings.vegetarian ? t('settings.vegNoteOn', vegLeft) : t('settings.vegNoteOff', vegLeft)}
        </p>

        <h3 className="sub">{t('settings.items', live, FOODS.length)}</h3>
        <p className="note">{t('settings.itemsNote', t('settings.itemsNoteBlue'), t('settings.itemsNoteWhite'))}</p>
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
                {foodName(f)}
              </button>
            )
          })}
        </div>
        {live === 0 && <p className="warn">{t('settings.itemsEmpty')}</p>}
        <p className="warn">{t('settings.allergyWarn')}</p>
      </Fold>

      <Fold title={t('settings.pocket')} note={t('settings.pocketNote', pocket.length, POCKET_FREE_LIMIT)}>
        {pocket.length === 0 ? (
          <p className="note">{t('settings.pocketEmpty')}</p>
        ) : (
          <ul className="plain">
            {[...pocket]
              .sort((a, b) => b.at - a.at)
              .map((p) => {
                const f = foodById(p.food)
                return (
                  <li key={p.food + '|' + p.name} className="shop-row">
                    <span>
                      {p.name}{' '}
                      <span className="dim">
                        {t('app.slash')}
                        {f ? foodName(f) : p.food}
                      </span>
                    </span>
                    <button
                      className="btn-text"
                      onClick={() => onDropShop(p.food, p.name)}
                      aria-label={t('settings.pocketDropAria', p.name)}
                    >
                      {t('settings.pocketDrop')}
                    </button>
                  </li>
                )
              })}
          </ul>
        )}
        <p className="note">{t('settings.pocketFoot', POCKET_FREE_LIMIT)}</p>
      </Fold>

      <Fold
        title={t('settings.sound')}
        note={t(
          'settings.soundNote',
          t(settings.sound !== false ? 'settings.soundOnShort' : 'settings.soundOffShort'),
          t(settings.haptics !== false ? 'settings.hapticsOnShort' : 'settings.hapticsOffShort'),
        )}
      >
        <div className="chips">
          <button
            className={'chip' + (settings.sound !== false ? ' chip-on' : '')}
            aria-pressed={settings.sound !== false}
            onClick={() => onChange({ sound: settings.sound === false })}
          >
            {t(settings.sound !== false ? 'settings.soundOn' : 'settings.soundOff')}
          </button>
          <button
            className={'chip' + (settings.haptics !== false ? ' chip-on' : '')}
            aria-pressed={settings.haptics !== false}
            onClick={() => onChange({ haptics: settings.haptics === false })}
          >
            {t(settings.haptics !== false ? 'settings.hapticsOn' : 'settings.hapticsOff')}
          </button>
        </div>
        <p className="note">{t('settings.soundFoot')}</p>
      </Fold>

      <h2 className="sec">{t('settings.data')}</h2>
      <p className="note">
        {t('settings.dataNote')}
        {degraded && t('settings.degraded')}
      </p>
      <div className="chips">
        <button className="chip" onClick={onExport}>
          {t('settings.export')}
        </button>
        <button className="chip" onClick={() => fileRef.current?.click()}>
          {t('settings.import')}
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

      <h2 className="sec">{t('settings.wipe')}</h2>
      {confirmWipe ? (
        <div className="chips">
          <button className="chip chip-off" onClick={onWipe}>
            {t('settings.wipeYes')}
          </button>
          <button className="chip" onClick={() => setConfirmWipe(false)}>
            {t('app.cancel')}
          </button>
        </div>
      ) : (
        <button className="chip" onClick={() => setConfirmWipe(true)}>
          {t('settings.wipe')}
        </button>
      )}
      <h2 className="sec">{t('settings.privacy')}</h2>
      <a className="chip chip-link" href="#/privacy">
        {t('settings.privacyLink')}
      </a>

      <p className="note">
        {t('settings.foot')}
        {import.meta.env.DEV && (
          <>
            <br />
            {/* 開發用的字刻意不進字串表：字串表一定會跟著正式版打包（DECISIONS：打包後搜不到） */}
            角色對照頁（開發用）：<a href="#/dev/characters">#/dev/characters</a>
          </>
        )}
      </p>
    </section>
  )
}
