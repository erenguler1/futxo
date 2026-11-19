const APP_CACHE = 'futxo-app-v28'
const IMAGE_CACHE = 'futxo-images-v3'
const SHELL_FILES = [
  '/',
  '/index.html',
  '/manifest.json',
]
const IMAGE_FILES = [
  '/apple-touch-icon.png',
  '/icon-192.png',
  '/icon-512.png',
  '/futxo-logo.png',
  '/futxo-mark.png',
  '/assets/ac_milan.png',
  '/assets/argentina.png',
  '/assets/arsene_wenger.png',
  '/assets/barcelona.png',
  '/assets/bayern_munich.png',
  '/assets/besiktas.png',
  '/assets/brazil.png',
  '/assets/bundesliga.png',
  '/assets/carlo_ancelotti.png',
  '/assets/champions_league.png',
  '/assets/chelsea.png',
  '/assets/diego_simeone.png',
  '/assets/fatih_terim.png',
  '/assets/fenerbahce.png',
  '/assets/france.png',
  '/assets/galatasaray.png',
  '/assets/inter.png',
  '/assets/jose_mourinho.png',
  '/assets/juventus.png',
  '/assets/jurgen_klopp.png',
  '/assets/la_liga.png',
  '/assets/okan_buruk.png',
  '/assets/pep_guardiola.png',
  '/assets/premier_league.png',
  '/assets/psg.png',
  '/assets/real_madrid.png',
  '/assets/senol_gunes.png',
  '/assets/sergen_yalcin.png',
  '/assets/serie_a.png',
  '/assets/super_lig.png',
  '/assets/turkiye.png',
  '/assets/zinedine_zidane.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    await self.skipWaiting()
    const appCache = await caches.open(APP_CACHE)
    const imageCache = await caches.open(IMAGE_CACHE)
    await appCache.addAll(SHELL_FILES)
    await Promise.all(IMAGE_FILES.map(async (url) => {
      try { await imageCache.add(url) } catch { /* fetch on demand if an image cannot be precached */ }
    }))

    // Vite names production JS/CSS bundles with hashes; read those paths from
    // the built index so the app shell is available offline after install.
    const index = await appCache.match('/index.html')
    const html = index ? await index.text() : ''
    const bundlePaths = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map((match) => match[1])
    await Promise.all(bundlePaths.map(async (url) => {
      try { await appCache.add(url) } catch { /* the runtime fetch handler can cache it later */ }
    }))
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names
      .filter((name) => name.startsWith('futxo-app-') && name !== APP_CACHE)
      .map((name) => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const requestUrl = new URL(event.request.url)
  if (requestUrl.origin !== self.location.origin) return

  const isAppResource = /\.(?:html?|js|css)$/i.test(requestUrl.pathname)
  const isImage = !isAppResource && (requestUrl.pathname.startsWith('/assets/') ||
    /\.(?:png|jpe?g|webp|svg|ico)$/i.test(requestUrl.pathname))

  event.respondWith((async () => {
    if (isImage) {
      const imageCache = await caches.open(IMAGE_CACHE)
      const cached = await imageCache.match(event.request, { ignoreSearch: true })
      if (cached) return cached

      const response = await fetch(event.request)
      if (response.ok) {
        try { await imageCache.put(event.request, response.clone()) } catch { /* return the fetched image */ }
      }
      return response
    }

    const appCache = await caches.open(APP_CACHE)
    try {
      const response = await fetch(event.request)
      if (response.ok) {
        try { await appCache.put(event.request, response.clone()) } catch { /* keep the network response if caching fails */ }
      }
      return response
    } catch {
      const cached = await appCache.match(event.request, { ignoreSearch: true })
      if (cached) return cached
      if (event.request.mode === 'navigate') {
        const appShell = await appCache.match('/index.html')
        if (appShell) return appShell
      }
      throw new Error('Network unavailable and no cached response exists')
    }
  })())
})

