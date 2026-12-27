import { animate, stagger } from '../vendor/motion.mjs'

const root = document.documentElement
const themeButton = document.getElementById('theme')
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
const spring = { type: 'spring', visualDuration: 0.42, bounce: 0.06 }
const easeOut = [0.22, 1, 0.36, 1]

function setTheme(theme) {
  root.dataset.theme = theme
  themeButton.setAttribute('aria-label', theme === 'void' ? 'Switch to light' : 'Switch to dark')
  document.querySelector('meta[name="theme-color"]').content = theme === 'void' ? '#0b0b0c' : '#f7f6f2'
  document.dispatchEvent(new Event('themechange'))
}
setTheme(root.dataset.theme)
themeButton.onclick = () => {
  const next = root.dataset.theme === 'void' ? 'paper' : 'void'
  localStorage.setItem('theme', next)
  setTheme(next)
}

const indexSection = document.getElementById('index')
const sheet = document.getElementById('sheet')
const sheetBar = sheet.querySelector('.sheet-bar')
const sheetTitle = document.getElementById('sheet-title')
const sheetBody = document.getElementById('sheet-body')
const videoControls = document.getElementById('video-controls')
const apps = [...document.querySelectorAll('.app')]

function animateCards() {
  if (reduceMotion.matches) return
  const visible = apps.filter(a => !a.hidden)
  if (!visible.length) return
  animate(visible, { opacity: [0, 1], y: [18, 0] }, { duration: 0.32, delay: stagger(0.035), ease: easeOut })
}

// Gallery / List toggle.
function setView(view) {
  stopVideos(indexSection)
  indexSection.dataset.view = view
  document.querySelectorAll('[data-view-btn]').forEach(b => b.setAttribute('aria-pressed', b.dataset.viewBtn === view))
}
const savedView = localStorage.getItem('things-view')
if (savedView === 'gallery' || savedView === 'list') setView(savedView)
document.querySelectorAll('[data-view-btn]').forEach(button => button.onclick = () => {
  const next = button.dataset.viewBtn
  if (next === indexSection.dataset.view) return
  localStorage.setItem('things-view', next)
  setView(next)
  animateCards()
})

let activeOrigin = null
let closing = false

function stopVideos(scope) {
  for (const video of scope.querySelectorAll('video')) {
    video.pause()
    video.muted = true
    if (video.currentTime) video.currentTime = 0
  }
}

function wireVideos(scope) {
  for (const stage of scope.querySelectorAll('.video-stage')) {
    const video = stage.querySelector('video')
    if (!video) continue
    if (!stage.querySelector('[data-vid-play]')) stage.append(videoControls.content.cloneNode(true))
    const playBtn = stage.querySelector('[data-vid-play]')
    const muteBtn = stage.querySelector('[data-vid-mute]')

    const sync = () => {
      const paused = video.paused
      stage.classList.toggle('is-paused', paused)
      if (playBtn) {
        playBtn.setAttribute('aria-pressed', String(paused))
        playBtn.setAttribute('aria-label', paused ? 'Play video' : 'Pause video')
      }
      if (muteBtn) {
        const unmuted = !video.muted
        muteBtn.setAttribute('aria-pressed', String(unmuted))
        muteBtn.setAttribute('aria-label', unmuted ? 'Mute video' : 'Unmute video')
      }
    }

    video.preload = 'metadata'
    video.muted = true
    video.onplay = () => {
      if (video.paused) return
      for (const other of document.querySelectorAll('.video-stage video')) {
        if (other !== video && !other.paused) other.pause()
      }
      sync()
    }
    video.onpause = video.onvolumechange = sync

    if (playBtn) {
      playBtn.onclick = e => {
        e.stopPropagation()
        if (video.paused) video.play().catch(() => {})
        else video.pause()
      }
    }
    if (muteBtn) {
      muteBtn.onclick = e => {
        e.stopPropagation()
        video.muted = !video.muted
        if (!video.muted && video.paused) video.play().catch(() => {})
        sync()
      }
    }

    if (reduceMotion.matches) {
      sync()
    } else {
      const p = video.play()
      if (p && p.catch) p.catch(sync)
      sync()
    }
  }
}

