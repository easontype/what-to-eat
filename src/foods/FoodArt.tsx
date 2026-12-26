// 74 張食物圖：全部手繪 SVG，視角一致（正面略俯視），粗線 3.5、2–4 個主色。
// 共用碗／盤／盒／袋／杯底座，只更換主料。不畫品牌、包裝或商標，不用照片。

import type { ReactElement, ReactNode } from 'react'
import { t } from '../i18n'

const L = '#6b463f' // 線條
const CREAM = '#ffeadb'
const YELLOW = '#f8d98a'
const PINK = '#f6aaa6'
const BLUE = '#b9d6ea'
const DEEPBLUE = '#a9c5df'
const BROWN = '#c98a80'
const DARK = '#9a6a60' // 深一點的肉／滷色
const RED = '#d9484f'
const GREEN = '#9dbe7a'
const WHITE = '#ffffff'

const VB = '0 0 120 112'

function Art({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg
      viewBox={VB}
      className="food-art"
      role="img"
      aria-label={t('art.alt', label)}
      fill="none"
      stroke={L}
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

/* ---------- 共用底座 ---------- */

function Bowl({ fill = DEEPBLUE, broth = YELLOW }: { fill?: string; broth?: string }) {
  return (
    <>
      <path d="M18 60C18 88 36 102 60 102S102 88 102 60Z" fill={fill} />
      <ellipse cx="60" cy="60" rx="42" ry="13" fill={broth} />
    </>
  )
}

const BowlFoot = () => <path d="M48 102h24" strokeWidth="4" />

function Plate({ fill = BLUE, cy = 90 }: { fill?: string; cy?: number }) {
  return <ellipse cx="60" cy={cy} rx="50" ry="13" fill={fill} />
}

function Steam({ x = 60 }: { x?: number }) {
  return (
    <g strokeWidth="3" opacity=".8">
      <path d={`M${x - 16} 34c-6-7 6-11 0-18`} />
      <path d={`M${x} 28c-6-7 6-11 0-18`} />
      <path d={`M${x + 16} 34c-6-7 6-11 0-18`} />
    </g>
  )
}

/** 竹蒸籠 */
function Steamer({ y = 54 }: { y?: number }) {
  return (
    <>
      <ellipse cx="60" cy={y} rx="46" ry="12" fill={CREAM} />
      <path d={`M14 ${y}v18c0 8 20 14 46 14s46-6 46-14V${y}`} fill={CREAM} />
      <path d={`M14 ${y + 10}c0 8 20 14 46 14s46-6 46-14`} strokeWidth="2.6" />
    </>
  )
}

/* ---------- 麵飯類 ---------- */

export function Ramen() {
  return (
    <Art label="拉麵：一碗熱湯麵，上面有半顆蛋、海苔和魚板">
      <Steam />
      <Bowl />
      <g strokeWidth="3.2">
        <path d="M26 57q8 7 16 0t16 0 16 0 16 0" />
        <path d="M30 64q8 6 15 0t15 0 15 0" />
      </g>
      <path d="M26 44h17v20H26Z" fill={L} />
      <path d="M57 56a14 14 0 0 1 28 0Z" fill={WHITE} />
      <path d="M64 56a7 7 0 0 1 14 0Z" fill={YELLOW} />
      <circle cx="94" cy="55" r="9" fill={WHITE} />
      <path d="M94 49q5 3 0 6t0 6" stroke={PINK} strokeWidth="2.6" />
      <BowlFoot />
    </Art>
  )
}

export function BeefNoodle() {
  return (
    <Art label="牛肉麵：一碗紅燒湯麵，上面有大塊牛肉和青蔥">
      <Steam />
      <Bowl fill={CREAM} broth={BROWN} />
      <g strokeWidth="3.2">
        <path d="M26 58q8 7 16 0t16 0 16 0 16 0" />
      </g>
      <path d="M28 46h22v18H28Z" fill={DARK} />
      <path d="M54 48h20v16H54Z" fill={DARK} />
      <g stroke={GREEN} strokeWidth="4">
        <path d="M82 52h12M84 60h10" />
      </g>
      <BowlFoot />
    </Art>
  )
}

export function DryNoodle() {
  return (
    <Art label="乾麵：小碗裡的麵，上面一匙肉燥和蔥花">
      <Bowl fill={CREAM} broth={YELLOW} />
      <path d="M28 58q9 8 18 0t18 0 18 0" strokeWidth="3.2" />
      <path d="M40 50q20-14 40 0q-8 10-20 10t-20-10Z" fill={DARK} />
      <g stroke={GREEN} strokeWidth="3.4">
        <path d="M46 44h8M66 42h8" />
      </g>
      <BowlFoot />
    </Art>
  )
}

export function Dumpling() {
  return (
    <Art label="水餃：盤子上三顆白色的餃子">
      <Plate />
      {[
        [34, 74],
        [60, 68],
        [86, 74],
      ].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x - 20} ${y + 10}q0-22 20-22t20 22Z`} fill={WHITE} />
          <path d={`M${x - 14} ${y + 2}q6-7 7 0t7 0 7 0`} strokeWidth="2.4" />
        </g>
      ))}
    </Art>
  )
}

export function Potsticker() {
  return (
    <Art label="鍋貼：盤子上三個底部煎得金黃的鍋貼">
      <Plate />
      {[26, 48, 70].map((x, i) => (
        <g key={i}>
          <path d={`M${x} 56h26q8 0 8 12t-8 12H${x}q-8 0-8-12t8-12Z`} fill={CREAM} />
          <path d={`M${x} 74h26q8 0 8 6H${x - 2}q-6 0-6-6Z`} fill={YELLOW} />
          <path d={`M${x + 4} 62h18`} strokeWidth="2.4" />
        </g>
      ))}
    </Art>
  )
}

export function Xiaolongbao() {
  return (
    <Art label="小籠包：竹蒸籠裡三顆有褶子的小籠包">
      <Steam x={60} />
      <Steamer y={58} />
      {[
        [34, 52],
        [60, 46],
        [86, 52],
      ].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x - 16} ${y + 14}q0-18 16-18t16 18Z`} fill={WHITE} />
          <g strokeWidth="2.2">
            <path d={`M${x} ${y - 4}v6M${x - 8} ${y + 2}l5 4M${x + 8} ${y + 2}l-5 4`} />
          </g>
        </g>
      ))}
    </Art>
  )
}

export function Luroufan() {
  return (
    <Art label="滷肉飯：一碗白飯淋上滷肉，旁邊有一顆滷蛋">
      <Bowl fill={BLUE} broth={WHITE} />
      <path d="M30 56q14-16 30-16t30 16q-14 10-30 10t-30-10Z" fill={DARK} />
      <ellipse cx="86" cy="52" rx="13" ry="11" fill={CREAM} />
      <ellipse cx="86" cy="52" rx="5" ry="4" fill={YELLOW} stroke="none" />
      <BowlFoot />
    </Art>
  )
}

