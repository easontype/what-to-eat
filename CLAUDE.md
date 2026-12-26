# 敲碗吧

正式名稱 2026-12-26 由「今天吃什麼」改為「敲碗吧」（原名已有同名產品）。
幫今晚的肚子配對。一個人打開就滑食物交友卡，右滑可以吃、左滑今天不要、敲碗立刻決定。
規格來源：`docs/PRD-今天吃什麼.md`（從 Downloads 複製過來的版本 1.2）。

## 指令

```bash
npm install        # 第一次
npm run dev        # 開發，http://localhost:5173
npm run dev -- --host   # 同一個 Wi-Fi 的手機也能開
# 檢查 360px：npm run dev 之後開 http://localhost:5173/dev-frame.html
# （dev-frame.html 在專案根目錄，不在 public/，所以不會被打包上線）
npm run build      # 打包到 dist/
npm run preview    # 預覽打包後的結果
npx tsc -b         # 只做型別檢查
npx vitest run     # 跑測試（選牌、權重、日期、儲存）
node scripts/make-single-file.mjs   # 打包成 single.html（可離線、可傳手機）
node scripts/make-artifact.mjs      # 打包成 artifact.html（發佈成私人連結）
```

## 規則

- 繁體中文、白話溝通。技術問題自己決定；只有牽涉花費、帳號、隱私或產品方向才問產品負責人。
- 依 PRD 第 14 節的里程碑開發，**每個里程碑結束都要停下來**，提供可操作畫面、測試結果和他要親手試的步驟。
- 不得代替產品負責人註冊帳號、輸入密碼、付款、同意條款或送審。
- 密鑰只放環境變數，不寫進程式、不提交、不顯示在對話中。
- 測試沒通過就直說，不可宣稱完成。
- 需求衝突時的優先順序：隱私與資料正確 > 流程能走完 > 可愛程度 > 其他功能。
- 自己做的決定寫進 `DECISIONS.md`。
- 有 git（純本機，無遠端）。每做完一段就 commit 一次，訊息用中文寫做了什麼。

## 下一步

**接手請先讀 `TODO-M3.md`**（M3 範圍）。`TODO-M2.md` 留著當紀錄，M2 已驗收通過。
變現方向與 PRD 第 13 節不同，以 `DECISIONS.md` 為準。

## 目前進度

- **M0 完成**：角色元件（黏黏、呆呆，7 種表情）、6 張食物卡、左右滑、敲碗、返回、決賽、救援、配對畫面。
- **M1 完成**：36 張卡與 36 張圖、不吃設定、偏好學習（PRD 7.2）、選牌規則（7.1）、決賽與換一個（7.3）、紀錄、地圖、IndexedDB、匯出匯入、底部導覽。32 項測試。
- M1 真機測試完成，回報 3 個待修問題（素食選項不直觀、重設學習沒反應、重設要加確認），見 `TODO-M2.md`。
- **M2 A 段完成**：素食改「只吃素」獨立區塊、重設學習改用 `learningResetAt` 時間戳、重設加兩段式確認。37 項測試。
- **M2 B1 完成**：口袋名單。店名使用者自己打，存在本機 `pocket`，免費版 5 家，滿了不擠掉舊的。48 項測試。
- **M2 B2、B3 完成**：底部 50px 廣告位（只佔位置）、1080×1350 分享圖（前端 canvas）、`#/eat/<代碼>` 提案連結（白名單驗證）、口味報告（第四個分頁）。66 項測試。
- M2 剩下：PWA、隱私說明（產品負責人指定暫緩）。
- **M3 進行中**：食物卡 36 → **62 張**（素食 8、早餐 16、宵夜 20）、每張 **3 句自介輪替**、
  設定頁改成可展開的「味覺設定」「口袋名單」、兩份卡片清單合併成一排「品項」（藍＝會出現／白＝不會出現）、
  「越滑越懂你」搬到口味頁並加白話解釋、標題列可以**手動切餐期**。
  架構整改：一輪的狀態機抽成 `lib/round.ts` 純函式，七個畫面抽成 `screens/`。**119 項測試**。
- **上線前三項完成**：開發頁已從正式版移除（打包後搜不到）、隱私說明 `#/privacy`、
  PWA（manifest + 自寫 service worker，實測關掉伺服器仍可開啟與記錄）。121 項測試。
- **上線前補卡完成**：62 張卡，每一類都 ≥3 張（韓式 4、東南亞 4）。客服信箱已填 `chengailab1120@gmail.com`。
- **敲碗動畫與音效完成**：敲碗 0.56 秒動畫（筷子敲兩下、碗凹、漣漪、叩！），六種 Web Audio 合成音效＋震動，設定頁可分開關。129 項測試。
- **新增「早餐店」類別、補到 74 張完成**：10 種類別，每一類都 ≥6 張（台式 14、日式 10、西式 8，其餘各 6）。
  早餐卡（蛋餅、鐵板麵、碳烤吐司、清粥小菜、豆漿油條、燒餅夾蛋）從台式／中式搬進「早餐店」，台式 18→14 不再一枝獨秀。
  新增 12 張：泡菜鍋、韓式烤肉、叻沙、印尼炒飯、菠蘿油、乾炒牛河、鬆餅、鯛魚燒、紅豆湯、麵包店、微波調理包、沙威瑪。
