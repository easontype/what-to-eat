import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { foodById, type Food } from './data/foods'
import { detectLang, getLang, setLang, t } from './i18n'
import { IconBook, IconBowl, IconChart, IconGear, prefersReduced, type Dir } from './components/Cards'
import Accepted from './screens/Accepted'
import Finals from './screens/Finals'
import Match from './screens/Match'
import Privacy from './screens/Privacy'
import Proposal from './screens/Proposal'
import Records from './screens/Records'
import Report from './screens/Report'
import SettingsScreen from './screens/SettingsScreen'
import Swipe, { type FlyState } from './screens/Swipe'
import KnockFx from './components/KnockFx'
import { setHapticsOn, setSfxOn, sfx } from './lib/sfx'
import { currentMeal, twDate, type Meal } from './lib/date'
import { introOf, introsFor, seenMap } from './lib/intro'
import { parseRoute, type Route } from './lib/share'
import { POCKET_FREE_LIMIT, addShop, lastShop, removeShop, type Settings } from './lib/select'
import {
  chooseFinalist,
  commitSwipe,
  deckFoods as foodsOf,
  knock as knockRound,
  makeRound,
  recordMeal as recordMealStep,
  rethink as rethinkRound,
  soloRound,
  stepBack,
  swapOne as swapOneRound,
  type Step,
} from './lib/round'
import {
  isDegraded,
  loadAll,
  parseImport,
  patch,
  toJSON,
  wipe,
  type AppData,
  type RoundState,
} from './lib/storage'
import './App.css'

type Tab = 'swipe' | 'records' | 'report' | 'settings'

