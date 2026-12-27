// Field recordings and edits are documented in media/coast/credits.txt.
const sound = document.getElementById('coast-sound')
const status = document.getElementById('sound-status')
const stage = document.querySelector('.scene-stage')
const landscape = stage.parentElement
const train = stage.querySelector('.train')
const viewer = document.querySelector('dialog')
let context, master, buffers, crossing, suspendTimer
let enabled = false
let inView = false
let listening = false

function play(buffer, delay = 0, offset = 0, loop = false) {
  const source = context.createBufferSource()
  source.buffer = buffer
  source.loop = loop
  source.connect(master)
  source.start(context.currentTime + delay, offset)
  return source
}

// The carriage centre travels from x=1810 at 50 artwork units per second.
// Use the visible crop, since the centre on phones is farther to the right.
function passTrain() {
  if (!listening || !buffers) return
  const animation = train.getAnimations().find(a => a.animationName === 'crossing')
  const rect = stage.getBoundingClientRect()
  const centre = (landscape.clientWidth / 2 - rect.left) * 1585 / rect.width
  const elapsed = animation ? animation.effect.getComputedTiming().progress * 50 : 0
  const delay = (1810 - centre) / 50 - buffers.ibaraki.duration / 2 - elapsed
  crossing?.stop()
  if (delay > -buffers.ibaraki.duration) {
    crossing = play(buffers.ibaraki, Math.max(0, delay), Math.max(0, -delay))
  }
}

function birdsong(delay) {
  const call = play(buffers.uguisu, delay)
  call.onended = () => birdsong(36 + Math.random() * 22)
}

function sync() {
  if (!context) return
  const audible = enabled && inView && !document.hidden && !viewer.open
  clearTimeout(suspendTimer)
  if (audible) {
    context.resume()
    if (!buffers) return
    if (!listening) {
      listening = true
      passTrain()
    }
    master.gain.setTargetAtTime(1, context.currentTime, .52)
  } else {
    master.gain.setTargetAtTime(0, context.currentTime, .055)
    const suspend = () => {
      listening = false
      master.gain.setValueAtTime(0, context.currentTime)
      context.suspend()
    }
    if (document.hidden || viewer.open) suspend()
    else suspendTimer = setTimeout(suspend, 360)
  }
}

async function loadCoast() {
  // Start the audio context in the visitor's click, before awaiting the files.
  context = new AudioContext()
  master = context.createGain()
  master.gain.value = 0
  master.connect(context.destination)
  const awake = context.resume()
  const tracks = ['kanagawa', 'ibaraki', 'uguisu'].map(async name => {
    const response = await fetch(`media/coast/${name}.mp3`)
    if (!response.ok) throw new Error(name)
    return [name, await context.decodeAudioData(await response.arrayBuffer())]
  })
  const [, decoded] = await Promise.all([awake, Promise.all(tracks)])
  buffers = Object.fromEntries(decoded)
  play(buffers.kanagawa, 0, 0, true)
  birdsong(1.7)
  sync()
}

function setEnabled(value) {
  enabled = value
  sound.setAttribute('aria-pressed', String(value))
  sound.dataset.tip = value ? 'Mute coastal sounds' : 'Play coastal sounds'
}

sound.hidden = !window.AudioContext
sound.addEventListener('click', async () => {
  setEnabled(!enabled)
  if (context) return sync()
  sound.setAttribute('aria-busy', 'true')
  status.textContent = 'Loading coastal sounds'
  try {
    await loadCoast()
    status.textContent = ''
  } catch {
    clearTimeout(suspendTimer)
    context?.close()
    context = null
    setEnabled(false)
    status.textContent = 'Could not load coastal sounds. Press the speaker to retry.'
  } finally {
    sound.removeAttribute('aria-busy')
  }
})

// Start fading before the bridge disappears at the top of the viewport.
new IntersectionObserver(([entry]) => {
  inView = entry.intersectionRatio >= .35
  sync()
}, { threshold: .35 }).observe(landscape)
new MutationObserver(sync).observe(viewer, { attributes: true, attributeFilter: ['open'] })
train.addEventListener('animationiteration', passTrain)
document.addEventListener('visibilitychange', sync)
window.addEventListener('pageshow', sync)
