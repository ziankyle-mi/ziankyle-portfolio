import { stopVideos, wireVideos } from '../showcase.js?v=4'

const root = document.documentElement
const themeButton = document.getElementById('theme')
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
const touch = matchMedia('(pointer: coarse)')
const spring = { type: 'spring', visualDuration: 0.42, bounce: 0.06 }
const easeOut = [0.22, 1, 0.36, 1]

let motionMod = null
let motionPromise = null

function loadMotion() {
  if (motionMod) return Promise.resolve(motionMod)
  if (!motionPromise) {
    motionPromise = import('../vendor/motion.mjs').then(mod => (motionMod = mod))
  }
  return motionPromise
}

function hydrateVideos(scope) {
  for (const video of scope.querySelectorAll('video[data-poster]')) {
    if (!video.poster) video.poster = video.dataset.poster
  }
  const demo = scope.querySelector('.slop-demo')
  if (demo) demo.muted = false
  wireVideos(scope)
}

function setTheme(theme, notify = true) {
  root.dataset.theme = theme
  themeButton.setAttribute('aria-label', theme === 'void' ? 'Switch to light' : 'Switch to dark')
  document.querySelector('meta[name="theme-color"]').content = theme === 'void' ? '#0b0b0c' : '#f7f6f2'
  if (notify) document.dispatchEvent(new Event('themechange'))
}
setTheme(root.dataset.theme, false)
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
const apps = [...document.querySelectorAll('.app')]

// Defer loading 135 KB vendor/motion.mjs until first interaction with project controls.
const interactiveSelector = '.poster, .name, [data-view-btn], [data-filter]'
function warmMotion(event) {
  if (touch.matches || reduceMotion.matches || !event.target.closest(interactiveSelector)) return
  loadMotion()
  indexSection.removeEventListener('pointerover', warmMotion)
  indexSection.removeEventListener('focusin', warmMotion)
  indexSection.removeEventListener('click', warmMotion, true)
}
indexSection.addEventListener('pointerover', warmMotion, { passive: true })
indexSection.addEventListener('focusin', warmMotion)
indexSection.addEventListener('click', warmMotion, { capture: true })

async function animateCards() {
  if (reduceMotion.matches) return
  const visible = apps.filter(a => !a.hidden)
  if (touch.matches) {
    for (const card of visible) {
      const rect = card.getBoundingClientRect()
      if (rect.bottom > 0 && rect.top < innerHeight) {
        card.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 150 })
      }
    }
    return
  }
  if (!visible.length) return
  const { animate, stagger } = motionMod || await loadMotion()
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
let openSeq = 0

async function openDetail(app, trigger) {
  if (indexSection.dataset.view === 'gallery') {
    const poster = app.querySelector('.poster')
    const fromRect = (trigger?.closest('.poster') || poster)?.getBoundingClientRect()
    activeOrigin = poster
    const seq = ++openSeq

    const motion = touch.matches || reduceMotion.matches ? null : (motionMod || await loadMotion())
    if (seq !== openSeq) return

    stopVideos(sheetBody)
    const clone = app.querySelector('.panel-inner').cloneNode(true)
    sheetTitle.textContent = app.querySelector('.name strong').textContent
    sheetBody.replaceChildren(clone)
    closing = false
    if (!sheet.open) sheet.showModal()
    sheet.scrollTop = 0
    hydrateVideos(sheetBody)

    if (touch.matches && !reduceMotion.matches) {
      sheet.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], {
        duration: 180, easing: 'ease-out'
      })
    }
    if (!motion) return
    const { animate, stagger } = motion

    const shot = clone.querySelector('.shot')
    const blocks = [...clone.querySelectorAll('.story > *, .details > *')]

    animate(sheet, { opacity: [0, 1] }, { duration: 0.2, ease: easeOut })
    animate(sheetBar, { opacity: [0, 1], y: [-12, 0] }, { duration: 0.28, ease: easeOut })

    if (shot && trigger && fromRect?.width > 0) {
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
  if (touch.matches || reduceMotion.matches) {
    closing = true
    if (!reduceMotion.matches) {
      await sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110 }).finished
    }
    sheet.close()
    closing = false
    return
  }
  closing = true
  const { animate } = motionMod || await loadMotion()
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
async function toggle(app, open = !app.classList.contains('open')) {
  app.classList.toggle('open', open)
  app.querySelector('.name').setAttribute('aria-expanded', open)
  app.querySelector('.panel').inert = !open
  if (open) {
    hydrateVideos(app.querySelector('.panel'))
    if (!touch.matches && !reduceMotion.matches) {
      const { animate } = motionMod || await loadMotion()
      if (!app.classList.contains('open')) return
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
  const id = location.hash.slice(1)
  const app = document.getElementById(id === 'find-my-taste' ? 'aftertaste' : id)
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
