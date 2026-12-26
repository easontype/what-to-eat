import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { foodById, shuffled, type Food } from './data/foods'
import { FOOD_ART } from './foods/FoodArt'
import { Hippo, Sheep } from './characters/Characters'
import {
  FlyAway,
  IconBook,
  IconBowl,
  IconChart,
  IconGear,
  IconMap,
  IconNo,
  IconYes,
  MiniPick,
  SwipeCard,
  prefersReduced,
  type Dir,
} from './components/Cards'
import SharePanel from './components/SharePanel'
import DevCharacters from './screens/DevCharacters'
import Records from './screens/Records'
import Report from './screens/Report'
import SettingsScreen from './screens/SettingsScreen'
import { twDate } from './lib/date'
import { copyText, mapsUrl, searchText, shopMapsUrl } from './lib/maps'
import { parseRoute, proposalText, proposalUrl, type Route } from './lib/share'
import {
  addShop,
  buildDeck,
  eligibleFoods,
  lastShop,
  pickFinalists,
  pickRescue,
  removeShop,
  type MealRecord,
  type Settings,
} from './lib/select'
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

const DIET: { key: keyof Settings; label: string }[] = [
  { key: 'noBeef', label: '不吃牛' },
  { key: 'noPork', label: '不吃豬' },
  { key: 'noSeafood', label: '不吃海鮮' },
  { key: 'noSpicy', label: '不吃辣' },
]

