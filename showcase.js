const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
const touch = matchMedia('(pointer: coarse)')
const visibility = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) target.pause()
  }
})
const videoControls = document.createElement('template')
videoControls.innerHTML = `
  <button class="vid-toggle" type="button" data-vid-play aria-label="Pause video" aria-pressed="false">
    <svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><polygon points="8,5 19,12 8,19"/></svg>
  </button>
  <button class="vid-mute" type="button" data-vid-mute aria-label="Unmute video" aria-pressed="false">
    <svg class="i-off" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>
    <svg class="i-on" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>
  </button>
`

export function stopVideos(scope) {
  for (const video of scope.querySelectorAll('video')) {
    visibility.unobserve(video)
    video.pause()
    video.muted = true
    if (video.currentTime) video.currentTime = 0
  }
}

export function wireVideos(scope) {
  for (const stage of scope.querySelectorAll('.video-stage')) {
    const video = stage.querySelector('video')
    if (!stage.querySelector('[data-vid-play]')) stage.append(videoControls.content.cloneNode(true))
    const playBtn = stage.querySelector('[data-vid-play]')
    const silent = stage.hasAttribute('data-silent')
    const muteBtn = stage.querySelector('[data-vid-mute]')
    if (silent && muteBtn) muteBtn.remove()

    const sync = () => {
      stage.classList.toggle('is-paused', video.paused)
      playBtn.setAttribute('aria-pressed', String(video.paused))
      playBtn.setAttribute('aria-label', video.paused ? 'Play video' : 'Pause video')
      if (!silent && muteBtn) {
        muteBtn.setAttribute('aria-pressed', String(!video.muted))
        muteBtn.setAttribute('aria-label', video.muted ? 'Unmute video' : 'Mute video')
      }
    }

    if (video.dataset.poster && !video.poster) video.poster = video.dataset.poster
    if (touch.matches) visibility.observe(video)
    else video.preload = 'metadata'
    video.muted = true
    video.onplay = () => {
      if (video.paused) return
      for (const other of document.querySelectorAll('.video-stage video')) {
        if (other !== video && !other.paused) other.pause()
      }
      sync()
    }
    video.onpause = video.onvolumechange = sync

    playBtn.onclick = () => {
      if (video.paused) video.play().catch(sync)
      else video.pause()
    }
    if (!silent && muteBtn) {
      muteBtn.onclick = () => {
        video.muted = !video.muted
        if (!video.muted && video.paused) video.play().catch(sync)
        sync()
      }
    }
    if (!touch.matches && !reduceMotion.matches && !stage.hasAttribute('data-manual')) video.play().catch(sync)
    sync()
  }
}