- **上線前還缺，五項全部要產品負責人出手**：公開網址（卡著上架／廣告／真機測試）、角色名稱查重、
  真機與多瀏覽器測試（LINE 內建瀏覽器／Android Chrome／iPhone Safari／360px／大字體／關閉動畫）、
  20 人使用兩週、45 秒上手實測。程式面 PRD 第 15 節 12 項必測情境有 11 項有自動測試。
- **公開網址完成（2026-12-26）**：<https://aibazhaocat.com/what-to-eat/>
  repo `easontype/what-to-eat`（公開），Pages 來源是 `gh-pages` 分支。
  重新部署：`npm run build` 後把 `dist` 推到 `gh-pages`（見 `scripts/` 旁的 `deploy.yml`）。
  `.github/workflows/deploy.yml` 已寫好但**還沒推上去**，gh 的 token 缺 `workflow` 權限；
  產品負責人執行 `gh auth refresh -s workflow` 後即可推，之後推 main 就自動部署。
- 原本「公開網址暫緩」已解除。
- **不吃設定改成只擋「一定含有」（2026-12-26）**：`contains` 語意改掉，34 張可換口味／自己夾／配料自選的卡片不再被擋
  （便當、火鍋、燒肉、丼飯、鐵板燒…）。只剩牛 3、豬 10、海鮮 5、辣 7 張會被篩掉。設定頁加了一句說明。131 項測試。
- **英文版已寫進 PRD 第 19 節（M4），程式還沒動**：兩種語言 `zh-TW`／`en`、字串表 `src/i18n/`、
  `mapQuery` 分中英、食物名用意譯不用拼音、`id` 不隨語言變。要到國外社群找測試者才做。網頁廣告要 AdSense、需本人申請且先有公開網址，所以廣告位只預留空間不接。

## 檔案地圖

| 路徑 | 內容 |
|---|---|
| `src/characters/Characters.tsx` | 黏黏、呆呆。形狀沿用 `character-reference.html`，原點在兩腳中央地面，基準高度 140 單位 |
| `src/characters/characters.css` | 呼吸 2.6s、眨眼 4s、跳躍 0.55s；尊重 `prefers-reduced-motion` |
| `src/foods/FoodArt.tsx` | 74 張食物 SVG，共用碗／盤／盒／袋／杯底座 |
| `src/data/foods.ts` | 食物卡資料（名稱、自介、標籤、地圖搜尋詞） |
| `src/App.tsx` | 狀態、路由、版面。畫面在 `screens/`，一輪的規則在 `lib/round.ts` |
| `src/lib/round.ts` | 一輪的狀態機（5.2、7.3）。純函式，不碰畫面，所以測得到 |
| `src/lib/intro.ts` | 三句自介輪替（PRD 17） |
| `src/lib/sfx.ts` | 六種音效＋震動。全部 Web Audio 當場合成，沒有音檔 |
| `src/components/KnockFx.tsx` | 敲碗動畫覆蓋層（CSS 在 `App.css` 最下面） |
| `src/screens/Swipe.tsx`、`Match.tsx`、`Accepted.tsx`、`Finals.tsx`、`Proposal.tsx` | 五個主要畫面 |
| `src/components/Cards.tsx` | 卡片、滑卡手勢、飛出動畫、圖示 |
| `src/lib/select.ts` | 選牌（7.1）、個人權重（7.2）、決賽（7.3）。不碰畫面也不碰儲存，方便測試 |
| `src/lib/storage.ts` | IndexedDB、資料升級、匯出匯入 |
| `src/lib/date.ts` | 台灣時間的日期與餐期 |
| `src/lib/maps.ts` | Google Maps URLs |
| `src/lib/report.ts` | 口味報告（7.4）：本月統計、稱號、呆呆評語。純計算，可測試 |
| `src/lib/share.ts` | 提案連結：`#/eat/<代碼>` 的白名單解析與組連結。純字串，可測試 |
| `src/lib/shareimg.ts` | 1080×1350 分享圖：把畫面上的 SVG 序列化後畫到 canvas |
| `src/components/SharePanel.tsx`、`ShareArt.tsx` | 分享區塊與畫在畫面外的圖片素材 |
| `src/screens/Report.tsx` | 口味報告畫面，底下收著「越滑越懂你」 |
| `src/lib/*.test.ts` | 測試：`select`（選牌、權重、儲存、分享、報告）、`round`（一輪的結局）、`intro` |
| `src/components/Fold.tsx` | 可展開收起的設定欄 |
| `src/screens/Records.tsx`、`SettingsScreen.tsx` | 紀錄頁、設定頁（味覺設定／口袋名單兩個設定欄） |
| `src/screens/DevCharacters.tsx` | `#/dev/characters` 對照頁，正式版不公開 |
| `dev-frame.html`（專案根目錄） | 用 360 / 390 兩個框檢查手機寬度。只有 `npm run dev` 看得到，不會進 `dist/` |
| `public/manifest.webmanifest`、`public/sw.js`、`public/icon.svg` | PWA：安裝資訊、離線快取、圖示 |
| `src/screens/Privacy.tsx` | 隱私說明，網址 `#/privacy` |

開發用網址（**只在 `npm run dev` 有效**，正式打包會被整段移除）：
`#/dev/characters` 角色對照頁、`#/dev/ad` 把預留的廣告位畫出外框。

## 不要做

登入、資料庫、兩人同步、PRD 附錄 A、付費 API、餐廳資料。
