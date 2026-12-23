// The service worker. scripts/build-sw.mjs puts CACHE and FILES in front.
const PAGE = new URL('./', location).href
const URLS = new Set(FILES.map((file) => new URL(file, location).href))

async function install() {
  const cache = await caches.open(CACHE)
  // GitHub Pages lets the browser keep files for 10 minutes, so a plain request could store an old page.
  await cache.addAll([...URLS].map((url) => new Request(url, { cache: 'reload' })))
  await skipWaiting()
}

async function activate() {
  // Other projects on kkatsi.github.io share this storage.
  const old = (await caches.keys()).filter((name) => name.startsWith('overhead-') && name !== CACHE)
  await Promise.all(old.map((name) => caches.delete(name)))
  await clients.claim()
}

async function answer(request, url) {
  return (await caches.match(url, { cacheName: CACHE })) ?? fetch(request)
}

addEventListener('install', (event) => event.waitUntil(install()))
addEventListener('activate', (event) => event.waitUntil(activate()))
addEventListener('fetch', (event) => {
  const { origin, pathname } = new URL(event.request.url)
  const url = `${origin}${pathname}`.replace(`${PAGE}index.html`, PAGE)
  if (event.request.method === 'GET' && URLS.has(url)) event.respondWith(answer(event.request, url))
})
