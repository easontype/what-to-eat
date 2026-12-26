// 食物交友卡。M0–M2 共 36 張，M3 補到 58 張，上線前補到 62 張，之後新增「早餐店」類別並補到 75 張（每一類至少 6 張）。
// 自介最多 18 字；不寫年齡、性別、身材、外貌或性暗示，也不攻擊任何飲食或族群。
// `contains` 是「這道菜一定含有」的食材，只用於不吃設定的篩選，不是過敏判定。
// 可以換口味、自己夾、配料自選的卡片（便當、火鍋、燒肉、丼飯、鐵板燒、自助餐…）一律留空，
// 因為把它們排掉會讓不吃牛／豬的人少滑到一堆其實點得到的東西（真機回報）。

export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'latenight'
export type Contains = 'beef' | 'pork' | 'seafood' | 'spicy'
export type Cuisine = '台式' | '中式' | '日式' | '韓式' | '西式' | '東南亞' | '港式' | '早餐店' | '甜點' | '其他'

export type Food = {
  id: string
  name: string
  /** 三句自介輪替（PRD 第 17 節），每句最多 18 字 */
  intros: [string, string, string]
  tags: [string, string]
  /** 開地圖用的搜尋詞 */
  mapQuery: string
  meals: Meal[]
  contains: Contains[]
  cuisine: Cuisine
  sweet: boolean
  /** 只有真正的素食選項才是 true（PRD 6.5） */
  vegetarian?: boolean
}

