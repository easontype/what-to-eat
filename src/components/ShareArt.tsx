// 分享圖的素材來源：把要畫進 PNG 的 SVG 先畫在畫面外，再序列化。
// 不用 display: none，有些瀏覽器會連帶影響 SVG 的尺寸資訊。

import { FOOD_ART } from '../foods/FoodArt'
import { Hippo, Sheep } from '../characters/Characters'

export type ShareArtRefs = {
  foodSvg: SVGSVGElement | null
  sheepSvg: SVGSVGElement | null
  hippoSvg: SVGSVGElement | null
}

/** 從畫面外的素材區撈出三個 SVG */
export function readShareArt(root: HTMLElement | null): ShareArtRefs {
  const q = (k: string) => (root?.querySelector(`[data-share="${k}"] svg`) as SVGSVGElement | null) ?? null
  return { foodSvg: q('food'), sheepSvg: q('sheep'), hippoSvg: q('hippo') }
}

export default function ShareArt({ foodId }: { foodId: string | null }) {
  const Art = foodId ? FOOD_ART[foodId] : null
  return (
    <div className="share-src" aria-hidden="true">
      <span data-share="sheep">
        <Sheep mood="cheer" size={140} shadow={false} />
      </span>
      <span data-share="food">{Art ? <Art /> : null}</span>
      <span data-share="hippo">
        <Hippo mood="happy" size={140} shadow={false} />
      </span>
    </div>
  )
}