export function Bento() {
  return (
    <Art label="便當：一個分格飯盒，有白飯、炸物、蔬菜和筷子">
      <g stroke={BROWN} strokeWidth="4">
        <path d="M20 26l78 6" />
        <path d="M20 34l78 6" />
      </g>
      <path d="M14 50h92v44a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8Z" fill={CREAM} />
      <path d="M60 50v52" />
      <path d="M20 68q18-16 36 0v30H20Z" fill={WHITE} />
      <circle cx="38" cy="78" r="5" fill={RED} stroke="none" />
      <path d="M66 58h34v18H66Z" fill={YELLOW} />
      <path d="M72 62l4 4M84 62l4 4" strokeWidth="2.4" />
      <path d="M66 82h34v16H66Z" fill={GREEN} />
      <path d="M74 86v8M84 86v8M93 86v8" strokeWidth="2.4" />
    </Art>
  )
}

export function Curry() {
  return (
    <Art label="咖哩飯：盤子一半白飯，一半咖哩醬">
      <Plate cy={88} />
      <path d="M12 76q0-30 48-30t48 30q0 12-48 12T12 76Z" fill={CREAM} />
      <path d="M60 48q-30 0-42 22 12 10 42 10Z" fill={WHITE} />
      <path d="M62 54q22 2 30 16" stroke={DARK} strokeWidth="3" />
      <circle cx="78" cy="62" r="5" fill={BROWN} />
      <circle cx="92" cy="72" r="4" fill={GREEN} />
    </Art>
  )
}

export function Donburi() {
  return (
    <Art label="丼飯：一碗白飯鋪著肉片和半熟蛋">
      <Bowl fill={DEEPBLUE} broth={WHITE} />
      <path d="M26 56q10-12 22-6t22-4 24 8q-14 12-34 12t-34-10Z" fill={DARK} />
      <circle cx="60" cy="48" r="11" fill={CREAM} />
      <circle cx="60" cy="48" r="5" fill={YELLOW} stroke="none" />
      <g stroke={GREEN} strokeWidth="3.2">
        <path d="M34 48h8M84 50h8" />
      </g>
      <BowlFoot />
    </Art>
  )
}

/* ---------- 日式 ---------- */

export function Sushi() {
  return (
    <Art label="壽司：盤子上有一貫握壽司和一個海苔捲">
      <Plate />
      <path d="M10 86q-2-12 10-12h28q12 0 10 12Z" fill={CREAM} />
      <path d="M8 74q2-16 20-16h14q18 0 20 16Z" fill={PINK} />
      <g stroke={WHITE} strokeWidth="2.6">
        <path d="M18 68h24M24 62h14" />
      </g>
      <circle cx="88" cy="72" r="19" fill={L} />
      <circle cx="88" cy="72" r="13" fill={CREAM} stroke="none" />
      <circle cx="88" cy="72" r="5" fill={PINK} stroke="none" />
      <circle cx="88" cy="72" r="13" fill="none" />
    </Art>
  )
}