export const FOODS: Food[] = [
  { id: 'ramen', name: '拉麵', intros: ['外表濃烈，其實很暖。', '湯底熬很久，急不得。', '吃完會想安靜一下。'], tags: ['熱呼呼', '重口味'], mapQuery: '拉麵', meals: ['lunch', 'dinner', 'latenight'], contains: ['pork'], cuisine: '日式', sweet: false },
  { id: 'beefnoodle', name: '牛肉麵', intros: ['個性濃厚，不適合白襯衫。', '一碗就夠，不用再加。', '天冷的時候特別想。'], tags: ['暖胃', '重口味'], mapQuery: '牛肉麵', meals: ['lunch', 'dinner'], contains: ['beef'], cuisine: '台式', sweet: false },
  { id: 'drynoodle', name: '乾麵', intros: ['不囉嗦，拌一拌就上場。', '醬要先拌開才算數。', '配一碗湯最剛好。'], tags: ['很快', '不挑時間'], mapQuery: '乾麵', meals: ['breakfast', 'lunch', 'dinner'], contains: [], cuisine: '台式', sweet: false },
  { id: 'dumpling', name: '水餃', intros: ['一顆一顆，慢慢也很好。', '十顆還二十顆，你說。', '沾醬每個人都有主張。'], tags: ['耐吃', '份量自己配'], mapQuery: '水餃', meals: ['lunch', 'dinner'], contains: ['pork'], cuisine: '中式', sweet: false },
  { id: 'potsticker', name: '鍋貼', intros: ['底要脆，這點不讓步。', '一排煎好，整間都香。', '剛起鍋的時候最帥。'], tags: ['酥脆', '香'], mapQuery: '鍋貼', meals: ['lunch', 'dinner'], contains: ['pork'], cuisine: '中式', sweet: false },
  { id: 'xiaolongbao', name: '小籠包', intros: ['外表秀氣，裡面有湯。', '先咬一小口，別急。', '一籠剛好，兩籠也行。'], tags: ['細緻', '小心燙'], mapQuery: '小籠包', meals: ['lunch', 'dinner'], contains: ['pork'], cuisine: '中式', sweet: false },
  { id: 'luroufan', name: '滷肉飯', intros: ['便宜又下飯，沒在客氣。', '小碗也能很有存在感。', '配一顆滷蛋才完整。'], tags: ['古早味', '下飯'], mapQuery: '滷肉飯', meals: ['lunch', 'dinner', 'latenight'], contains: ['pork'], cuisine: '台式', sweet: false },
  { id: 'bento', name: '便當', intros: ['話不多，什麼都替你準備好。', '打開之前永遠是驚喜。', '三格四格都替你想好。'], tags: ['務實', '很快'], mapQuery: '便當', meals: ['lunch', 'dinner'], contains: [], cuisine: '台式', sweet: false },
  { id: 'curry', name: '咖哩飯', intros: ['慢慢煮過，味道才進去。', '醬汁要淹過白飯才對。', '隔夜的更有味道。'], tags: ['濃郁', '暖'], mapQuery: '咖哩飯', meals: ['lunch', 'dinner'], contains: [], cuisine: '日式', sweet: false },
  { id: 'donburi', name: '丼飯', intros: ['一碗就有主角和配角。', '不用配菜也成立。', '一口飯一口料最順。'], tags: ['省事', '滿足'], mapQuery: '丼飯', meals: ['lunch', 'dinner'], contains: [], cuisine: '日式', sweet: false },
  { id: 'sushi', name: '壽司', intros: ['看起來冷冷的，其實很細心。', '一貫一貫，慢慢來。', '不說話也很好相處。'], tags: ['清爽', '一口一個'], mapQuery: '壽司', meals: ['lunch', 'dinner'], contains: ['seafood'], cuisine: '日式', sweet: false },
  { id: 'sashimi', name: '生魚片', intros: ['不加工，直接見面。', '新鮮與否，一入口就知。', '不需要任何裝飾。'], tags: ['鮮', '清爽'], mapQuery: '生魚片', meals: ['lunch', 'dinner'], contains: ['seafood'], cuisine: '日式', sweet: false },
  { id: 'hotpot', name: '火鍋', intros: ['慢熱，但會越煮越有感情。', '要坐下來才吃得完。', '湯會越喝越有層次。'], tags: ['適合久聊', '熱呼呼'], mapQuery: '火鍋', meals: ['dinner'], contains: [], cuisine: '台式', sweet: false },
  { id: 'guoshao', name: '鍋燒麵', intros: ['一個人的小火鍋。', '一個人也能吃得完整。', '料不多但剛剛好。'], tags: ['暖胃', '一人份'], mapQuery: '鍋燒麵', meals: ['lunch', 'dinner'], contains: ['seafood'], cuisine: '台式', sweet: false },
  { id: 'yakiniku', name: '燒肉', intros: ['需要有人陪，也需要抽風機。', '烤多久你自己決定。', '衣服味道是附贈的。'], tags: ['聚餐', '香'], mapQuery: '燒肉', meals: ['dinner'], contains: [], cuisine: '日式', sweet: false },
  { id: 'teppanyaki', name: '鐵板燒', intros: ['當場表演，當場吃完。', '坐第一排最有誠意。', '鐵板聲就是開場白。'], tags: ['現做', '熱鬧'], mapQuery: '鐵板燒', meals: ['lunch', 'dinner'], contains: [], cuisine: '日式', sweet: false },
  { id: 'saltycrispy', name: '鹽酥雞', intros: ['深夜比較活躍，請先開窗。', '九層塔不能少。', '一包不夠，兩包太多。'], tags: ['罪惡感', '香'], mapQuery: '鹽酥雞', meals: ['dinner', 'latenight'], contains: [], cuisine: '台式', sweet: false },
  { id: 'friedchicken', name: '炸雞', intros: ['外面酥，裡面還在冒汁。', '趁熱才對得起它。', '一塊接一塊，很正常。'], tags: ['酥脆', '療癒'], mapQuery: '炸雞', meals: ['lunch', 'dinner', 'latenight'], contains: [], cuisine: '西式', sweet: false },
  { id: 'burger', name: '漢堡', intros: ['講話很大聲，兩手才抓得住。', '第一口最難喬角度。', '醬流下來也是一部分。'], tags: ['份量感', '療癒'], mapQuery: '漢堡', meals: ['breakfast', 'lunch', 'dinner'], contains: [], cuisine: '西式', sweet: false },
  { id: 'pizza', name: '披薩', intros: ['人多的時候最開心。', '切幾片不用先討論。', '冷掉也還是有人愛。'], tags: ['好分享', '起司'], mapQuery: '披薩', meals: ['dinner', 'latenight'], contains: [], cuisine: '西式', sweet: false },
  { id: 'pasta', name: '義大利麵', intros: ['醬料決定今天的心情。', '紅醬白醬青醬，你挑。', '轉叉子那一下最療癒。'], tags: ['選擇多', '好拍'], mapQuery: '義大利麵', meals: ['lunch', 'dinner'], contains: [], cuisine: '西式', sweet: false },
  { id: 'steak', name: '牛排', intros: ['想對自己好一點的日子。', '幾分熟是個人選擇。', '慢慢切，不用趕。'], tags: ['有儀式感', '紮實'], mapQuery: '牛排', meals: ['dinner'], contains: ['beef'], cuisine: '西式', sweet: false },
  { id: 'brunch', name: '早午餐', intros: ['睡晚了也不會被唸。', '時間在這裡會變慢。', '一餐抵兩餐的理直氣壯。'], tags: ['悠閒', '好拍'], mapQuery: '早午餐', meals: ['breakfast', 'lunch'], contains: [], cuisine: '西式', sweet: false },
  { id: 'sandwich', name: '三明治', intros: ['邊走邊吃也不會翻臉。', '用一隻手就搞定。', '層層疊疊，各司其職。'], tags: ['方便', '輕'], mapQuery: '三明治', meals: ['breakfast', 'lunch'], contains: [], cuisine: '西式', sweet: false },
  { id: 'salad', name: '沙拉', intros: ['說好只當朋友，偶爾認真。', '醬放旁邊比較安心。', '顏色多就賞心悅目。'], tags: ['清爽', '輕負擔'], mapQuery: '沙拉', meals: ['lunch', 'dinner'], contains: [], cuisine: '西式', sweet: false },
  { id: 'bibimbap', name: '韓式拌飯', intros: ['全部拌在一起才算數。', '沒拌開等於還沒開始。', '石鍋底那層最搶手。'], tags: ['要拌開', '夠味'], mapQuery: '韓式拌飯', meals: ['lunch', 'dinner'], contains: ['spicy'], cuisine: '韓式', sweet: false },
  { id: 'koreanchicken', name: '韓式炸雞', intros: ['甜辣交替，很難只吃一塊。', '醬料裹得很徹底。', '一口接一口停不下。'], tags: ['甜辣', '配氣泡'], mapQuery: '韓式炸雞', meals: ['dinner', 'latenight'], contains: [], cuisine: '韓式', sweet: false },
  { id: 'thai', name: '泰式料理', intros: ['酸辣醒腦，吃完有精神。', '香料一層一層上來。', '冒汗了才算到位。'], tags: ['酸辣', '開胃'], mapQuery: '泰式料理', meals: ['lunch', 'dinner'], contains: [], cuisine: '東南亞', sweet: false },
  { id: 'pho', name: '越南河粉', intros: ['湯很清，後勁卻很長。', '先喝一口湯再說。', '加九層塔是基本款。'], tags: ['清爽', '暖胃'], mapQuery: '越南河粉', meals: ['lunch', 'dinner'], contains: [], cuisine: '東南亞', sweet: false },
  { id: 'armystew', name: '部隊鍋', intros: ['什麼都丟得進去。', '煮到後面才是精華。', '泡麵要最後再下。'], tags: ['熱呼呼', '夠辣'], mapQuery: '部隊鍋', meals: ['dinner', 'latenight'], contains: ['pork', 'spicy'], cuisine: '韓式', sweet: false },
  { id: 'tteokbokki', name: '辣炒年糕', intros: ['黏黏甜甜，辣得剛好。', '越嚼越起勁。', '醬要裹滿才算數。'], tags: ['甜辣', '有嚼勁'], mapQuery: '辣炒年糕', meals: ['lunch', 'dinner', 'latenight'], contains: ['spicy'], cuisine: '韓式', sweet: false },
  { id: 'hainanchicken', name: '海南雞飯', intros: ['看起來樸素，飯很講究。', '三種沾醬各有主張。', '雞皮滑嫩是重點。'], tags: ['清爽', '飯很香'], mapQuery: '海南雞飯', meals: ['lunch', 'dinner'], contains: [], cuisine: '東南亞', sweet: false },
  { id: 'padkrapow', name: '打拋豬飯', intros: ['一盤就夠，配顆蛋更好。', '九層塔的香最明顯。', '辣得很直接。'], tags: ['下飯', '夠辣'], mapQuery: '打拋豬飯', meals: ['lunch', 'dinner', 'latenight'], contains: ['pork', 'spicy'], cuisine: '東南亞', sweet: false },
  { id: 'dimsum', name: '港式飲茶', intros: ['一籠一籠，點到忘記。', '一桌人才點得過癮。', '推車來了就是戰場。'], tags: ['好分享', '熱鬧'], mapQuery: '港式飲茶', meals: ['breakfast', 'lunch'], contains: [], cuisine: '港式', sweet: false },
  { id: 'rechao', name: '熱炒', intros: ['配一手啤酒剛剛好。', '菜上得快，話也多。', '熱熱鬧鬧才有味道。'], tags: ['熱鬧', '下酒'], mapQuery: '熱炒', meals: ['dinner', 'latenight'], contains: [], cuisine: '台式', sweet: false },
  { id: 'luwei', name: '滷味', intros: ['自己挑，挑到天荒地老。', '夾什麼完全看心情。', '要不要辣是大哉問。'], tags: ['選擇多', '熱呼呼'], mapQuery: '滷味', meals: ['dinner', 'latenight'], contains: [], cuisine: '台式', sweet: false },
  { id: 'congee', name: '鹹粥', intros: ['不舒服的時候最想它。', '一口一口慢慢回神。', '溫度剛好的時候最好。'], tags: ['溫和', '好入口'], mapQuery: '鹹粥', meals: ['breakfast', 'latenight'], contains: [], cuisine: '台式', sweet: false },
  { id: 'veggie', name: '素食自助餐', intros: ['夾多少算多少，很公平。', '種類多到有點難選。', '顏色看起來就舒服。'], tags: ['清爽', '自己決定'], mapQuery: '素食自助餐', meals: ['lunch', 'dinner'], contains: [], cuisine: '台式', sweet: false, vegetarian: true },
  { id: 'dessert', name: '甜點', intros: ['不負責正餐，只負責快樂。', '飯後那一格永遠留著。', '一個人吃也很合理。'], tags: ['甜', '沒有理由'], mapQuery: '甜點', meals: ['lunch', 'dinner', 'latenight'], contains: [], cuisine: '甜點', sweet: true },
  { id: 'convenience', name: '便利商店', intros: ['永遠都在，永遠不挑你。', '半夜也不會讓你失望。', '選擇多到會站很久。'], tags: ['隨時', '不用等'], mapQuery: '便利商店', meals: ['breakfast', 'lunch', 'dinner', 'latenight'], contains: [], cuisine: '其他', sweet: false },
  { id: 'vegbento', name: '蔬食便當', intros: ['不吃肉也能吃得很飽。', '一格一格都是菜。', '吃完不會太撐。'], tags: ['清爽', '份量夠'], mapQuery: '蔬食便當', meals: ['lunch', 'dinner'], contains: [], cuisine: '台式', sweet: false, vegetarian: true },
  { id: 'vegnoodle', name: '素麵線', intros: ['細細軟軟，很好入口。', '燙口的時候最好吃。', '加一點香菜更對味。'], tags: ['溫和', '好入口'], mapQuery: '素麵線', meals: ['breakfast', 'lunch', 'dinner', 'latenight'], contains: [], cuisine: '台式', sweet: false, vegetarian: true },
  { id: 'vegcurry', name: '蔬食咖哩', intros: ['香料夠味，沒有肉也行。', '蔬菜燉到軟才夠味。', '配白飯怎麼吃都行。'], tags: ['濃郁', '暖'], mapQuery: '蔬食咖哩', meals: ['lunch', 'dinner'], contains: [], cuisine: '日式', sweet: false, vegetarian: true },
  { id: 'vegpotsticker', name: '素食鍋貼', intros: ['底一樣要脆，不讓步。', '餡料清爽但不單調。', '一口一個剛剛好。'], tags: ['酥脆', '香'], mapQuery: '素食鍋貼', meals: ['lunch', 'dinner'], contains: [], cuisine: '中式', sweet: false, vegetarian: true },
  { id: 'soymilk', name: '豆漿油條', intros: ['一甜一鹹，早上的經典。', '冷的熱的各有擁護者。', '油條要泡多久看你。'], tags: ['早餐', '暖胃'], mapQuery: '豆漿油條', meals: ['breakfast'], contains: [], cuisine: '早餐店', sweet: false, vegetarian: true },
  { id: 'douhua', name: '豆花', intros: ['軟綿綿，配料自己挑。', '配料加到滿也不過分。', '冬天熱的也很好。'], tags: ['甜', '選擇多'], mapQuery: '豆花', meals: ['lunch', 'dinner', 'latenight'], contains: [], cuisine: '甜點', sweet: true, vegetarian: true },
  { id: 'shavedice', name: '剉冰', intros: ['熱的時候最想它。', '最上面那一口最珍貴。', '要快一點，它會融。'], tags: ['消暑', '甜'], mapQuery: '剉冰', meals: ['lunch', 'dinner', 'latenight'], contains: [], cuisine: '甜點', sweet: true, vegetarian: true },
  { id: 'danbing', name: '蛋餅', intros: ['捲起來，邊走邊吃。', '加蛋加起司都可以。', '醬油膏是靈魂。'], tags: ['很快', '療癒'], mapQuery: '蛋餅', meals: ['breakfast'], contains: [], cuisine: '早餐店', sweet: false },
  { id: 'tiebanmian', name: '鐵板麵', intros: ['黑胡椒醬是靈魂。', '鐵板上滋滋作響。', '配蛋配玉米都行。'], tags: ['重口味', '份量感'], mapQuery: '鐵板麵', meals: ['breakfast', 'lunch'], contains: [], cuisine: '早餐店', sweet: false },
  { id: 'turnipcake', name: '蘿蔔糕', intros: ['煎到兩面金黃才算數。', '外酥內軟才合格。', '沾醬油膏最對味。'], tags: ['酥脆', '古早味'], mapQuery: '蘿蔔糕', meals: ['breakfast', 'lunch'], contains: [], cuisine: '港式', sweet: false },
  { id: 'roastmeat', name: '燒臘飯', intros: ['油亮亮，配飯剛剛好。', '皮脆是基本要求。', '淋一點醬汁更下飯。'], tags: ['下飯', '香'], mapQuery: '燒臘飯', meals: ['lunch', 'dinner'], contains: [], cuisine: '港式', sweet: false },
  { id: 'wonton', name: '雲吞麵', intros: ['湯清麵細，餡很實在。', '湯是重點，別浪費。', '餛飩要現包才好。'], tags: ['清爽', '暖胃'], mapQuery: '雲吞麵', meals: ['lunch', 'dinner', 'latenight'], contains: ['pork', 'seafood'], cuisine: '港式', sweet: false },
  { id: 'buffet', name: '自助餐', intros: ['夾多少算多少，很自由。', '夾完才知道拿太多。', '每天都能不一樣。'], tags: ['選擇多', '自己決定'], mapQuery: '自助餐', meals: ['lunch', 'dinner'], contains: [], cuisine: '其他', sweet: false },
  { id: 'shaobing', name: '燒餅夾蛋', intros: ['酥脆外皮，一咬就掉屑。', '層次多到會掉滿桌。', '配一杯豆漿最順。'], tags: ['酥脆', '早餐'], mapQuery: '燒餅夾蛋', meals: ['breakfast'], contains: [], cuisine: '早餐店', sweet: false },
  { id: 'baozi', name: '包子饅頭', intros: ['熱騰騰，拿了就走。', '拿在手上暖暖的。', '一顆墊胃剛剛好。'], tags: ['很快', '暖胃'], mapQuery: '包子饅頭', meals: ['breakfast'], contains: [], cuisine: '中式', sweet: false },
  { id: 'toast', name: '碳烤吐司', intros: ['邊緣要有一點焦才對。', '夾什麼都不會出錯。', '切對角比較好拿。'], tags: ['香', '邊走邊吃'], mapQuery: '碳烤吐司', meals: ['breakfast'], contains: [], cuisine: '早餐店', sweet: false },
  { id: 'congeeset', name: '清粥小菜', intros: ['胃不舒服時的老朋友。', '小菜配一兩樣就好。', '慢慢吃，不用趕時間。'], tags: ['溫和', '清爽'], mapQuery: '清粥小菜', meals: ['breakfast', 'dinner'], contains: [], cuisine: '早餐店', sweet: false },
  { id: 'oden', name: '關東煮', intros: ['在熱湯裡慢慢等你。', '湯頭是等出來的。', '黑輪和蘿蔔先拿。'], tags: ['熱呼呼', '選擇多'], mapQuery: '關東煮', meals: ['lunch', 'dinner', 'latenight'], contains: [], cuisine: '日式', sweet: false },
  { id: 'skewer', name: '串燒', intros: ['一支一支，停不下來。', '烤到微焦最剛好。', '撒點胡椒就夠了。'], tags: ['香', '下酒'], mapQuery: '串燒', meals: ['dinner', 'latenight'], contains: [], cuisine: '日式', sweet: false },
  { id: 'malatang', name: '麻辣燙', intros: ['自己夾，辣度自己扛。', '自己夾的最清楚份量。', '湯別喝太多。'], tags: ['麻辣', '自己夾'], mapQuery: '麻辣燙', meals: ['lunch', 'dinner', 'latenight'], contains: ['spicy'], cuisine: '中式', sweet: false },
  { id: 'instantnoodle', name: '泡麵', intros: ['三分鐘，不問任何問題。', '水線那條線有人遵守。', '半夜最誠實的選擇。'], tags: ['隨時', '不用等'], mapQuery: '泡麵', meals: ['latenight'], contains: [], cuisine: '其他', sweet: false },
  { id: 'sausage', name: '大腸包小腸', intros: ['夜市限定，兩種一起上。', '要加酸菜還是蒜頭。', '一支就很有份量。'], tags: ['香', '夜市'], mapQuery: '大腸包小腸', meals: ['dinner', 'latenight'], contains: ['pork'], cuisine: '台式', sweet: false },
  { id: 'kimchistew', name: '泡菜鍋', intros: ['酸辣開胃，越煮越夠味。', '豆腐和五花肉是基本班底。', '配白飯一碗就見底。'], tags: ['夠辣', '熱呼呼'], mapQuery: '泡菜鍋', meals: ['lunch', 'dinner', 'latenight'], contains: ['pork', 'spicy'], cuisine: '韓式', sweet: false },
  { id: 'koreanbbq', name: '韓式烤肉', intros: ['烤好用生菜包起來。', '泡菜一起烤更香。', '小菜可以一直續。'], tags: ['聚餐', '香'], mapQuery: '韓式烤肉', meals: ['dinner'], contains: [], cuisine: '韓式', sweet: false },
  { id: 'laksa', name: '叻沙', intros: ['椰香加辣，後勁很長。', '湯頭濃到會黏嘴唇。', '米粉要吸飽湯才行。'], tags: ['濃郁', '夠辣'], mapQuery: '叻沙', meals: ['lunch', 'dinner'], contains: ['seafood', 'spicy'], cuisine: '東南亞', sweet: false },
  { id: 'nasigoreng', name: '印尼炒飯', intros: ['醬油甜香，飯粒分明。', '上面那顆蛋是重點。', '配蝦餅更完整。'], tags: ['下飯', '香'], mapQuery: '印尼炒飯', meals: ['lunch', 'dinner', 'latenight'], contains: [], cuisine: '東南亞', sweet: false },
  { id: 'pineapplebun', name: '菠蘿油', intros: ['酥皮夾冰奶油，犯規。', '趁熱吃才會融。', '配一杯奶茶剛好。'], tags: ['酥脆', '罪惡感'], mapQuery: '菠蘿油', meals: ['breakfast', 'lunch'], contains: [], cuisine: '港式', sweet: false },
  { id: 'beefchowfun', name: '乾炒牛河', intros: ['鑊氣足，河粉不能斷。', '油亮亮但不能膩。', '要大火才炒得出香。'], tags: ['鑊氣', '下飯'], mapQuery: '乾炒牛河', meals: ['lunch', 'dinner'], contains: ['beef'], cuisine: '港式', sweet: false },
  { id: 'waffle', name: '鬆餅', intros: ['格子裡藏著糖漿。', '邊緣酥脆才合格。', '配冰淇淋更過分。'], tags: ['甜', '好拍'], mapQuery: '鬆餅', meals: ['breakfast', 'lunch', 'dinner'], contains: [], cuisine: '甜點', sweet: true },
  { id: 'taiyaki', name: '鯛魚燒', intros: ['從頭吃還從尾吃？', '餡要包到尾巴才誠實。', '剛烤好的最燙最香。'], tags: ['甜', '邊走邊吃'], mapQuery: '鯛魚燒', meals: ['lunch', 'dinner', 'latenight'], contains: [], cuisine: '甜點', sweet: true },
  { id: 'redbeansoup', name: '紅豆湯', intros: ['熱熱一碗，手就暖了。', '煮到起沙才算數。', '加湯圓也不過分。'], tags: ['甜', '暖胃'], mapQuery: '紅豆湯', meals: ['lunch', 'dinner', 'latenight'], contains: [], cuisine: '甜點', sweet: true, vegetarian: true },
  { id: 'bakery', name: '麵包店', intros: ['夾一盤，慢慢挑。', '剛出爐的時間要抓準。', '買三個只吃得完兩個。'], tags: ['選擇多', '邊走邊吃'], mapQuery: '麵包店', meals: ['breakfast', 'lunch', 'latenight'], contains: [], cuisine: '其他', sweet: false },
  { id: 'frozenmeal', name: '微波調理包', intros: ['五分鐘，不用出門。', '冷凍庫的保險方案。', '加顆蛋就像自己煮的。'], tags: ['隨時', '不用等'], mapQuery: '冷凍調理包', meals: ['lunch', 'dinner', 'latenight'], contains: [], cuisine: '其他', sweet: false },
  { id: 'shawarma', name: '沙威瑪', intros: ['一捲在手，邊走邊吃。', '醬和生菜一起捲。', '份量比看起來大。'], tags: ['方便', '份量感'], mapQuery: '沙威瑪', meals: ['lunch', 'dinner', 'latenight'], contains: [], cuisine: '其他', sweet: false },
]

/* ---------- 卡片文案的取用口 ----------
 * 畫面一律走這四個函式，不直接讀 `name`／`intros`／`tags`／`mapQuery`。
 * 階段二補上英文欄位時，只要改這裡，所有畫面就一起換過去（PRD 19.3）。
 */

export const foodName = (f: Food): string => f.name
export const foodIntros = (f: Food): readonly string[] => f.intros
export const foodTags = (f: Food): readonly [string, string] => f.tags
export const foodMapQuery = (f: Food): string => f.mapQuery

export const FOOD_BY_ID: Record<string, Food> = Object.fromEntries(FOODS.map((f) => [f.id, f]))

export const foodById = (id: string): Food | undefined => FOOD_BY_ID[id]

/** 洗牌（Fisher–Yates） */
export function shuffled<T>(arr: readonly T[], rnd: () => number = Math.random): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