function makeRound(d: AppData): RoundState {
  const { cards, explore } = buildDeck({ settings: d.settings, swipes: d.swipe_history, meals: d.meals })
  return {
    deck: cards.map((c) => c.id),
    idx: 0,
    picks: [],
    explore,
    phase: 'swiping',
    finalists: [],
    swapped: false,
    at: Date.now(),
  }
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute(location.hash))
  const [state, setState] = useState<AppData | null>(null)
  const [tab, setTab] = useState<Tab>('swipe')
  const [flyAway, setFlyAway] = useState<{ food: Food; dir: Dir; fromX: number; seq: number } | null>(null)
  const [say, setSay] = useState('')
  const [toast, setToast] = useState('')
  const [askDislikes, setAskDislikes] = useState(false)
  /** 正在問「吃哪一家？」的那一餐（用餐紀錄的 at）。null＝沒在問 */
  const [askShop, setAskShop] = useState<number | null>(null)
  const [shopInput, setShopInput] = useState('')
  /** 配對頁的「問問對方想不想吃」有沒有展開 */
  const [shareOpen, setShareOpen] = useState(false)

  useEffect(() => {
    const f = () => setRoute(parseRoute(location.hash))
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])

  useEffect(() => {
    loadAll().then((d) => setState(d.current_round ? d : { ...d, current_round: makeRound(d) }))
  }, [])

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
  const deckFoods = useMemo(
    () => (round ? (round.deck.map(foodById).filter(Boolean) as Food[]) : []),
    [round],
  )

  if (route.kind === 'dev') return <DevCharacters />
  if (!data) return <main className="wrap loading">載入中…</main>

  /* ---------- 共用 ---------- */

  const save = (part: Partial<AppData>) => {
    dataRef.current = { ...cur(), ...part }
    setState(dataRef.current)
    void patch(part)
  }
  const setRound = (r: RoundState | null) => save({ current_round: r })
  const newRound = () => {
    setFlyAway(null)
    setSay('')
    setShareOpen(false)
    setRound(makeRound(cur()))
  }

  /** 把 #/eat/… 從網址拿掉，不留一個空的 # */
  const clearRoute = () => {
    history.replaceState(null, '', location.pathname + location.search)
    setRoute({ kind: 'home' })
  }

  const changeSettings = (part: Partial<Settings>) => {
    const data = cur()
    // 不吃設定改了就重發這一輪，免得被排除的食物還留在卡組裡
    const settings = { ...data.settings, ...part }
    save({ settings, current_round: makeRound({ ...data, settings }) })
  }

  /* ---------- 滑卡 ---------- */

  const finish = (picks: RoundState['picks'], r: RoundState) => {
    const data = cur()
    const roundFoods = r.deck.map(foodById).filter(Boolean) as Food[]
    const yes = roundFoods.filter((_, i) => picks[i] === 'yes')
    if (yes.length === 0) {
      const pool = eligibleFoods(data.settings).filter((f) => !r.deck.includes(f.id))
      const rescue = pickRescue(pool.length >= 3 ? pool : [...pool, ...roundFoods])
      setRound({ ...r, picks, phase: 'rescue', finalists: rescue.map((f) => f.id) })
      setSay('嘴很挑，我懂。換呆呆來。')
    } else if (yes.length === 1) {
      setRound({
        ...r,
        picks,
        phase: 'matched',
        result: { food: yes[0].id, rescue: false, backTo: 'swiping', backIdx: r.deck.length - 1 },
      })
    } else {
      const fin = pickFinalists(
        yes,
        data.swipe_history,
        data.meals,
        Date.now(),
        Math.random,
        data.settings.learning,
        data.settings.learningResetAt,
      )
      setRound({ ...r, picks, phase: 'finals', finalists: fin.map((f) => f.id) })
      setSay('剩這幾個，你挑一個')
    }
  }

  const commit = (d: Dir, fromX = 0) => {
    const data = cur()
    const round = data.current_round
    if (!round) return
    const foods = round.deck.map(foodById).filter(Boolean) as Food[]
    const food = foods[round.idx]
    if (!food) return
    const picks = [...round.picks]
    picks[round.idx] = d
    const swipe_history = [...data.swipe_history, { food: food.id, dir: d, date: twDate() }]
    const settings = { ...data.settings, seenHint: true }
    setSay(d === 'yes' ? '記下來了！' : '下次再聊。')
    if (!prefersReduced()) setFlyAway({ food, dir: d, fromX, seq: Date.now() })
    if (round.idx + 1 >= round.deck.length) {
      save({ swipe_history, settings })
      finish(picks, { ...round, picks })
    } else {
      save({ swipe_history, settings, current_round: { ...round, picks, idx: round.idx + 1 } })
    }
  }

  const knock = () => {
    const data = cur()
    const round = data.current_round
    if (!round) return
    const food = (round.deck.map(foodById).filter(Boolean) as Food[])[round.idx]
    if (!food) return
    save({
      settings: { ...data.settings, seenHint: true },
      current_round: {
        ...round,
        phase: 'matched',
        result: { food: food.id, rescue: false, backTo: 'swiping', backIdx: round.idx },
      },
    })
    setSay('好，再看一次')
  }

  const back = () => {
    const data = cur()
    const round = data.current_round
    if (!round || round.idx === 0) return
    const picks = [...round.picks]
    picks.pop()
    // 剛才那一筆滑動紀錄也收回
    save({
      swipe_history: data.swipe_history.slice(0, -1),
      current_round: { ...round, picks, idx: round.idx - 1 },
    })
    setSay('好，再看一次')
  }

  /* ---------- 結果 ---------- */

  /** 記下這一餐，接著問「吃哪一家？」 */
  const recordMeal = (foodId: string, round: RoundState) => {
    const data = cur()
    const at = Date.now()
    const meal: MealRecord = { food: foodId, at, date: twDate(at) }
    setShareOpen(false)
    save({ meals: [...data.meals, meal], current_round: round })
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
    recordMeal(foodId, {
      deck: [foodId],
      idx: 0,
      picks: ['yes'],
      explore: [],
      phase: 'accepted',
      finalists: [],
      swapped: true,
      result: { food: foodId, rescue: false, backTo: 'swiping', backIdx: 0 },
      at: Date.now(),
    })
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
      setToast('口袋名單已滿 5 家，這次只記在用餐紀錄。到設定移除一家即可新增')
      return
    }
    save({ meals: withShop, pocket: r.pocket })
    setToast('已記住：' + name)
  }

  const dropShop = (food: string, name: string) => {
    save({ pocket: removeShop(cur().pocket, food, name) })
    setToast('已移除：' + name)
  }

  const rethink = () => {
    if (!round?.result) return
    setShareOpen(false)
    setRound({ ...round, phase: round.result.backTo, idx: round.result.backIdx, result: undefined })
  }

  /** PRD 7.3：每輪限一次。先用其餘右滑食物，沒有時才開救援卡。 */
  const swapOne = () => {
    const data = cur()
    const round = data.current_round
    if (!round?.result || round.swapped) return
    setShareOpen(false)
    const current = round.result.food
    const roundFoods = round.deck.map(foodById).filter(Boolean) as Food[]
    const others = roundFoods.filter((f, i) => round.picks[i] === 'yes' && f.id !== current)
    if (others.length > 0) {
      const pick = shuffled(others)[0]
      setRound({ ...round, swapped: true, result: { ...round.result, food: pick.id } })
      setSay('好，換這個')
    } else {
      const pool = eligibleFoods(data.settings).filter((f) => !round.deck.includes(f.id))
      const rescue = pickRescue(pool.length >= 3 ? pool : [...pool, ...roundFoods])
      setRound({ ...round, swapped: true, phase: 'rescue', finalists: rescue.map((f) => f.id), result: undefined })
    }
  }

  const eatAgain = (foodId: string) => {
    setTab('swipe')
    setShareOpen(false)
    setRound({
      deck: [foodId],
      idx: 0,
      picks: ['yes'],
      explore: [],
      phase: 'matched',
      finalists: [],
      swapped: true,
      result: { food: foodId, rescue: false, backTo: 'swiping', backIdx: 0 },
      at: Date.now(),
    })
  }

  const toggleUndone = (at: number) =>
    save({ meals: cur().meals.map((m) => (m.at === at ? { ...m, undone: !m.undone } : m)) })

  /* ---------- 設定頁 ---------- */

  const exportData = async () => {
    const data = cur()
    const text = toJSON(data)
    const filename = `今天吃什麼-備份-${twDate()}.json`
    // 在 claude.ai 的私人連結裡，普通的下載連結不會動作，要走它的下載能力
    const w = window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }
    try {
      const dl = (await w.claude?.use?.('downloads')) as
        | { save: (r: { filename: string; data: string }) => Promise<unknown> }
        | null
        | undefined
      if (dl) {
        await dl.save({ filename, data: text })
        setToast('備份已儲存')
        return
      }
    } catch (e) {
      const code = (e as { code?: string })?.code
      setToast(code === 'declined' ? '已取消，未存檔' : '無法存檔，改用下載')
      if (code === 'declined') return
    }
    const blob = new Blob([text], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setToast('備份已下載')
  }

  const importData = (text: string) => {
    const r = parseImport(text)
    if (!r.ok) {
      setToast('匯入失敗：' + r.error)
      return
    }
    save({ ...r.data, current_round: makeRound(r.data) })
    setToast('匯入完成')
  }

  // 不刪用餐紀錄（PRD 第 10 節，口味報告也要用）。只清滑動紀錄，
  // 並記下重設時間，讓權重不再計算更早的用餐紀錄，權重才真的歸零。
  const resetLearning = () => {
    const data = cur()
    const settings = { ...data.settings, learningResetAt: Date.now() }
    const next = { ...data, settings, swipe_history: [] }
    save({ settings, swipe_history: [], current_round: makeRound(next) })
    setToast('已重設，兩個清單都清空了')
  }

  const wipeAll = async () => {
    const fresh = await wipe()
    dataRef.current = { ...fresh, current_round: makeRound(fresh) }
    setState(dataRef.current)
    setTab('swipe')
    setToast('資料已全部刪除')
  }

  /* ---------- 版面 ---------- */

  // 廣告位平常看不見（只佔位置）。要檢查版面時開 #/dev/ad 就會畫出外框。
  const adDebug = location.hash === '#/dev/ad'

  const nav = (
    <nav className="tabs" aria-label="主要導覽">
      {(
        [
          ['swipe', '滑卡', <IconBowl key="a" />],
          ['records', '紀錄', <IconBook key="b" />],
          ['report', '口味', <IconChart key="c" />],
          ['settings', '設定', <IconGear key="d" />],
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

  const shell = (inner: ReactNode) => (
    <main className="wrap">
      {inner}
      {toast && (
        <p className="toast" role="status">
          {toast}
        </p>
      )}
      <div className="bottom">
        {/* 預留的廣告位：只佔位置，網頁版不放廣告（DECISIONS.md）。
            加 #/dev/ad 會顯示外框，方便檢查有沒有跑版。 */}
        <div className={'ad-slot' + (adDebug ? ' ad-slot-dev' : '')} aria-hidden="true">
          {adDebug && <span>廣告位 50px（網頁版不顯示）</span>}
        </div>
        {nav}
      </div>
    </main>
  )

  /* 收到提案：網址是 #/eat/<食物代碼>。代碼不在白名單就已經在 parseRoute 擋掉，導回首頁 */
  if (route.kind === 'eat') {
    const food = route.food
    const Art = FOOD_ART[food.id]
    return shell(
      <section className="screen">
        <h1 className="big">有人想和你吃{food.name}</h1>
        <p className="lead">{food.intro}</p>
        <div className="match-stage">
          <Sheep mood="shy" size={96} />
          <div className="match-food">{Art ? <Art /> : null}</div>
          <Hippo mood="happy" size={96} />
        </div>
        <div className="match-tags">
          <span>{food.tags[0]}</span>
          <span>{food.tags[1]}</span>
        </div>
        <button className="btn-primary" onClick={() => acceptProposal(food.id)}>
          好，就吃這個
        </button>
        <button
          className="btn-text"
          onClick={() => {
            clearRoute()
            setTab('swipe')
            newRound()
          }}
        >
          想想別的
        </button>
        <p className="note">這個連結只帶了一個食物代碼，沒有附上任何人的姓名、紀錄或偏好設定。</p>
      </section>,
    )
  }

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

  if (!round) return shell(<p className="empty">準備中…</p>)

  /* 配對成功 / 呆呆牽線 */
  if (round.phase === 'matched' && round.result) {
    const food = foodById(round.result.food)
    if (!food)
      return shell(
        <p className="empty">
          這張卡不見了。
          <button className="chip" onClick={newRound}>
            重新開始
          </button>
        </p>,
      )
    const Art = FOOD_ART[food.id]
    return shell(
      <section className="screen">
        <h1 className="big">{round.result.rescue ? '呆呆牽線' : '配對成功！'}</h1>
        <p className="lead">{round.result.rescue ? '先別左滑，給牠一次機會。' : `你和${food.name}今天有緣。`}</p>
        <div className="match-stage">
          <Sheep mood="cheer" size={104} className="come come-left" />
          <div className="match-food">{Art ? <Art /> : null}</div>
          <Hippo mood="happy" size={104} className="come come-right" />
        </div>
        <div className="match-tags">
          <span>{food.tags[0]}</span>
          <span>{food.tags[1]}</span>
        </div>
        {lastShop(data.pocket, food.id) && (
          <p className="note">上次吃的是「{lastShop(data.pocket, food.id)!.name}」，決定後可直接前往。</p>
        )}
        <button className="btn-primary" onClick={accept}>
          就吃這個
        </button>
        <div className="row-links">
          <button className="btn-text" onClick={rethink}>
            再想想
          </button>
          {!round.swapped && (
            <button className="btn-text" onClick={swapOne}>
              換一個
            </button>
          )}
          <button className="btn-text" onClick={() => setShareOpen(!shareOpen)}>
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
            onToast={setToast}
          />
        )}
      </section>,
    )
  }

  /* 下一步：開地圖 */
  if (round.phase === 'accepted' && round.result) {
    const food = foodById(round.result.food)!
    const Art = FOOD_ART[food.id]
    const been = lastShop(data.pocket, food.id)
    return shell(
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
                  className={'chip' + (data.settings[key] ? ' chip-on' : '')}
                  aria-pressed={!!data.settings[key]}
                  onClick={() => save({ settings: { ...data.settings, [key]: !data.settings[key] } })}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              className="btn-text"
              onClick={() => {
                save({ settings: { ...data.settings, askedDislikes: true } })
                setAskDislikes(false)
              }}
            >
              好了
            </button>
          </div>
        )}
        {askShop !== null && (
          <div className="ask">
            <p className="lead">吃哪一家？填過一次，下次配到{food.name}就會直接帶出。</p>
            <input
              className="text-in"
              type="text"
              inputMode="text"
              maxLength={30}
              placeholder="例如：巷口那家麵店"
              value={shopInput}
              onChange={(e) => setShopInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveShop()
              }}
            />
            <div className="row-links">
              <button className="btn-text" onClick={saveShop} disabled={!shopInput.trim()}>
                記起來
              </button>
              <button className="btn-text" onClick={() => setAskShop(null)}>
                不用了
              </button>
            </div>
            <p className="note">店名由你自訂，只存在這台裝置，不會上傳，也不會自動查詢店家資訊。</p>
          </div>
        )}
        {been && askShop === null && (
          <>
            <p className="lead">上次：{been.name}</p>
            <button className="btn-primary" onClick={() => window.open(shopMapsUrl(been.name), '_blank', 'noopener')}>
              <IconMap />
              開「{been.name}」的地圖
            </button>
          </>
        )}
        <p className="note">
          以「{searchText(food.name)}」開啟 Google 地圖搜尋。不取用你的定位，營業時間與店況請依實際店家資訊為主。
        </p>
        {been && askShop === null ? (
          // 已經有上次那家時，這顆退成文字連結；btn-text 排不下圖示，所以不放
          <button className="btn-text" onClick={() => window.open(mapsUrl(food.name), '_blank', 'noopener')}>
            改找別家
          </button>
        ) : (
          <button className="btn-primary" onClick={() => window.open(mapsUrl(food.name), '_blank', 'noopener')}>
            <IconMap />
            打開地圖
          </button>
        )}
        <div className="row-links">
          <button
            className="btn-text"
            onClick={async () =>
              setToast(
                (await copyText(searchText(food.name)))
                  ? '搜尋文字已複製'
                  : '無法複製，請手動輸入：' + searchText(food.name),
              )
            }
          >
            複製搜尋文字
          </button>
          <button className="btn-text" onClick={() => setShareOpen(!shareOpen)}>
            {shareOpen ? '收起分享圖' : '分享這一餐'}
          </button>
          <button className="btn-text" onClick={newRound}>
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
            onToast={setToast}
          />
        )}
      </section>,
    )
  }

  /* 決賽 / 救援 */
  if (round.phase === 'finals' || round.phase === 'rescue') {
    const rescue = round.phase === 'rescue'
    const foods = round.finalists.map(foodById).filter(Boolean) as Food[]
    return shell(
      <section className="screen">
        <h1 className="big">{rescue ? '呆呆救援' : '三強決賽'}</h1>
        <p className="lead">{rescue ? '嘴很挑，我懂。換呆呆來。' : '都想吃？挑一個就好。'}</p>
        <div className="finals-char">
          {rescue ? <Hippo mood="thinking" size={118} /> : <Sheep mood="thinking" size={118} />}
        </div>
        <MiniPick
          foods={foods}
          onPick={(f) =>
            setRound({
              ...round,
              phase: 'matched',
              result: { food: f.id, rescue, backTo: round.phase, backIdx: round.idx },
            })
          }
        />
        <button className="btn-text" onClick={newRound}>
          重新開始
        </button>
      </section>,
    )
  }

  /* 滑卡 */
  if (deckFoods.length === 0)
    return shell(
      <section className="screen">
        <h1 className="big">一張卡都不剩</h1>
        <p className="lead">目前的篩選條件把所有卡片都擋掉了。</p>
        <div className="finals-char">
          <Hippo mood="thinking" size={130} />
        </div>
        <button className="btn-primary" onClick={() => setTab('settings')}>
          去改設定
        </button>
      </section>,
    )

  const visible = deckFoods.slice(round.idx, round.idx + 3)

  return shell(
    <>
      <header className="bar">
        <span className="brand">今天吃什麼</span>
        <span className="count" aria-label={`第 ${round.idx + 1} 張，共 ${round.deck.length} 張`}>
          {round.idx + 1}/{round.deck.length}
        </span>
      </header>

      <p className="say" aria-live="polite">
        {data.settings.seenHint ? say : '右滑可以吃，左滑今天不要，敲碗就決定'}
      </p>

      <div className="deck">
        {visible.map((f, i) => (
          <SwipeCard key={f.id} food={f} depth={i} explore={round.explore.includes(f.id)} onCommit={commit} />
        ))}
        {flyAway && (
          <FlyAway
            key={flyAway.seq}
            food={flyAway.food}
            dir={flyAway.dir}
            fromX={flyAway.fromX}
            onEnd={() => setFlyAway((v) => (v && v.seq === flyAway.seq ? null : v))}
          />
        )}
      </div>

      <div className="actions">
        <button className="act act-no" onClick={() => commit('no')} aria-label="今天不要">
          <IconNo />
          <span>不要</span>
        </button>
        <button className="act act-knock" onClick={knock} aria-label="敲碗，就吃這個">
          <IconBowl />
          <span>敲碗</span>
        </button>
        <button className="act act-yes" onClick={() => commit('yes')} aria-label="可以吃">
          <IconYes />
          <span>可以吃</span>
        </button>
      </div>

      <button className="btn-text" onClick={back} disabled={round.idx === 0}>
        返回上一張
      </button>
    </>,
  )
}