export function Sashimi() {
  return (
    <Art label="生魚片：盤子上三片鮭魚，旁邊一小坨芥末">
      <Plate />
      {[
        [22, 78],
        [46, 70],
        [70, 62],
      ].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x} ${y}h30q6 0 6 8t-6 8H${x}q-6 0-6-8t6-8Z`} fill={PINK} />
          <g stroke={WHITE} strokeWidth="2.4">
            <path d={`M${x + 5} ${y + 5}h20M${x + 5} ${y + 11}h20`} />
          </g>
        </g>
      ))}
      <path d="M100 84a8 7 0 0 1 16 0Z" fill={GREEN} />
    </Art>
  )
}

export function Hotpot() {
  return (
    <Art label="火鍋：一個有雙耳的湯鍋，裡面有香菇、豆腐和青菜">
      <Steam />
      <path d="M14 66q-12 0-12 8t12 8M106 66q12 0 12 8t-12 8" fill={DEEPBLUE} />
      <path d="M12 58C12 92 32 104 60 104S108 92 108 58Z" fill={DEEPBLUE} />
      <ellipse cx="60" cy="58" rx="48" ry="14" fill={PINK} />
      <path d="M26 54a11 8 0 0 1 22 0Z" fill={BROWN} />
      <path d="M54 48h18v12H54Z" fill={CREAM} />
      <path d="M80 58q2-14 14-12 4 10-6 13Z" fill={GREEN} />
      <path d="M48 104h24" strokeWidth="4" />
    </Art>
  )
}

export function Guoshao() {
  return (
    <Art label="鍋燒麵：一個單柄小鍋，裡面有麵和一顆蛋">
      <Steam x={54} />
      <path d="M100 68h16" strokeWidth="6" stroke={L} />
      <path d="M16 56C16 86 32 98 56 98S96 86 96 56Z" fill={CREAM} />
      <ellipse cx="56" cy="56" rx="40" ry="12" fill={YELLOW} />
      <path d="M26 56q8 7 15 0t15 0 15 0 15 0" strokeWidth="3" />
      <circle cx="58" cy="48" r="10" fill={WHITE} />
      <circle cx="58" cy="48" r="4.5" fill={YELLOW} stroke="none" />
    </Art>
  )
}

export function Yakiniku() {
  return (
    <Art label="燒肉：烤網上兩片肉在烤">
      <Steam x={58} />
      <ellipse cx="60" cy="76" rx="48" ry="20" fill={DEEPBLUE} />
      <g strokeWidth="2.6">
        <path d="M18 70h84M20 82h80M44 58v36M76 58v36" />
      </g>
      <path d="M26 62h30v16H26Z" fill={DARK} />
      <path d="M64 72h30v16H64Z" fill={BROWN} />
      <path d="M30 68h22M68 78h22" stroke={L} strokeWidth="2.4" />
    </Art>
  )
}

export function Teppanyaki() {
  return (
    <Art label="鐵板燒：鐵板上有肉和蝦，旁邊一支鏟子">
      <Steam x={50} />
      <path d="M8 66h104v10a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8Z" fill={DEEPBLUE} />
      <path d="M22 54h26v12H22Z" fill={DARK} />
      <path d="M58 58q14-8 20 2-6 10-20 6Z" fill={PINK} />
      <path d="M86 50v16M80 46h12" strokeWidth="4" />
    </Art>
  )
}

/* ---------- 炸物與西式 ---------- */

export function SaltyCrispy() {
  return (
    <Art label="鹽酥雞：紙袋裝的炸雞塊，上面有一片九層塔">
      <path d="M26 44h68l-6 54a8 8 0 0 1-8 7H40a8 8 0 0 1-8-7Z" fill={CREAM} />
      <path d="M26 44l10-10h48l10 10" fill={CREAM} />
      {[
        [44, 36],
        [62, 30],
        [78, 38],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="10" fill={YELLOW} />
      ))}
      <path d="M58 22q14-6 18 4-10 8-18-4Z" fill={GREEN} />
      <path d="M38 60h44" strokeWidth="2.6" />
    </Art>
  )
}

export function FriedChicken() {
  return (
    <Art label="炸雞：盤子上一支炸雞腿和一塊雞塊">
      <Plate />
      {/* 雞腿 */}
      <path d="M62 84l16 10" strokeWidth="9" stroke={CREAM} />
      <path d="M62 84l16 10" strokeWidth="2.6" />
      <circle cx="80" cy="96" r="7" fill={CREAM} />
      <path d="M26 52q10-22 32-16t16 30-24 22-28-10 4-26Z" fill={YELLOW} />
      <g strokeWidth="2.4">
        <path d="M34 54l5 5M48 46l5 5M44 66l5 5M58 60l5 5" />
      </g>
      {/* 雞塊 */}
      <path d="M86 56h24q6 0 6 8v10q0 8-8 8H88q-6 0-6-8v-10q0-8 4-8Z" fill={YELLOW} />
      <path d="M92 64l4 4M102 64l4 4" strokeWidth="2.4" />
    </Art>
  )
}

export function Burger() {
  return (
    <Art label="漢堡：上層有芝麻的麵包，裡面夾了生菜、肉排和番茄">
      <path d="M14 50C14 24 38 14 60 14s46 10 46 36Z" fill={YELLOW} />
      <g stroke={L} strokeWidth="2.6">
        <path d="M38 34h6M58 26h6M78 34h6" />
      </g>
      <path d="M12 50h96q-6 10-14 4t-16 6-16-6-16 6-16-6-12-4Z" fill={GREEN} />
      <path d="M18 62h84v8H18Z" fill={PINK} />
      <path d="M16 70h88v12H16Z" fill={BROWN} />
      <path d="M16 82h88q0 14-12 14H28q-12 0-12-14Z" fill={YELLOW} />
    </Art>
  )
}

export function Pizza() {
  return (
    <Art label="披薩：一片三角形的披薩，上面有圓形配料">
      <path d="M60 14l44 76q-20 10-44 10t-44-10Z" fill={YELLOW} />
      <path d="M16 90q20 10 44 10t44-10" strokeWidth="4" stroke={BROWN} />
      {[
        [48, 56],
        [72, 62],
        [60, 80],
        [40, 78],
        [82, 82],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="7" fill={RED} />
      ))}
    </Art>
  )
}

export function Pasta() {
  return (
    <Art label="義大利麵：盤子上捲起來的麵，淋著紅醬">
      <Plate cy={86} />
      <path d="M12 72q0-26 48-26t48 26q0 12-48 12T12 72Z" fill={CREAM} />
      <path d="M26 66q10-12 34-12t34 12q-10 10-34 10t-34-10Z" fill={YELLOW} />
      <path d="M34 62q12-10 26-4t24 2" strokeWidth="3" />
      <path d="M44 56q14-12 32 0" stroke={RED} strokeWidth="5" />
      <path d="M86 48q10-4 12 4-8 6-12-4Z" fill={GREEN} />
    </Art>
  )
}

export function Steak() {
  return (
    <Art label="牛排：盤子上一塊有烤痕的牛排，旁邊一副刀叉">
      <Plate cy={88} />
      <path d="M18 56q10-18 32-14t34 2 16 20-18 22-34 4-30-8-0-26Z" fill={DARK} />
      <g strokeWidth="2.8" stroke={L}>
        <path d="M30 56l14 24M48 50l14 26M66 50l12 24" />
      </g>
      <path d="M104 46v40M110 46v40" strokeWidth="2.6" />
    </Art>
  )
}

export function Brunch() {
  return (
    <Art label="早午餐：盤子上有太陽蛋、吐司和培根">
      <Plate cy={94} />
      <path d="M10 76q0-28 50-28t50 28q0 12-50 12T10 76Z" fill={CREAM} />
      {/* 太陽蛋 */}
      <path d="M20 68q0-20 20-18t18 14-18 14-20-10Z" fill={WHITE} />
      <circle cx="38" cy="64" r="7" fill={YELLOW} stroke="none" />
      {/* 吐司 */}
      <path d="M66 46h32v24H66Z" fill={YELLOW} />
      <path d="M70 52h24M70 60h18" strokeWidth="2.4" stroke={BROWN} />
      {/* 培根 */}
      <path d="M22 80q10-8 20 0t20 0 20 0" strokeWidth="7" stroke={DARK} />
      <path d="M22 80q10-8 20 0t20 0 20 0" strokeWidth="2.2" />
    </Art>
  )
}

export function Sandwich() {
  return (
    <Art label="三明治：切成三角形的吐司，中間夾蛋和生菜">
      <path d="M16 90L60 24l44 66Z" fill={YELLOW} />
      <path d="M30 70h60" stroke={GREEN} strokeWidth="7" />
      <path d="M26 78h68" stroke={WHITE} strokeWidth="7" />
      <path d="M26 78h68M30 70h60" strokeWidth="2.2" />
      <path d="M16 90h88" strokeWidth="4" />
    </Art>
  )
}

export function Salad() {
  return (
    <Art label="沙拉：一碗生菜，上面有小番茄和小黃瓜">
      <path d="M14 58h92c0 26-20 42-46 42S14 84 14 58Z" fill={WHITE} />
      <path d="M22 58q10-16 26-8t24-10 26 18Z" fill={GREEN} />
      <circle cx="40" cy="48" r="8" fill={RED} />
      <circle cx="76" cy="46" r="8" fill={GREEN} />
      <path d="M56 42h14v10H56Z" fill={YELLOW} />
      <path d="M14 58h92" strokeWidth="3.5" />
    </Art>
  )
}

/* ---------- 韓式、東南亞、港式 ---------- */

export function Bibimbap() {
  return (
    <Art label="韓式拌飯：石鍋裡分區排著配料，中間一顆蛋黃">
      <path d="M14 56C14 86 34 100 60 100S106 86 106 56Z" fill={DARK} />
      <ellipse cx="60" cy="56" rx="46" ry="14" fill={WHITE} />
      <path d="M16 54q10-10 28-8l-2 10Z" fill={GREEN} />
      <path d="M60 44q20 0 30 8l-28 4Z" fill={RED} />
      <path d="M22 62q14 8 34 8l-4-10Z" fill={YELLOW} />
      <path d="M68 62q16 0 26-6-6 12-28 12Z" fill={BROWN} />
      <circle cx="60" cy="56" r="9" fill={YELLOW} />
      <path d="M46 100h28" strokeWidth="4" />
    </Art>
  )
}

export function KoreanChicken() {
  return (
    <Art label="韓式炸雞：盤子上裹著紅色甜辣醬的雞塊">
      <Plate />
      {[
        [34, 60],
        [60, 52],
        [86, 60],
        [47, 74],
        [73, 74],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="12" fill={RED} />
      ))}
      <g stroke={WHITE} strokeWidth="2.6">
        <path d="M34 56h4M60 48h4M86 56h4M47 70h4M73 70h4" />
      </g>
    </Art>
  )
}

export function Thai() {
  return (
    <Art label="泰式料理：一碗酸辣湯，有蝦子和辣椒">
      <Steam />
      <Bowl fill={CREAM} broth={RED} />
      <path d="M34 54q14-10 22 2-8 10-22-2Z" fill={PINK} />
      <path d="M58 60q16-8 24 2-10 8-24-2Z" fill={PINK} />
      <path d="M80 48q12 2 14 10" stroke={RED} strokeWidth="5" />
      <g stroke={GREEN} strokeWidth="3.2">
        <path d="M30 64h8M68 48h8" />
      </g>
      <BowlFoot />
    </Art>
  )
}

export function Pho() {
  return (
    <Art label="越南河粉：一碗清湯河粉，有牛肉片和香菜">
      <Steam />
      <Bowl fill={WHITE} broth={YELLOW} />
      <g strokeWidth="4" stroke={CREAM}>
        <path d="M28 58h64M32 66h56" />
      </g>
      <g strokeWidth="2.4">
        <path d="M28 58h64M32 66h56" />
      </g>
      <path d="M34 50h24v10H34Z" fill={PINK} />
      <path d="M66 46q14-4 18 6-10 6-18-6Z" fill={GREEN} />
      <BowlFoot />
    </Art>
  )
}

export function DimSum() {
  return (
    <Art label="港式飲茶：兩層疊起來的竹蒸籠，旁邊一杯茶">
      <Steam x={48} />
      {/* 下層蒸籠 */}
      <path d="M12 76h74v12c0 7-17 11-37 11s-37-4-37-11Z" fill={CREAM} />
      <ellipse cx="49" cy="76" rx="37" ry="10" fill={CREAM} />
      {/* 上層蒸籠 */}
      <path d="M12 54h74v12c0 7-17 11-37 11s-37-4-37-11Z" fill={CREAM} />
      <ellipse cx="49" cy="54" rx="37" ry="10" fill={CREAM} />
      {/* 露出來的一顆包子 */}
      <path d="M36 54a13 11 0 0 1 26 0Z" fill={WHITE} />
      {/* 茶杯 */}
      <path d="M92 74h20v12a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8Z" fill={BLUE} />
      <path d="M112 78q7 0 7 5t-7 5" />
    </Art>
  )
}

/* ---------- 台式小吃 ---------- */

export function Rechao() {
  return (
    <Art label="熱炒：一只炒鍋，裡面是正在翻炒的料">
      <Steam x={52} />
      <path d="M92 62l24-8" strokeWidth="6" />
      <path d="M8 58h84c0 24-18 38-42 38S8 82 8 58Z" fill={DEEPBLUE} />
      <ellipse cx="50" cy="58" rx="42" ry="12" fill={BROWN} />
      <path d="M22 54q10-10 20 0t20 0" stroke={GREEN} strokeWidth="5" />
      <circle cx="68" cy="56" r="7" fill={RED} />
      <circle cx="34" cy="60" r="6" fill={YELLOW} />
    </Art>
  )
}

export function Luwei() {
  return (
    <Art label="滷味：盤子上有滷蛋、海帶和幾串滷味">
      <Plate />
      <ellipse cx="32" cy="70" rx="15" ry="13" fill={CREAM} />
      <path d="M52 62h34v16H52Z" fill={DARK} />
      <path d="M58 68h22" stroke={CREAM} strokeWidth="2.4" />
      <path d="M92 40v36" strokeWidth="3" />
      <circle cx="92" cy="52" r="8" fill={BROWN} />
      <circle cx="92" cy="70" r="8" fill={BROWN} />
    </Art>
  )
}

export function Congee() {
  return (
    <Art label="鹹粥：一碗白粥，撒上蔥花，旁邊一根油條">
      <Steam x={54} />
      <Bowl fill={BLUE} broth={WHITE} />
      <path d="M30 58q10 6 20 0t20 0 20 0" stroke={CREAM} strokeWidth="3" />
      <g stroke={GREEN} strokeWidth="3.4">
        <path d="M40 54h8M56 60h8M74 54h8" />
      </g>
      <path d="M96 30v34" strokeWidth="9" stroke={YELLOW} />
      <path d="M96 30v34" strokeWidth="2.6" />
      <BowlFoot />
    </Art>
  )
}

export function Veggie() {
  return (
    <Art label="素食自助餐：一個三格餐盤，裝著白飯和兩樣青菜">
      <path d="M10 46h100v44a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10Z" fill={CREAM} />
      <path d="M60 46v54M60 72h50" />
      <path d="M18 70q20-16 34 0v26H18Z" fill={WHITE} />
      <path d="M66 52h38v16H66Z" fill={GREEN} />
      <path d="M74 56v8M86 56v8M96 56v8" strokeWidth="2.4" />
      <path d="M66 78h38v18H66Z" fill={YELLOW} />
      <circle cx="78" cy="87" r="4" fill={GREEN} stroke="none" />
      <circle cx="92" cy="87" r="4" fill={GREEN} stroke="none" />
    </Art>
  )
}

export function Dessert() {
  return (
    <Art label="甜點：盤子上的布丁，淋著焦糖，上面有一顆櫻桃">
      <Plate cy={92} />
      <path d="M26 42h68l-10 48a6 6 0 0 1-6 5H42a6 6 0 0 1-6-5Z" fill={YELLOW} />
      <path d="M26 42h68q-4 12-34 12T26 42Z" fill={BROWN} />
      <circle cx="60" cy="30" r="9" fill={RED} />
      <path d="M62 22q4-10 12-10" strokeWidth="3" />
      <g stroke={WHITE} strokeWidth="3">
        <path d="M44 66h4M70 72h4M54 80h4" />
      </g>
    </Art>
  )
}

export function Convenience() {
  return (
    <Art label="便利商店：一個三角御飯糰和一杯飲料">
      {/* 御飯糰 */}
      <path d="M40 32l26 52H14Z" fill={WHITE} />
      <path d="M23 70h34l9 14H14Z" fill={L} />
      {/* 飲料杯 */}
      <path d="M76 44h32l-5 44a8 8 0 0 1-8 7h-6a8 8 0 0 1-8-7Z" fill={BLUE} />
      <path d="M74 44h36" strokeWidth="4" />
      <path d="M98 42V20" strokeWidth="3.5" />
    </Art>
  )
}

/* ---------- M3 新增：素食、早餐，以及只有一張的類別 ---------- */

export function VegBento() {
  return (
    <Art label="蔬食便當：一個分格飯盒，白飯配兩格青菜">
      <path d="M14 50h92v44a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8Z" fill={CREAM} />
      <path d="M60 50v52" />
      <path d="M20 68q18-16 36 0v30H20Z" fill={WHITE} />
      <circle cx="38" cy="82" r="5" fill={GREEN} stroke="none" />
      <path d="M66 58h34v18H66Z" fill={GREEN} />
      <path d="M74 62v10M84 62v10M93 62v10" strokeWidth="2.4" />
      <path d="M66 82h34v16H66Z" fill={YELLOW} />
      <circle cx="76" cy="90" r="4" fill={GREEN} stroke="none" />
      <circle cx="90" cy="90" r="4" fill={RED} stroke="none" />
      <path d="M52 34q16-10 22 2-14 8-22-2Z" fill={GREEN} />
    </Art>
  )
}

export function VegNoodle() {
  return (
    <Art label="素麵線：一碗細麵線，上面有薑絲和香菜">
      <Steam x={58} />
      <Bowl fill={CREAM} broth={BROWN} />
      <g strokeWidth="2.4">
        <path d="M24 56q7 6 14 0t14 0 14 0 14 0 14 0" />
        <path d="M28 63q7 5 13 0t13 0 13 0 13 0" />
        <path d="M32 70q8 5 15 0t15 0 15 0" />
      </g>
      <g stroke={GREEN} strokeWidth="3.4">
        <path d="M44 50h10M66 48h10M56 58h8" />
      </g>
      <BowlFoot />
    </Art>
  )
}

export function VegCurry() {
  return (
    <Art label="蔬食咖哩：盤子一半白飯，一半咖哩醬和蔬菜">
      <Plate cy={88} />
      <path d="M12 76q0-30 48-30t48 30q0 12-48 12T12 76Z" fill={YELLOW} />
      <path d="M60 48q-30 0-42 22 12 10 42 10Z" fill={WHITE} />
      <circle cx="76" cy="60" r="6" fill={GREEN} />
      <circle cx="95" cy="70" r="5" fill={RED} />
      <path d="M80 76h14v8H80Z" fill={GREEN} />
    </Art>
  )
}

export function VegPotsticker() {
  return (
    <Art label="素食鍋貼：盤子上三個煎得金黃的鍋貼，上面一片青菜">
      <Plate />
      <path d="M50 36q16-10 22 2-14 8-22-2Z" fill={GREEN} />
      {[26, 48, 70].map((x, i) => (
        <g key={i}>
          <path d={`M${x} 56h26q8 0 8 12t-8 12H${x}q-8 0-8-12t8-12Z`} fill={CREAM} />
          <path d={`M${x} 74h26q8 0 8 6H${x - 2}q-6 0-6-6Z`} fill={YELLOW} />
          <path d={`M${x + 4} 62h18`} strokeWidth="2.4" stroke={GREEN} />
        </g>
      ))}
    </Art>
  )
}

export function Soymilk() {
  return (
    <Art label="豆漿油條：一杯熱豆漿，旁邊兩根油條">
      <Steam x={38} />
      <path d="M16 48h44l-6 48a8 8 0 0 1-8 7H30a8 8 0 0 1-8-7Z" fill={CREAM} />
      <path d="M14 48h48" strokeWidth="4" />
      <rect x="74" y="38" width="14" height="58" rx="7" fill={YELLOW} />
      <rect x="92" y="38" width="14" height="58" rx="7" fill={YELLOW} />
    </Art>
  )
}

export function Douhua() {
  return (
    <Art label="豆花：一碗豆花，上面有三顆花生">
      <Bowl fill={BLUE} broth={CREAM} />
      <path d="M26 58q16-14 34-14t34 14q-14 10-34 10t-34-10Z" fill={WHITE} />
      {[
        [48, 52],
        [62, 47],
        [76, 53],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5" fill={BROWN} />
      ))}
      <BowlFoot />
    </Art>
  )
}

export function ShavedIce() {
  return (
    <Art label="剉冰：一碗堆高的刨冰，上面有三樣配料">
      <path d="M18 64h84c0 24-18 38-42 38S18 88 18 64Z" fill={BLUE} />
      <path d="M26 64q6-34 34-34t34 34Z" fill={WHITE} />
      <circle cx="48" cy="46" r="7" fill={RED} />
      <circle cx="72" cy="43" r="6" fill={YELLOW} />
      <circle cx="61" cy="56" r="6" fill={GREEN} />
      <path d="M18 64h84" strokeWidth="3.5" />
    </Art>
  )
}

export function Danbing() {
  return (
    <Art label="蛋餅：盤子上切成三段的蛋餅捲">
      <Plate cy={94} />
      {[20, 50, 80].map((x, i) => (
        <g key={i}>
          <path d={`M${x} 52h22v32a6 6 0 0 1-6 6h-10a6 6 0 0 1-6-6Z`} fill={YELLOW} />
          <ellipse cx={x + 11} cy="52" rx="11" ry="5" fill={CREAM} />
          <ellipse cx={x + 11} cy="52" rx="4" ry="2" fill={YELLOW} />
        </g>
      ))}
    </Art>
  )
}

export function Tiebanmian() {
  return (
    <Art label="鐵板麵：鐵板上一坨麵，淋上黑胡椒醬，旁邊一顆蛋">
      <Steam x={46} />
      <path d="M8 66h104v12a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8Z" fill={DEEPBLUE} />
      <path d="M18 64q10-20 34-20t34 20q-14 8-34 8t-34-8Z" fill={YELLOW} />
      <path d="M26 58q8 5 15 0t15 0 15 0 15 0" strokeWidth="2.6" />
      <path d="M30 50q16-10 34 0" stroke={DARK} strokeWidth="5" />
      <circle cx="94" cy="50" r="11" fill={WHITE} />
      <circle cx="94" cy="50" r="5" fill={YELLOW} stroke="none" />
    </Art>
  )
}

export function TurnipCake() {
  return (
    <Art label="蘿蔔糕：盤子上三塊煎到金黃的蘿蔔糕">
      <Plate cy={92} />
      {[
        [20, 54],
        [50, 46],
        [80, 54],
      ].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x} ${y}h28v30H${x}Z`} fill={CREAM} />
          <path d={`M${x} ${y + 22}h28v8H${x}Z`} fill={YELLOW} />
          <g stroke={GREEN} strokeWidth="2.4">
            <path d={`M${x + 6} ${y + 8}h6M${x + 16} ${y + 14}h6`} />
          </g>
        </g>
      ))}
    </Art>
  )
}

