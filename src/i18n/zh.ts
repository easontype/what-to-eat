// 繁體中文字串表（PRD 第 19 節）。
// 這一份是「型別來源」：`en.ts` 少一個鍵、多一個鍵或參數對不上，都會在編譯期就壞掉。
// 規則：畫面裡不出現任何中文字面值，一律走 `t()`。
// 帶參數的字串寫成函式，`t('key', 參數)` 呼叫。

export const zh = {
  /* ---------- 共用 ---------- */
  'app.brand': '敲碗吧',
  'app.description': '一個人打開就滑食物交友卡，遇到想吃的就配對成功。',
  'app.loading': '載入中…',
  'app.preparing': '準備中…',
  'app.restart': '重新開始',
  'app.cardGone': '這張卡不見了。',
  'app.ok': '好了',
  'app.cancel': '算了',
  'app.close': '收起來',
  /** 標籤和內容之間的冒號 */
  'app.colon': '：',
  /** 並列名稱之間的符號 */
  'app.listSep': '、',
  /** 店名和食物之間的斜線 */
  'app.slash': '／',

  /* ---------- 底部導覽 ---------- */
  'nav.aria': '主要導覽',
  'nav.swipe': '滑卡',
  'nav.records': '紀錄',
  'nav.report': '口味',
  'nav.settings': '設定',

  /* ---------- 餐期 ---------- */
  'meal.breakfast': '早餐',
  'meal.lunch': '午餐',
  'meal.dinner': '晚餐',
  'meal.latenight': '宵夜',

  /* ---------- 角色 ---------- */
  'char.sheep': '黏黏',
  'char.hippo': '呆呆',
  'char.sheepAria': '小羊黏黏',
  'char.hippoAria': '小河馬呆呆',

  /* ---------- 滑卡 ---------- */
  'swipe.hint': '右滑可以吃，左滑今天不要，敲碗就決定',
  'swipe.emptyTitle': '一張卡都不剩',
  'swipe.emptyLead': '目前的篩選條件把所有卡片都擋掉了。',
  'swipe.emptyFix': '去改設定',
  'swipe.mealManual': '（手動）',
  'swipe.mealAria': (label: string) => `現在算${label}的卡，點一下可以改`,
  'swipe.countAria': (idx: number, total: number) => `第 ${idx} 張，共 ${total} 張`,
  'swipe.mealAsk': '想吃哪一餐？換了會重發這一輪的卡。',
  'swipe.mealAuto': '交給時間決定',
  'swipe.no': '不要',
  'swipe.knock': '敲碗',
  'swipe.yes': '可以吃',
  'swipe.noAria': '今天不要',
  'swipe.knockAria': '敲碗，就吃這個',
  'swipe.yesAria': '可以吃',
  'swipe.back': '返回上一張',

  /* ---------- 食物插圖的替代文字（給螢幕閱讀器） ---------- */
  /** 中文版每張圖都有手寫的圖說，直接用那一句 */
  'art.alt': (drawing: string) => drawing,

  /* ---------- 卡面 ---------- */
  'card.explore': '沒看過的',
  'card.stampYes': '可以吃',
  'card.stampNo': '今天不要',

  /* ---------- 敲碗動畫 ---------- */
  'knock.aria': '敲碗中',
  'knock.word': '叩！',

  /* ---------- 角色台詞 ---------- */
  'say.yes': '記下來了！',
  'say.no': '下次再聊。',
  'say.again': '好，再看一次',
  'say.swap': '好，換這個',
  'say.rescue': '嘴很挑，我懂。換呆呆來。',
  'say.finals': '剩這幾個，你挑一個',

  /* ---------- 決賽與救援 ---------- */
  'finals.title': '三強決賽',
  'finals.lead': '都想吃？挑一個就好。',
  'rescue.title': '呆呆救援',
  'rescue.lead': '嘴很挑，我懂。換呆呆來。',

  /* ---------- 配對成功 ---------- */
  'match.title': '配對成功！',
  'match.lead': (name: string) => `你和${name}今天有緣。`,
  'match.rescueTitle': '呆呆牽線',
  'match.rescueLead': '先別左滑，給牠一次機會。',
  'match.lastShop': (shop: string) => `上次吃的是「${shop}」，決定後可直接前往。`,
  'match.accept': '就吃這個',
  'match.rethink': '再想想',
  'match.swap': '換一個',
  'match.askOpen': '問問對方想不想吃',
  'match.askClose': '不問了',
  'match.shareHeading': '今天想吃這個',

  /* ---------- 收到提案 ---------- */
  'proposal.title': (name: string) => `有人想和你吃${name}`,
  'proposal.accept': '好，就吃這個',
  'proposal.own': '想想別的',
  'proposal.note': '這個連結只帶了一個食物代碼，沒有附上任何人的姓名、紀錄或偏好設定。',
  'proposal.text': (name: string) => `我想吃${name}，你想嗎？`,

  /* ---------- 下一步（開地圖） ---------- */
  'accepted.title': (name: string) => `今天就吃${name}`,
  'accepted.lead': '今天先和食物約會。',
  'accepted.askDislikes': '有什麼平常不吃的嗎？選了之後就不再出現。',
  'accepted.askShop': (name: string) => `吃哪一家？填過一次，下次配到${name}就會直接帶出。`,
  'accepted.shopPlaceholder': '例如：巷口那家麵店',
  'accepted.shopSave': '記起來',
  'accepted.shopSkip': '不用了',
  'accepted.shopNote': '店名由你自訂，只存在這台裝置，不會上傳，也不會自動查詢店家資訊。',
  'accepted.been': (shop: string) => `上次：${shop}`,
  'accepted.openShopMap': (shop: string) => `開「${shop}」的地圖`,
  'accepted.mapNote': (query: string) =>
    `以「${query}」開啟 Google 地圖搜尋。不取用你的定位，營業時間與店況請依實際店家資訊為主。`,
  'accepted.otherShop': '改找別家',
  'accepted.openMap': '打開地圖',
  'accepted.copyQuery': '複製搜尋文字',
  'accepted.shareOpen': '分享這一餐',
  'accepted.shareClose': '收起分享圖',
  'accepted.newRound': '再滑一輪',
  'accepted.shareHeading': '今天就吃這個',
  'accepted.copied': '搜尋文字已複製',
  'accepted.copyFailed': (query: string) => '無法複製，請手動輸入：' + query,

  /* ---------- 不吃設定 ---------- */
  'diet.noBeef': '不吃牛',
  'diet.noPork': '不吃豬',
  'diet.noSeafood': '不吃海鮮',
  'diet.noSpicy': '不吃辣',

  /* ---------- 紀錄 ---------- */
  'records.title': '紀錄',
  'records.empty': '還沒有紀錄。配對後按「就吃這個」，這裡就會長出來。',
  'records.sep': '・',
  'records.undone': '後來沒吃',
  'records.undoneTag': '・後來沒吃',
  'records.redo': '其實有吃',
  'records.again': '再吃一次',
  'records.note': '紀錄只存在這台裝置的這個瀏覽器，不會上傳。清除瀏覽器資料會一併消失。',

  /* ---------- 口味報告 ---------- */
  'report.title': '口味',
  'report.notReady': (count: number, need: number) =>
    `這個月按過 ${count} 次「就吃這個」，還差 ${need} 次就會長出報告。`,
  'report.notReadyNote': (min: number) => `每個月重新計算，滿 ${min} 次才開放。`,
  'report.badgeLead': '本月稱號',
  'report.mostPicked': '最常選',
  'report.kinds': '選過幾種',
  'report.kindsUnit': (n: number) => `${n} 種`,
  'report.decided': '這個月決定了',
  'report.decidedUnit': (n: number) => `${n} 次`,
  'report.times': (n: number | string) => `×${n}`,
  'report.comment': (text: string) => `「${text}」—— 呆呆`,
  'report.againWith': (name: string) => `再吃一次${name}`,
  'report.shareSection': '分享報告',
  'report.shareHeading': '口味報告',
  'report.shareLabel': '做一張報告圖',
  'report.shareFilename': (title: string) => `口味報告-${title}`,
  'report.shareText': (title: string) => `我這個月的口味稱號是「${title}」。`,
  'report.note': '只算這個月、沒標記「後來沒吃」的紀錄，同票並列。不計熱量，也不評論健康。',

  /* ---------- 口味稱號與評語（lib/report.ts） ---------- */
  'report.titleFan': (name: string) => `${name}鐵粉`,
  'report.titleOmnivore': '雜食探險家',
  'report.titleNight': '宵夜部正式成員',
  'report.titleSweet': '甜點不算正餐派',
  'report.titleCuisine': (cuisine: string) => `${cuisine}派`,
  'report.titleEasy': '隨遇而安',
  'report.commentFan': (name: string, n: number) => `你這個月和${name}配對 ${n} 次，是認真的嗎？`,
  'report.commentTie': (a: string, b: string) => `${a}和${b}同票，看來你自己也難分高下。`,
  'report.commentKinds': (n: number) => `這個月選過 ${n} 種，天天換口味。`,

  /* ---------- 10 種料理類別 ---------- */
  'cuisine.tw': '台式',
  'cuisine.cn': '中式',
  'cuisine.jp': '日式',
  'cuisine.kr': '韓式',
  'cuisine.west': '西式',
  'cuisine.sea': '東南亞',
  'cuisine.hk': '港式',
  'cuisine.breakfast': '早餐店',
  'cuisine.dessert': '甜點',
  'cuisine.other': '其他',

  /* ---------- 越滑越懂你 ---------- */
  'learn.title': '越滑越懂你',
  'learn.on': '學習中',
  'learn.off': '已關閉',
  'learn.reset': '重設學習',
  'learn.resetWarn': '重設後偏好從頭學起，用餐紀錄不受影響。',
  'learn.resetYes': '確定清除',
  'learn.top': '最近常選',
  'learn.low': '最近較少出現',
  'learn.noData': '還沒有資料，多滑幾次就會長出來',
  'learn.explainTitle': '×1.00 是什麼意思',
  'learn.explainHowLabel': '怎麼算',
  'learn.explainHow': (min: string, max: string) =>
    `每張卡從 ×1.00 起算，右滑加一點、「就吃這個」加多一點、左滑減一點。只看最近 60 天，範圍 ×${min}–×${max}。`,
  'learn.explainUseLabel': '有什麼用',
  'learn.explainUse':
    '分數高比較容易被抽到，不保證出現；低的也不會消失，每輪固定留 2 張探索卡。符合現在餐期的再乘 1.5 倍。',
  'learn.explainTuneLabel': '想調整',
  'learn.explainTune': '關掉學習就一律平等；重設學習讓分數歸零。不想看到某幾張，到「設定 → 品項」點暗。',

  /* ---------- 設定 ---------- */
  'settings.title': '設定',
  'settings.language': '語言',
  'settings.langZh': '中文',
  'settings.langEn': 'English',
  'settings.taste': '味覺設定',
  'settings.tasteNote': (live: number, total: number) => `${live}／${total} 張會出現`,
  'settings.dislikes': '平常不吃',
  'settings.dislikesNote': '只會擋掉一定含有的，像便當、火鍋、燒肉這種可以換口味的還是會出現。',
  'settings.vegTitle': '只吃素',
  'settings.vegOn': '只吃素：開著',
  'settings.vegOff': '我只吃素',
  'settings.vegNoteOn': (n: number) => `只留素食卡。目前 ${n} 張。`,
  'settings.vegNoteOff': (n: number) => `只留素食卡。現在開啟會剩 ${n} 張。`,
  'settings.items': (live: number, total: number) => `品項（${live}／${total}）`,
  'settings.itemsNoteBlue': '藍色',
  'settings.itemsNoteWhite': '白色',
  'settings.itemsNote': (blue: string, white: string) => `${blue}會出現，${white}不會。點一下切換。`,
  'settings.itemsEmpty': '全部被擋掉了，放寬一項或點亮幾張才有得選。',
  'settings.allergyWarn': '這是偏好篩選，不適合處理過敏。請直接向店家確認。',
  'settings.pocket': '口袋名單',
  'settings.pocketNote': (n: number, limit: number) => `${n}／${limit} 家`,
  'settings.pocketEmpty': '還是空的。決定吃什麼之後會問「吃哪一家」，填過一次下次就直接帶你去。',
  'settings.pocketDrop': '移掉',
  'settings.pocketDropAria': (shop: string) => `移掉 ${shop}`,
  'settings.pocketFoot': (limit: number) => `店名自己取，只存在這台裝置，不上傳。免費版 ${limit} 家，額滿先移除一家。`,
  'settings.sound': '聲音與震動',
  'settings.soundNote': (sound: string, haptics: string) => `${sound}／${haptics}`,
  'settings.soundOnShort': '音效開',
  'settings.soundOffShort': '音效關',
  'settings.hapticsOnShort': '震動開',
  'settings.hapticsOffShort': '震動關',
  'settings.soundOn': '音效：開著',
  'settings.soundOff': '音效：關著',
  'settings.hapticsOn': '震動：開著',
  'settings.hapticsOff': '震動：關著',
  'settings.soundFoot': '手機靜音時不會出聲。震動只有 Android 有，iPhone 的瀏覽器不支援。',
  'settings.data': '我的資料',
  'settings.dataNote': '全部只存在這個瀏覽器，不會上傳。清除瀏覽器資料就會消失，建議定期匯出備份。',
  'settings.degraded': ' 這個瀏覽器不允許寫入本機儲存，關掉頁面後紀錄不會保留。',
  'settings.export': '匯出備份',
  'settings.import': '匯入備份',
  'settings.wipe': '刪除全部資料',
  'settings.wipeYes': '確定刪除，無法復原',
  'settings.privacy': '隱私說明',
  'settings.privacyLink': '看隱私說明',
  'settings.foot': '不保證店家營業狀態與口味，請依實際店家情況為主。',

  /* ---------- 分享圖 ---------- */
  'share.make': '做一張分享圖',
  'share.making': '畫圖中…',
  'share.alt': (heading: string, badge: string) => `分享圖：${heading} ${badge}`,
  'share.imgNote': '1080×1350 的圖片。長按圖片可以直接存到相簿，這條路哪裡都能用。',
  'share.send': '分享或儲存圖片',
  'share.copyLink': '複製連結',
  'share.filename': (name: string) => `敲碗吧-${name}`,
  'share.noCanvas': '這個瀏覽器畫不出圖片，可以改用複製連結',
  'share.failed': '圖片做不出來，可以改用複製連結',
  'share.saved': '圖片已儲存',
  'share.cancelled': '已取消，沒有存檔',
  'share.cannot': '這裡不能分享或下載，請長按上面的圖片儲存',
  'share.copied': '已複製文字和連結',
  'share.copyFailed': '無法複製，請長按連結自行複製',
  'share.previewNote':
    '連結目前會指向你現在開著的這一頁，傳給別人只會回到同一個預覽。等正式網址或 App 好了，這裡會自動換成能給別人開的連結。',

  /* ---------- 加到主畫面 ---------- */
  'install.can': '裝到主畫面，下次打開就找得到，離線也能滑。',
  'install.cannot': '用瀏覽器開啟再加到主畫面，紀錄才不會散在兩邊。',
  'install.do': '加到主畫面',
  'install.done': '知道了',
  'install.doneAria': '知道了，不要再提示',

  /* ---------- 地圖 ---------- */
  'maps.near': (name: string) => `附近 ${name}`,

  /* ---------- Toast ---------- */
  'toast.pocketFull': (limit: number) => `口袋名單已滿 ${limit} 家，這次只記在用餐紀錄。到設定移除一家即可新增`,
  'toast.shopSaved': (shop: string) => '已記住：' + shop,
  'toast.shopDropped': (shop: string) => '已移除：' + shop,
  'toast.backupSaved': '備份已儲存',
  'toast.backupCancelled': '已取消，未存檔',
  'toast.backupFallback': '無法存檔，改用下載',
  'toast.backupDownloaded': '備份已下載',
  'toast.importFailed': (why: string) => '匯入失敗：' + why,
  'toast.imported': '匯入完成',
  'toast.learningReset': '已重設，兩個清單都清空了',
  'toast.wiped': '資料已全部刪除',
  'backup.filename': (date: string) => `敲碗吧-備份-${date}.json`,

  /* ---------- 匯入檢查 ---------- */
  'import.notJson': '這不是有效的 JSON 檔。',
  'import.badShape': '檔案格式不對。',
  'import.badSwipes': '滑動紀錄的格式不對。',
  'import.badMeals': '用餐紀錄的格式不對。',
  'import.badPocket': '口袋名單的格式不對。',
  'import.badSettings': '設定的格式不對。',
  'import.brokenSwipes': '滑動紀錄裡有壞掉的資料。',
  'import.brokenMeals': '用餐紀錄裡有壞掉的資料。',
  'import.brokenPocket': '口袋名單裡有壞掉的資料。',

  /* ---------- 隱私說明 ---------- */
  'privacy.title': '隱私說明',
  'privacy.updated': (date: string) => `最後更新：${date}`,
  'privacy.lead': '這個程式不會把你的任何資料送到伺服器，因為它根本沒有伺服器。以下是逐項說明。',
  'privacy.keepTitle': '會留下什麼，留在哪裡',
  'privacy.keep1Label': '用餐紀錄、滑卡紀錄、偏好設定、口袋名單',
  'privacy.keep1': '，全部存在這台裝置、這個瀏覽器的本機儲存（IndexedDB）裡，不會上傳，也不會同步到其他裝置。',
  'privacy.keep2Label': '清除瀏覽器資料會一併消失',
  'privacy.keep2': '，這也表示沒有任何人（包含開發者）能替你還原。建議到「設定 → 我的資料」定期匯出備份。',
  'privacy.keep3Label': '滑卡紀錄超過 60 天會自動刪除',
  'privacy.keep3': '。用餐紀錄不會自動刪，由你自己決定什麼時候清。',
  'privacy.noneTitle': '不會收集什麼',
  'privacy.none1': '不取得定位。開地圖是用「附近＋食物名稱」當關鍵字，位置是由地圖本身判斷的。',
  'privacy.none2': '不讀取通訊錄、相簿、相機、麥克風。',
  'privacy.none3': '不要求姓名、電話、電子郵件，也沒有註冊或登入。',
  'privacy.none4': '不使用 Cookie，沒有任何流量統計或分析服務，也不做跨網站追蹤。',
  'privacy.none5': '不記錄你開啟程式的時間用來分析行為，畫面上的統計都只是讀本機那幾筆紀錄算出來的。',
  'privacy.outTitle': '會連到外面的三個地方',
  'privacy.out1Label': 'Google 字型',
  'privacy.out1':
    '：畫面的字型（Huninn）從 Google Fonts 載入，這會讓 Google 取得你的 IP 位址。擋掉或離線時會改用系統內建字型，功能不受影響。',
  'privacy.out2Label': 'Google 地圖',
  'privacy.out2':
    '：按「打開地圖」會離開這個程式、跳到 Google 地圖，從那一刻起適用 Google 自己的隱私權政策。送出去的只有搜尋關鍵字。',
  'privacy.out3Label': '分享連結',
  'privacy.out3':
    '：你主動分享時，連結裡只有一個食物代碼（例如 ramen），不含姓名、紀錄、偏好或任何可以認出你的資訊。分享圖也只有食物、角色和產品名稱。',
  'privacy.shopTitle': '店名是你自己打的',
  'privacy.shop':
    '口袋名單的店名完全由你自訂，可以是招牌、代號或只有你看得懂的簡稱。程式不會上網查證這家店是否存在，也不會記錄你去過哪裡。營業時間與店況請依實際店家情況為主。',
  'privacy.allergyTitle': '不是醫療或過敏建議',
  'privacy.allergyA': '「不吃牛／豬／海鮮／辣」和「只吃素」是偏好篩選，',
  'privacy.allergyB': '不等於過敏標示',
  'privacy.allergyC':
    '，也不保證餐點符合任何飲食戒律。會過敏或有宗教飲食需求，請直接向店家確認。口味報告不計算熱量，也不評論健康、身材或飲食好壞。',
  'privacy.ageTitle': '使用年齡',
  'privacy.age': '本程式供 18 歲以上使用者使用。',
  'privacy.deleteTitle': '怎麼把資料全部刪掉',
  'privacy.delete':
    '到「設定 → 刪除全部資料」按兩段確認，或直接清除這個瀏覽器的網站資料。兩種方式都是立即、不可復原的，也不需要通知任何人。',
  'privacy.contactTitle': '有問題找誰',
  'privacy.contact': '聯絡信箱：',
  'privacy.contactNone': '聯絡信箱尚未設定，公開前會補上。',
  'privacy.changeTitle': '內容有變動的話',
  'privacy.change':
    '這份說明如果有修改，上面的「最後更新」日期會跟著改。因為不會蒐集使用者的帳號或信箱，無法主動通知，重大變動會在程式內顯示。',
  'privacy.back': '回到設定',
}

/** 字串表的型別以中文版為準（PRD 19.3） */
export type Dict = typeof zh
