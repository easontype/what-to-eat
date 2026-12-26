// 產生 public/privacy.html 與 public/privacy-en.html。
//
// Google Play 要一個「公開網頁」的隱私權政策網址，不能只有 App 內的畫面。
// 這兩頁的文字和 App 內的隱私說明共用同一份字串表，所以不會兩邊走鐘。
// 這支在 `npm run build` 的第一步跑；字串表加了新的 privacy.* 鍵卻沒放進這裡，
// 下面的檢查會直接讓 build 失敗。
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const { zh } = await import('../src/i18n/zh.ts')
const { en } = await import('../src/i18n/en.ts')

// 日期與信箱只有一份，放在 Privacy.tsx，這裡讀出來不另外維護
const screen = readFileSync(join(root, 'src/screens/Privacy.tsx'), 'utf8')
const pick = (name) => {
  const m = screen.match(new RegExp(`export const ${name} = '([^']*)'`))
  if (!m) throw new Error(`Privacy.tsx 裡找不到 ${name}`)
  return m[1]
}
const UPDATED = pick('PRIVACY_UPDATED')
const EMAIL = pick('CONTACT_EMAIL')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** 這一頁用到哪些鍵，順序比照 src/screens/Privacy.tsx */
const used = new Set()
const make = (dict) => {
  const t = (k, ...a) => {
    if (!(k in dict)) throw new Error(`字串表沒有 ${k}`)
    used.add(k)
    const v = dict[k]
    return esc(typeof v === 'function' ? v(...a) : v)
  }
  const li = (label, body) => `<li><b>${t(label)}</b>${t(body)}</li>`
  const sec = (title, inner) => `<h2>${t(title)}</h2>\n${inner}`
  const p = (k) => `<p>${t(k)}</p>`

  return {
    title: t('privacy.title'),
    body: [
      `<h1>${t('privacy.title')}</h1>`,
      `<p class="muted">${t('privacy.updated', UPDATED)}</p>`,
      `<p class="lead">${t('privacy.lead')}</p>`,
      sec('privacy.keepTitle', `<ul>\n${li('privacy.keep1Label', 'privacy.keep1')}\n${li('privacy.keep2Label', 'privacy.keep2')}\n${li('privacy.keep3Label', 'privacy.keep3')}\n</ul>`),
      sec('privacy.noneTitle', `<ul>\n${['none1', 'none2', 'none3', 'none4', 'none5'].map((n) => `<li>${t('privacy.' + n)}</li>`).join('\n')}\n</ul>`),
      sec('privacy.outTitle', `<ul>\n${li('privacy.out1Label', 'privacy.out1')}\n${li('privacy.out2Label', 'privacy.out2')}\n${li('privacy.out3Label', 'privacy.out3')}\n</ul>`),
      sec('privacy.shopTitle', p('privacy.shop')),
      sec('privacy.allergyTitle', `<p>${t('privacy.allergyA')}<b>${t('privacy.allergyB')}</b>${t('privacy.allergyC')}</p>`),
      sec('privacy.ageTitle', p('privacy.age')),
      sec('privacy.deleteTitle', p('privacy.delete')),
      sec('privacy.contactTitle', `<p>${t('privacy.contact')}<a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a></p>`),
      sec('privacy.changeTitle', p('privacy.change')),
    ].join('\n\n'),
  }
}

const CSS = `
  :root { color-scheme: light }
  * { box-sizing: border-box }
  body {
    margin: 0; padding: 32px 20px 72px; background: #fff6e6; color: #5a3b36;
    font-family: Huninn, "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    font-size: 17px; line-height: 1.85; overflow-wrap: break-word;
  }
  main { max-width: 680px; margin: 0 auto }
  h1 { font-size: 30px; margin: 0 0 4px }
  h2 { font-size: 20px; margin: 34px 0 8px }
  p { margin: 0 0 14px }
  ul { margin: 0 0 14px; padding-left: 22px }
  li { margin-bottom: 10px }
  b { font-weight: 700 }
  a { color: #c93d45 }
  .muted { color: #8f736c; font-size: 15px }
  .lead { margin-top: 18px }
  .bar { display: flex; gap: 16px; justify-content: space-between; align-items: baseline;
         margin-bottom: 26px; font-size: 15px }
  .bar a { text-decoration: underline }
`

const page = (lang, htmlLang, otherHref, otherLabel) => {
  const { title, body } = make(lang === 'zh' ? zh : en)
  const brand = lang === 'zh' ? '敲碗吧' : 'Knock Knock'
  const back = lang === 'zh' ? '回到「敲碗吧」' : 'Back to Knock Knock'
  return `<!doctype html>
<html lang="${htmlLang}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}｜${brand}</title>
<meta name="robots" content="index,follow" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Huninn&display=swap" />
<style>${CSS}</style>
</head>
<body>
<main>
<div class="bar"><a href="./">${back}</a><a href="${otherHref}">${otherLabel}</a></div>
${body}
</main>
</body>
</html>
`
}

writeFileSync(join(root, 'public/privacy.html'), page('zh', 'zh-Hant', './privacy-en.html', 'English'))
writeFileSync(join(root, 'public/privacy-en.html'), page('en', 'en', './privacy.html', '中文'))

// 字串表多了 privacy.* 的鍵卻沒出現在這一頁，就讓 build 壞掉
const skip = new Set(['privacy.back', 'privacy.contactNone'])
const missing = Object.keys(zh).filter((k) => k.startsWith('privacy.') && !used.has(k) && !skip.has(k))
if (missing.length) throw new Error('這些 privacy 字串沒有放進公開頁：' + missing.join(', '))

console.log('寫好了 public/privacy.html 與 public/privacy-en.html')
