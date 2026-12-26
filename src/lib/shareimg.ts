// 結果分享圖：1080×1350 PNG，完全在手機上畫，不需要伺服器。
// 作法：把畫面上現成的 SVG（食物、黏黏、呆呆）序列化成圖片，再畫到 canvas 上。
// 不帶日期、時間、位置或不吃設定（PRD 7.4）。

import { t } from '../i18n'

export const SHARE_W = 1080
export const SHARE_H = 1350

const BG = '#fff6e6'
const CARD = '#fffdf7'
const LINE = '#6b463f'
const INK = '#5a3b36'
const YELLOW = '#f8d98a'
const FONT = "Huninn, 'PingFang TC', 'Noto Sans TC', sans-serif"

/**
 * 把畫面上的 SVG 變成可以畫到 canvas 的圖片網址。
 * viewBox 往外撐一點：角色靠 CSS 的 overflow: visible 才沒被切到，
 * 單獨變成圖片時沒有 CSS，不撐開就會缺一角。
 */
function svgToUrl(svg: SVGSVGElement, pad = 14): string | null {
  try {
    const clone = svg.cloneNode(true) as SVGSVGElement
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    clone.removeAttribute('class')
    clone.removeAttribute('style')
    const vb = (clone.getAttribute('viewBox') ?? '').split(/[\s,]+/).map(Number)
    if (vb.length === 4 && vb.every((n) => Number.isFinite(n))) {
      clone.setAttribute('viewBox', `${vb[0] - pad} ${vb[1] - pad} ${vb[2] + pad * 2} ${vb[3] + pad * 2}`)
      clone.setAttribute('width', String(vb[2] + pad * 2))
      clone.setAttribute('height', String(vb[3] + pad * 2))
    }
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone))
  } catch {
    return null
  }
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = url
  })
}

/** 等比縮放塞進一個框裡，畫在框的正中央（底部對齊用 bottom: true） */
function drawFit(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  box: { x: number; y: number; w: number; h: number },
  bottom = false,
) {
  const iw = img.naturalWidth || box.w
  const ih = img.naturalHeight || box.h
  const s = Math.min(box.w / iw, box.h / ih)
  const w = iw * s
  const h = ih * s
  const x = box.x + (box.w - w) / 2
  const y = bottom ? box.y + box.h - h : box.y + (box.h - h) / 2
  ctx.drawImage(img, x, y, w, h)
}

/** 中日文的字 */
const isCjk = (ch: string) => /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/.test(ch)

/**
 * 切成可以換行的單位：中文逐字、英文整個單字不切開。
 * 英文版上線後，`Danbing (Taiwanese egg crepe)` 這種長名稱原本會從單字中間斷掉。
 */
function pieces(text: string): string[] {
  const out: string[] = []
  let word = ''
  for (const ch of text) {
    if (isCjk(ch) || /\s/.test(ch)) {
      if (word) {
        out.push(word)
        word = ''
      }
      out.push(ch)
    } else {
      word += ch
    }
  }
  if (word) out.push(word)
  return out
}

/** 累積到寬度上限就換行。中文斷在字之間，英文斷在詞之間 */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const piece of pieces(text)) {
    // 一行開頭不留空白
    if (/^\s$/.test(piece)) {
      if (line) line += piece
      continue
    }
    if (ctx.measureText(line + piece).width > maxW && line.trim()) {
      lines.push(line.trim())
      line = piece
      if (lines.length === maxLines) break
    } else {
      line += piece
    }
  }
  if (lines.length < maxLines && line.trim()) lines.push(line.trim())
  return lines
}

/** 有幾個字真的畫出來了（空白不算），用來判斷要不要再縮小 */
const solid = (s: string) => [...s.replace(/\s+/g, '')].length

/**
 * 畫一行（或兩行）置中文字，字太長就自動縮小再換行，保證不溢出。
 * 回傳最後一行的底部 y。
 */
