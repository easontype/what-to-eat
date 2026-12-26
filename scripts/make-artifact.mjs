// 從 dist/ 產生 artifact.html：Artifact 會自己包 <html><head><body>，
// 所以這裡只輸出 title / 字型連結 / style / #root / script。
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const assets = join('dist', 'assets')
const files = readdirSync(assets)
const css = readFileSync(join(assets, files.find((f) => f.endsWith('.css'))), 'utf8')
const js = readFileSync(join(assets, files.find((f) => f.endsWith('.js'))), 'utf8')

const out = `<title>今天吃什麼</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Huninn&display=swap">
<style>
${css}
</style>
<div id="root"></div>
<script type="module">
${js}
</script>
`

writeFileSync('artifact.html', out)
console.log('寫好了 artifact.html，' + Math.round(out.length / 1024) + ' KB')