export function RoastMeat() {
  return (
    <Art label="燒臘飯：一盤白飯鋪著燒肉片，旁邊一把青菜">
      <Plate cy={92} />
      <path d="M12 78q0-28 48-28t48 28q0 12-48 12T12 78Z" fill={WHITE} />
      {[
        [24, 58],
        [48, 54],
        [72, 58],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y}h20v20H${x}Z`} fill={BROWN} />
      ))}
      <path d="M96 58q12 4 7 18-13 0-7-18Z" fill={GREEN} />
    </Art>
  )
}

export function Wonton() {
  return (
    <Art label="雲吞麵：一碗清湯麵，上面有兩顆雲吞和蔥花">
      <Steam x={56} />
      <Bowl fill={WHITE} broth={CREAM} />
      <g strokeWidth="2.8">
        <path d="M26 62q8 6 16 0t16 0 16 0 16 0" />
        <path d="M30 69q8 5 15 0t15 0 15 0" />
      </g>
      {[
        [42, 50],
        [78, 52],
      ].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x - 14} ${y + 10}q0-16 14-16t14 16Z`} fill={CREAM} />
          <path d={`M${x - 9} ${y + 2}q5-6 5 0t5 0`} strokeWidth="2.2" />
        </g>
      ))}
      <g stroke={GREEN} strokeWidth="3.2">
        <path d="M56 44h10" />
      </g>
      <BowlFoot />
    </Art>
  )
}

