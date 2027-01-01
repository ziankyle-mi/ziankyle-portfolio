/**
 * Tactile Foley audio engine for "slop on it."
 * Plays real CC0 recorded paper-shuffle, stamp, flip, and tap WAV buffers
 * with round-robin selection, subtle pitch/gain nuance, and gentle panning.
 */

const STORAGE_KEY = 'slop_sound_muted';

const BANK = {
  shuffle: ['sfx/shuffle-1.wav', 'sfx/shuffle-2.wav', 'sfx/shuffle-3.wav'],
  stamp:   ['sfx/stamp-1.wav',   'sfx/stamp-2.wav',   'sfx/stamp-3.wav'],
  flip:    ['sfx/flip-1.wav',    'sfx/flip-2.wav'],
  tap:     ['sfx/tap.wav'],
};

export function createSoundEngine() {
  let ctx = null;
  let loaded = false;
  let loading = null;
  const buffers = new Map();
  const rrIndex = { shuffle: 0, stamp: 0, flip: 0, tap: 0 };
  let muted = false;

  try {
    muted = localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    muted = false;
  }

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    return ctx;
  }

  async function preload() {
    if (loaded || loading) return loading;
    const audio = ensureContext();
    if (!audio) return;

    loading = Promise.all(
      Object.values(BANK).flat().map(async (url) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          const decoded = await audio.decodeAudioData(arr);
          buffers.set(url, decoded);
        } catch {
          // Silent fallback if a buffer cannot decode
        }
      })
    ).then(() => {
      loaded = true;
    });
    return loading;
  }

  function unlock() {
    const audio = ensureContext();
    if (!audio) return;
    if (audio.state === 'suspended') {
      audio.resume().catch(() => {});
    }
    if (!loaded && !loading) {
      preload();
    }
  }

  function play(group, { pan = 0, gain = 1, rateBias = 1 } = {}) {
    if (muted) return;
    const audio = ensureContext();
    if (!audio) return;
    if (audio.state === 'suspended') {
      audio.resume().catch(() => {});
    }
    if (!loaded && !loading) {
      preload();
      return;
    }

    const list = BANK[group];
    if (!list || !list.length) return;
    const idx = rrIndex[group] % list.length;
    rrIndex[group] = (idx + 1) % list.length;
    const buffer = buffers.get(list[idx]);
    if (!buffer) return;

    const src = audio.createBufferSource();
    src.buffer = buffer;
    // Subtle organic variation (±3% pitch, ±12% velocity) kills machine-gun repetition
    src.playbackRate.value = rateBias * (0.97 + Math.random() * 0.06);

    const amp = audio.createGain();
    amp.gain.value = gain * (0.90 + Math.random() * 0.16);

    if (typeof audio.createStereoPanner === 'function' && pan !== 0) {
      const panner = audio.createStereoPanner();
      panner.pan.value = Math.max(-0.35, Math.min(0.35, pan));
      src.connect(amp).connect(panner).connect(audio.destination);
    } else {
      src.connect(amp).connect(audio.destination);
    }
    src.start(0);
  }

  function setMuted(next) {
    muted = Boolean(next);
    try {
      localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
    } catch {
      // ignore storage failure
    }
    if (!muted) unlock();
  }

  function isMuted() {
    return muted;
  }

  return {
    unlock,
    preload,
    isMuted,
    setMuted,
    toggleMuted() {
      setMuted(!muted);
      if (!muted) play('tap', { gain: 0.7 });
      return muted;
    },
    shuffle(dir = 0) {
      play('shuffle', { pan: dir * 0.22, gain: 0.82 });
    },
    stamp(dir = 0) {
      // Left (Slop) slightly deeper/weightier; Right (Legit) slightly crisper
      play('stamp', { pan: dir * 0.25, gain: 0.92, rateBias: dir < 0 ? 0.93 : 1.05 });
    },
    flip() {
      play('flip', { gain: 0.65 });
    },
    tap() {
      play('tap', { gain: 0.55 });
    },
  };
}
