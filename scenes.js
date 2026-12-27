// Pick the palette before first paint using the visitor's timezone & real solar position.
const TZ_COORDS = {
  'Asia/Manila': [14.6, 121.0], 'Asia/Tokyo': [35.68, 139.69], 'Asia/Seoul': [37.57, 126.98],
  'Asia/Singapore': [1.35, 103.82], 'Asia/Hong_Kong': [22.32, 114.17], 'Asia/Shanghai': [31.23, 121.47],
  'Asia/Taipei': [25.03, 121.57], 'Asia/Bangkok': [13.76, 100.5], 'Asia/Jakarta': [-6.21, 106.85],
  'Asia/Kolkata': [22.57, 88.36], 'Asia/Dubai': [25.2, 55.27],
  'Australia/Sydney': [-33.87, 151.21], 'Australia/Brisbane': [-27.47, 153.03],
  'Australia/Melbourne': [-37.81, 144.96], 'Australia/Perth': [-31.95, 115.86],
  'Pacific/Auckland': [-36.85, 174.76], 'Pacific/Honolulu': [21.31, -157.86],
  'America/New_York': [40.71, -74.01], 'America/Chicago': [41.88, -87.63],
  'America/Denver': [39.74, -104.99], 'America/Los_Angeles': [34.05, -118.24],
  'America/Phoenix': [33.45, -112.07], 'America/Anchorage': [61.22, -149.9],
  'America/Toronto': [43.65, -79.38], 'America/Vancouver': [49.28, -123.12],
  'America/Mexico_City': [19.43, -99.13], 'America/Bogota': [4.71, -74.07],
  'America/Lima': [-12.05, -77.04], 'America/Santiago': [-33.45, -70.67],
  'America/Sao_Paulo': [-23.55, -46.63], 'America/Fortaleza': [-3.73, -38.52],
  'America/Manaus': [-3.12, -60.02], 'America/Argentina/Buenos_Aires': [-34.6, -58.38],
  'Europe/London': [51.51, -0.13], 'Europe/Paris': [48.86, 2.35], 'Europe/Berlin': [52.52, 13.4],
  'Europe/Madrid': [40.42, -3.7], 'Europe/Rome': [41.9, 12.5], 'Europe/Amsterdam': [52.37, 4.9],
  'Europe/Stockholm': [59.33, 18.07], 'Europe/Warsaw': [52.23, 21.01],
  'Europe/Istanbul': [41.01, 28.98], 'Africa/Cairo': [30.04, 31.24],
  'Africa/Johannesburg': [-26.2, 28.05], 'Africa/Lagos': [6.52, 3.38]
}

const SCENE_SRC = {
  mist: 'images/mist.webp?v=3',
  lastlight: 'images/lastlight.webp?v=3',
  bluehour: 'images/bluehour.webp?v=3',
  daylight: 'images/daylight.webp?v=3'
}
const SVG_NS = 'http://www.w3.org/2000/svg'

function cityFromZone(tz) {
  if (!tz || !tz.includes('/')) return ''
  return tz.split('/').pop().replace(/_/g, ' ')
}

function defaultLocation() {
  try {
    const cached = JSON.parse(sessionStorage.getItem('zk_geo') || 'null')
    if (cached && Number.isFinite(cached.lat) && Number.isFinite(cached.lon)) return cached
  } catch {}
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  const coords = TZ_COORDS[timeZone]
  const lon = coords ? coords[1] : -(new Date().getTimezoneOffset() / 4)
  const lat = coords ? coords[0] : 14.6
  return { city: cityFromZone(timeZone), lat, lon, timeZone }
}

// Compute real solar elevation (degrees) for any latitude, longitude, and date.
function solarScene(date, lat, lon) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0)
  const day = Math.floor((date.getTime() - start) / 86400000)
  const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600
  const gamma = (2 * Math.PI / 365) * (day - 1 + (utcHours - 12) / 24)
  const eqTime = 229.18 * (
    0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma)
    - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma)
  )
  const decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma)
    - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma)
    - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma)
  const solarMin = (utcHours * 60 + eqTime + 4 * lon + 1440) % 1440
  const ha = ((solarMin / 4) - 180) * Math.PI / 180
  const latRad = lat * Math.PI / 180
  const sinAlt = Math.sin(latRad) * Math.sin(decl) + Math.cos(latRad) * Math.cos(decl) * Math.cos(ha)
  const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * 180 / Math.PI

  if (alt < -4) return 'bluehour'
  if (solarMin < 720) return alt < 18 ? 'mist' : 'daylight'
  return alt < 13 ? 'lastlight' : 'daylight'
}

function createSceneImage(scene, active) {
  const img = document.createElementNS(SVG_NS, 'image')
  img.setAttribute('class', active ? scene + ' is-active' : scene)
  img.setAttribute('href', SCENE_SRC[scene])
  img.setAttribute('width', '1585')
  img.setAttribute('height', '992')
  img.setAttribute('preserveAspectRatio', 'none')
  return img
}

