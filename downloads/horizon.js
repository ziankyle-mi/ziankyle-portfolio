// Halftone sea horizon: rows bunch up toward the horizon, dot size carries the light.
(() => {
  const canvas = document.getElementById('horizon')
  const ctx = canvas.getContext('2d')
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const touch = matchMedia('(pointer: coarse)')
  const copy = document.querySelector('.hero-copy')
  const TAU = Math.PI * 2
  const ROW_STRIDE = 14
  const MIN_R_SQ = 0.09 // 0.3^2

  let w = 0, h = 0, top = 0, ink = '#eceae3', frame = 0, last = 0, lastMs = 0
  let visible = true, rowCount = 0, rowsData = new Float64Array(0)

  function readInk() {
    ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#eceae3'
  }

  function buildRows() {
    const s = w < 640 ? 6 : 7
    const depth = h - top
    const count = Math.max(0, Math.round(depth / (s * 0.85)))
    const buf = new Float64Array(count * ROW_STRIDE)
    let kept = 0

    for (let k = 1; k <= count; k++) {
      const d = k / count
      const y = top + depth * d ** 1.7
      const gap = depth * 1.7 * d ** 0.7 / count
      const step = s * (0.45 + 1.05 * d)
      const max = Math.min(step, gap) * 0.5
      // Bright at the horizon, dimming toward the viewer, then fading out before the page.
      const fade = d < 0.62 ? 1 : 1 - ((d - 0.62) / 0.38) ** 1.4
      const glow = (0.1 + 0.9 * Math.exp(-d * 3)) * fade
      // Skip rows where even peak wave amplitude falls below the 0.3px threshold.
      if (max * max * glow < MIN_R_SQ) continue

      const f = 0.011 / (0.25 + d)
      const f2 = f * 2.7
      const offset = (k & 1) * step * 0.5
      const maxSq = max * max
      const base = maxSq * glow * 0.65
      const a1 = maxSq * glow * 0.224
      const a2 = maxSq * glow * 0.126
      const d1 = step * f
      const d2 = step * f2

      const idx = kept * ROW_STRIDE
      buf[idx] = y
      buf[idx + 1] = step
      buf[idx + 2] = offset
      buf[idx + 3] = base
      buf[idx + 4] = a1
      buf[idx + 5] = a2
      buf[idx + 6] = offset * f + d * 11
      buf[idx + 7] = offset * f2 + d * 23
      buf[idx + 8] = Math.cos(d1)
      buf[idx + 9] = Math.sin(d1)
      buf[idx + 10] = Math.cos(d2)
      buf[idx + 11] = Math.sin(d2)
      buf[idx + 12] = w + step
      buf[idx + 13] = 0
      kept++
    }

    rowsData = buf
    rowCount = kept
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    if (!w || !h) return
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    readInk()
    // Keep the sea below the copy so text never sits on dots.
    const below = copy.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top
    top = Math.min(Math.max(h * 0.58, below + 56), h * 0.8)
    buildRows()
    if (visible && !document.hidden) draw(last)
  }

  function draw(t) {
    if (!w || !h || !rowCount) return
    const t1 = t * 0.5
    const t2 = -t * 0.8
    const data = rowsData

    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = ink
    ctx.beginPath()

    for (let i = 0; i < rowCount; i++) {
      const idx = i * ROW_STRIDE
      const y = data[idx]
      const step = data[idx + 1]
      const base = data[idx + 3]
      const a1 = data[idx + 4]
      const a2 = data[idx + 5]
      const p1 = data[idx + 6] + t1
      const p2 = data[idx + 7] + t2
      const cos1 = data[idx + 8]
      const sin1 = data[idx + 9]
      const cos2 = data[idx + 10]
      const sin2 = data[idx + 11]
      const limit = data[idx + 12]

      let s1 = Math.sin(p1), c1 = Math.cos(p1)
      let s2 = Math.sin(p2), c2 = Math.cos(p2)

      for (let x = data[idx + 2]; x < limit; x += step) {
        const rSq = base + a1 * s1 + a2 * s2
        if (rSq >= MIN_R_SQ) {
          const r = Math.sqrt(rSq)
          ctx.moveTo(x + r, y)
          ctx.arc(x, y, r, 0, TAU)
        }
        const ns1 = s1 * cos1 + c1 * sin1
        c1 = c1 * cos1 - s1 * sin1
        s1 = ns1
        const ns2 = s2 * cos2 + c2 * sin2
        c2 = c2 * cos2 - s2 * sin2
        s2 = ns2
      }
    }
    ctx.fill()
  }

  function loop(now) {
    frame = requestAnimationFrame(loop)
    if (now - lastMs < 40) return
    lastMs = now
    last = now * 0.001
    draw(last)
  }

  function sync() {
    if (frame) {
      cancelAnimationFrame(frame)
      frame = 0
    }
    if (!visible || document.hidden || !w || !h) return
    if (still.matches || touch.matches) {
      draw(last)
    } else {
      frame = requestAnimationFrame(loop)
    }
  }

  function onThemeChange() {
    readInk()
    if (visible && !document.hidden && w && h) draw(last)
  }

  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() }).observe(canvas)
  document.addEventListener('visibilitychange', sync)
  document.addEventListener('themechange', onThemeChange)
  still.addEventListener('change', sync)
  touch.addEventListener('change', sync)
})()
