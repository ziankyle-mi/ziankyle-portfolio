import { settle } from './interactions.js'

// Keep the portfolio's curtain local so navigation never waits for a CDN.
const root = document.documentElement
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
let leaving = false

function wipe(entering) {
  const ease = getComputedStyle(root).getPropertyValue('--ease').trim() || 'cubic-bezier(.22, 1, .36, 1)'
  const curtain = document.createElement('div')
  curtain.className = 'zk-curtain'
  curtain.setAttribute('aria-hidden', 'true')
  curtain.style.transformOrigin = entering ? 'top' : 'bottom'
  document.body.appendChild(curtain)
  const animation = curtain.animate({
    transform: entering ? ['scaleY(1)', 'scaleY(0)'] : ['scaleY(0)', 'scaleY(1)']
  }, { duration: entering ? 240 : 180, easing: ease, fill: 'forwards' })
  return settle(animation).then(() => {
    if (entering) curtain.remove()
  })
}

if (root.classList.contains('zk-entering')) {
  root.classList.remove('zk-entering')
  if (!reduceMotion.matches) {
    root.classList.add('arriving')
    wipe(true).then(() => root.classList.remove('arriving'))
  }
}

for (const link of document.querySelectorAll('a[href="downloads/"], a[href="../"]')) {
  link.addEventListener('click', async event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0 || reduceMotion.matches) return
    event.preventDefault()
    if (leaving) return
    leaving = true
    root.classList.add('leaving')
    await wipe(false)
    try { sessionStorage.setItem('zk-curtain', '1') } catch {}
    location.href = link.href
  })
}

// A page restored by the back button can still have its exit frame.
addEventListener('pageshow', event => {
  if (!event.persisted) return
  leaving = false
  root.classList.remove('arriving', 'leaving')
  document.querySelectorAll('.zk-curtain').forEach(curtain => curtain.remove())
})