export function Buffet() {
  return (
    <Art label="自助餐：一個大圓盤，夾了白飯和四樣菜，旁邊一支夾子">
      <Plate cy={88} fill={DEEPBLUE} />
      <path d="M10 76q0-26 50-26t50 26q0 12-50 12T10 76Z" fill={WHITE} />
      <path d="M16 72q6-20 24-20t24 20q-12 8-24 8t-24-8Z" fill={CREAM} />
      <path d="M62 62q8-12 18 0-6 10-18 0Z" fill={GREEN} />
      <path d="M82 58q10-10 18 2-8 10-18-2Z" fill={DARK} />
      <path d="M68 74q10-8 18 2-10 8-18-2Z" fill={YELLOW} />
      <circle cx="96" cy="74" r="6" fill={RED} />
      <g strokeWidth="4">
        <path d="M24 44q8-14 18-2M24 44q-8-14 2-18" />
      </g>
    </Art>
  )
}

/* ---------- M3 第二批：早餐與宵夜 ---------- */

export function Shaobing() {
  return (
    <Art label="燒餅夾蛋：一塊長形燒餅，中間夾著蛋，表面有芝麻">
      <Plate cy={94} />
      {/* 夾在中間的蛋，先畫才會被餅蓋住一半 */}
      <path d="M22 58q18-12 38 0t34-4v22H22Z" fill={WHITE} />
      <circle cx="56" cy="60" r="7" fill={YELLOW} />
      {/* 上下兩片餅 */}
      <path d="M14 42h92a8 8 0 0 1 0 20H14a8 8 0 0 1 0-20Z" fill={YELLOW} />
      <path d="M14 70h92a9 9 0 0 1 0 20H14a9 9 0 0 1 0-20Z" fill={YELLOW} />
      <g strokeWidth="2.6">
        <path d="M30 50h4M48 48h4M66 52h4M84 49h4" />
      </g>
    </Art>
  )
}

