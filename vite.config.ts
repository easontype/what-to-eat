import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: './' → 打包後也能用 file:// 直接開，或放到任何子路徑
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    // 讓 CSS 和 JS 各只有一個檔，方便合併成單一 HTML
    cssCodeSplit: false,
    assetsInlineLimit: 1024 * 1024,
  },
})
