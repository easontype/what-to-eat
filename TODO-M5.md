# M5：包成 Android App（規劃，尚未動工）

規定會變。開工前每一條標 ⚠️ 的都要重新點開官方頁面確認，不要照這份文件走。

## 一、選哪一種包裝：**Capacitor**

| 方案 | 怎麼運作 | 為什麼不選／為什麼選 |
|---|---|---|
| **Capacitor**（選這個） | 把 `dist/` 整包塞進 APK，App 內用本機檔案開這個網頁 | 廣告（AdMob）和買斷（Play Billing）都有現成官方外掛，是原生的，不用繞路。不依賴網域驗證。離線本來就能開 |
| TWA／Bubblewrap | App 只是個全螢幕瀏覽器，連到線上的網址 | **卡在網域驗證**：TWA 要求 `https://aibazhaocat.com/.well-known/assetlinks.json`，那是網域根目錄，由**另一個 repo**（`easontype.github.io`）服務，不是這個專案。而且 TWA 裡沒有 AdMob，只能用 AdSense；買斷要走 Digital Goods API，坑比較多 |
| 原生重寫 | — | 74 張卡、i18n、滑卡手感全部要重做。不考慮 |

連帶決定：

- **IndexedDB 資料會換家**。現在的資料存在 `https://aibazhaocat.com` 這個來源底下；Capacitor 的 App 是另一個來源（`https://localhost`），**裝了 App 不會看到網頁版的紀錄**。網頁版的「匯出備份 / 匯入備份」已經做好了，這就是搬家的路，上架說明裡要寫清楚。
- **程式碼幾乎不用改**。`base: './'` 本來就是相對路徑，塞進 APK 直接能跑。`sw.js` 在 App 裡沒用處但不會壞。

## 二、動工前缺的東西

| 缺什麼 | 現況 | 要做什麼 |
|---|---|---|
| **PNG 圖示** | **已做**：`store/icons/`（Play 512、自適應前景/背景 432、mdpi〜xxxhdpi launcher），網頁版 manifest 也補了 PNG | — |
| **功能圖片** | **已做**：`store/graphics/{zh,en}-feature-graphic.png`（1024×500） | — |
| **手機截圖** | **已做**：`store/screenshots/` 中英文各 6 張（720×1278），另有 `store/graphics/` 的 12 張加字示意圖 | — |
| **套件名稱** | **已定：`com.aibazhaocat.knockknock`**（產品負責人 2026-12-26 決定） | 上架後改不了，不要再動 |
| **簽署金鑰** | 無 | 用 Play App Signing。上傳金鑰的 keystore 和密碼**產品負責人自己保管**，不進 git（`.gitignore` 要擋 `*.keystore`、`*.jks`、`key.properties`） |
| **隱私權政策網址** | **已做**：`public/privacy.html`、`public/privacy-en.html`，由 `scripts/make-privacy.mjs` 從同一份字串表產生，已接進 `npm run build`。推上 main 後網址是 `https://aibazhaocat.com/what-to-eat/privacy.html` | 推完確認打得開 |
| **資料安全表單** | — | 照實填：資料只存在裝置上、沒有後端、不上傳。等接了 AdMob 再改成「廣告識別碼」那一項 |

## 三、步驟（不含廣告與買斷，先把能上架的版本做出來）

1. `npm i -D @capacitor/cli` → `npx cap init` → `npx cap add android`
2. `npm run build` → `npx cap sync android`
3. 產圖示與啟動畫面
4. Android Studio 開 `android/`，實機跑一次：滑卡、分享、開地圖、匯出備份、返回鍵
5. 出 AAB，上傳到**封閉測試**（closed testing）
6. 招募 12 人，連續 14 天（見下）
7. 申請正式版存取權 → 審核約 7 天內 → 正式上架
8. 上架後才開始做廣告與買斷（AdMob 要 App 已上架才給完整放送）

## 四、官方規定（2026-12-26 查，⚠️ 開工前重查）

### 新個人開發者帳號的測試門檻 ⚠️

- **2023-11-13 之後**開的**個人**帳號才受限；公司帳號和更早開的帳號不受限。
- 申請正式版存取權時，**至少 12 人**在封閉測試中，而且**前 14 天連續都在**。
- 中途退出不算。退出又加回來，14 天要**重新連續**計算。
- 測試者要**真的有在用**，不是加入就放著。
- 門檻 2024-12-11 從 20 人降到 12 人。
- 審核通常 7 天內。
- 來源：<https://support.google.com/googleplay/android-developer/answer/14151465>

### Play 抽成 ⚠️

- 台灣目前仍是舊制：**年收前 100 萬美元 15%，超過才 30%**；自動續訂訂閱一律 15%。
- 美國、英國、EEA（2026-06-30 起）和澳洲、日本（2026-09-30 起）已換成「10% ＋ 5% 帳務費」的新制，台灣還沒。
- 買斷做在哪個國家的使用者身上就看那邊的制度。個人開發者實際要抓的數字是 **15%**。
- 來源：<https://support.google.com/googleplay/android-developer/answer/112622>

### AdMob ⚠️

- **App 沒上架也能先加進 AdMob**（選「未發布」），但只會拿到 **limited ad serving**（放送受限）。
- 要完整放送，App 必須：已在 Play 上架、在 AdMob 裡連結到該商店頁、通過 AdMob 的 app readiness review。
- 收款：餘額到 **10 美元**才會寄驗證 PIN（實體信件，2–3 週，4 個月內要輸入），**100 美元**才會真的付款。
- 收款設定、身分驗證、輸入 PIN **都要產品負責人自己做**。
- 來源：<https://support.google.com/admob/answer/9989980>、<https://support.google.com/admob/answer/12835021>

## 五、招募的時間點

**不是上架後才招募，也不是現在才開始。**

- 封閉測試要先上傳一版 AAB，Play 才會給你**加入測試的連結**。
- 但那 14 天的鐘是「12 人同時在裡面」才算數。人不夠就空轉。
- 所以順序是：**先養人 → 上傳封閉測試 → 同一天讓 12 人以上一起加入 → 連續 14 天**。
- 現在就可以開始的：發網頁版的英文招募文，收回饋**順便把名單養起來**（要對方的 Gmail 才能加進測試者清單）。建議招 **15–18 人**，留掉人的餘裕。