export function Baozi() {
  return (
    <Art label="包子饅頭：竹蒸籠裡兩顆白包子">
      <Steam x={60} />
      <Steamer y={56} />
      {[
        [40, 50],
        [80, 50],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="18" fill={WHITE} />
          <path d={`M${x - 9} ${y - 7}q4 5 9 0t9 0`} strokeWidth="2.2" />
        </g>
      ))}
    </Art>
  )
}

export function Toast() {
  return (
    <Art label="碳烤吐司：兩片烤過的吐司疊著，上面有烤痕">
      <Plate cy={94} />
      <path d="M16 56h58v32H16Z" fill={CREAM} />
      <g stroke={BROWN} strokeWidth="3">
        <path d="M24 64h42M24 74h42M24 82h42" />
      </g>
      <path d="M48 38h58v32H48Z" fill={YELLOW} />
      <g stroke={BROWN} strokeWidth="3">
        <path d="M56 46h42M56 56h42M56 64h42" />
      </g>
    </Art>
  )
}

export function CongeeSet() {
  return (
    <Art label="清粥小菜：一碗白粥，旁邊兩碟小菜">
      <Steam x={44} />
      <path d="M10 56C10 82 26 94 46 94S82 82 82 56Z" fill={BLUE} />
      <ellipse cx="46" cy="56" rx="36" ry="11" fill={WHITE} />
      <path d="M22 56q8 5 16 0t16 0 16 0" stroke={CREAM} strokeWidth="2.6" />
      <path d="M36 94h20" strokeWidth="4" />
      <ellipse cx="98" cy="58" rx="18" ry="7" fill={CREAM} />
      <path d="M86 58q4 8 12 8t12-8Z" fill={GREEN} />
      <ellipse cx="98" cy="82" rx="18" ry="7" fill={CREAM} />
      <path d="M86 82q4 8 12 8t12-8Z" fill={DARK} />
    </Art>
  )
}

export function Oden() {
  return (
    <Art label="關東煮：一個方形湯鍋，裡面插著三串食材">
      <Steam x={60} />
      <path d="M10 56h100v34a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8Z" fill={DEEPBLUE} />
      <path d="M10 62h100" strokeWidth="2.6" />
      <g>
        <path d="M30 34v34" strokeWidth="3" />
        <path d="M22 44h16v20H22Z" fill={CREAM} />
      </g>
      <g>
        <path d="M60 30v38" strokeWidth="3" />
        <circle cx="60" cy="46" r="12" fill={WHITE} />
      </g>
      <g>
        <path d="M90 34v34" strokeWidth="3" />
        <path d="M80 42h20l-4 22H84Z" fill={YELLOW} />
      </g>
    </Art>
  )
}

export function Skewer() {
  return (
    <Art label="串燒：三支烤肉串放在烤架上">
      <Steam x={60} />
      <ellipse cx="60" cy="86" rx="48" ry="14" fill={DEEPBLUE} />
      <path d="M16 86h88" strokeWidth="2.6" />
      {[30, 60, 90].map((x, i) => (
        <g key={i}>
          <path d={`M${x} 26v56`} strokeWidth="3" />
          {[36, 52, 68].map((y, j) => (
            <rect key={j} x={x - 10} y={y - 7} width="20" height="14" rx="4" fill={j === 1 ? BROWN : DARK} />
          ))}
        </g>
      ))}
    </Art>
  )
}

export function Malatang() {
  return (
    <Art label="麻辣燙：一碗紅通通的湯，裡面有蔬菜和辣椒">
      <Steam x={56} />
      <Bowl fill={CREAM} broth={RED} />
      <path d="M30 56q8 6 16 0t16 0 16 0 16 0" stroke={DARK} strokeWidth="2.6" />
      <path d="M32 50q10-12 20 0-10 10-20 0Z" fill={GREEN} />
      <circle cx="62" cy="48" r="7" fill={WHITE} />
      <path d="M78 46q14 2 16 10-14 2-16-10Z" fill={RED} />
      <BowlFoot />
    </Art>
  )
}

export function InstantNoodle() {
  return (
    <Art label="泡麵：一個碗裝泡麵，旁邊一支叉子">
      <Steam x={50} />
      <path d="M18 50h66l-7 44a10 10 0 0 1-10 9H35a10 10 0 0 1-10-9Z" fill={CREAM} />
      <path d="M14 50h74" strokeWidth="4" />
      <path d="M26 64h50" strokeWidth="2.6" />
      <path d="M30 58q7 6 13 0t13 0 13 0" strokeWidth="2.6" stroke={YELLOW} />
      <path d="M102 34v64" strokeWidth="3" />
      <path d="M96 34v14M108 34v14" strokeWidth="3" />
    </Art>
  )
}

