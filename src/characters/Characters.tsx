// 黏黏（粉紅小羊）與呆呆（藍色小河馬）
// 外觀完全沿用 character-reference.html 的 SVG 形狀與色碼，只拆成可重複使用的元件。
// 座標原點 = 兩腳中央的地面，角色基準高度約 140 個 SVG 單位。

import type { CSSProperties, ReactNode } from 'react'
import { t } from '../i18n'
import './characters.css'

export type Mood = 'idle' | 'happy' | 'shy' | 'angry' | 'sleepy' | 'thinking' | 'cheer'

const LINE = '#6b463f'
const EYE = '#4a2f2a'
const BLUSH = '#f6aaa6'
const RED = '#d9484f'

/** 共用視框：兩隻角色用同一個 viewBox，才會同樣大小、站在同一條地平線 */
export const VIEWBOX = '-70 -152 140 168'

type CharProps = {
  mood?: Mood
  /** 顯示高度（px）：140 SVG 單位的角色大約就是這個高度 */
  size?: number
  className?: string
  hop?: boolean
  shadow?: boolean
  ariaLabel?: string
  style?: CSSProperties
}

function Frame({
  size = 140,
  className = '',
  hop,
  ariaLabel,
  mood = 'idle',
  style,
  children,
}: CharProps & { children: ReactNode }) {
  const h = (size / 140) * 168
  return (
    <svg
      viewBox={VIEWBOX}
      width={(h * 140) / 168}
      height={h}
      className={'ch mood-' + mood + (hop ? ' hop' : '') + ' ' + className}
      role="img"
      aria-label={ariaLabel}
      style={style}
    >
      {children}
    </svg>
  )
}

/* ---------- 黏黏：雲朵羊毛、右側愛心髮夾、垂耳 ---------- */

const WOOL_BODY = (
  <>
    <circle cx="-31" cy="-40" r="20" />
    <circle cx="31" cy="-40" r="20" />
    <circle cx="-19" cy="-22" r="20" />
    <circle cx="19" cy="-22" r="20" />
    <circle cy="-42" r="31" />
  </>
)

const WOOL_HEAD = (
  <>
    <circle cx="-29" cy="-108" r="14" />
    <circle cx="-12" cy="-118" r="16" />
    <circle cx="12" cy="-118" r="16" />
    <circle cx="29" cy="-108" r="14" />
    <circle cy="-108" r="15" />
  </>
)

const HEART_D = 'M0 7C-16-4-9-15 0-7 9-15 16-4 0 7Z'

function SheepFace({ mood }: { mood: Mood }) {
  const f = mood === 'cheer' ? 'happy' : mood
  return (
    <g fill="none" stroke={LINE} strokeWidth="3.5">
      {f === 'idle' && (
        <>
          <g className="bl" fill={EYE} stroke="none">
            <circle cx="-16" cy="-84" r="4.6" />
            <circle cx="16" cy="-84" r="4.6" />
          </g>
          <path d="M-7-75q3.5 5 7 0t7 0" />
        </>
      )}
      {f === 'happy' && (
        <>
          <path d="M-22-82q6-8 12 0M10-82q6-8 12 0" />
          <path d="M-8-76Q0-60 8-76Z" fill={RED} />
        </>
      )}
      {f === 'shy' && (
        <>
          <path d="M-22-85l9 4-9 4M22-85l-9 4 9 4" />
          <path d="M-5-73q5 4 10 0" />
        </>
      )}
      {f === 'angry' && (
        <>
          <path d="M-24-94l12 6M24-94l-12 6" />
          <g fill={EYE} stroke="none">
            <circle cx="-16" cy="-82" r="4.6" />
            <circle cx="16" cy="-82" r="4.6" />
          </g>
          <path d="M-6-69Q0-76 6-69" />
          <path d="M50-132l3-9M58-126l9-4M42-134l-3-8" stroke={RED} />
        </>
      )}
      {f === 'sleepy' && (
        <>
          <path d="M-22-84q6 5 12 0M10-84q6 5 12 0" />
          <ellipse cy="-72" rx="4.5" ry="4" fill={RED} />
        </>
      )}
      {f === 'thinking' && (
        <>
          <path d="M-23-93q6-5 13-1M10-94q7-4 13 1" />
          <g fill={EYE} stroke="none">
            <circle cx="-16" cy="-86" r="4.6" />
            <circle cx="16" cy="-86" r="4.6" />
          </g>
          <path d="M-5-73h10" />
          <g fill={LINE} stroke="none">
            <circle cx="44" cy="-100" r="3.2" />
            <circle cx="53" cy="-110" r="2.4" />
            <circle cx="60" cy="-118" r="1.7" />
          </g>
        </>
      )}
    </g>
  )
}

