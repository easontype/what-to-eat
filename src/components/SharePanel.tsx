// 分享區塊：做一張 1080×1350 的 PNG，優先用手機的系統分享，
// 不支援時改用儲存，再不行就請使用者長按圖片（PRD 8.1）。

import { useRef, useState } from 'react'
import ShareArt, { readShareArt } from './ShareArt'
import { blobToDataUrl, makeShareImage, shareImageFile } from '../lib/shareimg'
import { isPreviewLink } from '../lib/share'
import { copyText } from '../lib/maps'
import { t } from '../i18n'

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
  label = t('share.make'),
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
        onToast(t('share.noCanvas'))
        return
      }
      setPng({ blob, src: await blobToDataUrl(blob) })
    } catch {
      onToast(t('share.failed'))
    } finally {
      setBusy(false)
    }
  }

  const sendImage = async () => {
    if (!png) return
    const r = await shareImageFile(png.blob, filename + '.png', text, url)
    if (r === 'shared') return
    if (r === 'saved') onToast(t('share.saved'))
    else if (r === 'cancelled') onToast(t('share.cancelled'))
    else onToast(t('share.cannot'))
  }

  return (
    <div className="share">
      <div ref={srcRef}>
        <ShareArt foodId={foodId} />
      </div>
      {!png ? (
        <button className="chip" onClick={make} disabled={busy}>
          {busy ? t('share.making') : label}
        </button>
      ) : (
        <>
          <img className="share-img" src={png.src} alt={t('share.alt', heading, badge)} width={1080} height={1350} />
          <p className="note">{t('share.imgNote')}</p>
          <div className="chips share-acts">
            <button className="chip chip-on" onClick={sendImage}>
              {t('share.send')}
            </button>
            {url && (
              <button
                className="chip"
                onClick={async () =>
                  onToast(t((await copyText(text + '\n' + url)) ? 'share.copied' : 'share.copyFailed'))
                }
              >
                {t('share.copyLink')}
              </button>
            )}
            <button className="chip" onClick={() => setPng(null)}>
              {t('app.close')}
            </button>
          </div>
          {url && isPreviewLink() && (
            <p className="note">{t('share.previewNote')}</p>
          )}
        </>
      )}
    </div>
  )
}
