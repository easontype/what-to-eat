// 把 dist/ 的 HTML + CSS + JS 合併成一個 single.html，方便傳到手機或發佈
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const dist = 'dist'
const assets = join(dist, 'assets')
const files = readdirSync(assets)
const css = files.find((f) => f.endsWith('.css'))
const js = files.find((f) => f.endsWith('.js'))

let html = readFileSync(join(dist, 'index.html'), 'utf8')
html = html.replace(
  new RegExp(`<link rel="stylesheet"[^>]*href="\\./assets/${css}"[^>]*>`),
  () => `<style>\n${readFileSync(join(assets, css), 'utf8')}\n</style>`,
)
html = html.replace(
  new RegExp(`<script[^>]*src="\\./assets/${js}"[^>]*></script>`),
  () => `<script type="module">\n${readFileSync(join(assets, js), 'utf8')}\n</script>`,
)

if (/(?:src|href)="\.\/assets\//.test(html)) throw new Error('還有檔案沒有內嵌：' + html.match(/\.\/assets\/\S+/g))

writeFileSync('single.html', html)
console.log('寫好了 single.html，' + Math.round(html.length / 1024) + ' KB')