export function Sheep(props: CharProps) {
  const mood = props.mood ?? 'idle'
  const up = mood === 'cheer'
  return (
    <Frame {...props} mood={mood} ariaLabel={props.ariaLabel ?? t('char.sheepAria')}>
      {props.shadow !== false && <ellipse rx="50" ry="8" fill={LINE} opacity=".16" />}
      <g className="mv">
        <g className="hp">
          <g className="br" strokeLinecap="round" strokeLinejoin="round">
            {/* feet */}
            <g fill="#c98a80" stroke={LINE} strokeWidth="3.5">
              <ellipse cx="-18" cy="-6" rx="12" ry="8" />
              <ellipse cx="18" cy="-6" rx="12" ry="8" />
            </g>
            {/* body：先畫粗輪廓，再疊同形狀底色，避免看到內部圓線 */}
            <g fill={LINE} stroke={LINE} strokeWidth="7">
              {WOOL_BODY}
            </g>
            <g fill="#fbd3cf">{WOOL_BODY}</g>
            {/* arms + ears + head base */}
            <g fill="#ffeadb" stroke={LINE} strokeWidth="3.5">
              {!up && (
                <g className="arms">
                  <ellipse cx="-34" cy="-46" rx="8" ry="13" transform="rotate(35 -34 -46)" />
                  <ellipse cx="34" cy="-46" rx="8" ry="13" transform="rotate(-35 34 -46)" />
                </g>
              )}
              <ellipse cx="-46" cy="-90" rx="15" ry="8" transform="rotate(-24 -46 -90)" />
              <ellipse cx="46" cy="-90" rx="15" ry="8" transform="rotate(24 46 -90)" />
              <ellipse cy="-86" rx="41" ry="32" />
            </g>
            {/* head wool */}
            <g fill={LINE} stroke={LINE} strokeWidth="7">
              {WOOL_HEAD}
            </g>
            <g fill="#fbd3cf">{WOOL_HEAD}</g>
            {/* 舉高的手要畫在頭上面才看得見 */}
            {up && (
              <g className="arms" fill="#ffeadb" stroke={LINE} strokeWidth="3.5">
                <ellipse cx="-44" cy="-104" rx="8" ry="14" transform="rotate(-24 -44 -104)" />
                <ellipse cx="44" cy="-104" rx="8" ry="14" transform="rotate(24 44 -104)" />
              </g>
            )}
            {/* accessory：右側愛心髮夾 */}
            <path
              d={HEART_D}
              transform="translate(27 -119) scale(1.05)"
              fill={RED}
              stroke={LINE}
              strokeWidth="2.5"
            />
            <g fill={BLUSH}>
              <ellipse cx="-28" cy="-76" rx="7.5" ry="5" />
              <ellipse cx="28" cy="-76" rx="7.5" ry="5" />
            </g>
            <SheepFace mood={mood} />
          </g>
        </g>
      </g>
    </Frame>
  )
}

/* ---------- 呆呆：寬口鼻、單顆小牙、圓耳 ---------- */

