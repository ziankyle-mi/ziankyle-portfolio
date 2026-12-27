// The small transparent surface covers only the waterline. Keep the SVG
// glints as a fallback when WebGL is unavailable or its context is lost.
const canvas = document.querySelector('.landscape .sea')
const landscape = canvas.parentElement
const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = vec2(corner.x, 1. - corner.y);
  gl_Position = vec4(corner * 2. - 1., 0., 1.);
}`

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D mask;
uniform float time;
uniform vec4 sunlight;

void main() {
  vec2 p = uv * vec2(1585.,100.);
  float water = texture(mask, uv).a;
  if (water < .01) discard;

  // Perspective compresses the spacing and height of crests near the horizon.
  float z = log(1. + p.y * .024) * 66.;
  float swell = sin(.026*p.x + .31*z - time*1.04);
  float chop = sin(-.051*p.x + .59*z - time*1.49 + .85*swell);
  float ripple = sin(.097*p.x + 1.13*z - time*2.04 + chop);
  float slope = .53*swell + .32*chop + .15*ripple;

  // Broken sky reflections catch light briefly along the moving wave faces.
  float facets = sin(.41*p.x + 1.7*z + time*1.4 + 2.*ripple);
  float sparkle = smoothstep(.62, .96, .56*ripple + .29*chop + .15*facets);
  float sunPath = 1. - smoothstep(80., 680., abs(p.x - 630.));
  // Only light moves. Never resample the artwork or distort the reeds.
  float light = .06*slope + .025*ripple + .37*sparkle * (.32 + .68*sunPath);
  vec3 tint = light > 0. ? sunlight.rgb : vec3(.03, .12, .18);
  color = vec4(tint, water * abs(light) * sunlight.a);
}`

// Feather the light inside the five gaps between the piers and reeds.
const waterline = new Path2D(`
  M65 27L99 23L104 46L84 43Z M113 23L169 18V29L116 37Z
  M248 15L509 13V83L457 75L443 47L400 49L365 59L324 67L305 42L274 39L246 51Z
  M578 11L841 9V57L812 58L788 67L760 69L763 44L743 43L713 53L672 57L677 34L653 36L622 60L578 70Z
  M904 9L1135 7V40L1090 40L1084 27L1065 29L1036 41L1015 50L999 38L1008 18L979 17L955 35L936 45L910 49Z
  M1193 6L1288 6V18L1268 25L1251 38L1214 32L1193 34Z`)

const reflections = {
  daylight: [1, .99, .89, 1],
  lastlight: [1, .72, .49, .63],
  bluehour: [.57, .75, 1, .24],
  mist: [.93, .96, .88, .32]
}

function createSea(gl) {
  const program = gl.createProgram()
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)
  const time = gl.getUniformLocation(program, 'time')
  const sunlight = gl.getUniformLocation(program, 'sunlight')
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const strip = document.createElement('canvas')
  strip.width = 1585
  strip.height = 100
  const ctx = strip.getContext('2d')
  ctx.fill(waterline)
  ctx.globalCompositeOperation = 'destination-out'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = 'rgba(0,0,0,.34)'
  for (const width of [12, 8, 4, 2]) {
    ctx.lineWidth = width
    ctx.stroke(waterline)
  }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, strip)

  let frame, last = 0, clock = 0

  function sizeTo(cssWidth, cssHeight) {
    if (cssWidth <= 0 || cssHeight <= 0) return false
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const width = Math.max(1, Math.min(2378, Math.round(cssWidth * dpr)))
    const height = Math.max(1, Math.min(150, Math.round(cssHeight * dpr)))
    if (canvas.width === width && canvas.height === height) return false
    canvas.width = width
    canvas.height = height
    gl.viewport(0, 0, width, height)
    return true
  }

  function draw(now) {
    if (last) clock += Math.min(64, now - last) / 1000
    last = now
    gl.uniform1f(time, clock)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    frame = requestAnimationFrame(draw)
  }

  function sync() {
    cancelAnimationFrame(frame)
    last = 0
    const active = !reduced.matches && !gl.isContextLost()
    landscape.toggleAttribute('data-sea', active)
    if (!active || landscape.hasAttribute('data-paused')) return
    gl.uniform4fv(sunlight, reflections[root.dataset.scene] || reflections.daylight)
    frame = requestAnimationFrame(draw)
  }

  const initial = canvas.getBoundingClientRect()
  sizeTo(initial.width, initial.height)

  if ('ResizeObserver' in window) {
    new ResizeObserver(entries => {
      const box = entries[0]?.contentRect
      if (!box) return
      if (sizeTo(box.width, box.height) && !reduced.matches && !gl.isContextLost() && !landscape.hasAttribute('data-paused')) {
        gl.uniform1f(time, clock)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
    }).observe(canvas)
  }

  const observer = new MutationObserver(sync)
  observer.observe(root, { attributes: true, attributeFilter: ['data-scene'] })
  observer.observe(landscape, { attributes: true, attributeFilter: ['data-paused'] })
  reduced.addEventListener('change', sync)
  canvas.addEventListener('webglcontextlost', sync)
  sync()
}

const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, depth: false, antialias: false, powerPreference: 'low-power' })
if (gl) createSea(gl)
