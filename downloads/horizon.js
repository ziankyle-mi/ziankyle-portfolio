// Halftone sea horizon: rows bunch up toward the horizon, dot size carries the light.
(() => {
  const canvas = document.getElementById('horizon')
  const ctx = canvas.getContext('2d')
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let w = 0, h = 0, top = 0, ink = '#eceae3', frame = 0, last = 0, visible = true
  const copy = document.querySelector('.hero-copy')

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()
    // Keep the sea below the copy so text never sits on dots.
    const below = copy.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top
    top = Math.min(Math.max(h * 0.58, below + 56), h * 0.8)
    draw(last)
  }

  function draw(t) {
    const s = w < 640 ? 6 : 7
    const depth = h - top
    const rows = Math.round(depth / (s * 0.85))
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = ink
    ctx.beginPath()
    for (let k = 1; k <= rows; k++) {
      const d = k / rows
      const y = top + depth * d ** 1.7
      const gap = depth * 1.7 * d ** 0.7 / rows
      const step = s * (0.45 + 1.05 * d)
      const max = Math.min(step, gap) * 0.5
      // Bright at the horizon, dimming toward the viewer, then fading out before the page.
      const fade = d < 0.62 ? 1 : 1 - ((d - 0.62) / 0.38) ** 1.4
      const glow = (0.1 + 0.9 * Math.exp(-d * 3)) * fade
      const f = 0.011 / (0.25 + d)
      const offset = (k % 2) * step * 0.5
      for (let x = offset; x < w + step; x += step) {
        const wave = 0.5 + 0.32 * Math.sin(x * f + t * 0.5 + d * 11) + 0.18 * Math.sin(x * f * 2.7 - t * 0.8 + d * 23)
        const r = max * Math.sqrt(glow * (0.3 + 0.7 * wave))
        if (r < 0.3) continue
        ctx.moveTo(x + r, y)
        ctx.arc(x, y, r, 0, Math.PI * 2)
      }
    }
    ctx.fill()
  }

  function loop(now) {
    frame = requestAnimationFrame(loop)
    if (now - last * 1000 < 40) return
    last = now / 1000
    draw(last)
  }

  function sync() {
    cancelAnimationFrame(frame)
    if (visible && !document.hidden && !still.matches) frame = requestAnimationFrame(loop)
    else draw(last)
  }

  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() }).observe(canvas)
  document.addEventListener('visibilitychange', sync)
  document.addEventListener('themechange', resize)
  still.addEventListener('change', sync)
})()