function HippoFace({ mood }: { mood: Mood }) {
  const f = mood === 'cheer' ? 'happy' : mood
  return (
    <g fill="none" stroke={LINE} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      {f === 'idle' && (
        <>
          <g className="bl" fill={EYE} stroke="none">
            <circle cx="-23" cy="-112" r="4.6" />
            <circle cx="23" cy="-112" r="4.6" />
          </g>
          <path d="M-9-84Q0-78 9-84" />
          <path d="M2-81v5h6v-6" fill="#fff" strokeWidth="2.2" />
        </>
      )}
      {f === 'happy' && (
        <>
          <path d="M-29-110q6-8 12 0M17-110q6-8 12 0" />
          <path d="M-11-86Q0-66 11-86Z" fill={RED} />
        </>
      )}
      {f === 'shy' && (
        <>
          <g fill={EYE} stroke="none">
            <circle cx="-20" cy="-110" r="4.6" />
            <circle cx="26" cy="-110" r="4.6" />
          </g>
          <path d="M-8-82q4-5 8 0t8 0" />
          <path d="M50-134q8 11 0 14q-8-3 0-14Z" fill="#fff" strokeWidth="2.5" />
        </>
      )}
      {f === 'angry' && (
        <>
          <path d="M-31-122l13 6M31-122l-13 6" />
          <g fill={EYE} stroke="none">
            <circle cx="-22" cy="-110" r="4.6" />
            <circle cx="22" cy="-110" r="4.6" />
          </g>
          <path d="M-8-80Q0-88 8-80" />
        </>
      )}
      {f === 'sleepy' && (
        <>
          <path d="M-29-111q6 5 12 0M17-111q6 5 12 0" />
          <ellipse cy="-81" rx="5" ry="4" fill={RED} />
        </>
      )}
      {f === 'thinking' && (
        <>
          <path d="M-31-122q7-5 14-1M17-123q7-4 14 1" />
          <g fill={EYE} stroke="none">
            <circle cx="-23" cy="-115" r="4.6" />
            <circle cx="23" cy="-115" r="4.6" />
          </g>
          <path d="M-9-84Q0-78 9-84" />
          <path d="M2-81v5h6v-6" fill="#fff" strokeWidth="2.2" />
          <g fill={LINE} stroke="none">
            <circle cx="50" cy="-124" r="3.2" />
            <circle cx="59" cy="-134" r="2.4" />
            <circle cx="66" cy="-142" r="1.7" />
          </g>
        </>
      )}
    </g>
  )
}

export function Hippo(props: CharProps) {
  const mood = props.mood ?? 'idle'
  const up = mood === 'cheer'
  return (
    <Frame {...props} mood={mood} ariaLabel={props.ariaLabel ?? t('char.hippoAria')}>
      {props.shadow !== false && <ellipse rx="56" ry="8" fill={LINE} opacity=".16" />}
      <g className="mv">
        <g className="hp">
          <g className="br" stroke={LINE} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="-24" cy="-6" rx="15" ry="9" fill="#8fb0ce" />
            <ellipse cx="24" cy="-6" rx="15" ry="9" fill="#8fb0ce" />
            <ellipse cy="-42" rx="50" ry="40" fill="#a9c5df" />
            <ellipse cy="-34" rx="30" ry="26" fill="#d6e5f0" stroke="none" />
            {!up && (
              <g className="arms" fill="#a9c5df">
                <ellipse cx="-44" cy="-46" rx="10" ry="16" transform="rotate(28 -44 -46)" />
                <ellipse cx="44" cy="-46" rx="10" ry="16" transform="rotate(-28 44 -46)" />
              </g>
            )}
            {/* 圓耳 */}
            <circle cx="-31" cy="-132" r="10" fill="#a9c5df" />
            <circle cx="31" cy="-132" r="10" fill="#a9c5df" />
            <g stroke="none" fill={BLUSH}>
              <circle cx="-31" cy="-132" r="4.5" />
              <circle cx="31" cy="-132" r="4.5" />
            </g>
            {/* 頭 + 寬口鼻 */}
            <path
              d="M-42-108C-42-146 42-146 42-108C60-100 58-66 0-66S-60-100-42-108Z"
              fill="#a9c5df"
            />
            <ellipse cy="-86" rx="46" ry="19" fill="#d6e5f0" stroke="none" />
            <g stroke="none" fill={LINE}>
              <ellipse cx="-13" cy="-96" rx="3" ry="2.4" />
              <ellipse cx="13" cy="-96" rx="3" ry="2.4" />
            </g>
            <g stroke="none" fill={BLUSH}>
              <ellipse cx="-38" cy="-97" rx="8" ry="5" />
              <ellipse cx="38" cy="-97" rx="8" ry="5" />
            </g>
            {up && (
              <g className="arms" fill="#a9c5df">
                <ellipse cx="-54" cy="-118" rx="10" ry="16" transform="rotate(-26 -54 -118)" />
                <ellipse cx="54" cy="-118" rx="10" ry="16" transform="rotate(26 54 -118)" />
              </g>
            )}
            <HippoFace mood={mood} />
          </g>
        </g>
      </g>
    </Frame>
  )
}
