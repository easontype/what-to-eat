# 商店與招募用素材

全部由 `scripts/` 以外的一次性腳本產生，來源是**真實畫面**，不是模擬圖。
重做的方式寫在最底下。這個資料夾不會被 `npm run build` 打包，也不會部署。

## screenshots/ — 真實畫面截圖（720×1278，PNG）

直接在 `360×640` 的版面上以兩倍解析度擷取，沒有加框、沒有修圖。
Google Play 的截圖規定是每邊 320–3840px、比例不超過 9:16；720×1278 合格。

| 檔案 | 畫面 |
|---|---|
| `zh-1-swipe` / `en-1-swipe` | 滑卡（主畫面） |
| `zh-2-match` / `en-2-match` | 配對成功 |
| `zh-3-accepted` / `en-3-accepted` | 今天就吃⋯⋯＋打開地圖 |
| `zh-4-taste` / `en-4-taste` | 口味報告 |
| `zh-5-history` / `en-5-history` | 紀錄 |
| `zh-6-settings` / `en-6-settings` | 設定（最上面就是中英文切換） |

示範資料是在 `http://[::1]:5173` 這個來源上重新滑出來的（和平常用的 `localhost`
不同源，所以 IndexedDB 是乾淨的，沒有動到任何既有資料）。截圖裡沒有自己打的店名。

## graphics/ — 示意圖（有文字說明）

| 檔案 | 尺寸 | 用途 |
|---|---|---|
| `zh-panel-1`〜`6`、`en-panel-1`〜`6` | 1080×1920 | 一張一個功能：編號、標題、兩句說明、底下放真實畫面。可以直接當 Play 的截圖上傳，也可以貼在招募文裡 |
| `zh-feature-graphic`、`en-feature-graphic` | 1024×500 | Play 商店的「功能圖片」，這個尺寸是 Google 規定的 |
| `zh-poster`、`en-poster` | 1200×1200 | 招募文用的方圖：三支手機＋四條重點＋一句「台灣人做的、多是中式台式料理」 |

六個 panel 的順序＝使用流程：滑卡 → 敲碗配對 → 開地圖 → 紀錄留在本機 → 口味報告 → 中英文與飲食篩選。

## icons/ — 圖示 PNG

全部從 `public/icon.svg` 用瀏覽器畫成 672×672 再縮下來，所以和 App 內的圖示是同一張。
原本的 SVG 主體偏上、下面留白太多，這裡重新抓外框置中過。

| 檔案 | 用途 |
|---|---|
| `play-icon-512.png` | Google Play 商店圖示（512×512） |
| `adaptive-foreground-432.png` | Android 自適應圖示的前景層。**刻意不透明**，底色和背景層同一個奶油色，遮成任何形狀都不會露邊。主體只佔 58%，在中央 66% 的安全區內 |
| `adaptive-background-432.png` | 自適應圖示的背景層，純色 `#fff6e6` |
| `mipmap/ic_launcher-*.png` | 傳統 launcher 圖示，mdpi 48 到 xxxhdpi 192 |

網頁版也補了 PNG：`public/icon-192.png`、`icon-512.png`、`icon-maskable-512.png`，
兩份 manifest 都已指過去。原本掛在 maskable 上的 SVG 拿掉了——它的主體佔 80%，
遮成圓形會被切到；maskable 改用留了安全區的 PNG。

## 隱私權政策公開網址

Play 要的是公開網頁，不能只有 App 內的畫面。

- 中文 <https://aibazhaocat.com/what-to-eat/privacy.html>
- 英文 <https://aibazhaocat.com/what-to-eat/privacy-en.html>

兩頁由 `scripts/make-privacy.mjs` 產生，**文字和 App 內的隱私說明共用同一份字串表**，
不會兩邊走鐘。這支排在 `npm run build` 的第一步；字串表加了新的 `privacy.*` 鍵卻沒放進
那支腳本，build 會直接失敗。日期與聯絡信箱也是從 `src/screens/Privacy.tsx` 讀出來的，
只有一份。

## 還缺什麼（上架前）

- 推上 `main` 之後確認兩個隱私權網址真的打得開，再填進 Play 商店資訊。

## 怎麼重做

1. `npm run dev`，瀏覽器開 `http://[::1]:5173/shot.html`（根目錄的 `shot.html`，只在 dev 看得到）。
   它把兩支 360×640 的畫面並排、放大兩倍，背景用洋紅方便對位。
2. 每一組畫面擷取上下兩截（`setY(0)` 與 `setY(319.5)`），再把兩截接成 720×1278。
3. 示意圖用 Pillow 疊字，字型是 app 同一套 Huninn（從 Google Fonts 下載 ttf）。
4. 圖示開 `http://[::1]:5173/shot-icon.html`（根目錄的 `shot-icon.html`，同樣只在 dev 看得到），擷取 672×672 再縮。