let visitor = defaultLocation()
const initialScene = solarScene(new Date(), visitor.lat, visitor.lon)
document.documentElement.dataset.scene = initialScene

// Preload ONLY the initial active scene image immediately with high priority.
if (document.head && SCENE_SRC[initialScene]) {
  const preload = document.createElement('link')
  preload.rel = 'preload'
  preload.as = 'image'
  preload.href = SCENE_SRC[initialScene]
  preload.fetchPriority = 'high'
  document.head.appendChild(preload)
}

let mountedScene = null
window.__mountCoast = function mountInitialCoast() {
  const coast = document.getElementById('coast')
  if (!coast || coast.firstElementChild) return
  coast.appendChild(createSceneImage(initialScene, true))
  mountedScene = initialScene
}

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement
  const home = document.querySelector('#home')
  const coast = document.getElementById('coast')
  if (coast && !coast.firstElementChild) window.__mountCoast()

  // Freeze the crossing in place while the visitor is elsewhere.
  const landscape = home.querySelector('.landscape')
  let onScreen = true
  function syncMotion() {
    landscape.toggleAttribute('data-paused', !onScreen || document.hidden)
  }
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    syncMotion()
  }).observe(landscape)
  document.addEventListener('visibilitychange', syncMotion)

  const menu = home.querySelector('.lighting')
  const pager = home.querySelector('.pager')
  const options = [...menu.querySelectorAll('input')]
  const scenes = options.slice(1).map(option => option.value)
  const count = home.querySelector('output')
  const place = menu.querySelector('.place')
  const clock = menu.querySelector('time')
  const favicon = document.querySelector('link[rel="icon"]')
  const themeColor = document.querySelector('meta[name="theme-color"]')
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  // A favicon is a separate document, so it cannot inherit the header's ink.
  const icon = home.querySelector('.mark svg').cloneNode(true)
  icon.setAttribute('width', '64')
  icon.setAttribute('height', '64')
  let scheduled = root.dataset.scene
  let mode = 'auto'

  const imageCache = new Map()
  if (mountedScene) imageCache.set(mountedScene, { loaded: true, promise: Promise.resolve() })

  function ensureSceneImage(scene, priority) {
    if (imageCache.has(scene)) return imageCache.get(scene)
    const entry = { loaded: false, promise: null }
    const im = new Image()
    im.decoding = 'async'
    if (priority) im.fetchPriority = priority
    im.src = SCENE_SRC[scene]
    entry.promise = (im.decode ? im.decode() : new Promise((resolve, reject) => {
      im.onload = resolve
      im.onerror = reject
    })).then(() => {
      entry.loaded = true
    }).catch(() => {
      entry.loaded = true
    })
    imageCache.set(scene, entry)
    return entry
  }

  let preloadedAll = false
  function preloadRemainingScenes() {
    if (preloadedAll) return
    preloadedAll = true
    const idx = scenes.indexOf(root.dataset.scene)
    // Order adjacent scenes first and chain sequentially to avoid parallel decode contention.
    const queue = [
      scenes[(idx + 1) % scenes.length],
      scenes[(idx - 1 + scenes.length) % scenes.length],
      ...scenes
    ].filter((name, i, arr) => name && name !== root.dataset.scene && arr.indexOf(name) === i)
    let chain = Promise.resolve()
    for (const name of queue) {
      chain = chain.then(() => ensureSceneImage(name, 'low').promise)
    }
  }

  // Warm the remaining 3 scenes lazily well after initial load, or on lighting/pager intent.
  function scheduleIdlePreload() {
    if (navigator.connection && navigator.connection.saveData) return
    const run = () => {
      if ('requestIdleCallback' in window) requestIdleCallback(preloadRemainingScenes, { timeout: 3000 })
      else setTimeout(preloadRemainingScenes, 400)
    }
    const arm = () => setTimeout(run, 2500)
    if (document.readyState === 'complete') arm()
    else window.addEventListener('load', arm, { once: true })
  }
  scheduleIdlePreload()

  for (const el of [menu, pager]) {
    if (!el) continue
    el.addEventListener('pointerenter', preloadRemainingScenes, { once: true, passive: true })
    el.addEventListener('focusin', preloadRemainingScenes, { once: true })
    el.addEventListener('touchstart', preloadRemainingScenes, { once: true, passive: true })
  }

  let switchToken = 0
  let cleanupTimer = 0

  function pruneCoast(keep) {
    if (!coast) return
    for (const child of [...coast.children]) {
      if (child !== keep) child.remove()
    }
  }

  function mountScene(scene) {
    if (!coast || !SCENE_SRC[scene]) return
    const token = ++switchToken
    clearTimeout(cleanupTimer)
    if (mountedScene === scene && coast.children.length === 1) return

    const apply = () => {
      if (token !== switchToken) return
      mountedScene = scene

      if (!coast.firstElementChild || reducedMotion.matches || document.hidden) {
        coast.replaceChildren(createSceneImage(scene, true))
        return
      }

      const existing = [...coast.children]
      if (existing.length > 1) {
        const top = existing[existing.length - 1]
        for (const node of existing) {
          if (node !== top) node.remove()
        }
        top.classList.add('is-active')
      }

      const next = createSceneImage(scene, false)
      coast.appendChild(next)

      requestAnimationFrame(() => {
        if (token !== switchToken) return
        requestAnimationFrame(() => {
          if (token !== switchToken) return
          next.classList.add('is-active')
          cleanupTimer = setTimeout(() => {
            if (token === switchToken) pruneCoast(next)
          }, 280)
        })
      })
    }

    const cached = ensureSceneImage(scene, 'high')
    if (cached.loaded) apply()
    else cached.promise.then(apply)
  }

  function show(choice) {
    mode = choice
    const scene = choice === 'auto' ? scheduled : choice
    const number = scenes.indexOf(scene) + 1
    root.dataset.scene = scene
    mountScene(scene)
    if (themeColor) themeColor.content = scene === 'bluehour' ? '#0e1114' : '#f7f6f2'
    const ink = scene === 'bluehour' ? '#faf7ef' : '#0c1012'
    if (icon.getAttribute('fill') !== ink) {
      icon.setAttribute('fill', ink)
      favicon.href = 'data:image/svg+xml,' + encodeURIComponent(icon.outerHTML)
    }
    options.find(option => option.value === choice).checked = true
    count.textContent = '0' + number + ' / 0' + scenes.length
    count.setAttribute('aria-label', options[number].parentElement.textContent + ', ' + count.textContent)
  }

  function formatTime(date) {
    const opts = { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }
    if (visitor.timeZone) {
      try { return date.toLocaleTimeString([], { ...opts, timeZone: visitor.timeZone }) } catch {}
    }
    return date.toLocaleTimeString([], opts)
  }

  function updateClock(forceAuto) {
    const now = new Date()
    const next = solarScene(now, visitor.lat, visitor.lon)
    if (place) place.textContent = visitor.city || 'Local time'
    clock.textContent = formatTime(now)
    // A preview lasts at most until the light changes, even in an open tab.
    if (scheduled !== next) {
      scheduled = next
      if (mode === 'auto' || forceAuto) show('auto')
    }
  }

  // Silently refine visitor coordinates via IP (cached per session, no permission prompt).
  async function refineLocation() {
    try {
      if (sessionStorage.getItem('zk_geo_fetched')) return
    } catch {}
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 2500)
    try {
      const res = await fetch('https://get.geojs.io/v1/ip/geo.json', { signal: ctrl.signal })
      if (!res.ok) return
      const data = await res.json()
      const lat = parseFloat(data.latitude)
      const lon = parseFloat(data.longitude)
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return
      visitor = {
        city: data.city || cityFromZone(data.timezone) || visitor.city,
        lat,
        lon,
        timeZone: data.timezone || visitor.timeZone
      }
      try {
        sessionStorage.setItem('zk_geo', JSON.stringify(visitor))
        sessionStorage.setItem('zk_geo_fetched', '1')
      } catch {}
      updateClock(false)
    } catch {
      // Offline or blocked: timezone-based solar calculation already covers it cleanly.
    } finally {
      clearTimeout(timer)
    }
  }

  function tick() {
    updateClock(true)
    setTimeout(tick, 60000 - Date.now() % 60000)
  }
  show('auto')
  tick()
  refineLocation()
  window.addEventListener('pageshow', () => updateClock(false))
  document.addEventListener('visibilitychange', () => updateClock(false))

  function closeMenu() {
    menu.open = false
    menu.querySelector('summary').focus({ preventScroll: true })
  }
  menu.addEventListener('change', event => show(event.target.value))
  menu.querySelector('fieldset').addEventListener('click', event => {
    if (event.target.matches('input') && event.detail > 0) closeMenu()
  })
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' || (event.key === 'Enter' && event.target.matches('input'))) {
      event.preventDefault()
      closeMenu()
    }
  })
  for (const name of ['pointerdown', 'focusin']) {
    document.addEventListener(name, event => {
      if (menu.open && !menu.contains(event.target)) menu.open = false
    })
  }

  function step(direction) {
    const current = scenes.indexOf(root.dataset.scene)
    const next = scenes[(current + direction + scenes.length) % scenes.length]
    show(next === scheduled ? 'auto' : next)
  }
  pager.querySelector('button:first-of-type').onclick = () => step(-1)
  pager.querySelector('button:last-of-type').onclick = () => step(1)
  document.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    if (menu.open || document.querySelector('dialog[open]') || home.getBoundingClientRect().bottom < innerHeight / 2) return
    preloadRemainingScenes()
    step(event.key === 'ArrowLeft' ? -1 : 1)
  })
})
