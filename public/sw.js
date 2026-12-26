// 離線用的 service worker（PRD 第 11 節：首次載入後，滑卡與紀錄可離線使用）。
// 刻意寫得很小，不裝 workbox，也不需要建置步驟：
// 檔名有雜湊，先列清單會過期，所以改成「用過就存起來」。

const VERSION = 'v2'
const CACHE = 'what-to-eat-' + VERSION

// 安裝時先把外殼抓下來，之後第一次離線打開才有東西可以顯示
const SHELL = ['./', './index.html', './manifest.webmanifest', './manifest-en.webmanifest', './icon.svg']

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      // 某一個檔抓不到不該讓整個安裝失敗
      .then((c) => Promise.allSettled(SHELL.map((u) => c.add(u))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('what-to-eat-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

/** 存一份，存不進去（容量滿、無痕模式）也不要讓畫面壞掉 */
async function keep(req, res) {
  try {
    const c = await caches.open(CACHE)
    await c.put(req, res)
  } catch {
    /* 存不下就算了 */
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return

  let url
  try {
    url = new URL(req.url)
  } catch {
    return
  }

  // 其他網域（Google 字型、Google 地圖）一律直接走網路，不留快取。
  // 隱私說明裡寫的就是這樣，不要偷偷存。
  if (url.origin !== self.location.origin) return

  // 開啟網頁本身：先試網路（才拿得到新版），失敗才用快取的外殼
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          void keep(req, res.clone())
          return res
        })
        .catch(async () => (await caches.match('./index.html')) ?? (await caches.match('./')) ?? Response.error()),
    )
    return
  }

  // 其餘同網域的檔案：有快取就先用，順便在背景更新
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res && res.ok) void keep(req, res.clone())
          return res
        })
        .catch(() => hit ?? Response.error())
      return hit ?? net
    }),
  )
})
