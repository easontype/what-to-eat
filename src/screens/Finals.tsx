// 三強決賽與呆呆救援（PRD 5.2、7.3）。

import type { Food } from '../data/foods'
import { Hippo, Sheep } from '../characters/Characters'
import { MiniPick } from '../components/Cards'

export default function Finals({
  foods,
  rescue,
  onPick,
  onRestart,
}: {
  foods: Food[]
  rescue: boolean
  onPick: (foodId: string) => void
  onRestart: () => void
}) {
  return (
    <section className="screen">
      <h1 className="big">{rescue ? '呆呆救援' : '三強決賽'}</h1>
      <p className="lead">{rescue ? '嘴很挑，我懂。換呆呆來。' : '都想吃？挑一個就好。'}</p>
      <div className="finals-char">
        {rescue ? <Hippo mood="thinking" size={118} /> : <Sheep mood="thinking" size={118} />}
      </div>
      <MiniPick foods={foods} onPick={(f) => onPick(f.id)} />
      <button className="btn-text" onClick={onRestart}>
        重新開始
      </button>
    </section>
  )
}
