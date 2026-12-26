// 敲碗動畫：筷子敲下去、碗震一下、三圈漣漪散開，約 0.56 秒。
// 蓋在畫面最上層，不擋點擊（pointer-events: none）。
// `prefers-reduced-motion` 時 App 根本不會掛上這個元件，直接進配對。

export default function KnockFx() {
  return (
    <div className="knockfx" aria-hidden="true">
      <div className="knockfx-stage">
        <span className="knockfx-ring" />
        <span className="knockfx-ring knockfx-ring2" />
        <span className="knockfx-ring knockfx-ring3" />
        <svg className="knockfx-bowl" viewBox="0 0 120 100" fill="none" stroke="#6b463f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          {/* 筷子 */}
          <g className="knockfx-sticks">
            <path d="M42 6 56 44" />
            <path d="M58 4 68 44" />
          </g>
          {/* 碗 */}
          <g className="knockfx-shake">
            <path d="M20 50C20 80 38 94 60 94S100 80 100 50Z" fill="#f8d98a" />
            <ellipse cx="60" cy="50" rx="40" ry="12" fill="#ffeadb" />
            <path d="M48 94h24" strokeWidth="4.5" />
          </g>
        </svg>
        <span className="knockfx-word">叩！</span>
      </div>
    </div>
  )
}