// 開發用的對照頁。import.meta.env.DEV 在正式打包時是 false，
// 整個三元運算連同那個動態 import 都會被搖掉，不會進到正式版。
const DevCharacters = import.meta.env.DEV ? lazy(() => import('./screens/DevCharacters')) : null

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute(location.hash))
  const [state, setState] = useState<AppData | null>(null)
  const [tab, setTab] = useState<Tab>('swipe')
  const [flyAway, setFlyAway] = useState<FlyState>(null)
  const [say, setSay] = useState('')
  const [toast, setToast] = useState('')
  const [askDislikes, setAskDislikes] = useState(false)
  /** 正在問「吃哪一家？」的那一餐（用餐紀錄的 at）。null＝沒在問 */
  const [askShop, setAskShop] = useState<number | null>(null)
  const [shopInput, setShopInput] = useState('')
  /** 配對頁的「問問對方想不想吃」有沒有展開 */
  const [shareOpen, setShareOpen] = useState(false)
  /** 手動挑的餐期。null＝照現在的時間判斷。只留在這次開啟，重新整理就回到自動 */
  const [mealPick, setMealPick] = useState<Meal | null>(null)
  /** 敲碗動畫正在跑。跑完才真的配對，順便擋掉連點 */
  const [knocking, setKnocking] = useState(false)

  useEffect(() => {
    const f = () => setRoute(parseRoute(location.hash))
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])

  useEffect(() => {
    loadAll().then((d) => setState(d.current_round ? d : { ...d, current_round: makeRound(d) }))
  }, [])

  // 音效與震動的開關存在設定裡，讀到就告訴 sfx 模組
  const soundOn = state?.settings.sound
  const hapticsPref = state?.settings.haptics
  useEffect(() => {
    setSfxOn(soundOn !== false)
    setHapticsOn(hapticsPref !== false)
  }, [soundOn, hapticsPref])

  // 配對成功的那一聲。放在這裡而不是按鈕上，決賽、救援、敲碗三條路都會響
  const phase = state?.current_round?.phase
  const prevPhase = useRef<string | undefined>(undefined)
  useEffect(() => {
    // 只在「剛剛配對成功」的那一刻響。重新整理時本來就停在配對頁，不該再響一次
    if (phase === 'matched' && prevPhase.current && prevPhase.current !== 'matched') sfx('match')
    prevPhase.current = phase
  }, [phase])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 2800)
    return () => clearTimeout(id)
  }, [toast])

  // 永遠指向最新的資料。同一個 tick 連按兩次設定時，第二次才不會蓋掉第一次。
  const dataRef = useRef<AppData | null>(null)
  dataRef.current = state
  const cur = () => dataRef.current as AppData

  const data = state
  const round = data?.current_round ?? null
  const deckFoods = useMemo(() => (round ? foodsOf(round) : []), [round])
  // 這一輪每張卡要顯示哪一句自介（PRD 17：三句輪替）
  const swipeLog = data?.swipe_history
  const intros = useMemo(() => introsFor(deckFoods, swipeLog ?? []), [deckFoods, swipeLog])

  // 語言：有存過就用存的，第一次開啟才看瀏覽器語言（PRD 19.2）。
  // 放在畫面輸出之前，底下所有 t() 才拿得到正確那一份。
  const lang = data?.settings.lang ?? detectLang()
  if (getLang() !== lang) setLang(lang)

  if (DevCharacters && route.kind === 'dev')
    return (
      <Suspense fallback={<main className="wrap loading">{t('app.loading')}</main>}>
        <DevCharacters />
      </Suspense>
    )
  if (!data) return <main className="wrap loading">{t('app.loading')}</main>

  /* ---------- 共用 ---------- */

  const save = (part: Partial<AppData>) => {
    dataRef.current = { ...cur(), ...part }
    setState(dataRef.current)
    void patch(part)
  }
  const setRound = (r: RoundState | null) => save({ current_round: r })
  /** 發新的一輪，帶上目前（可能是手動挑的）餐期 */
  const dealRound = (d: AppData, meal: Meal | null = mealPick) =>
    makeRound(d, Date.now(), Math.random, meal ?? undefined)

  /** 發一輪並把輪數加一（用來決定什麼時候提示「加到主畫面」） */
  const dealAndCount = (d: AppData, meal: Meal | null = mealPick) => ({
    settings: { ...d.settings, rounds: (d.settings.rounds ?? 0) + 1 },
    current_round: dealRound(d, meal),
  })
  const newRound = () => {
    setFlyAway(null)
    setSay('')
    setShareOpen(false)
    save(dealAndCount(cur()))
  }

  /** 換餐期就重發這一輪，不然什麼都沒發生 */
  const pickMeal = (m: Meal | null) => {
    setMealPick(m)
    setFlyAway(null)
    setSay('')
    setRound(dealRound(cur(), m))
  }

  /** 把 #/eat/… 從網址拿掉，不留一個空的 # */
  const clearRoute = () => {
    history.replaceState(null, '', location.pathname + location.search)
    setRoute({ kind: 'home' })
  }

  /** 會影響「哪些卡能出現」的設定。只有這些改了才需要重發這一輪 */
  const FILTER_KEYS: (keyof Settings)[] = [
    'noBeef',
    'noPork',
    'noSeafood',
    'noSpicy',
    'vegetarian',
    'excluded',
    'allowed',
    'learning',
    'learningResetAt',
  ]

  const changeSettings = (part: Partial<Settings>) => {
    const data = cur()
    const settings = { ...data.settings, ...part }
    // 不吃設定改了就重發這一輪，免得被排除的食物還留在卡組裡。
    // 音效、震動這種不影響卡組的開關不重發，不然滑到一半會被洗掉。
    const refill = Object.keys(part).some((k) => FILTER_KEYS.includes(k as keyof Settings))
    save(refill ? { settings, current_round: dealRound({ ...data, settings }) } : { settings })
  }

  /** 套用一個 Step：存資料、換台詞 */
  const apply = (step: Step | null) => {
    if (!step) return false
    save(step.patch)
    if (step.say !== undefined) setSay(step.say)
    return true
  }

  /* ---------- 滑卡 ---------- */

  const commit = (d: Dir, fromX = 0) => {
    const step = commitSwipe(cur(), d)
    if (!step) return
    sfx(d === 'yes' ? 'swipeYes' : 'swipeNo')
    if (!prefersReduced()) setFlyAway({ food: step.food, dir: d, fromX, seq: Date.now() })
    apply(step)
  }

  /**
   * 敲碗：先換到敲碗那一頁放動畫和音效，0.64 秒後才真的配對。
   * `knocking` 期間不接第二下（PRD 6.4：連點不得重複送出）。
   */
  const knock = () => {
    if (knocking) return
    // 先確認這一下敲得成，不然動畫跑完什麼也沒發生
    if (!knockRound(cur())) return
    sfx('knock')
    if (prefersReduced()) {
      apply(knockRound(cur()))
      return
    }
    setKnocking(true)
    setTimeout(() => {
      setKnocking(false)
      apply(knockRound(cur()))
    }, 640)
  }

  const back = () => {
    if (apply(stepBack(cur()))) sfx('tap')
    else sfx('nope')
  }

  /* ---------- 結果 ---------- */

  /** 記下這一餐，接著問「吃哪一家？」 */
  const recordMeal = (foodId: string, round: RoundState) => {
    const data = cur()
    const { patch: part, at } = recordMealStep(data, foodId, round)
    setShareOpen(false)
    save(part)
    // 先帶上次那家，大多數時候直接按記起來就好。
    setShopInput(lastShop(data.pocket, foodId)?.name ?? '')
    setAskShop(at)
    if (!data.settings.askedDislikes) setAskDislikes(true)
  }

  const accept = () => {
    const round = cur().current_round
    if (!round?.result) return
    recordMeal(round.result.food, { ...round, phase: 'accepted' })
  }

  /** 收到提案時按「好，就吃這個」：直接進下一步，不用再滑一輪 */
  const acceptProposal = (foodId: string) => {
    clearRoute()
    setTab('swipe')
    recordMeal(foodId, soloRound(foodId, 'accepted'))
  }

  /** 把店名存進這一餐，順便放進口袋名單 */
  const saveShop = () => {
    const at = askShop
    if (at === null) return
    const data = cur()
    const meal = data.meals.find((m) => m.at === at)
    const name = shopInput.trim()
    if (!meal || !name) {
      setAskShop(null)
      return
    }
    const withShop = data.meals.map((m) => (m.at === at ? { ...m, shop: name } : m))
    const r = addShop(data.pocket, meal.food, name)
    setAskShop(null)
    if (r.full) {
      // 不偷偷擠掉舊的那家。這一餐照樣記下店名。
      save({ meals: withShop })
      setToast(t('toast.pocketFull', POCKET_FREE_LIMIT))
      return
    }
    save({ meals: withShop, pocket: r.pocket })
    setToast(t('toast.shopSaved', name))
  }

  const dropShop = (food: string, name: string) => {
    save({ pocket: removeShop(cur().pocket, food, name) })
    setToast(t('toast.shopDropped', name))
  }

  const rethink = () => {
    setShareOpen(false)
    apply(rethinkRound(cur()))
  }

  const swapOne = () => {
    setShareOpen(false)
    apply(swapOneRound(cur()))
  }

  const pickFinal = (foodId: string) => apply(chooseFinalist(cur(), foodId))

  const eatAgain = (foodId: string) => {
    setTab('swipe')
    setShareOpen(false)
    setRound(soloRound(foodId, 'matched'))
  }

  const toggleUndone = (at: number) =>
    save({ meals: cur().meals.map((m) => (m.at === at ? { ...m, undone: !m.undone } : m)) })

  /* ---------- 設定頁 ---------- */

  const exportData = async () => {
    const data = cur()
    const text = toJSON(data)
    const filename = t('backup.filename', twDate())
    // 在 claude.ai 的私人連結裡，普通的下載連結不會動作，要走它的下載能力
    const w = window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }
    try {
      const dl = (await w.claude?.use?.('downloads')) as
        | { save: (r: { filename: string; data: string }) => Promise<unknown> }
        | null
        | undefined
      if (dl) {
        await dl.save({ filename, data: text })
        setToast(t('toast.backupSaved'))
        return
      }
    } catch (e) {
      const code = (e as { code?: string })?.code
      setToast(t(code === 'declined' ? 'toast.backupCancelled' : 'toast.backupFallback'))
      if (code === 'declined') return
    }
    const blob = new Blob([text], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setToast(t('toast.backupDownloaded'))
  }

  const importData = (text: string) => {
    const r = parseImport(text)
    if (!r.ok) {
      setToast(t('toast.importFailed', r.error))
      return
    }
    save({ ...r.data, current_round: dealRound(r.data) })
    setToast(t('toast.imported'))
  }

  // 不刪用餐紀錄（PRD 第 10 節，口味報告也要用）。只清滑動紀錄，
  // 並記下重設時間，讓權重不再計算更早的用餐紀錄，權重才真的歸零。
  const resetLearning = () => {
    const data = cur()
    const settings = { ...data.settings, learningResetAt: Date.now() }
    const next = { ...data, settings, swipe_history: [] }
    save({ settings, swipe_history: [], current_round: dealRound(next) })
    setToast(t('toast.learningReset'))
  }

  const wipeAll = async () => {
    const fresh = await wipe()
    dataRef.current = { ...fresh, current_round: dealRound(fresh) }
    setState(dataRef.current)
    setTab('swipe')
    setToast(t('toast.wiped'))
  }

  /* ---------- 版面 ---------- */

  // 廣告位平常看不見（只佔位置）。開發時開 #/dev/ad 會畫出外框，正式版沒有這個。
  const adDebug = import.meta.env.DEV && location.hash === '#/dev/ad'

  const nav = (
    <nav className="tabs" aria-label={t('nav.aria')}>
      {(
        [
          ['swipe', t('nav.swipe'), <IconBowl key="a" />],
          ['records', t('nav.records'), <IconBook key="b" />],
          ['report', t('nav.report'), <IconChart key="c" />],
          ['settings', t('nav.settings'), <IconGear key="d" />],
        ] as [Tab, string, ReactNode][]
      ).map(([k, label, icon]) => (
        <button
          key={k}
          className={'tab' + (tab === k ? ' tab-on' : '')}
          aria-current={tab === k}
          onClick={() => setTab(k)}
        >
          {icon}
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )

  /**
   * 所有按鈕的輕回饋音，一次掛在最外層就好，不用每顆按鈕自己接。
   * 滑卡、敲碗、返回那幾顆有自己的聲音，標上 `data-sfx="off"` 跳過。
   */
  const tapSound = (e: React.MouseEvent<HTMLElement>) => {
    const el = (e.target as HTMLElement).closest('button, a.chip') as HTMLElement | null
    if (!el || el.hasAttribute('disabled') || el.dataset.sfx === 'off') return
    sfx('tap')
  }

  // 敲碗自己佔一整頁：後面什麼都不留，動作才看得清楚（產品負責人回報）
  if (knocking) return <KnockFx />

  const shell = (inner: ReactNode) => (
    <main className="wrap" onClickCapture={tapSound}>
      {inner}
      {toast && (
        <p className="toast" role="status">
          {toast}
        </p>
      )}
      <div className="bottom">
        {/* 預留的廣告位：只佔位置，網頁版不放廣告（DECISIONS.md）。
            開發時加 #/dev/ad 會顯示外框，方便檢查有沒有跑版。 */}
        <div className={'ad-slot' + (adDebug ? ' ad-slot-dev' : '')} aria-hidden="true">
          {adDebug && <span>廣告位 50px（網頁版不顯示）</span>}
        </div>
        {nav}
      </div>
    </main>
  )

  if (route.kind === 'privacy')
    return shell(
      <Privacy
        onBack={() => {
          clearRoute()
          setTab('settings')
        }}
      />,
    )

  /* 收到提案：代碼不在白名單的話，parseRoute 已經導回首頁了 */
  if (route.kind === 'eat')
    return shell(
      <Proposal
        food={route.food}
        intro={introOf(route.food, seenMap(data.swipe_history).get(route.food.id) ?? 0)}
        onAccept={() => acceptProposal(route.food.id)}
        onOwnRound={() => {
          clearRoute()
          setTab('swipe')
          newRound()
        }}
      />,
    )

  if (tab === 'records') return shell(<Records meals={data.meals} onToggleUndone={toggleUndone} onAgain={eatAgain} />)

  if (tab === 'report')
    return shell(
      <Report
        meals={data.meals}
        swipes={data.swipe_history}
        settings={data.settings}
        onToast={setToast}
        onAgain={eatAgain}
        onChange={changeSettings}
        onResetLearning={resetLearning}
      />,
    )

  if (tab === 'settings')
    return shell(
      <SettingsScreen
        settings={data.settings}
        pocket={data.pocket}
        degraded={isDegraded()}
        onDropShop={dropShop}
        onChange={changeSettings}
        onExport={exportData}
        onImport={importData}
        onWipe={wipeAll}
      />,
    )

  if (!round) return shell(<p className="empty">{t('app.preparing')}</p>)

  const result = round.result ? foodById(round.result.food) : undefined
  // 結果那張卡不見了（例如匯入了別版本的資料），給一條回得去的路
  if (round.result && !result)
    return shell(
      <p className="empty">
        {t('app.cardGone')}
        <button className="chip" onClick={newRound}>
          {t('app.restart')}
        </button>
      </p>,
    )

  if (round.phase === 'matched' && round.result && result)
    return shell(
      <Match
        food={result}
        rescue={round.result.rescue}
        lastShopName={lastShop(data.pocket, result.id)?.name}
        canSwap={!round.swapped}
        shareOpen={shareOpen}
        onAccept={accept}
        onRethink={rethink}
        onSwap={swapOne}
        onToggleShare={() => setShareOpen(!shareOpen)}
        onToast={setToast}
      />,
    )

  if (round.phase === 'accepted' && round.result && result)
    return shell(
      <Accepted
        food={result}
        settings={data.settings}
        lastShopName={lastShop(data.pocket, result.id)?.name}
        askDislikes={askDislikes}
        askingShop={askShop !== null}
        shopInput={shopInput}
        shareOpen={shareOpen}
        onToggleDiet={(key) => save({ settings: { ...cur().settings, [key]: !cur().settings[key] } })}
        onDoneDislikes={() => {
          save({ settings: { ...cur().settings, askedDislikes: true } })
          setAskDislikes(false)
        }}
        onShopInput={setShopInput}
        onSaveShop={saveShop}
        onSkipShop={() => setAskShop(null)}
        onToggleShare={() => setShareOpen(!shareOpen)}
        onNewRound={newRound}
        onToast={setToast}
      />,
    )

  if (round.phase === 'finals' || round.phase === 'rescue')
    return shell(
      <Finals
        foods={round.finalists.map(foodById).filter(Boolean) as Food[]}
        rescue={round.phase === 'rescue'}
        onPick={pickFinal}
        onRestart={newRound}
      />,
    )

  return shell(
    <Swipe
      foods={deckFoods}
      idx={round.idx}
      total={round.deck.length}
      explore={round.explore}
      say={data.settings.seenHint ? say : t('swipe.hint')}
      flyAway={flyAway}
      meal={mealPick ?? currentMeal()}
      mealIsAuto={mealPick === null}
      onCommit={commit}
      onKnock={knock}
      onBack={back}
      onFlyEnd={(seq) => setFlyAway((v) => (v && v.seq === seq ? null : v))}
      onFixSettings={() => setTab('settings')}
      onPickMeal={pickMeal}
      intros={intros}
      showInstall={(data.settings.rounds ?? 0) >= 2 && !data.settings.installHintDone}
      onInstallDone={() => save({ settings: { ...cur().settings, installHintDone: true } })}
    />,
  )
}
