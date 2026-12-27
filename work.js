import { animate, stagger } from './vendor/motion.mjs'

const projects = [...document.querySelectorAll('.project')]
const viewer = document.querySelector('dialog')
const tools = viewer.querySelector('.tools')
const preview = viewer.querySelector('.preview')
const desc = viewer.querySelector('.description')
const closeButton = viewer.querySelector('#close')
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')

const springMorph = { type: 'spring', visualDuration: 0.38, bounce: 0.04 }
const springSettle = { type: 'spring', visualDuration: 0.34, bounce: 0.03 }
const easeOut = [0.22, 1, 0.36, 1]

let current = 0
let closing = false
let activeAnims = []

function stopActive() {
  for (const a of activeAnims) a?.stop?.()
  activeAnims = []
}

function track(...anims) {
  const valid = anims.filter(Boolean)
  activeAnims.push(...valid)
  return valid
}

function resetStyles(el) {
  if (!el) return
  el.style.transform = ''
  el.style.opacity = ''
}

function getOriginCover(index) {
  const button = projects[index]
  if (!button) return null
  const cover = button.querySelector('.cover')
  if (!cover) return null
  const rect = cover.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return null
  return { cover, rect }
}

function stopVideos(root) {
  for (const video of root.querySelectorAll('video')) {
    video.pause()
    video.muted = true
    video.currentTime = 0
  }
}

function wireVideos(root) {
  for (const stage of root.querySelectorAll('.video-stage')) {
    const video = stage.querySelector('video')
    const playBtn = stage.querySelector('[data-vid-play]')
    const muteBtn = stage.querySelector('[data-vid-mute]')
    if (!video) continue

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
        muteBtn.textContent = unmuted ? 'Sound on' : 'Sound'
      }
    }

    video.preload = 'metadata'
    video.muted = true
    video.addEventListener('play', sync)
    video.addEventListener('pause', sync)
    video.addEventListener('volumechange', sync)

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

function renderProject(index) {
  stopVideos(preview)
  current = (index + projects.length) % projects.length
  const button = projects[current]
  const details = button.nextElementSibling.cloneNode(true)
  const cover = button.closest('article').querySelector('.cover').cloneNode(true)
  const image = cover.querySelector('img')
  for (const shot of cover.querySelectorAll('img')) shot.loading = 'eager'
  if (image) {
    if (!image.alt) image.alt = button.querySelector('.medium').textContent + ' preview'
    const night = document.documentElement.dataset.scene === 'bluehour'
    if (image.dataset.detail) image.src = night && image.dataset.night ? image.dataset.night : image.dataset.detail
  }
  preview.replaceChildren(cover)
  wireVideos(preview)
  viewer.querySelector('#project-title').textContent = button.querySelector('.caption').firstChild.textContent
  viewer.querySelector('#project-role').replaceChildren(details.querySelector('.role'))
  details.querySelector('.lead').id = 'project-lead'
  viewer.querySelector('output').textContent = [current + 1, projects.length].map(n => String(n).padStart(2, '0')).join(' / ')
  viewer.querySelector('.links').replaceChildren(...details.querySelectorAll('a'))
  viewer.querySelector('#project-note').replaceChildren(...details.querySelectorAll('p'))
  viewer.scrollTop = 0
  return cover
}

function getDescBlocks() {
  return [
    viewer.querySelector('#project-title'),
    viewer.querySelector('#project-role'),
    viewer.querySelector('.links'),
    ...viewer.querySelectorAll('#project-note > *')
  ].filter(Boolean)
}

