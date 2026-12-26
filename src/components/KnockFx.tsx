// 敲碗動畫：自己佔一整頁，後面什麼都不留，動作才看得清楚。
// 筷子敲下去、碗震一下、三圈漣漪散開，約 0.56 秒，之後 App 會換到配對頁。
// `prefers-reduced-motion` 時 App 根本不會掛上這個元件，直接進配對。

import { t } from '../i18n'

export default function KnockFx() {
  return (
    <main className="knockfx" role="status" aria-label={t('knock.aria')}>
      <div className="knockfx-stage" aria-hidden="true">
        <span className="knockfx-ring" />
        <span className="knockfx-ring knockfx-ring2" />
        <span className="knockfx-ring knockfx-ring3" />
        <svg
          className="knockfx-bowl"
          viewBox="0 0 120 100"
          fill="none"
          stroke="var(--line)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* 筷子 */}
          <g className="knockfx-sticks">
            <path d="M42 6 56 44" />
            <path d="M58 4 68 44" />
          </g>
          {/* 碗 */}
          <g className="knockfx-shake">
            <path d="M20 50C20 80 38 94 60 94S100 80 100 50Z" fill="var(--yellow)" />
            <ellipse cx="60" cy="50" rx="40" ry="12" fill="var(--card)" />
            <path d="M48 94h24" strokeWidth="4.5" />
          </g>
        </svg>
        <span className="knockfx-word">{t('knock.word')}</span>
      </div>
    </main>
  )
}
