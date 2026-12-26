// 可展開收起的設定欄。標題整條都能按，鍵盤也能操作。

import { useState, type ReactNode } from 'react'

export default function Fold({
  title,
  note,
  defaultOpen = false,
  children,
}: {
  title: string
  /** 收起來的時候也看得到的一行摘要 */
  note?: string
  defaultOpen?: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section className={'fold' + (open ? ' fold-open' : '')}>
      <h2 className="fold-head">
        <button className="fold-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="fold-title">{title}</span>
          {note && <span className="fold-note">{note}</span>}
          <svg viewBox="0 0 24 24" className="icon fold-arrow" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </h2>
      {open && <div className="fold-body">{children}</div>}
    </section>
  )
}
