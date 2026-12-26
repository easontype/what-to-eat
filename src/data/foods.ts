// 食物交友卡。M0–M2 共 36 張，M3 再補 13 張（素食、早餐，以及只有一張的類別）。
// 自介最多 18 字；不寫年齡、性別、身材、外貌或性暗示，也不攻擊任何飲食或族群。
// 「可能含有的類型」只用於不吃設定的篩選，不是過敏判定。

export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'latenight'
export type Contains = 'beef' | 'pork' | 'seafood' | 'spicy'
export type Cuisine = '台式' | '中式' | '日式' | '韓式' | '西式' | '東南亞' | '港式' | '甜點' | '其他'

export type Food = {
  id: string
  name: string
  /** 一句自介，最多 18 字 */
  intro: string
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
  { id: 'ramen', name: '拉麵', intro: '外表濃烈，其實很暖。', tags: ['熱呼呼', '重口味'], mapQuery: '拉麵', meals: ['lunch', 'dinner', 'latenight'], contains: ['pork'], cuisine: '日式', sweet: false },
  { id: 'beefnoodle', name: '牛肉麵', intro: '個性濃厚，不適合白襯衫。', tags: ['暖胃', '重口味'], mapQuery: '牛肉麵', meals: ['lunch', 'dinner'], contains: ['beef'], cuisine: '台式', sweet: false },
  { id: 'drynoodle', name: '乾麵', intro: '不囉嗦，拌一拌就上場。', tags: ['很快', '不挑時間'], mapQuery: '乾麵', meals: ['breakfast', 'lunch', 'dinner'], contains: ['pork'], cuisine: '台式', sweet: false },
  { id: 'dumpling', name: '水餃', intro: '一顆一顆，慢慢也很好。', tags: ['耐吃', '份量自己配'], mapQuery: '水餃', meals: ['lunch', 'dinner'], contains: ['pork'], cuisine: '中式', sweet: false },
  { id: 'potsticker', name: '鍋貼', intro: '底要脆，這點不讓步。', tags: ['酥脆', '香'], mapQuery: '鍋貼', meals: ['lunch', 'dinner'], contains: ['pork'], cuisine: '中式', sweet: false },
  { id: 'xiaolongbao', name: '小籠包', intro: '外表秀氣，裡面有湯。', tags: ['細緻', '小心燙'], mapQuery: '小籠包', meals: ['lunch', 'dinner'], contains: ['pork'], cuisine: '中式', sweet: false },
  { id: 'luroufan', name: '滷肉飯', intro: '便宜又下飯，沒在客氣。', tags: ['古早味', '下飯'], mapQuery: '滷肉飯', meals: ['lunch', 'dinner', 'latenight'], contains: ['pork'], cuisine: '台式', sweet: false },
  { id: 'bento', name: '便當', intro: '話不多，什麼都替你準備好。', tags: ['務實', '很快'], mapQuery: '便當', meals: ['lunch', 'dinner'], contains: ['pork'], cuisine: '台式', sweet: false },
  { id: 'curry', name: '咖哩飯', intro: '慢慢煮過，味道才進去。', tags: ['濃郁', '暖'], mapQuery: '咖哩飯', meals: ['lunch', 'dinner'], contains: ['pork'], cuisine: '日式', sweet: false },
  { id: 'donburi', name: '丼飯', intro: '一碗就有主角和配角。', tags: ['省事', '滿足'], mapQuery: '丼飯', meals: ['lunch', 'dinner'], contains: ['pork'], cuisine: '日式', sweet: false },
  { id: 'sushi', name: '壽司', intro: '看起來冷冷的，其實很細心。', tags: ['清爽', '一口一個'], mapQuery: '壽司', meals: ['lunch', 'dinner'], contains: ['seafood'], cuisine: '日式', sweet: false },
  { id: 'sashimi', name: '生魚片', intro: '不加工，直接見面。', tags: ['鮮', '清爽'], mapQuery: '生魚片', meals: ['lunch', 'dinner'], contains: ['seafood'], cuisine: '日式', sweet: false },
  { id: 'hotpot', name: '火鍋', intro: '慢熱，但會越煮越有感情。', tags: ['適合久聊', '熱呼呼'], mapQuery: '火鍋', meals: ['dinner'], contains: ['pork', 'seafood'], cuisine: '台式', sweet: false },
  { id: 'guoshao', name: '鍋燒麵', intro: '一個人的小火鍋。', tags: ['暖胃', '一人份'], mapQuery: '鍋燒麵', meals: ['lunch', 'dinner'], contains: ['seafood'], cuisine: '台式', sweet: false },
  { id: 'yakiniku', name: '燒肉', intro: '需要有人陪，也需要抽風機。', tags: ['聚餐', '香'], mapQuery: '燒肉', meals: ['dinner'], contains: ['beef', 'pork'], cuisine: '日式', sweet: false },
  { id: 'teppanyaki', name: '鐵板燒', intro: '當場表演，當場吃完。', tags: ['現做', '熱鬧'], mapQuery: '鐵板燒', meals: ['lunch', 'dinner'], contains: ['beef', 'pork', 'seafood'], cuisine: '日式', sweet: false },
  { id: 'saltycrispy', name: '鹽酥雞', intro: '深夜比較活躍，請先開窗。', tags: ['罪惡感', '香'], mapQuery: '鹽酥雞', meals: ['dinner', 'latenight'], contains: [], cuisine: '台式', sweet: false },
  { id: 'friedchicken', name: '炸雞', intro: '外面酥，裡面還在冒汁。', tags: ['酥脆', '療癒'], mapQuery: '炸雞', meals: ['lunch', 'dinner', 'latenight'], contains: [], cuisine: '西式', sweet: false },
  { id: 'burger', name: '漢堡', intro: '講話很大聲，兩手才抓得住。', tags: ['份量感', '療癒'], mapQuery: '漢堡', meals: ['breakfast', 'lunch', 'dinner'], contains: ['beef'], cuisine: '西式', sweet: false },
  { id: 'pizza', name: '披薩', intro: '人多的時候最開心。', tags: ['好分享', '起司'], mapQuery: '披薩', meals: ['dinner', 'latenight'], contains: ['pork'], cuisine: '西式', sweet: false },
  { id: 'pasta', name: '義大利麵', intro: '醬料決定今天的心情。', tags: ['選擇多', '好拍'], mapQuery: '義大利麵', meals: ['lunch', 'dinner'], contains: ['pork'], cuisine: '西式', sweet: false },
  { id: 'steak', name: '牛排', intro: '想對自己好一點的日子。', tags: ['有儀式感', '紮實'], mapQuery: '牛排', meals: ['dinner'], contains: ['beef'], cuisine: '西式', sweet: false },
  { id: 'brunch', name: '早午餐', intro: '睡晚了也不會被唸。', tags: ['悠閒', '好拍'], mapQuery: '早午餐', meals: ['breakfast', 'lunch'], contains: ['pork'], cuisine: '西式', sweet: false },
  { id: 'sandwich', name: '三明治', intro: '邊走邊吃也不會翻臉。', tags: ['方便', '輕'], mapQuery: '三明治', meals: ['breakfast', 'lunch'], contains: ['pork'], cuisine: '西式', sweet: false },
  { id: 'salad', name: '沙拉', intro: '說好只當朋友，偶爾認真。', tags: ['清爽', '輕負擔'], mapQuery: '沙拉', meals: ['lunch', 'dinner'], contains: [], cuisine: '西式', sweet: false },
  { id: 'bibimbap', name: '韓式拌飯', intro: '全部拌在一起才算數。', tags: ['要拌開', '夠味'], mapQuery: '韓式拌飯', meals: ['lunch', 'dinner'], contains: ['beef', 'spicy'], cuisine: '韓式', sweet: false },
  { id: 'koreanchicken', name: '韓式炸雞', intro: '甜辣交替，很難只吃一塊。', tags: ['甜辣', '配氣泡'], mapQuery: '韓式炸雞', meals: ['dinner', 'latenight'], contains: ['spicy'], cuisine: '韓式', sweet: false },
  { id: 'thai', name: '泰式料理', intro: '酸辣醒腦，吃完有精神。', tags: ['酸辣', '開胃'], mapQuery: '泰式料理', meals: ['lunch', 'dinner'], contains: ['seafood', 'spicy'], cuisine: '東南亞', sweet: false },
  { id: 'pho', name: '越南河粉', intro: '湯很清，後勁卻很長。', tags: ['清爽', '暖胃'], mapQuery: '越南河粉', meals: ['lunch', 'dinner'], contains: ['beef'], cuisine: '東南亞', sweet: false },
  { id: 'dimsum', name: '港式飲茶', intro: '一籠一籠，點到忘記。', tags: ['好分享', '熱鬧'], mapQuery: '港式飲茶', meals: ['breakfast', 'lunch'], contains: ['pork', 'seafood'], cuisine: '港式', sweet: false },
  { id: 'rechao', name: '熱炒', intro: '配一手啤酒剛剛好。', tags: ['熱鬧', '下酒'], mapQuery: '熱炒', meals: ['dinner', 'latenight'], contains: ['pork', 'seafood'], cuisine: '台式', sweet: false },
  { id: 'luwei', name: '滷味', intro: '自己挑，挑到天荒地老。', tags: ['選擇多', '熱呼呼'], mapQuery: '滷味', meals: ['dinner', 'latenight'], contains: ['pork'], cuisine: '台式', sweet: false },
  { id: 'congee', name: '鹹粥', intro: '不舒服的時候最想它。', tags: ['溫和', '好入口'], mapQuery: '鹹粥', meals: ['breakfast', 'latenight'], contains: ['seafood'], cuisine: '台式', sweet: false },
  { id: 'veggie', name: '素食自助餐', intro: '夾多少算多少，很公平。', tags: ['清爽', '自己決定'], mapQuery: '素食自助餐', meals: ['lunch', 'dinner'], contains: [], cuisine: '台式', sweet: false, vegetarian: true },
  { id: 'dessert', name: '甜點', intro: '不負責正餐，只負責快樂。', tags: ['甜', '沒有理由'], mapQuery: '甜點', meals: ['lunch', 'dinner', 'latenight'], contains: [], cuisine: '甜點', sweet: true },
  { id: 'convenience', name: '便利商店', intro: '永遠都在，永遠不挑你。', tags: ['隨時', '不用等'], mapQuery: '便利商店', meals: ['breakfast', 'lunch', 'dinner', 'latenight'], contains: ['pork'], cuisine: '其他', sweet: false },
  { id: 'vegbento', name: '蔬食便當', intro: '不吃肉也能吃得很飽。', tags: ['清爽', '份量夠'], mapQuery: '蔬食便當', meals: ['lunch', 'dinner'], contains: [], cuisine: '台式', sweet: false, vegetarian: true },
  { id: 'vegnoodle', name: '素麵線', intro: '細細軟軟，很好入口。', tags: ['溫和', '好入口'], mapQuery: '素麵線', meals: ['breakfast', 'lunch', 'dinner', 'latenight'], contains: [], cuisine: '台式', sweet: false, vegetarian: true },
  { id: 'vegcurry', name: '蔬食咖哩', intro: '香料夠味，沒有肉也行。', tags: ['濃郁', '暖'], mapQuery: '蔬食咖哩', meals: ['lunch', 'dinner'], contains: [], cuisine: '日式', sweet: false, vegetarian: true },
  { id: 'vegpotsticker', name: '素食鍋貼', intro: '底一樣要脆，不讓步。', tags: ['酥脆', '香'], mapQuery: '素食鍋貼', meals: ['lunch', 'dinner'], contains: [], cuisine: '中式', sweet: false, vegetarian: true },
  { id: 'soymilk', name: '豆漿油條', intro: '一甜一鹹，早上的經典。', tags: ['早餐', '暖胃'], mapQuery: '豆漿油條', meals: ['breakfast'], contains: [], cuisine: '中式', sweet: false, vegetarian: true },
  { id: 'douhua', name: '豆花', intro: '軟綿綿，配料自己挑。', tags: ['甜', '選擇多'], mapQuery: '豆花', meals: ['lunch', 'dinner', 'latenight'], contains: [], cuisine: '甜點', sweet: true, vegetarian: true },
  { id: 'shavedice', name: '剉冰', intro: '熱的時候最想它。', tags: ['消暑', '甜'], mapQuery: '剉冰', meals: ['lunch', 'dinner', 'latenight'], contains: [], cuisine: '甜點', sweet: true, vegetarian: true },
  { id: 'danbing', name: '蛋餅', intro: '捲起來，邊走邊吃。', tags: ['很快', '療癒'], mapQuery: '蛋餅', meals: ['breakfast'], contains: [], cuisine: '台式', sweet: false },
  { id: 'tiebanmian', name: '鐵板麵', intro: '黑胡椒醬是靈魂。', tags: ['重口味', '份量感'], mapQuery: '鐵板麵', meals: ['breakfast', 'lunch'], contains: ['pork'], cuisine: '台式', sweet: false },
  { id: 'turnipcake', name: '蘿蔔糕', intro: '煎到兩面金黃才算數。', tags: ['酥脆', '古早味'], mapQuery: '蘿蔔糕', meals: ['breakfast', 'lunch'], contains: ['pork'], cuisine: '港式', sweet: false },
  { id: 'roastmeat', name: '燒臘飯', intro: '油亮亮，配飯剛剛好。', tags: ['下飯', '香'], mapQuery: '燒臘飯', meals: ['lunch', 'dinner'], contains: ['pork'], cuisine: '港式', sweet: false },
  { id: 'wonton', name: '雲吞麵', intro: '湯清麵細，餡很實在。', tags: ['清爽', '暖胃'], mapQuery: '雲吞麵', meals: ['lunch', 'dinner', 'latenight'], contains: ['pork', 'seafood'], cuisine: '港式', sweet: false },
  { id: 'buffet', name: '自助餐', intro: '夾多少算多少，很自由。', tags: ['選擇多', '自己決定'], mapQuery: '自助餐', meals: ['lunch', 'dinner'], contains: ['pork'], cuisine: '其他', sweet: false },
]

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