export function Sausage() {
  return (
    <Art label="大腸包小腸：一條糯米腸剖開，夾著一條香腸">
      <Plate cy={92} />
      <path d="M12 64h96a14 14 0 0 1 0 20H12a14 14 0 0 1 0-20Z" fill={CREAM} />
      <path d="M18 56h84a12 12 0 0 1 0 18H18a12 12 0 0 1 0-18Z" fill={BROWN} />
      <g strokeWidth="2.4">
        <path d="M34 60v10M56 58v12M78 60v10" />
      </g>
      <path d="M26 86h16M58 88h16" stroke={GREEN} strokeWidth="3.4" />
    </Art>
  )
}

export function ArmyStew() {
  return (
    <Art label="部隊鍋：一鍋紅湯，裡面有香腸、年糕和泡麵，兩側有鍋耳">
      <Steam x={60} />
      <path d="M16 58C16 86 34 100 60 100S104 86 104 58Z" fill={CREAM} />
      <ellipse cx="60" cy="58" rx="44" ry="13" fill={RED} />
      <path d="M12 62q-8 2-6 10M108 62q8 2 6 10" strokeWidth="3" />
      <path d="M28 56q10-6 20 0-10 6-20 0Z" fill={DARK} />
      <rect x="54" y="48" width="18" height="10" rx="3" fill={WHITE} />
      <path d="M80 54q12 2 14 8-12 2-14-8Z" fill={YELLOW} />
      <BowlFoot />
    </Art>
  )
}

export function Tteokbokki() {
  return (
    <Art label="辣炒年糕：盤子上堆著裹紅醬的長條年糕">
      <Plate />
      {[
        [36, 54],
        [56, 50],
        [76, 56],
        [46, 70],
        [68, 72],
      ].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="24" height="11" rx="5" fill={RED} />
      ))}
      <path d="M86 46q12 4 12 12" strokeWidth="3" stroke={GREEN} />
    </Art>
  )
}

export function HainanChicken() {
  return (
    <Art label="海南雞飯：盤子上一半白飯、一半切片雞肉，旁邊三小碟沾醬">
      <Plate />
      <path d="M22 76q6-26 28-26t28 26Z" fill={CREAM} />
      <g fill={WHITE}>
        <rect x="26" y="56" width="22" height="9" rx="4" />
        <rect x="32" y="68" width="22" height="9" rx="4" />
      </g>
      <path d="M56 58h26v18H56Z" fill={YELLOW} />
      <path d="M62 58v18M70 58v18" strokeWidth="2.6" />
      <g strokeWidth="2.6">
        <circle cx="92" cy="58" r="7" fill={RED} />
        <circle cx="98" cy="74" r="7" fill={GREEN} />
      </g>
    </Art>
  )
}

export function PadKrapow() {
  return (
    <Art label="打拋豬飯：盤子上白飯配碎肉，上面一顆荷包蛋和九層塔">
      <Plate />
      <path d="M20 78q6-28 30-28t30 28Z" fill={CREAM} />
      <path d="M30 64q12-10 26-8t24 10q-14 8-28 8t-22-10Z" fill={DARK} />
      <ellipse cx="62" cy="56" rx="20" ry="12" fill={WHITE} />
      <circle cx="62" cy="56" r="7" fill={YELLOW} />
      <path d="M88 60q12-6 14 2-10 6-14-2Z" fill={GREEN} />
    </Art>
  )
}

/* ---------- 補到每類 6 張：韓式、東南亞、港式、甜點、其他 ---------- */

export function KimchiStew() {
  return (
    <Art label="泡菜鍋：一鍋紅湯，裡面有豆腐、泡菜和蔥花">
      <Steam />
      <Bowl fill={CREAM} broth={RED} />
      <g fill={WHITE} strokeWidth="2.6">
        <rect x="30" y="48" width="20" height="14" rx="3" />
        <rect x="38" y="62" width="20" height="12" rx="3" />
      </g>
      <path d="M62 52q16-8 26 2-10 10-26 2Z" fill={BROWN} />
      <g stroke={GREEN} strokeWidth="4">
        <path d="M66 66h12" />
      </g>
      <BowlFoot />
    </Art>
  )
}

export function KoreanBbq() {
  return (
    <Art label="韓式烤肉：烤盤上三片五花肉，旁邊一疊生菜">
      <Steam x={46} />
      <path d="M8 66h104v12a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8Z" fill={DEEPBLUE} />
      <path d="M12 66q6-8 20-8h60q14 0 20 8Z" fill={CREAM} />
      {[18, 44, 70].map((x, i) => (
        <g key={i}>
          <path d={`M${x} 46h22v14H${x}Z`} fill={DARK} />
          <path d={`M${x} 52h22`} stroke={CREAM} strokeWidth="3" />
        </g>
      ))}
      <path d="M92 44q16 0 16 12t-16 10q8-10 0-22Z" fill={GREEN} />
    </Art>
  )
}

export function Laksa() {
  return (
    <Art label="叻沙：一碗橘紅色濃湯米粉，上面有蝦子和豆芽">
      <Steam />
      <Bowl fill={CREAM} broth={BROWN} />
      <g strokeWidth="3.2">
        <path d="M26 58q8 7 16 0t16 0 16 0 16 0" />
        <path d="M32 66q8 6 14 0t14 0 14 0" />
      </g>
      <path d="M62 48q14-6 20 4t-14 8q-10-2-6-12Z" fill={PINK} />
      <g stroke={YELLOW} strokeWidth="3.5">
        <path d="M28 48q8 4 14 0M34 42q8 4 14 0" />
      </g>
      <BowlFoot />
    </Art>
  )
}

export function NasiGoreng() {
  return (
    <Art label="印尼炒飯：盤子上一座炒飯，上面蓋著一顆荷包蛋">
      <Plate />
      <path d="M20 78q6-30 30-30t30 30Z" fill={YELLOW} />
      <g stroke={DARK} strokeWidth="2.6">
        <path d="M34 70h10M52 64h10M68 72h8" />
      </g>
      <ellipse cx="58" cy="54" rx="21" ry="12" fill={WHITE} />
      <circle cx="58" cy="54" r="7" fill={YELLOW} />
      <path d="M86 64q14-4 16 4-10 6-16-4Z" fill={GREEN} />
    </Art>
  )
}

export function PineappleBun() {
  return (
    <Art label="菠蘿油：一個菠蘿包從中間切開，夾著一片奶油">
      <Plate cy={94} />
      <path d="M22 60a38 30 0 0 1 76 0v8H22Z" fill={YELLOW} />
      <g strokeWidth="2.6">
        <path d="M38 40q6 10 0 20M60 34q6 12 0 24M82 40q6 10 0 20" />
        <path d="M30 50q30-8 60 0" />
      </g>
      <path d="M22 68h76v6H22Z" fill={CREAM} />
      <path d="M44 66h28v10H44Z" fill={WHITE} />
      <path d="M22 74h76v8a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8Z" fill={BROWN} />
    </Art>
  )
}

