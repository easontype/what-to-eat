import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// 離線（PRD 第 11 節）。註冊失敗很正常——例如用 file:// 打開、
// 或在 Artifact 那種內嵌環境裡——失敗就當作沒有離線功能，其餘照常。
// isSecureContext：https 和 localhost 都算，file:// 和一般 http 不算
if ('serviceWorker' in navigator && isSecureContext) {
  addEventListener('load', () => {
    navigator.serviceWorker.register(new URL('sw.js', location.href)).catch(() => {
      /* 沒有離線就沒有離線，不影響使用 */
    })
  })
}
