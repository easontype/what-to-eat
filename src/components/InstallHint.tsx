// 「加到主畫面」提示（PRD 第 11 節）。
// 為什麼要有：LINE 內建瀏覽器和手機預設瀏覽器的本機儲存是分開的，
// 在 LINE 裡滑完的紀錄，之後用 Chrome 打開會看不到（PRD 17 的「本機紀錄遺失」風險）。

import { useEffect, useState } from 'react'

/** Chrome 在可以安裝時丟出來的事件，TypeScript 內建型別還沒有 */
type InstallEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/** 已經是安裝好的狀態就不用再提示 */
const installed = () =>
  typeof matchMedia !== 'undefined' &&
  (matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true)

export default function InstallHint({ onDone }: { onDone: () => void }) {
  const [evt, setEvt] = useState<InstallEvent | null>(null)
  const [hide, setHide] = useState(() => installed())

  useEffect(() => {
    const f = (e: Event) => {
      e.preventDefault()
      setEvt(e as InstallEvent)
    }
    addEventListener('beforeinstallprompt', f)
    const done = () => setHide(true)
    addEventListener('appinstalled', done)
    return () => {
      removeEventListener('beforeinstallprompt', f)
      removeEventListener('appinstalled', done)
    }
  }, [])

  if (hide) return null

  const install = async () => {
    if (!evt) return
    try {
      await evt.prompt()
      await evt.userChoice
    } catch {
      /* 使用者取消或瀏覽器不給，就維持原樣 */
    }
    setEvt(null)
    onDone()
  }

  return (
    <div className="install-hint">
      <p>{evt ? '裝到主畫面，下次打開就找得到，離線也能滑。' : '用瀏覽器開啟再加到主畫面，紀錄才不會散在兩邊。'}</p>
      <div className="install-acts">
        {evt && (
          <button className="chip chip-on" onClick={install}>
            加到主畫面
          </button>
        )}
        <button className="chip" onClick={onDone} aria-label="知道了，不要再提示">
          知道了
        </button>
      </div>
    </div>
  )
}
