// 分享區塊：做一張 1080×1350 的 PNG，優先用手機的系統分享，
// 不支援時改用儲存，再不行就請使用者長按圖片（PRD 8.1）。

import { useRef, useState } from 'react'
import ShareArt, { readShareArt } from './ShareArt'
import { blobToDataUrl, makeShareImage, shareImageFile } from '../lib/shareimg'
import { isPreviewLink } from '../lib/share'
import { copyText } from '../lib/maps'

type Props = {
  /** 要畫進圖裡的食物卡 id，沒有就不畫食物 */
  foodId: string | null
  heading: string
  badge: string
  lead?: string
  /** 存檔用的檔名（不含副檔名） */
  filename: string
  /** 系統分享與複製用的文字 */
  text: string
  /** 提案連結；空字串代表這張圖沒有連結可分享 */
  url?: string
  onToast: (msg: string) => void
  /** 按鈕上的字 */
  label?: string
}

export default function SharePanel({
  foodId,
  heading,
  badge,
  lead,
  filename,
  text,
  url = '',
  onToast,
  label = '做一張分享圖',
}: Props) {
  const srcRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)
  const [png, setPng] = useState<{ blob: Blob; src: string } | null>(null)

  const make = async () => {
    setBusy(true)
    try {
      const art = readShareArt(srcRef.current)
      const blob = await makeShareImage({ heading, badge, lead, ...art })
      if (!blob) {
        onToast('這個瀏覽器畫不出圖片，可以改用複製連結')
        return
      }
      setPng({ blob, src: await blobToDataUrl(blob) })
    } catch {
      onToast('圖片做不出來，可以改用複製連結')
    } finally {
      setBusy(false)
    }
  }

  const sendImage = async () => {
    if (!png) return
    const r = await shareImageFile(png.blob, filename + '.png', text, url)
    if (r === 'shared') return
    if (r === 'saved') onToast('圖片已儲存')
    else if (r === 'cancelled') onToast('已取消，沒有存檔')
    else onToast('這裡不能分享或下載，請長按上面的圖片儲存')
  }

  return (
    <div className="share">
      <div ref={srcRef}>
        <ShareArt foodId={foodId} />
      </div>
      {!png ? (
        <button className="chip" onClick={make} disabled={busy}>
          {busy ? '畫圖中…' : label}
        </button>
      ) : (
        <>
          <img className="share-img" src={png.src} alt={`分享圖：${heading} ${badge}`} width={1080} height={1350} />
          <p className="note">1080×1350 的圖片。長按圖片可以直接存到相簿，這條路哪裡都能用。</p>
          <div className="chips share-acts">
            <button className="chip chip-on" onClick={sendImage}>
              分享或儲存圖片
            </button>
            {url && (
              <button
                className="chip"
                onClick={async () =>
                  onToast((await copyText(text + '\n' + url)) ? '已複製文字和連結' : '無法複製，請長按連結自行複製')
                }
              >
                複製連結
              </button>
            )}
            <button className="chip" onClick={() => setPng(null)}>
              收起來
            </button>
          </div>
          {url && isPreviewLink() && (
            <p className="note">
              連結目前會指向你現在開著的這一頁，傳給別人只會回到同一個預覽。等正式網址或 App 好了，這裡會自動換成能給別人開的連結。
            </p>
          )}
        </>
      )}
    </div>
  )
}