export function BeefChowFun() {
  return (
    <Art label="乾炒牛河：盤子上一堆寬河粉和牛肉片，撒著豆芽">
      <Plate />
      <g fill={CREAM} strokeWidth="2.6">
        <path d="M18 72q20-18 44-14t40 10q-20 12-44 10T18 72Z" />
      </g>
      <g strokeWidth="2.6">
        <path d="M26 66q20-12 42-8M30 76q22-10 46-6" />
      </g>
      <path d="M40 56h22v12H40Z" fill={DARK} />
      <path d="M66 60h18v10H66Z" fill={DARK} />
      <g stroke={YELLOW} strokeWidth="3">
        <path d="M30 56q8 4 14 0M86 56q-8 4-14 0" />
      </g>
    </Art>
  )
}

export function Waffle() {
  return (
    <Art label="鬆餅：盤子上一片格子鬆餅，淋糖漿，上面一球奶油">
      <Plate cy={94} />
      <path d="M24 50h72v34H24Z" fill={YELLOW} />
      <g strokeWidth="2.6">
        <path d="M48 50v34M72 50v34M24 62h72M24 74h72" />
      </g>
      <path d="M24 50q18 10 36 0t36 0" stroke={BROWN} strokeWidth="4" />
      <circle cx="60" cy="40" r="10" fill={WHITE} />
    </Art>
  )
}

export function Taiyaki() {
  return (
    <Art label="鯛魚燒：一隻魚形狀的烤餅，咬開的地方露出紅豆餡">
      <path d="M18 56q22-26 50-26 22 0 30 14l-14 12 14 12q-8 14-30 14-28 0-50-26Z" fill={YELLOW} />
      <path d="M64 44q14-6 20 4t-16 10q-10-4-4-14Z" fill={RED} />
      <circle cx="40" cy="48" r="4" fill={L} />
      <g strokeWidth="2.6">
        <path d="M52 36q6 10 0 22M66 32q4 12 0 26" />
      </g>
      <path d="M26 86h68" strokeWidth="3.5" stroke={DEEPBLUE} />
    </Art>
  )
}

export function RedBeanSoup() {
  return (
    <Art label="紅豆湯：一碗熱紅豆湯，裡面浮著幾顆紅豆和一顆湯圓">
      <Steam />
      <Bowl fill={CREAM} broth={BROWN} />
      {[
        [38, 54],
        [50, 60],
        [70, 56],
        [84, 62],
        [60, 50],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="5" ry="4" fill={RED} strokeWidth="2.4" />
      ))}
      <circle cx="60" cy="66" r="9" fill={WHITE} />
      <BowlFoot />
    </Art>
  )
}

export function Bakery() {
  return (
    <Art label="麵包店：托盤上一條吐司、一個圓麵包和一支法國麵包">
      <path d="M10 82h100v10a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6Z" fill={DEEPBLUE} />
      <path d="M14 54h34v28H14Z" fill={YELLOW} />
      <path d="M14 54q8-12 17-12t17 12Z" fill={CREAM} />
      <circle cx="68" cy="68" r="15" fill={BROWN} />
      <path d="M60 62q8 4 16 0" strokeWidth="2.6" />
      <path d="M88 36q14 6 14 24t-14 22q6-22 0-46Z" fill={YELLOW} />
      <g strokeWidth="2.4">
        <path d="M92 48h8M92 60h8M92 72h8" />
      </g>
    </Art>
  )
}

export function FrozenMeal() {
  return (
    <Art label="微波調理包：一個方形餐盒，蓋膜掀開一角，旁邊三道熱氣">
      <Steam x={60} />
      <path d="M16 54h88v30a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8Z" fill={DEEPBLUE} />
      <path d="M16 54h88l-10 10H26Z" fill={CREAM} />
      <path d="M86 54l18-10" strokeWidth="3" />
      <g fill={YELLOW} strokeWidth="2.6">
        <rect x="28" y="68" width="24" height="14" rx="3" />
      </g>
      <g fill={DARK} strokeWidth="2.6">
        <rect x="58" y="68" width="30" height="14" rx="3" />
      </g>
    </Art>
  )
}

export function Shawarma() {
  return (
    <Art label="沙威瑪：一個捲餅斜切，露出裡面的肉和生菜">
      <Plate cy={96} />
      <path d="M34 90L58 24q4-10 12-4l20 16q8 6 0 12L46 94Z" fill={CREAM} />
      <path d="M58 48q16-6 22 4t-20 10q-8-6-2-14Z" fill={DARK} />
      <path d="M52 62q18 0 22 10-14 6-24-2Z" fill={GREEN} />
      <path d="M48 76q16 2 20 8" stroke={RED} strokeWidth="3" />
    </Art>
  )
}

export const FOOD_ART: Record<string, () => ReactElement> = {
  ramen: Ramen,
  beefnoodle: BeefNoodle,
  drynoodle: DryNoodle,
  dumpling: Dumpling,
  potsticker: Potsticker,
  xiaolongbao: Xiaolongbao,
  luroufan: Luroufan,
  bento: Bento,
  curry: Curry,
  donburi: Donburi,
  sushi: Sushi,
  sashimi: Sashimi,
  hotpot: Hotpot,
  guoshao: Guoshao,
  yakiniku: Yakiniku,
  teppanyaki: Teppanyaki,
  saltycrispy: SaltyCrispy,
  friedchicken: FriedChicken,
  burger: Burger,
  pizza: Pizza,
  pasta: Pasta,
  steak: Steak,
  brunch: Brunch,
  sandwich: Sandwich,
  salad: Salad,
  bibimbap: Bibimbap,
  koreanchicken: KoreanChicken,
  thai: Thai,
  pho: Pho,
  dimsum: DimSum,
  rechao: Rechao,
  luwei: Luwei,
  congee: Congee,
  veggie: Veggie,
  dessert: Dessert,
  convenience: Convenience,
  vegbento: VegBento,
  vegnoodle: VegNoodle,
  vegcurry: VegCurry,
  vegpotsticker: VegPotsticker,
  soymilk: Soymilk,
  douhua: Douhua,
  shavedice: ShavedIce,
  danbing: Danbing,
  tiebanmian: Tiebanmian,
  turnipcake: TurnipCake,
  roastmeat: RoastMeat,
  wonton: Wonton,
  buffet: Buffet,
  shaobing: Shaobing,
  baozi: Baozi,
  toast: Toast,
  congeeset: CongeeSet,
  oden: Oden,
  skewer: Skewer,
  malatang: Malatang,
  instantnoodle: InstantNoodle,
  sausage: Sausage,
  armystew: ArmyStew,
  tteokbokki: Tteokbokki,
  hainanchicken: HainanChicken,
  padkrapow: PadKrapow,
  kimchistew: KimchiStew,
  koreanbbq: KoreanBbq,
  laksa: Laksa,
  nasigoreng: NasiGoreng,
  pineapplebun: PineappleBun,
  beefchowfun: BeefChowFun,
  waffle: Waffle,
  taiyaki: Taiyaki,
  redbeansoup: RedBeanSoup,
  bakery: Bakery,
  frozenmeal: FrozenMeal,
  shawarma: Shawarma,
}
