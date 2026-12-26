// 音效與震動。六種聲音全部用 Web Audio 當場合成，沒有任何音檔：
// 不用下載、不用授權、離線也有聲音，打包後只多 3 KB。
// 音色走「木頭＋小鈴」的手帳風，不用電子音。

export type SfxName =
  /** 任何按鈕：很輕的一下，只是告訴你按到了 */
  | 'tap'
  /** 右滑可以吃：短促上揚 */
  | 'swipeYes'
  /** 左滑今天不要：同一個音往下掉 */
  | 'swipeNo'
  /** 敲碗：兩下木質的「叩叩」 */
  | 'knock'
  /** 配對成功：三音上行 */
  | 'match'
  /** 按不動（已經是第一張、額滿）：低沉一聲 */
  | 'nope'

export type Tone = {
  /** 起始頻率（赫茲） */
  f: number
  /** 滑到這個頻率，不填就不滑音 */
  to?: number
  /** 長度（秒） */
  d: number
  /** 延遲多久才響（秒），用來排兩個以上的音 */
  at?: number
  /** 音量 0–1 */
  g?: number
  type?: OscillatorType
  /** 用雜訊而不是單音，敲擊聲要靠它才有木頭味 */
  noise?: boolean
}

/** 每種聲音由哪幾個音組成。純資料，方便測試。 */
export const SFX: Record<SfxName, Tone[]> = {
  tap: [{ f: 1180, to: 900, d: 0.045, g: 0.1, type: 'triangle' }],
  swipeYes: [{ f: 520, to: 880, d: 0.13, g: 0.14, type: 'triangle' }],
  swipeNo: [{ f: 420, to: 240, d: 0.14, g: 0.12, type: 'sine' }],
  knock: [
    { f: 260, to: 150, d: 0.09, g: 0.5, type: 'triangle' },
    { f: 900, d: 0.05, g: 0.28, noise: true },
    { f: 250, to: 140, d: 0.09, g: 0.42, at: 0.16, type: 'triangle' },
    { f: 900, d: 0.05, g: 0.22, at: 0.16, noise: true },
  ],
  match: [
    { f: 660, d: 0.1, g: 0.14, type: 'triangle' },
    { f: 880, d: 0.1, g: 0.14, at: 0.09, type: 'triangle' },
    { f: 1320, d: 0.22, g: 0.12, at: 0.18, type: 'triangle' },
  ],
  nope: [{ f: 180, to: 140, d: 0.16, g: 0.14, type: 'sine' }],
}

/** 每種聲音搭配的震動長度（毫秒）。`navigator.vibrate` 只有 Android 有，iOS 一律忽略。 */
export const VIBE: Record<SfxName, number | number[]> = {
  tap: 8,
  swipeYes: 12,
  swipeNo: 12,
  knock: [22, 70, 30],
  match: [14, 60, 14, 60, 26],
  nope: 30,
}

let soundOn = true
let hapticsOn = true

/** 由 App 在讀到設定之後呼叫 */
export function setSfxOn(on: boolean) {
  soundOn = on
}
export function setHapticsOn(on: boolean) {
  hapticsOn = on
}

let ctx: AudioContext | null = null

/** 瀏覽器規定要等使用者按過東西才給出聲，所以第一次按的時候才開 */
function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext ?? (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  try {
    if (!ctx) ctx = new Ctor()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null // 開不起來就安靜放棄，功能照樣能用
  }
}

/** 一段短雜訊，當作敲擊的「木頭」部分 */
function noiseBuffer(c: AudioContext, seconds: number) {
  const n = Math.max(1, Math.floor(c.sampleRate * seconds))
  const buf = c.createBuffer(1, n, c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n)
  return buf
}

function playTone(c: AudioContext, t: Tone) {
  const t0 = c.currentTime + (t.at ?? 0)
  const gain = c.createGain()
  const g = t.g ?? 0.12
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.exponentialRampToValueAtTime(g, t0 + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + t.d)
  gain.connect(c.destination)

  if (t.noise) {
    const src = c.createBufferSource()
    src.buffer = noiseBuffer(c, t.d)
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = t.f
    bp.Q.value = 1.2
    src.connect(bp).connect(gain)
    src.start(t0)
    src.stop(t0 + t.d)
    return
  }

  const osc = c.createOscillator()
  osc.type = t.type ?? 'triangle'
  osc.frequency.setValueAtTime(t.f, t0)
  if (t.to) osc.frequency.exponentialRampToValueAtTime(t.to, t0 + t.d)
  osc.connect(gain)
  osc.start(t0)
  osc.stop(t0 + t.d)
}

/** 放一個回饋：聲音和震動各自聽各自的開關 */
export function sfx(name: SfxName) {
  if (hapticsOn) {
    try {
      navigator.vibrate?.(VIBE[name])
    } catch {
      /* 不支援就算了 */
    }
  }
  if (!soundOn) return
  const c = audio()
  if (!c) return
  try {
    for (const t of SFX[name]) playTone(c, t)
  } catch {
    /* 出聲失敗不該弄壞流程 */
  }
}