function centerText(
  ctx: CanvasRenderingContext2D,
  text: string,
  y: number,
  size: number,
  maxW: number,
  opts: { color?: string; maxLines?: number; min?: number } = {},
): number {
  const { color = INK, maxLines = 2, min = 28 } = opts
  let s = size
  let lines = []
  for (;;) {
    ctx.font = `${s}px ${FONT}`
    lines = wrap(ctx, text, maxW, maxLines)
    const over = solid(lines.join('')) < solid(text)
    if (!over || s <= min) break
    s = Math.max(min, Math.round(s * 0.88))
  }
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  const lh = Math.round(s * 1.25)
  lines.forEach((l, i) => ctx.fillText(l, SHARE_W / 2, y + i * lh))
  return y + (lines.length - 1) * lh
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

export type ShareSpec = {
  /** 上方標題，例如「配對成功！」或「口味報告」 */
  heading: string
  /** 中間的大字，例如食物名稱或口味稱號 */
  badge: string
  /** 大字下面的一行小字 */
  lead?: string
  foodSvg?: SVGSVGElement | null
  sheepSvg?: SVGSVGElement | null
  hippoSvg?: SVGSVGElement | null
}

/** 畫出 1080×1350 的 PNG。畫不出來時回傳 null，由畫面顯示備案 */
export async function makeShareImage(spec: ShareSpec): Promise<Blob | null> {
  const canvas = document.createElement('canvas')
  canvas.width = SHARE_W
  canvas.height = SHARE_H
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  // 字型還沒載好就畫，會變成系統預設字。等一下再畫。
  try {
    await document.fonts?.ready
  } catch {
    /* 沒有 fonts API 就直接畫 */
  }

  ctx.fillStyle = BG
  ctx.fillRect(0, 0, SHARE_W, SHARE_H)
  ctx.fillStyle = CARD
  ctx.strokeStyle = LINE
  ctx.lineWidth = 12
  roundRect(ctx, 36, 36, SHARE_W - 72, SHARE_H - 72, 56)
  ctx.fill()
  ctx.stroke()

  const maxW = SHARE_W - 200
  centerText(ctx, spec.heading, 182, 86, maxW, { maxLines: 1, min: 48 })

  // 食物圖的 viewBox 已經貼著圖形，不用再撐；角色要撐，不然耳朵和手會被切掉
  const [food, sheep, hippo] = await Promise.all(
    ([[spec.foodSvg, 0], [spec.sheepSvg, 12], [spec.hippoSvg, 12]] as const).map(async ([el, pad]) => {
      if (!el) return null
      const url = svgToUrl(el, pad)
      return url ? loadImage(url) : null
    }),
  )

  // 底部留到 696：大字的字身高約 104，從 830 的基線往上算是 726，才不會疊到圖
  if (food) drawFit(ctx, food, { x: 190, y: 196, w: 700, h: 500 })

  // 大字底下畫一條黃色底線，和 App 裡的標籤同一個味道。
  // 字長到要換行時就不畫，免得底線只襯到第一行。
  ctx.font = `104px ${FONT}`
  const bw = ctx.measureText(spec.badge).width
  if (bw <= maxW) {
    ctx.fillStyle = YELLOW
    ctx.fillRect(SHARE_W / 2 - bw / 2 - 16, 808, bw + 32, 26)
  }
  const badgeBottom = centerText(ctx, spec.badge, 830, 104, maxW, { maxLines: 2, min: 56 })
  if (spec.lead) centerText(ctx, spec.lead, badgeBottom + 68, 46, maxW, { maxLines: 2, min: 30 })

  // 角色站在底部兩側，和產品名稱同一條線上
  const base = { y: 900, h: 330, w: 300 }
  if (sheep) drawFit(ctx, sheep, { x: 72, y: base.y, w: base.w, h: base.h }, true)
  if (hippo) drawFit(ctx, hippo, { x: SHARE_W - 72 - base.w, y: base.y, w: base.w, h: base.h }, true)

  ctx.font = `52px ${FONT}`
  ctx.fillStyle = LINE
  ctx.textAlign = 'center'
  ctx.fillText(t('app.brand'), SHARE_W / 2, 1268)

  return new Promise((resolve) => {
    try {
      canvas.toBlob((b) => resolve(b), 'image/png')
    } catch {
      resolve(null)
    }
  })
}

/** 分享或儲存圖片的結果，用來決定要跟使用者說什麼 */
export type SaveOutcome = 'shared' | 'saved' | 'cancelled' | 'failed'

type ClaudeHost = { claude?: { use?: (n: string) => Promise<unknown> } }
type Downloads = { save: (r: { filename: string; data: Blob }) => Promise<unknown> }

/**
 * 把圖片交給使用者，依序試三條路：
 * 1. 手機系統分享（LINE、訊息那一排）。
 * 2. Artifact 私人連結裡的儲存能力（iPhone 上會開系統分享面板）。
 * 3. 一般網頁下載。
 * 三條都不行時回 'failed'，由畫面請使用者長按圖片。
 */
export async function shareImageFile(blob: Blob, filename: string, text: string, url: string): Promise<SaveOutcome> {
  // 1. 系統分享。在 Artifact 的內嵌視窗裡會被擋掉，所以失敗很正常，繼續往下試
  try {
    const file = new File([blob], filename, { type: 'image/png' })
    const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean }
    if (nav.share && nav.canShare?.({ files: [file] })) {
      await nav.share({ files: [file], text, url })
      return 'shared'
    }
  } catch (e) {
    // 使用者自己按取消就不要再彈第二個視窗
    if ((e as { name?: string })?.name === 'AbortError') return 'cancelled'
  }

  // 2. Artifact 的儲存能力。匯出備份也是走這條
  try {
    const dl = (await (window as ClaudeHost).claude?.use?.('downloads')) as Downloads | null | undefined
    if (dl) {
      await dl.save({ filename, data: blob })
      return 'saved'
    }
  } catch (e) {
    if ((e as { code?: string })?.code === 'declined') return 'cancelled'
  }

  // 3. 一般下載
  try {
    const href = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = href
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(href), 1000)
    return 'saved'
  } catch {
    return 'failed'
  }
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result))
    r.onerror = () => reject(r.error)
    r.readAsDataURL(blob)
  })
}
