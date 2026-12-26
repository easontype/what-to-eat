// 收到提案（PRD 5.3、8.1）。網址是 #/eat/<食物代碼>，
// 代碼在 lib/share 的 parseRoute 就已經比對過白名單，到這裡一定是合法的卡。

import type { Food } from '../data/foods'
import { FOOD_ART } from '../foods/FoodArt'
import { Hippo, Sheep } from '../characters/Characters'

export default function Proposal({
  food,
  intro,
  onAccept,
  onOwnRound,
}: {
  food: Food
  intro: string
  onAccept: () => void
  onOwnRound: () => void
}) {
  const Art = FOOD_ART[food.id]
  return (
    <section className="screen">
      <h1 className="big">有人想和你吃{food.name}</h1>
      <p className="lead">{intro}</p>
      <div className="match-stage">
        <Sheep mood="shy" size={96} />
        <div className="match-food">{Art ? <Art /> : null}</div>
        <Hippo mood="happy" size={96} />
      </div>
      <div className="match-tags">
        <span>{food.tags[0]}</span>
        <span>{food.tags[1]}</span>
      </div>
      <button className="btn-primary" onClick={onAccept}>
        好，就吃這個
      </button>
      <button className="btn-text" onClick={onOwnRound}>
        想想別的
      </button>
      <p className="note">這個連結只帶了一個食物代碼，沒有附上任何人的姓名、紀錄或偏好設定。</p>
    </section>
  )
}