function openDetail(app, trigger) {
  if (indexSection.dataset.view === 'gallery') {
    const poster = app.querySelector('.poster')
    const fromRect = (trigger?.closest('.poster') || poster)?.getBoundingClientRect()
    activeOrigin = poster

    stopVideos(sheetBody)
    const clone = app.querySelector('.panel-inner').cloneNode(true)
    sheetTitle.textContent = app.querySelector('.name strong').textContent
    sheetBody.replaceChildren(clone)
    closing = false
    if (!sheet.open) sheet.showModal()
    sheet.scrollTop = 0
    wireVideos(sheetBody)

    if (reduceMotion.matches) return

    const shot = clone.querySelector('.shot')
    const blocks = [...clone.querySelectorAll('.story > *, .details > *')]

    animate(sheet, { opacity: [0, 1] }, { duration: 0.2, ease: easeOut })
    animate(sheetBar, { opacity: [0, 1], y: [-12, 0] }, { duration: 0.28, ease: easeOut })

    if (shot && fromRect && fromRect.width > 0) {
      const toRect = shot.getBoundingClientRect()
      const dx = (fromRect.left + fromRect.width / 2) - (toRect.left + toRect.width / 2)
      const dy = (fromRect.top + fromRect.height / 2) - (toRect.top + toRect.height / 2)
      const sx = Math.max(0.2, fromRect.width / toRect.width)
      const sy = Math.max(0.2, fromRect.height / toRect.height)
      animate(shot, {
        x: [dx, 0],
        y: [dy, 0],
        scaleX: [sx, 1],
        scaleY: [sy, 1],
        opacity: [0.65, 1]
      }, spring)
    }

    if (blocks.length) {
      animate(blocks, { opacity: [0, 1], y: [22, 0] }, {
        type: 'spring',
        visualDuration: 0.36,
        bounce: 0.04,
        delay: stagger(0.045, { startDelay: 0.08 })
      })
    }
    return
  }
  toggle(app)
}

async function closeSheet() {
  if (!sheet.open || closing) return
  stopVideos(sheetBody)
  if (reduceMotion.matches) {
    sheet.close()
    return
  }
  closing = true
  const shot = sheetBody.querySelector('.shot')
  const notes = sheetBody.querySelector('.notes')
  const anims = [
    animate(sheetBar, { opacity: 0, y: -8 }, { duration: 0.16, ease: easeOut }),
    notes && animate(notes, { opacity: 0, y: 14 }, { duration: 0.16, ease: easeOut })
  ]

  const backRect = activeOrigin?.getBoundingClientRect()
  const onScreen = backRect && backRect.width > 0 && backRect.bottom > 0 && backRect.top < innerHeight
  if (shot && onScreen && sheet.scrollTop < 120) {
    const fromRect = shot.getBoundingClientRect()
    const dx = (backRect.left + backRect.width / 2) - (fromRect.left + fromRect.width / 2)
    const dy = (backRect.top + backRect.height / 2) - (fromRect.top + fromRect.height / 2)
    const sx = Math.max(0.2, backRect.width / fromRect.width)
    const sy = Math.max(0.2, backRect.height / fromRect.height)
    anims.push(animate(shot, { x: dx, y: dy, scaleX: sx, scaleY: sy, opacity: 0.35 }, { duration: 0.24, ease: easeOut }))
  } else if (shot) {
    anims.push(animate(shot, { opacity: 0, y: 20, scale: 0.96 }, { duration: 0.18, ease: easeOut }))
  }

  anims.push(animate(sheet, { opacity: 0 }, { duration: 0.22, delay: 0.04, ease: easeOut }))
  await Promise.all(anims.filter(Boolean).map(a => a.finished.catch(() => {})))
  sheet.close()
  sheet.style.opacity = ''
  sheetBar.style.opacity = ''
  sheetBar.style.transform = ''
  closing = false
}

// Expand a row in List view.
function toggle(app, open = !app.classList.contains('open')) {
  app.classList.toggle('open', open)
  app.querySelector('.name').setAttribute('aria-expanded', open)
  app.querySelector('.panel').inert = !open
  if (open) {
    wireVideos(app.querySelector('.panel'))
    if (!reduceMotion.matches) {
      const inner = app.querySelector('.panel-inner')
      animate(inner, { opacity: [0.25, 1], y: [12, 0] }, { duration: 0.28, ease: easeOut })
    }
  } else {
    stopVideos(app.querySelector('.panel'))
  }
}

apps.forEach(app => {
  app.querySelector('.name').onclick = e => openDetail(app, e.currentTarget)
  app.querySelector('.poster').onclick = e => openDetail(app, e.currentTarget)
})
document.getElementById('sheet-close').onclick = closeSheet
sheet.addEventListener('cancel', event => {
  event.preventDefault()
  closeSheet()
})
sheet.onclick = e => { if (e.target === sheet) closeSheet() }

function openFromHash() {
  const app = document.getElementById(location.hash.slice(1))
  if (app && app.classList.contains('app')) openDetail(app)
}
openFromHash()
addEventListener('hashchange', openFromHash)

// Platform filter.
const empty = document.querySelector('.empty')
document.querySelectorAll('[data-filter]').forEach(button => button.onclick = () => {
  if (button.getAttribute('aria-pressed') === 'true') return
  const filter = button.dataset.filter
  document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b === button))
  let shown = 0
  for (const app of apps) {
    app.hidden = filter !== 'all' && app.dataset.platform !== filter
    if (app.hidden) stopVideos(app)
    else shown++
  }
  empty.hidden = shown > 0
  animateCards()
})
