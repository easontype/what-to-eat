// /dev/characters：角色與食物圖對照頁（正式版不公開）
// 網址：#/dev/characters
// 這一頁的字刻意不進字串表：字串表會跟著正式版一起打包，
// 進去就等於「角色對照頁」這幾個字出現在上線的檔案裡（DECISIONS：打包後搜不到）。

import { Hippo, Sheep, type Mood } from '../characters/Characters'
import { FOOD_ART } from '../foods/FoodArt'
import { FOODS, foodName } from '../data/foods'

const MOODS: Mood[] = ['idle', 'happy', 'shy', 'angry', 'sleepy', 'thinking', 'cheer']
const SIZES = [64, 140, 280]

export default function DevCharacters() {
  return (
    <div className="dev">
      <h1>角色對照頁</h1>
      <p>僅供開發檢查，正式版不會公開這一頁。回到主畫面請把網址的 #/dev/characters 刪掉。</p>

      <h2>黏黏 · 7 種表情</h2>
      <div className="dev-row">
        {MOODS.map((m) => (
          <div className="dev-cell" key={m}>
            <Sheep mood={m} size={140} />
            <div>{m}</div>
          </div>
        ))}
      </div>

      <h2>呆呆 · 7 種表情</h2>
      <div className="dev-row">
        {MOODS.map((m) => (
          <div className="dev-cell" key={m}>
            <Hippo mood={m} size={140} />
            <div>{m}</div>
          </div>
        ))}
      </div>

      <h2>尺寸檢查 64 / 140 / 280</h2>
      <div className="dev-row">
        {SIZES.map((s) => (
          <div className="dev-cell" key={'s' + s}>
            <Sheep size={s} />
            <div>{s}px</div>
          </div>
        ))}
        {SIZES.map((s) => (
          <div className="dev-cell" key={'h' + s}>
            <Hippo size={s} />
            <div>{s}px</div>
          </div>
        ))}
      </div>

      <h2>兩隻站在一起（臉不可以被遮住）</h2>
      <div className="dev-row">
        <Sheep mood="happy" size={140} />
        <Hippo mood="happy" size={140} />
      </div>

      <h2>食物圖 {FOODS.length} 張</h2>
      <div className="dev-grid">
        {FOODS.map((f) => {
          const Art = FOOD_ART[f.id]
          return (
            <div className="dev-cell" key={f.id}>
              <Art />
              <div>{foodName(f)}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