function showProject(index, direction = 0) {
  if (closing) return
  stopActive()

  const wasOpen = viewer.open
  const origin = !wasOpen ? getOriginCover(index) : null
  const renderedCover = renderProject(index)

  if (!wasOpen) {
    viewer.showModal()
  }

  if (reduceMotion.matches || document.hidden) return

  const blocks = getDescBlocks()

  if (!wasOpen) {
    resetStyles(viewer)
    resetStyles(tools)
    resetStyles(renderedCover)
    blocks.forEach(resetStyles)

    track(
      animate(viewer, { opacity: [0, 1] }, { duration: 0.18, ease: easeOut }),
      animate(tools, { opacity: [0, 1], y: [-10, 0] }, { duration: 0.24, ease: easeOut })
    )

    if (origin) {
      const toRect = renderedCover.getBoundingClientRect()
      if (toRect.width > 0 && toRect.height > 0) {
        const dx = (origin.rect.left + origin.rect.width / 2) - (toRect.left + toRect.width / 2)
        const dy = (origin.rect.top + origin.rect.height / 2) - (toRect.top + toRect.height / 2)
        const sx = Math.max(0.25, origin.rect.width / toRect.width)
        const sy = Math.max(0.25, origin.rect.height / toRect.height)
        track(animate(renderedCover, {
          x: [dx, 0],
          y: [dy, 0],
          scaleX: [sx, 1],
          scaleY: [sy, 1],
          opacity: [0.72, 1]
        }, springMorph))
      }
    } else {
      track(animate(renderedCover, {
        y: [22, 0],
        scale: [0.975, 1],
        opacity: [0, 1]
      }, springSettle))
    }

    if (blocks.length) {
      track(animate(blocks, { opacity: [0, 1], y: [18, 0] }, {
        ...springSettle,
        delay: stagger(0.038, { startDelay: 0.05 })
      }))
    }
    return
  }

  if (direction) {
    const shift = direction * 22
    track(
      animate(preview, { x: [shift, 0], opacity: [0.32, 1] }, { duration: 0.24, ease: easeOut }),
      animate(desc, { x: [direction * 14, 0], opacity: [0.32, 1] }, { duration: 0.24, ease: easeOut })
    )
  }
}

async function closeProject() {
  if (!viewer.open || closing) return
  stopActive()
  stopVideos(preview)

  if (reduceMotion.matches || document.hidden) {
    viewer.close()
    return
  }

  closing = true
  const cover = preview.querySelector('.cover')
  const origin = getOriginCover(current)
  const onScreen = origin &&
    origin.rect.bottom > 0 &&
    origin.rect.top < innerHeight &&
    viewer.scrollTop < 140

  const anims = [
    animate(tools, { opacity: 0, y: -8 }, { duration: 0.15, ease: easeOut }),
    animate(desc, { opacity: 0, y: 12 }, { duration: 0.15, ease: easeOut })
  ]

  if (cover && onScreen) {
    const fromRect = cover.getBoundingClientRect()
    if (fromRect.width > 0 && fromRect.height > 0) {
      const dx = (origin.rect.left + origin.rect.width / 2) - (fromRect.left + fromRect.width / 2)
      const dy = (origin.rect.top + origin.rect.height / 2) - (fromRect.top + fromRect.height / 2)
      const sx = Math.max(0.25, origin.rect.width / fromRect.width)
      const sy = Math.max(0.25, origin.rect.height / fromRect.height)
      anims.push(animate(cover, {
        x: dx,
        y: dy,
        scaleX: sx,
        scaleY: sy,
        opacity: 0.35
      }, { duration: 0.23, ease: easeOut }))
    }
  } else if (cover) {
    anims.push(animate(cover, { opacity: 0, y: 16, scale: 0.975 }, { duration: 0.18, ease: easeOut }))
  }

  anims.push(animate(viewer, { opacity: 0 }, { duration: 0.2, delay: 0.03, ease: easeOut }))
  track(...anims)

  await Promise.all(anims.map(a => a.finished.catch(() => {})))
  viewer.close()
  resetStyles(viewer)
  resetStyles(tools)
  resetStyles(desc)
  resetStyles(preview)
  resetStyles(cover)
  closing = false
}

closeButton.onclick = closeProject
viewer.addEventListener('cancel', event => {
  event.preventDefault()
  closeProject()
})
viewer.addEventListener('click', event => {
  if (event.target === viewer) closeProject()
})

projects.forEach((button, i) => button.onclick = () => showProject(i))
viewer.querySelector('.pager button:first-of-type').onclick = () => showProject(current - 1, -1)
viewer.querySelector('.pager button:last-child').onclick = () => showProject(current + 1, 1)
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') showProject(current - 1, -1)
  if (event.key === 'ArrowRight') showProject(current + 1, 1)
}
