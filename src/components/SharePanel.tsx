// 分享區塊：做一張 1080×1350 的 PNG，優先用手機的系統分享，
// 不支援時提供下載圖片與複製連結（PRD 8.1）。

import { useRef, useState } from 'react'
import ShareArt, { readShareArt } from './ShareArt'
import { blobToDataUrl, makeShareImage, shareImageFile } from '../lib/shareimg'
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

  const sysShare = async () => {
    if (!png) return
    if (await shareImageFile(png.blob, filename + '.png', text, url)) return
    onToast('這個瀏覽器沒有系統分享，請長按圖片儲存')
  }

  const download = () => {
    if (!png) return
    const a = document.createElement('a')
    a.href = png.src
    a.download = filename + '.png'
    a.click()
    onToast('已送出下載。沒有反應的話，長按圖片也可以儲存')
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
          <p className="note">1080×1350 的圖片，長按可以存到相簿。圖片上不會出現日期、位置或不吃設定。</p>
          <div className="chips share-acts">
            <button className="chip chip-on" onClick={sysShare}>
              分享圖片
            </button>
            <button className="chip" onClick={download}>
              下載圖片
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
        </>
      )}
    </div>
  )
}
