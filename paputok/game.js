(function () {
  'use strict';

  /* ============================================================
     1. ARSENAL DATA (5 FILIPINO PAPUTOK)
  ============================================================ */
  const ARSENAL = [
    {
      id: 'triangulo',
      code: '01',
      name: 'Piccolo Pascual',
      db: '108 dB',
      fuseSec: 0.55,
      tag: 'Quick Pop · +2 Heat Per Throw',
      tagline: 'Maliit pero gwapo’t delikado. Isang dampi, ligaw agad ang tita.',
      style: 'triangle',
      img: 'assets/cracker_1.png',
      shake: 11,
      flash: 0.52,
      scrapCount: 16,
      chainCount: 1,
      whistle: false,
      rocket: false,
      reactions: [
        'Bukas agad ang ilaw sa kabilang balkonahe.',
        'Piccolo Pascual: pogi pero sumasabog!',
        'Tumalon ang pusa sa bubong!'
      ]
    },
    {
      id: 'super-lolo',
      code: '02',
      name: 'Goodbye 2027',
      db: '124 dB',
      fuseSec: 0.95,
      tag: 'Heavy Shake · +22px Star Forgiveness',
      tagline: 'Bagong taon pa lang, tapos na agad. Isang “MAMA!!” para sa buong barangay.',
      style: 'cylinder',
      img: 'assets/cracker_2.png',
      shake: 24,
      flash: 0.85,
      scrapCount: 32,
      chainCount: 1,
      whistle: false,
      rocket: false,
      reactions: [
        'Car alarm 2 streets away: ACTIVATED.',
        'Niyanig pati plato sa kusina!',
        'Goodbye 2027! Sigaw na ng MAMA!!'
      ]
    },
    {
      id: 'kwitis',
      code: '03',
      name: 'Boris',
      db: '112 dB',
      fuseSec: 0.8,
      tag: 'Wire Dodger · +0.08s Sabog Time',
      tagline: 'Mabilis, pasaway, walang paalam. Lulusot sa kawad ng Meralco o sa mata ng tanod.',
      style: 'rocket',
      img: 'assets/cracker_3.png',
      shake: 14,
      flash: 0.62,
      scrapCount: 22,
      chainCount: 1,
      whistle: true,
      rocket: true,
      reactions: [
        'Boris cleared the Meralco wires by 4 inches!',
        'Nahulog ang patpat sa bubong ng kapitbahay.',
        'Clean sky pop above Barangay Hall!'
      ]
    },
    {
      id: 'whistle-bomb',
      code: '04',
      name: 'Wampipti',
      db: '116 dB',
      fuseSec: 1.05,
      tag: 'Ear Splitter · Streak Saver On Miss',
      tagline: '₱150 lang sa kanto, pero kasing-lakas ng mic feedback sa videoke.',
      style: 'whistle',
      img: 'assets/cracker_4.png',
      shake: 17,
      flash: 0.7,
      scrapCount: 24,
      chainCount: 1,
      whistle: true,
      rocket: false,
      reactions: [
        'Apat na aso sabay-sabay na tumahol!',
        'Wampipti lang, pero basag ang eardrum!',
        'WHEEEEE-BOOM! Tenga mo okay pa?'
      ]
    },
    {
      id: 'judas-belt',
      code: '05',
      name: 'Zerg',
      db: '128 dB',
      fuseSec: 0.5,
      tag: '7x Rapid Chain · Double Heat +1 Sabog Point',
      tagline: 'Pitong rush, isang bayad, walang preno. Good luck sa defense ng barangay!',
      style: 'belt',
      img: 'assets/cracker_5.png',
      shake: 20,
      flash: 0.58,
      scrapCount: 44,
      chainCount: 7,
      whistle: false,
      rocket: false,
      reactions: [
        'Zerg rush detected 40m down the road!',
        'Buong eskinita puro usok ng pulbura!',
        '7x rapid Zerg combo achieved!'
      ]
    }
  ];

  /* ============================================================
     1B. ICONIC FILIPINO SOUND CLIPS (sources recorded; licenses NOT verified)
     - mama:         assets/tiktok_song.mp3 (existing embedded audio; license not verified)
     - walang-kanin: assets/walang_kanin.m4a (2.50s–4.95s from https://www.tiktok.com/@adrivpo1/video/7677425182117465364; license not verified)
     - magluluto-na: assets/magluluto_na.m4a (0.15s–2.55s from https://www.tiktok.com/@_yusqui/video/7657190222668762389; license not verified)
  ============================================================ */
  // xQc: frame at 2.70s and audio at 1.84–3.54s from the supplied video
  // https://www.tiktok.com/@mezzt30/video/7718939885083692309
  const SOUND_CLIPS = [
    {
      id: 'mama',
      elId: 'tiktok-song',
      badge: 'MAMA!!',
      burstColor: '#e63322',
      textColor: '#ffd21f',
      volume: 0.85,
      reaction: null // uses cracker/Tita reaction pool
    },
    {
      id: 'walang-kanin',
      elId: 'clip-walang-kanin',
      badge: 'WALANG KANIN!',
      burstColor: '#ffd21f',
      textColor: '#e63322',
      volume: 0.82,
      reaction: 'BOSSING: "HOY! Walang kanin, Bossing?!"'
    },
    {
      id: 'magluluto-na',
      elId: 'clip-magluluto-na',
      badge: 'LUTO NA!',
      burstColor: '#12b5a5',
      textColor: '#fff3d1',
      volume: 0.84,
      meme: 'assets/meme_lucky.jpg',
      reaction: 'LUCKY: "At ngayon, tayo ay magluluto na."'
    },
    {
      id: 'xqc',
      elId: 'clip-xqc',
      badge: 'SWARM EVERYTHING!',
      burstColor: '#a5ff39',
      textColor: '#1b120c',
      volume: 0.95,
      meme: 'assets/meme_xqc.jpg',
      reaction: 'Vibe coding ni xQc: “SWARM EVERYTHING!” Pati barangay, may AI agents!'
    },
    {
      id: 'ebriwan',
      elId: 'clip-ebriwan',
      badge: 'HAPPY NEW YEAR!',
      burstColor: '#e63322',
      textColor: '#ffd21f',
      volume: 0.92,
      meme: 'assets/meme_ebriwan.png',
      reaction: 'MANNY: "Happy New Year, ebriwan!"'
    }
  ];

  // Funny social-media / Tita reactions mixed into the pool
  const EXTRA_REACTIONS = [
    'TITA MARITES: "HOY! Sinong nagpapaputok diyan?!"',
    'Tita Marites: "Anak, hinaan mo naman ang trip mo!"',
    'TITA BABY: "LINTIK! MAY TULOG PA AKO, AH!!"',
    'ALING LORNA: "DIYOS KO PO! GISING NA KAMING LAHAT!!"',
    'ALING LORNA: "HESUS MARIA JOSEF, ANG INGAY!!"',
    'Myday nyo kasi, ayan tuloy!'
  ];

  /* Reaction image sources recorded; rights NOT verified:
     - assets/meme_1.jpg..meme_4.jpg: existing embedded reaction images
     - assets/meme_myday.jpg: "Myday nyo kasi" (https://www.tiktok.com/@filipinomoments_/video/7494050203301891336; rights not verified)
     - assets/meme_lucky.jpg: Lucky / "Ngayon tayo ay magluluto na" (https://www.tiktok.com/@_yusqui/video/7657190222668762389; rights not verified)
  */
  const MEME_FACES = [
    'assets/meme_1.jpg',
    'assets/meme_myday.jpg',
    'assets/meme_2.jpg',
    'assets/meme_3.jpg',
    'assets/meme_4.jpg'
  ];
  const ALL_MEME_PRELOAD = MEME_FACES.concat(SOUND_CLIPS.map(clip => clip.meme).filter(Boolean));

  /* ============================================================
     2. PRELOAD & HELPERS
  ============================================================ */
  let memeCursor = 0;
  const loadedCrackerImgs = {};
  ARSENAL.forEach((item) => {
    const im = new Image();
    im.src = item.img;
    loadedCrackerImgs[item.id] = im;
  });
  ALL_MEME_PRELOAD.forEach((src) => {
    const im = new Image();
    im.src = src;
  });

  function renderCrackerImg(item) {
    return `<img class="cracker-img" src="${item.img}" alt="${item.name}" draggable="false" />`;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  function restartAnim(node, cls) {
    if (!node) return;
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
  }

  /* ============================================================
     3. STATE & DOM REFERENCES
  ============================================================ */
  const ROUND_SEC = 10;

  const state = {
    screen: 'arsenal',
    activeIndex: 1, // 02 Super Lolo
    audioOn: true,
    songUnlocked: false,
    clipCursor: 0,
    customAudioBuffer: null,
    customAudioName: '',
    thrownCount: 0,
    score: 0,
    bonusCombo: 0,
    bonusTarget: null,
    nextBonusTargetAt: 0,
    heat: 0,
    sabogLeft: 0,
    roundActive: false,
    roundOver: false,
    roundTimeLeft: ROUND_SEC,
    lastCountdownSec: 4,
    roundEndTs: 0,
    bestScore: 0,
    shakeTime: 0,
    shakeMag: 0
  };

  try {
    const savedBest = parseInt(localStorage.getItem('paputok_best_bonus_10s') || '0', 10);
    if (savedBest > 0) state.bestScore = savedBest;
  } catch (_) {}

  const $ = (id) => document.getElementById(id);

  const el = {
    screenArsenal: $('screen-arsenal'),
    screenStreet: $('screen-street'),
    slotPrev: $('slot-prev'),
    slotActive: $('slot-active'),
    slotNext: $('slot-next'),
    activeTitle: $('active-title'),
    activeTagline: $('active-tagline'),
    activeSpecs: $('active-specs'),
    rulerTicks: $('ruler-ticks'),
    prevBtn: $('prev-btn'),
    nextBtn: $('next-btn'),
    takeToStreetBtn: $('take-to-street-btn'),
    openIndexBtn: $('open-index-btn'),
    closeIndexBtn: $('close-index-btn'),
    indexOverlay: $('index-overlay'),
    indexGrid: $('index-grid'),
    reneAudioInput: $('rene-audio-input'),
    bgmSong: $('bgm-song'),
    tiktokSong: $('tiktok-song'),
    clipWalangKanin: $('clip-walang-kanin'),
    clipMaglulutoNa: $('clip-magluluto-na'),
    arsenalUploadBtn: $('arsenal-upload-btn'),
    arsenalUploadLbl: $('arsenal-upload-lbl'),
    streetUploadBtn: $('street-upload-btn'),
    streetUploadLbl: $('street-upload-lbl'),
    streetHomeBtn: $('street-home-btn'),
    toggleAudioBtn: $('toggle-audio-btn'),
    audioIco: $('audio-ico'),
    audioLbl: $('audio-lbl'),
    resetStreetBtn: $('reset-street-btn'),
    streetPrevBtn: $('street-prev-btn'),
    streetNextBtn: $('street-next-btn'),
    throwBtn: $('throw-btn'),
    throwCountVal: $('throw-count-val'),
    timerSeg: $('timer-seg'),
    timerVal: $('timer-val'),
    scoreOverlay: $('score-overlay'),
    scoreBigNum: $('score-big-num'),
    scoreQuote: $('score-quote'),
    scoreCps: $('score-cps'),
    scoreBest: $('score-best'),
    replayBtn: $('replay-btn'),
    copyScoreBtn: $('copy-score-btn'),
    scoreArsenalBtn: $('score-arsenal-btn'),
    heatFill: $('heat-fill'),
    heatLbl: $('heat-lbl'),
    streetActiveCode: $('street-active-code'),
    streetActiveLabel: $('street-active-label'),
    streetHint: $('street-hint'),
    streetBg: $('street-bg'),
    blastFlash: $('blast-flash'),
    memeFadeLayer: $('meme-fade-layer'),
    reactionBubble: $('reaction-bubble'),
    reactionText: $('reaction-text'),
    canvas: $('street-canvas')
  };

  const ctx = el.canvas.getContext('2d');

  const runTimers = new Set();
  function later(fn, ms) {
    const id = setTimeout(() => {
      runTimers.delete(id);
      fn();
    }, ms);
    runTimers.add(id);
    return id;
  }
  function clearRunTimers() {
    runTimers.forEach((id) => clearTimeout(id));
    runTimers.clear();
  }

  let reactionTimer = null;

  /* ============================================================
     4. AUDIO ENGINE (WEB AUDIO + MAMA MP3 UNLOCK + CUSTOM MP3)
  ============================================================ */
  let audioCtx = null;
  let activeCustomSrc = null;
  let cachedNoiseBuf = null;
  let cachedCrackBuf = null;
  let lastSizzleTs = 0;
  let lastCrackTs = 0;
  let nextClipTs = 0;
  let lastBumpTs = 0;
  let lastReactionTs = 0;
  let lastMemeTs = 0;
  let reusableGhost = null;
  let ghostTimer = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try { audioCtx = new AC(); } catch (_) { audioCtx = null; }
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    // Prime all embedded HTML5 <audio> clips on user gesture so delayed detonation playback is never blocked
    if (!state.songUnlocked) {
      state.songUnlocked = true;
      const clips = SOUND_CLIPS.map((c) => $(c.elId)).filter(Boolean);
      clips.forEach((song) => {
        try {
          if (song.paused) {
            const prevMuted = song.muted;
            song.muted = true;
            const p = song.play();
            if (p && typeof p.then === 'function') {
              p.then(() => {
                song.pause();
                song.currentTime = 0;
                song.muted = prevMuted;
              }).catch(() => {
                song.muted = prevMuted;
                state.songUnlocked = false;
              });
            } else {
              song.pause();
              song.currentTime = 0;
              song.muted = prevMuted;
            }
          }
        } catch (_) {
          state.songUnlocked = false;
        }
      });
    }
  }

  function ensureNoiseBuffers() {
    if (!audioCtx) return;
    if (!cachedNoiseBuf) {
      const len = Math.floor(audioCtx.sampleRate * 1.1);
      cachedNoiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = cachedNoiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (Math.random() > 0.72 ? 1 : 0.25);
      }
    }
    if (!cachedCrackBuf) {
      const len = Math.floor(audioCtx.sampleRate * 0.26);
      cachedCrackBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = cachedCrackBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
      }
    }
  }

  function playFuseSizzle(durationSec, withWhistle) {
    if (!state.audioOn) return;
    const tNow = nowMs();
    if (tNow - lastSizzleTs < 110) return;
    lastSizzleTs = tNow;
    ensureAudio();
    if (!audioCtx) return;
    ensureNoiseBuffers();

    const now = audioCtx.currentTime;
    const dur = Math.min(durationSec, 1.05);
    const noise = audioCtx.createBufferSource();
    noise.buffer = cachedNoiseBuf;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(3200, now);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + dur);

    noise.connect(filter).connect(gain).connect(audioCtx.destination);
    noise.start(now);
    noise.stop(now + dur);

    if (withWhistle) {
      const osc = audioCtx.createOscillator();
      const wGain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(3400, now + dur * 0.7);
      osc.frequency.exponentialRampToValueAtTime(2100, now + dur);
      wGain.gain.setValueAtTime(0.001, now);
      wGain.gain.linearRampToValueAtTime(0.1, now + 0.08);
      wGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(wGain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur);
    }
  }

  function playExplosionCrack(power) {
    if (!state.audioOn) return;
    const tNow = nowMs();
    if (tNow - lastCrackTs < 65) return;
    lastCrackTs = tNow;
    ensureAudio();
    if (!audioCtx) return;
    ensureNoiseBuffers();

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const subGain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.25);
    subGain.gain.setValueAtTime(Math.min(0.46, 0.22 + power * 0.01), now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(subGain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.32);

    const noise = audioCtx.createBufferSource();
    noise.buffer = cachedCrackBuf;
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100, now);
    bp.Q.setValueAtTime(0.7, now);
    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.36, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    noise.connect(bp).connect(nGain).connect(audioCtx.destination);
    noise.start(now);
    noise.stop(now + 0.26);
  }

  const BGM_BASE_VOL = 0.28;

  function startBgm() {
    if (!state.audioOn || !el.bgmSong || state.screen !== 'arsenal') return;
    try {
      el.bgmSong.volume = BGM_BASE_VOL;
      if (el.bgmSong.paused) {
        const p = el.bgmSong.play();
        if (p && typeof p.then === 'function') {
          p.then(() => syncIntroMusicPill(true)).catch(() => syncIntroMusicPill(false));
        } else {
          syncIntroMusicPill(true);
        }
      } else {
        syncIntroMusicPill(true);
      }
    } catch (_) {
      syncIntroMusicPill(false);
    }
  }

  function syncIntroMusicPill(playing) {
    const pill = document.getElementById('intro-music-pill');
    if (!pill) return;
    const lbl = pill.querySelector('.intro-music-lbl');
    pill.classList.toggle('is-playing', !!playing);
    if (lbl) lbl.textContent = playing ? '♪ FIESTA MODE · NOW PLAYING' : '♪ FIESTA MODE · TAP FOR SOUND';
  }

  function stopBgm() {
    if (!el.bgmSong) return;
    try {
      el.bgmSong.pause();
      el.bgmSong.currentTime = 0;
    } catch (_) {}
  }

  function stopAllSongs() {
    if (activeCustomSrc) {
      try { activeCustomSrc.stop(); } catch (_) {}
      activeCustomSrc = null;
    }
    SOUND_CLIPS.forEach((c) => {
      const node = $(c.elId);
      if (node) {
        try {
          node.pause();
          node.currentTime = 0;
        } catch (_) {}
      }
    });
  }

  function nextSoundClip() {
    // Keep the face, caption and voice together even during rapid throws.
    const tNow = nowMs();
    if (tNow < nextClipTs) return null;
    const clip = SOUND_CLIPS[state.clipCursor % SOUND_CLIPS.length];
    state.clipCursor += 1;
    const holdMs = !state.customAudioBuffer && clip.id === 'ebriwan'
      ? 2000
      : !state.customAudioBuffer && clip.id === 'xqc'
        ? 1700
        : 380;
    nextClipTs = tNow + holdMs;
    return clip;
  }

  function playSoundClip(clip) {
    if (!state.audioOn) return;
    ensureAudio();
    stopAllSongs();

    if (state.customAudioBuffer && audioCtx) {
      const src = audioCtx.createBufferSource();
      src.buffer = state.customAudioBuffer;
      src.playbackRate.value = 1.0;
      const gain = audioCtx.createGain();
      gain.gain.value = 0.85;
      src.connect(gain).connect(audioCtx.destination);
      activeCustomSrc = src;
      src.start(0);
      return;
    }

    const node = clip ? $(clip.elId) : el.tiktokSong;
    if (node) {
      try {
        node.muted = false;
        node.volume = clip ? clip.volume : 0.85;
        node.playbackRate = 1.0;
        node.currentTime = 0;
        const p = node.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_) {}
    }
  }

  function playJeepneyHorn(vol) {
    if (!state.audioOn) return;
    ensureAudio();
    if (!audioCtx) return;
    const v = Math.max(0.15, Math.min(1, vol == null ? 0.7 : vol));
    const now = audioCtx.currentTime;
    [[0, 0.13], [0.2, 0.22]].forEach(([offset, dur]) => {
      const t = now + offset;
      [330, 415].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.linearRampToValueAtTime(freq * 1.02, t + dur);
        const filt = audioCtx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(1900, t);
        const g = audioCtx.createGain();
        const peak = 0.11 * v * (i ? 0.8 : 1);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak, t + 0.02);
        g.gain.setValueAtTime(peak, t + dur - 0.035);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(filt).connect(g).connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      });
    });
  }

  function playTick(freq) {
    if (!state.audioOn) return;
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq || 880, now);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.09, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  /* ============================================================
     5. SCREEN 1 (ARSENAL) & SCREEN SWITCHING
  ============================================================ */
  function getIndexWrapped(idx) {
    return (idx + ARSENAL.length) % ARSENAL.length;
  }

  function renderArsenal() {
    const prevItem = ARSENAL[getIndexWrapped(state.activeIndex - 1)];
    const activeItem = ARSENAL[state.activeIndex];
    const nextItem = ARSENAL[getIndexWrapped(state.activeIndex + 1)];

    el.slotPrev.innerHTML = renderCrackerImg(prevItem);
    el.slotActive.innerHTML = renderCrackerImg(activeItem);
    el.slotNext.innerHTML = renderCrackerImg(nextItem);

    el.activeTitle.textContent = activeItem.name;
    el.activeTagline.textContent = activeItem.tagline;
    el.activeSpecs.innerHTML = `
      <span class="spec-tag">${activeItem.db}</span>
      <span class="spec-tag">${activeItem.tag}</span>
      <span class="spec-tag">${activeItem.fuseSec.toFixed(2)}s fuse</span>
    `;
    el.slotActive.setAttribute('aria-label', `${activeItem.name}: ${activeItem.tag}. Press Enter to start throwing.`);

    el.rulerTicks.innerHTML = '';
    ARSENAL.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tick-stop' + (idx === state.activeIndex ? ' active' : '');
      btn.setAttribute('aria-label', `${item.code} ${item.name}`);
      btn.innerHTML = `<span class="tick-mark"></span><span class="tick-num">${item.code}</span>`;
      btn.addEventListener('click', () => {
        state.activeIndex = idx;
        renderArsenal();
        syncStreetUI();
      });
      el.rulerTicks.appendChild(btn);

      if (idx < ARSENAL.length - 1) {
        const minors = document.createElement('div');
        minors.className = 'minor-ticks';
        for (let m = 0; m < 6; m++) {
          const t = document.createElement('span');
          t.className = 'minor-tick';
          minors.appendChild(t);
        }
        el.rulerTicks.appendChild(minors);
      }
    });

    el.indexGrid.innerHTML = '';
    ARSENAL.forEach((item, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'index-card' + (idx === state.activeIndex ? ' active' : '');
      card.innerHTML = `
        <span class="index-card-num">${item.code}</span>
        ${renderCrackerImg(item)}
        <span class="index-card-name">${item.name}</span>
        <span class="index-card-sub">${item.db} &bull; ${item.tag}</span>
        <span class="index-card-tagline">${item.tagline}</span>
      `;
      card.addEventListener('click', () => {
        state.activeIndex = idx;
        el.indexOverlay.classList.add('hidden');
        renderArsenal();
        syncStreetUI();
        enterStreet();
      });
      el.indexGrid.appendChild(card);
    });
  }

  function updateAudioLabels() {
    el.audioIco.textContent = state.audioOn ? '🔊' : '🔇';
    el.audioLbl.textContent = state.audioOn ? 'ON' : 'OFF';
    el.toggleAudioBtn.classList.toggle('off', !state.audioOn);
    el.toggleAudioBtn.setAttribute('aria-pressed', String(state.audioOn));
  }

  function updateCustomAudioLabels() {
    if (state.customAudioName) {
      el.arsenalUploadBtn.classList.add('loaded');
      el.arsenalUploadLbl.textContent = 'CUSTOM MP3: ON';
      el.streetUploadBtn.classList.add('loaded');
      el.streetUploadLbl.textContent = 'CUSTOM';
    } else {
      el.arsenalUploadBtn.classList.remove('loaded');
      el.arsenalUploadLbl.textContent = SOUND_CLIPS.length + ' SOUNDS: READY';
      el.streetUploadBtn.classList.remove('loaded');
      el.streetUploadLbl.textContent = 'MP3';
    }
  }

  function updateThrowCountUI(bump) {
    if (el.throwCountVal) {
      el.throwCountVal.textContent = String(state.thrownCount);
      if (bump) {
        const tNow = nowMs();
        if (tNow - lastBumpTs > 140) {
          lastBumpTs = tNow;
          restartAnim(el.throwCountVal, 'bump');
        }
      }
    }
  }

  function updateTimerUI() {
    if (!el.timerVal) return;
    const t = Math.max(0, state.roundTimeLeft);
    el.timerVal.textContent = t.toFixed(1) + 's';
    if (el.timerSeg) {
      el.timerSeg.classList.toggle('urgent', state.roundActive && t <= 3.0);
    }
  }

  function getFunnyScoreQuote(n) {
    const points = n === 1 ? 'point' : 'points';
    if (n < 10) return `${n} ${points} — hanap pa ng bonus star, boss!`;
    if (n < 25) return `${n} ${points} — solid na ang fiesta!`;
    return `${n} ${points} — certified Barangay GOAT!`;
  }

  function finishRound() {
    if (state.roundOver) return;
    state.roundActive = false;
    state.roundOver = true;
    state.roundTimeLeft = 0;
    state.roundEndTs = Date.now();
    updateTimerUI();
    playJeepneyHorn(0.8);

    const n = state.score;
    if (n > state.bestScore) {
      state.bestScore = n;
      try { localStorage.setItem('paputok_best_bonus_10s', String(n)); } catch (_) {}
    }

    const showPoster = () => {
      if (!state.roundOver) return;
      el.scoreBigNum.textContent = String(n);
      el.scoreQuote.textContent = getFunnyScoreQuote(n);
      el.scoreCps.textContent = String(state.thrownCount);
      el.scoreBest.textContent = String(state.bestScore);
      el.scoreOverlay.classList.remove('hidden');
    };
    later(showPoster, 320);
  }

  function updateHint() {
    const small = window.matchMedia('(max-width: 820px)').matches;
    el.streetHint.textContent = small
      ? 'AIM FOR BONUS STARS • I-TAP PARA MAGHAGIS!'
      : 'MOVE MOUSE / WASD AIM • SPACE / Z / X / CLICK • 1–5 PALIT • R RESET';
  }

  function syncStreetUI() {
    const item = ARSENAL[state.activeIndex];
    el.streetActiveCode.textContent = item.code;
    el.streetActiveLabel.textContent = item.name;
    el.throwBtn.setAttribute('aria-label', `Hagis! Throw ${item.name} (Space)`);
    updateAudioLabels();
    updateCustomAudioLabels();
    updateThrowCountUI(false);
    updateTimerUI();
    updateHint();
  }

  function goToScreen(target) {
    if (target === 'street' && !streetFrame) {
      lastFrameTs = 0;
      streetFrame = requestAnimationFrame(frame);
    }
    state.screen = target;
    if (target === 'street') {
      stopBgm();
      el.screenArsenal.classList.add('hidden');
      el.screenStreet.classList.remove('hidden');
      resizeCanvas();
      syncStreetUI();
      requestAnimationFrame(resizeCanvas);
      setTimeout(() => {
        if (state.screen === 'street') resizeCanvas();
      }, 160);
    } else {
      el.screenStreet.classList.add('hidden');
      el.screenArsenal.classList.remove('hidden');
      renderArsenal();
      startBgm();
    }
  }

  function spawnMemeGhost(x, y, big, forcedSrc) {
    if (!el.memeFadeLayer) return;
    const tNow = nowMs();
    // Cap concurrent meme faces to 1 reusable node and throttle rapid spam
    if (tNow - lastMemeTs < 260 && reusableGhost && reusableGhost.parentNode) return;
    lastMemeTs = tNow;

    if (!reusableGhost) {
      reusableGhost = document.createElement('img');
      reusableGhost.className = 'meme-ghost';
      reusableGhost.alt = '';
      el.memeFadeLayer.appendChild(reusableGhost);
    }

    const src = forcedSrc || MEME_FACES[memeCursor++ % MEME_FACES.length];
    if (reusableGhost.getAttribute('src') !== src) reusableGhost.src = src;

    const clampedX = Math.max(24, Math.min(76, (x / Math.max(1, cw)) * 100));
    const clampedY = Math.max(28, Math.min(58, (y / Math.max(1, ch)) * 100 - 8));
    reusableGhost.style.left = clampedX + '%';
    reusableGhost.style.top = clampedY + '%';
    reusableGhost.style.animationDuration = big ? '1.1s' : '0.82s';
    reusableGhost.style.display = 'block';
    restartAnim(reusableGhost, 'meme-ghost');

    clearTimeout(ghostTimer);
    ghostTimer = setTimeout(() => {
      if (reusableGhost) reusableGhost.style.display = 'none';
    }, big ? 1150 : 860);
  }

  function showReaction(text, opts) {
    const tNow = nowMs();
    const o = opts || {};
    if (!o.force && tNow - lastReactionTs < 240) return;
    lastReactionTs = tNow;
    const level = clamp(o.level || 0, 0, 3);
    el.reactionText.textContent = text;
    el.reactionBubble.classList.remove('loud-1', 'loud-2', 'loud-3');
    if (level > 0) el.reactionBubble.classList.add('loud-' + level);
    el.reactionBubble.classList.add('show');
    clearTimeout(reactionTimer);
    reactionTimer = setTimeout(() => {
      el.reactionBubble.classList.remove('show');
    }, o.hold || 2200);
  }

  function stepCracker(dir) {
    state.activeIndex = getIndexWrapped(state.activeIndex + dir);
    renderArsenal();
    syncStreetUI();
    playTick();
  }

  function clearStage(feedback) {
    clearRunTimers();
    if (reactionTimer) {
      clearTimeout(reactionTimer);
      reactionTimer = null;
    }
    stopAllSongs();

    state.thrownCount = 0;
    state.score = 0;
    state.bonusCombo = 0;
    state.bonusTarget = null;
    state.nextBonusTargetAt = 0;
    state.heat = 0;
    state.sabogLeft = 0;
    el.screenStreet.classList.remove('sabog-mode');
    updateHeatUI();
    state.roundActive = false;
    state.roundOver = false;
    state.roundTimeLeft = ROUND_SEC;
    state.lastCountdownSec = 4;
    state.roundEndTs = 0;
    state.shakeTime = 0;
    state.shakeMag = 0;
    el.streetBg.style.transform = '';
    if (el.scoreOverlay) el.scoreOverlay.classList.add('hidden');

    parts.length = 0;
    projectiles.length = 0;
    aim.active = false;
    pointerId = null;

    flashAlpha = 0;
    el.blastFlash.style.opacity = '0';
    clearTimeout(ghostTimer);
    if (reusableGhost) reusableGhost.style.display = 'none';
    el.reactionBubble.classList.remove('show', 'loud-1', 'loud-2', 'loud-3');
    lastReactionTs = 0;
    lastMemeTs = 0;
    nextClipTs = 0;

    updateThrowCountUI(false);
    updateTimerUI();

    if (feedback) {
      showReaction('READY! Unang hagis = start ng 10s!', { level: 1, hold: 1900, force: true });
      if (state.screen === 'street' && cw > 0) {
        spawnText(cw / 2, ch * 0.48, '10s READY!', {
          size: Math.min(58, Math.max(36, cw * 0.075)),
          color: '#ffd21f', stroke: '#1b120c', life: 0.75, rot: -4, font: DISPLAY_FONT
        });
      }
    }
  }

  /* ============================================================
     6. CANVAS, PARTICLES, PROJECTILES & EXPLOSIONS
  ============================================================ */
  let cw = 0;
  let ch = 0;
  let dpr = 1;

  const DISPLAY_FONT = "'Luckiest Guy', Impact, 'Arial Black', sans-serif";
  const UI_FONT = "Rubik, system-ui, 'Arial Black', sans-serif";

  function nowMs() {
    return performance.now();
  }

  function resizeCanvas() {
    const rect = el.screenStreet.getBoundingClientRect();
    cw = Math.max(1, Math.round(rect.width || window.innerWidth || 1));
    ch = Math.max(1, Math.round(rect.height || window.innerHeight || 1));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    el.canvas.width = Math.round(cw * dpr);
    el.canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function isPhoneLandscape() {
    return window.innerHeight <= 480 && window.innerWidth > window.innerHeight;
  }

  function isPhonePortrait() {
    return window.innerWidth <= 820 && !isPhoneLandscape();
  }

  const parts = [];
  const projectiles = [];
  const aim = { active: false, x: 0, y: 0 };
  let pointerId = null;
  let flashAlpha = 0;
  let shakeX = 0;
  let shakeY = 0;
  let wasShaking = false;

  const MAX_PARTS = 110;
  const MAX_PROJECTILES = 10;
  const SPARK_COLORS = ['#ffd21f', '#ff7a1a', '#e63322', '#fff3d1'];
  const SCRAP_COLORS = ['#ffd21f', '#e63322', '#fff3d1', '#ff7a1a', '#12b5a5', '#ff4d8d', '#1b120c'];
  const SMOKE_RGB = ['90, 74, 108', '114, 96, 128', '68, 56, 86', '138, 122, 152'];
  const POP_WORDS = {
    triangle: ['PAK!', 'POP!', 'BOG!'],
    cylinder: ['BOOM!', 'KABOOM!', 'MAMA!!'],
    rocket: ['FWEE-PAK!', 'SWISH!', 'WHOOSH!'],
    whistle: ['WHEEE-BOOM!', 'WIIII-PAK!'],
    belt: ['BRRR-BOOM!', 'RATATAT!', 'MAMA!!']
  };

  function easeOutBack(x) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  function pushPart(p) {
    if (parts.length >= MAX_PARTS) parts.splice(0, parts.length - MAX_PARTS + 1);
    parts.push(p);
  }

  function flashScreen(v) {
    flashAlpha = Math.max(flashAlpha, v);
    el.blastFlash.style.opacity = flashAlpha.toFixed(3);
  }

  function spawnShock(x, y, r0, r1, color, width, life, alpha) {
    pushPart({
      kind: 'shock', x, y, r0, r1, color, width,
      life: life || 0.45, age: 0, alpha: alpha == null ? 1 : alpha
    });
  }

  function spawnSparks(x, y, count, colors, vMin, vMax, opts) {
    const o = opts || {};
    for (let i = 0; i < count; i++) {
      const ang = rand(0, Math.PI * 2);
      const sp = rand(vMin, vMax);
      pushPart({
        kind: 'spark', x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - (o.up || 0),
        life: rand(o.lifeMin || 0.3, o.lifeMax || 0.7), age: 0,
        color: pick(colors),
        size: rand(o.sizeMin || 1.8, o.sizeMax || 4.2),
        grav: o.grav == null ? 620 : o.grav,
        drag: o.drag == null ? 2.0 : o.drag,
        glow: !!o.glow
      });
    }
  }

  function spawnSmoke(x, y, count, opts) {
    const o = opts || {};
    const spread = o.spread == null ? 28 : o.spread;
    const scale = o.scale == null ? 1 : o.scale;
    for (let i = 0; i < count; i++) {
      pushPart({
        kind: 'smoke',
        x: x + rand(-spread, spread),
        y: y + rand(-spread * 0.7, spread * 0.5),
        vx: rand(-24, 24),
        vy: rand(-68, -18) * scale,
        r0: rand(10, 22) * scale,
        grow: rand(26, 54) * scale,
        life: rand(0.85, 1.5), age: 0,
        rgb: pick(SMOKE_RGB),
        alpha: rand(0.16, 0.28)
      });
    }
  }

  function spawnScraps(x, y, count, power) {
    const pwr = power == null ? 1 : power;
    for (let i = 0; i < count; i++) {
      const ang = rand(0, Math.PI * 2);
      const sp = rand(150, 500) * pwr;
      pushPart({
        kind: 'scrap', x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - rand(70, 230) * pwr,
        grav: 900, drag: 1.35,
        life: rand(0.7, 1.3), age: 0,
        w: rand(6, 13), h: rand(8, 17),
        color: pick(SCRAP_COLORS),
        shape: i % 3,
        rot: rand(0, 6.28), vr: rand(-12, 12)
      });
    }
  }

  function spawnBurst(x, y, radius, fill, opts) {
    const o = opts || {};
    const spikes = o.spikes || (9 + Math.floor(Math.random() * 4));
    const n = spikes * 2;
    const radii = [];
    for (let i = 0; i < n; i++) {
      radii.push((i % 2 === 0 ? 1 : 0.52) * rand(0.86, 1.12));
    }
    pushPart({
      kind: 'burst', x, y, radii, r: radius, fill,
      rot: rand(-0.3, 0.3), spin: rand(-0.55, 0.55),
      stroke: o.stroke || '#1b120c',
      life: o.life || 0.48, age: 0
    });
  }

  function spawnText(x, y, text, opts) {
    const o = opts || {};
    pushPart({
      kind: 'text', x, y, text,
      age: 0, life: o.life || 0.8,
      size: o.size || 24,
      color: o.color || '#fff3d1',
      stroke: o.stroke || '#1b120c',
      font: o.font || DISPLAY_FONT,
      rot: o.rot || 0,
      rise: o.rise == null ? 10 : o.rise,
      pop: o.pop !== false
    });
  }

  function explodeAt(item, x, y, opts) {
    const o = opts || {};
    const chainTotal = o.chainTotal || 1;
    const isLast = o.isLast !== false;

    const minDim = Math.min(cw, ch);
    const portrait = isPhonePortrait();
    const R = clamp(
      minDim * (isPhoneLandscape() ? 0.095 : 0.115) + item.shake * 1.6,
      50,
      portrait ? 90 : 136
    );

    spawnBurst(x, y, R * 1.05, pick(['#ffd21f', '#e63322', '#ff7a1a', '#fff3d1']), { life: 0.4 });
    spawnShock(x, y, R * 0.42, R * (1.65 + item.shake * 0.02), '#ffd21f', 6, 0.36);
    spawnSparks(x, y, 8 + Math.floor(item.shake * 0.55), SPARK_COLORS, 180, 480, { up: 80, lifeMax: 0.52 });
    if (parts.length < MAX_PARTS * 0.75) {
      spawnSmoke(x, y, 2 + Math.floor(item.shake * 0.12), { spread: R * 0.42, scale: clamp(R / 100, 0.55, 1.05) });
    }
    spawnScraps(x, y, Math.min(Math.round(item.scrapCount * 0.55), o.maxScraps || 16), isLast ? 0.95 : 0.72);

    state.shakeMag = Math.max(state.shakeMag, item.shake * (isLast ? 1 : 0.55));
    state.shakeTime = Math.max(state.shakeTime, 0.25 + item.flash * 0.14);
    flashScreen(item.flash * (isLast ? 0.68 : 0.36));

    const words = POP_WORDS[item.style] || POP_WORDS.triangle;
    const word = pick(words);
    const bigSize = clamp((portrait ? 30 : 36) + item.shake * 1.2, 30, 80);
    spawnText(x + rand(-6, 6), y - R * 0.08, word, {
      size: bigSize, color: '#fff3d1', stroke: '#1b120c', life: 0.76,
      rot: rand(-10, 10), font: DISPLAY_FONT, pop: true
    });

    const clip = isLast ? nextSoundClip() : null;

    if (clip) {
      const mx = clamp(x + R * 0.48, 72, cw - 72);
      const my = clamp(y - R * 0.84, 108, ch - 116);
      spawnBurst(mx, my, R * (clip.id === 'mama' ? 0.48 : 0.56), clip.burstColor, { life: 0.9, spikes: 10 });
      spawnText(mx, my, clip.badge, {
        size: clamp(bigSize * (clip.id === 'mama' ? 0.56 : 0.42), 16, 36),
        color: clip.textColor, stroke: '#1b120c',
        life: 0.96, rot: rand(-8, 8), font: DISPLAY_FONT
      });
    }

    if (clip) {
      spawnMemeGhost(x, y, chainTotal > 1 || item.shake >= 17, clip.meme);
    }

    playExplosionCrack(item.shake * 4 + 20);
    if (clip) {
      playSoundClip(clip);
    }

    if (isLast && state.thrownCount > 0 && state.thrownCount % 5 === 0) {
      playJeepneyHorn(0.6);
    }

    if (clip) {
      const lvl = item.shake >= 20 ? 3 : item.shake >= 14 ? 2 : 1;
      const line = clip.reaction
        ? clip.reaction
        : pick(Math.random() < 0.38 ? EXTRA_REACTIONS : item.reactions);
      showReaction(line, { level: lvl, hold: 2400 });
    }
  }

  function explodeProjectile(p) {
    const item = p.item;
    const count = Math.max(1, item.chainCount || 1);
    if (count === 1) {
      explodeAt(item, p.tx, p.ty, { chainTotal: 1, isLast: true });
      return;
    }
    for (let k = 0; k < count; k++) {
      const isLast = k === count - 1;
      later(() => {
        const jx = clamp(p.tx + rand(-1, 1) * (46 + 20 * k), 36, Math.max(42, cw - 36));
        const jy = clamp(p.ty + rand(-1, 1) * (28 + 12 * k), 120, Math.max(130, ch - 110));
        explodeAt(item, jx, jy, {
          chainTotal: count, isLast,
          maxScraps: isLast ? 22 : 10
        });
      }, k * 125);
    }
  }

  function getAutoTarget() {
    if (isPhoneLandscape()) {
      return { x: cw * rand(0.24, 0.76), y: ch * rand(0.36, 0.68) };
    }
    if (isPhonePortrait()) {
      return { x: cw * rand(0.22, 0.78), y: ch * rand(0.34, 0.66) };
    }
    return { x: cw * rand(0.24, 0.76), y: ch * rand(0.34, 0.68) };
  }

  function spawnBonusTarget() {
    const point = getAutoTarget();
    const radius = clamp(Math.min(cw, ch) * 0.065, 38, 52);
    state.bonusTarget = {
      x: clamp(point.x, radius + 16, cw - radius - 16),
      y: clamp(point.y, 160, ch - 180),
      radius,
      expiresAt: nowMs() + 2100
    };
  }

  let lastHeatPct = -1;
  let lastSabogState = false;

  function updateHeatUI() {
    if (!el.heatFill || !el.heatLbl) return;
    const isSabog = state.sabogLeft > 0;
    const pct = Math.round((isSabog ? clamp((state.sabogLeft / 3.6) * 100, 0, 100) : clamp(state.heat, 0, 100)) * 2) / 2;
    if (pct !== lastHeatPct) {
      lastHeatPct = pct;
      el.heatFill.style.width = `${pct}%`;
    }
    if (isSabog !== lastSabogState) {
      lastSabogState = isSabog;
      el.heatLbl.textContent = isSabog ? 'SABOG 2×!' : 'HEAT';
      el.screenStreet.classList.toggle('sabog-mode', isSabog);
    }
  }

  function addHeat(amount) {
    if (state.sabogLeft > 0) {
      state.sabogLeft = Math.min(4.2, state.sabogLeft + amount * 0.014);
      updateHeatUI();
      return;
    }
    state.heat = clamp(state.heat + amount, 0, 100);
    if (state.heat >= 100) {
      state.heat = 0;
      state.sabogLeft = 3.6;
      playJeepneyHorn(0.85);
      flashScreen(0.55);
      state.shakeMag = Math.max(state.shakeMag, 16);
      state.shakeTime = Math.max(state.shakeTime, 0.32);
      spawnText(cw / 2, ch * 0.3, 'SABOG MODE! 2×', {
        size: Math.min(60, Math.max(38, cw * 0.08)),
        color: '#ffd21f', stroke: '#1b120c', life: 0.95, rot: -4, font: DISPLAY_FONT
      });
      showReaction('SABOG MODE ON! 2× POINTS — GAWING FIESTA!', { level: 3, hold: 1800, force: true });
    }
    updateHeatUI();
  }

  function launchThrow(target) {
    if (state.screen !== 'street' || state.roundOver) return false;
    const item = ARSENAL[state.activeIndex];

    if (!state.roundActive) {
      state.roundActive = true;
      state.roundTimeLeft = ROUND_SEC;
      state.nextBonusTargetAt = nowMs() + 450;
      updateTimerUI();
    }

    let tx;
    let ty;
    if (target && typeof target.x === 'number' && typeof target.y === 'number') {
      tx = clamp(target.x, 20, cw - 20);
      ty = clamp(target.y, Math.max(90, ch * 0.16), ch - 96);
    } else if (aim.active) {
      tx = clamp(aim.x, 20, cw - 20);
      ty = clamp(aim.y, Math.max(90, ch * 0.16), ch - 96);
    } else {
      const t = getAutoTarget();
      tx = t.x;
      ty = t.y;
    }

    const isSabog = state.sabogLeft > 0;

    state.thrownCount += 1;
    updateThrowCountUI(true);

    const basePts = isSabog ? (item.id === 'judas-belt' ? 3 : 2) : 1;
    state.score += basePts;
    addHeat(item.id === 'triangulo' ? 11 : 9);
    if (isSabog) {
      if (item.id === 'kwitis') state.roundTimeLeft += 0.08;
      spawnText(tx + rand(-18, 18), ty - 18, `+${basePts}`, {
        size: 24, color: '#ffd21f', stroke: '#1b120c', life: 0.55,
        rot: rand(-10, 10), font: DISPLAY_FONT
      });
    }
    const bonusTarget = state.bonusTarget;
    if (bonusTarget && nowMs() < bonusTarget.expiresAt) {
      const forgiveness = item.id === 'super-lolo' ? 22 : 10;
      const hit = Math.hypot(tx - bonusTarget.x, ty - bonusTarget.y) <= bonusTarget.radius + forgiveness;
      if (hit) {
        state.bonusCombo += 1;
        const bonus = Math.min(state.bonusCombo, 5) * 5 * (isSabog ? 2 : 1);
        state.score += bonus;
        addHeat(item.id === 'judas-belt' ? 56 : 28);
        spawnText(tx, ty - 34, `+${bonus} ×${state.bonusCombo}`, {
          size: 30, color: '#ffd21f', stroke: '#1b120c', life: 0.82,
          rot: rand(-7, 7), font: DISPLAY_FONT
        });
        showReaction(`BONUS HIT! STREAK ×${state.bonusCombo}`, { level: 2, hold: 900 });
        state.bonusTarget = null;
        state.nextBonusTargetAt = nowMs() + 420;
      } else {
        if (item.id !== 'whistle-bomb') state.bonusCombo = 0;
      }
    }

    const sx = cw * 0.5 + rand(-cw * 0.05, cw * 0.05);
    const sy = ch * 0.94;
    const dist = Math.hypot(tx - sx, ty - sy);
    const flightDur = item.rocket
      ? clamp(0.36 + dist / 2500, 0.36, 0.58)
      : clamp(0.26 + dist / 2600, 0.26, 0.46);
    const explodeAtTime = flightDur + (item.rocket ? 0.04 : item.fuseSec);

    // Cap active flying projectiles visually while STILL counting every click!
    if (projectiles.length >= MAX_PROJECTILES) {
      const oldest = projectiles.shift();
      if (oldest && !oldest.exploded) {
        oldest.exploded = true;
        explodeAt(oldest.item, oldest.tx, oldest.ty, { chainTotal: 1, isLast: false, maxScraps: 6 });
      }
    }

    projectiles.push({
      item, sx, sy, tx, ty, x: sx, y: sy, age: 0,
      flightDur, explodeAt: explodeAtTime,
      arc: item.rocket ? dist * 0.06 : 68 + dist * 0.16,
      rot: rand(-0.4, 0.4), spin: rand(-5, 5),
      trailAcc: 0, fuseAcc: 0,
      exploded: false,
      img: loadedCrackerImgs[item.id]
    });

    playFuseSizzle(explodeAtTime + 0.05, item.whistle);
    return true;
  }

  function updateProjectiles(dt) {
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.age += dt;
      const f = clamp(p.age / p.flightDur, 0, 1);
      if (f < 1) {
        const ease = f * f * (3 - 2 * f);
        p.x = p.sx + (p.tx - p.sx) * f;
        p.y = p.sy + (p.ty - p.sy) * f - Math.sin(Math.PI * f) * p.arc * ease;
        p.rot += p.spin * dt;
        p.trailAcc += dt;
        if (p.trailAcc > 0.02) {
          p.trailAcc = 0;
          pushPart({
            kind: 'spark',
            x: p.x + rand(-5, 5), y: p.y + rand(-5, 5),
            vx: -Math.sign(p.tx - p.sx || 1) * rand(20, 70),
            vy: rand(-10, 60),
            life: 0.28, age: 0,
            color: pick(['#ffd21f', '#ff7a1a', '#fff3d1']),
            size: rand(1.8, 3), grav: 0, drag: 2.2, glow: true
          });
        }
      } else {
        p.x = p.tx;
        p.y = p.ty;
        p.fuseAcc += dt;
        if (p.fuseAcc > 0.035) {
          p.fuseAcc = 0;
          pushPart({
            kind: 'spark',
            x: p.x + rand(-8, 8), y: p.y - 22 + rand(-6, 6),
            vx: rand(-75, 75), vy: rand(-115, -10),
            life: rand(0.16, 0.34), age: 0,
            color: pick(['#ffd21f', '#fff3d1', '#ff7a1a']),
            size: rand(1.6, 2.6), grav: 220, drag: 1.2, glow: false
          });
        }
      }

      if (!p.exploded && p.age >= p.explodeAt) {
        p.exploded = true;
        projectiles.splice(i, 1);
        explodeProjectile(p);
      }
    }
  }

  function updateParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt;
      if (p.age >= p.life) {
        parts.splice(i, 1);
        continue;
      }
      if (p.kind === 'spark') {
        p.vy += p.grav * dt;
        const d = Math.exp(-p.drag * dt);
        p.vx *= d;
        p.vy *= d;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      } else if (p.kind === 'smoke') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.985;
        p.vy *= 0.985;
      } else if (p.kind === 'scrap') {
        p.vy += p.grav * dt;
        const d = Math.exp(-p.drag * dt);
        p.vx *= d;
        p.vy *= d;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
      }
    }
  }

  function drawParts(g) {
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const t = clamp(p.age / p.life, 0, 1);

      if (p.kind === 'smoke') {
        const r = p.r0 + p.grow * p.age;
        g.globalAlpha = (1 - t) * p.alpha * (t < 0.12 ? t / 0.12 : 1);
        g.fillStyle = 'rgb(' + p.rgb + ')';
        g.beginPath();
        g.arc(p.x, p.y - r * 0.25, r, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1;
      } else if (p.kind === 'spark') {
        g.globalAlpha = clamp(1 - t * t, 0, 1);
        g.strokeStyle = p.color;
        g.lineWidth = Math.max(0.8, p.size * (p.glow ? 1.2 : 1) * (1 - t * 0.45));
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
        g.lineTo(p.x, p.y);
        g.stroke();
        g.globalAlpha = 1;
      } else if (p.kind === 'shock') {
        const e = 1 - Math.pow(1 - t, 3);
        const r = Math.max(1, p.r0 + (p.r1 - p.r0) * e);
        g.globalAlpha = (1 - t) * p.alpha;
        g.strokeStyle = p.color;
        g.lineWidth = Math.max(0.6, p.width * (1 - t * 0.65));
        g.beginPath();
        g.arc(p.x, p.y, r, 0, Math.PI * 2);
        g.stroke();
        g.globalAlpha = 1;
      } else if (p.kind === 'burst') {
        const tIn = clamp(t / 0.22, 0, 1);
        const scale = (0.35 + 0.65 * easeOutBack(tIn)) * (1 - 0.08 * t);
        g.globalAlpha = t > 0.72 ? clamp((1 - t) / 0.28, 0, 1) : 1;
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot + p.spin * t);
        const n = p.radii.length;
        g.beginPath();
        for (let j = 0; j < n; j++) {
          const a = (j / n) * Math.PI * 2 - Math.PI / 2;
          const rr = p.r * p.radii[j] * scale;
          if (j === 0) g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        g.closePath();
        g.fillStyle = p.fill;
        g.fill();
        g.strokeStyle = p.stroke;
        g.lineWidth = Math.max(3, p.r * 0.065);
        g.lineJoin = 'round';
        g.stroke();
        g.restore();
        g.globalAlpha = 1;
      } else if (p.kind === 'scrap') {
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.globalAlpha = t > 0.78 ? clamp((1 - t) / 0.22, 0, 1) : 1;
        g.fillStyle = p.color;
        g.strokeStyle = '#1b120c';
        g.lineWidth = 2.2;
        g.beginPath();
        if (p.shape === 0) g.rect(-p.w / 2, -p.h / 2, p.w, p.h);
        else {
          g.moveTo(0, -p.h * 0.6);
          g.lineTo(p.w * 0.6, p.h * 0.5);
          g.lineTo(-p.w * 0.6, p.h * 0.5);
          g.closePath();
        }
        g.fill();
        g.stroke();
        g.restore();
        g.globalAlpha = 1;
      } else if (p.kind === 'text') {
        const rise = (p.rise || 0) * (1 - Math.pow(1 - t, 2));
        let s = 1;
        if (p.pop) {
          const tIn = clamp(t / 0.2, 0, 1);
          s = 0.45 + 0.55 * easeOutBack(tIn);
        }
        g.save();
        g.translate(p.x, p.y - rise);
        g.rotate(p.rot * Math.PI / 180);
        g.scale(s, s);
        g.globalAlpha = t > 0.72 ? clamp((1 - t) / 0.28, 0, 1) : 1;
        const weight = p.font === UI_FONT ? 900 : 400;
        g.font = weight + ' ' + p.size + 'px ' + p.font;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineJoin = 'round';
        g.fillStyle = 'rgba(0, 0, 0, 0.42)';
        g.fillText(p.text, 3, 4);
        g.strokeStyle = p.stroke;
        g.lineWidth = Math.max(4, p.size * 0.2);
        g.strokeText(p.text, 0, 0);
        g.fillStyle = p.color;
        g.fillText(p.text, 0, 0);
        g.restore();
        g.globalAlpha = 1;
      }
    }
  }

  function drawProjectile(g, p) {
    const img = p.img;
    const landed = p.age >= p.flightDur;
    const blink = 0.5 + 0.5 * Math.sin(p.age * 30);
    g.save();
    g.translate(p.x, p.y);
    g.rotate(landed ? p.rot * 0.3 : p.rot);
    g.fillStyle = 'rgba(0, 0, 0, 0.32)';
    g.beginPath();
    g.ellipse(0, 26, 22, 7, 0, 0, Math.PI * 2);
    g.fill();
    if (img && img.complete && img.naturalWidth) {
      const s = clamp(Math.min(cw, ch) * 0.1, 50, 78);
      g.drawImage(img, -s / 2, -s / 2, s, s);
    } else {
      g.fillStyle = '#e63322';
      g.strokeStyle = '#1b120c';
      g.lineWidth = 3;
      g.fillRect(-14, -20, 28, 40);
      g.strokeRect(-14, -20, 28, 40);
    }
    g.fillStyle = blink > 0.5 ? '#ffd21f' : '#ff7a1a';
    g.strokeStyle = '#1b120c';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, -26, 4 + blink * 2.2, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }

  function drawAim(g) {
    if (!aim.active) return;
    const ox = cw * 0.5;
    const oy = ch * 0.94;
    const x = aim.x;
    const y = aim.y;
    const pulse = 1 + 0.08 * Math.sin(nowMs() / 90);
    g.save();
    g.strokeStyle = '#fff3d1';
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.setLineDash([2, 12]);
    g.beginPath();
    g.moveTo(ox, oy);
    g.lineTo(x, y);
    g.stroke();
    g.setLineDash([]);
    g.strokeStyle = '#1b120c';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(x, y, 28 * pulse, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = '#ffd21f';
    g.lineWidth = 4.5;
    g.beginPath();
    g.arc(x, y, 28 * pulse, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#ffd21f';
    g.strokeStyle = '#1b120c';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, 5.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }

  function drawBonusTarget(g) {
    const target = state.bonusTarget;
    if (!target || !state.roundActive || state.roundOver) return;
    const t = nowMs();
    const fade = clamp((target.expiresAt - t) / 360, 0.18, 1);
    const pulse = 1 + 0.1 * Math.sin(t / 85);
    const rotation = t / 700;
    g.save();
    g.translate(target.x, target.y);
    g.rotate(rotation);
    g.globalAlpha = fade;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const angle = (i * Math.PI) / 5 - Math.PI / 2;
      const radius = target.radius * pulse * (i % 2 === 0 ? 1 : 0.56);
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fillStyle = '#ffd21f';
    g.strokeStyle = '#1b120c';
    g.lineWidth = 5;
    g.fill();
    g.stroke();
    g.rotate(-rotation);
    g.font = `900 13px ${UI_FONT}`;
    g.textAlign = 'center';
    g.lineWidth = 4;
    g.strokeText('BONUS', 0, target.radius + 20);
    g.fillStyle = '#fff8e6';
    g.fillText('BONUS', 0, target.radius + 20);
    g.restore();
  }

  function drawScene() {
    ctx.clearRect(0, 0, cw, ch);
    ctx.save();
    ctx.translate(shakeX, shakeY);
    drawBonusTarget(ctx);
    drawAim(ctx);
    for (let i = 0; i < projectiles.length; i++) drawProjectile(ctx, projectiles[i]);
    drawParts(ctx);
    ctx.restore();
  }

  function updateShake(dt) {
    if (state.shakeTime > 0) {
      state.shakeTime = Math.max(0, state.shakeTime - dt);
      const k = clamp(state.shakeTime / 0.3, 0.12, 1);
      const m = state.shakeMag * k;
      shakeX = rand(-1, 1) * m;
      shakeY = rand(-1, 1) * m;
      el.streetBg.style.transform = 'translate(' + shakeX.toFixed(1) + 'px, ' + shakeY.toFixed(1) + 'px)';
      wasShaking = true;
    } else if (wasShaking) {
      shakeX = 0;
      shakeY = 0;
      el.streetBg.style.transform = '';
      wasShaking = false;
    }
  }

  /* ============================================================
     7. MAIN LOOP
  ============================================================ */
  let streetFrame = 0;
  let lastFrameTs = 0;

  function frame(ts) {
    streetFrame = 0;
    if (state.screen !== 'street') return;
    const rawDt = lastFrameTs ? (ts - lastFrameTs) / 1000 : 0.016;
    lastFrameTs = ts;
    const dt = clamp(rawDt, 0, 0.05);

    updateShake(dt);

    if (state.screen === 'street') {
      if (state.roundActive && !state.roundOver) {
        if (state.sabogLeft > 0) {
          state.sabogLeft = Math.max(0, state.sabogLeft - dt);
        } else if (state.heat > 0) {
          state.heat = Math.max(0, state.heat - 14 * dt);
        }
        updateHeatUI();

        const tNow = nowMs();
        if (state.bonusTarget && tNow >= state.bonusTarget.expiresAt) {
          state.bonusTarget = null;
          state.bonusCombo = 0;
          state.nextBonusTargetAt = tNow + 360;
        }
        if (!state.bonusTarget && tNow >= state.nextBonusTargetAt) {
          spawnBonusTarget();
        }
        state.roundTimeLeft = Math.max(0, state.roundTimeLeft - dt);
        updateTimerUI();
        const wholeLeft = Math.ceil(state.roundTimeLeft);
        if (wholeLeft <= 3 && wholeLeft >= 1 && wholeLeft < state.lastCountdownSec) {
          state.lastCountdownSec = wholeLeft;
          playTick(wholeLeft === 1 ? 1240 : 980);
          state.shakeMag = Math.max(state.shakeMag, 4 + (4 - wholeLeft) * 2.5);
          state.shakeTime = Math.max(state.shakeTime, 0.14);
          spawnText(cw / 2, ch * 0.28, String(wholeLeft) + '!', {
            size: Math.min(72, Math.max(46, cw * 0.095)),
            color: wholeLeft === 1 ? '#e63322' : '#ffd21f',
            stroke: '#1b120c', life: 0.48, rot: rand(-6, 6), font: DISPLAY_FONT
          });
        }
        if (state.roundTimeLeft <= 0) {
          finishRound();
        }
      }

      if (flashAlpha > 0) {
        flashAlpha = Math.max(0, flashAlpha - dt * 4.2);
        el.blastFlash.style.opacity = flashAlpha < 0.02 ? '0' : flashAlpha.toFixed(3);
      }

      updateProjectiles(dt);
      updateParts(dt);
      drawScene();
    } else if (flashAlpha > 0) {
      flashAlpha = 0;
      el.blastFlash.style.opacity = '0';
    }

    streetFrame = requestAnimationFrame(frame);
  }

  /* ============================================================
     8. EVENTS & CONTROLS
  ============================================================ */
  function bindClick(node, fn) {
    if (!node) return;
    node.addEventListener('click', (e) => {
      fn(e);
      if (e.detail > 0 && typeof node.blur === 'function') node.blur();
    });
  }

  function cycleArsenal(dir) {
    state.activeIndex = getIndexWrapped(state.activeIndex + dir);
    renderArsenal();
    syncStreetUI();
  }

  function enterStreet() {
    ensureAudio();
    goToScreen('street');
  }

  function openIndex() {
    renderArsenal();
    el.indexOverlay.classList.remove('hidden');
  }

  function closeIndex() {
    el.indexOverlay.classList.add('hidden');
  }

  function toggleAudio() {
    state.audioOn = !state.audioOn;
    if (!state.audioOn) {
      stopAllSongs();
      stopBgm();
    } else {
      ensureAudio();
      if (state.screen === 'arsenal') startBgm();
      playTick();
    }
    updateAudioLabels();
  }

  function openUploadPicker() {
    el.reneAudioInput.value = '';
    el.reneAudioInput.click();
  }

  async function handleAudioUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    ensureAudio();
    try {
      if (!audioCtx) throw new Error('no-audio-context');
      const arr = await file.arrayBuffer();
      const decoded = await audioCtx.decodeAudioData(arr);
      state.customAudioBuffer = decoded;
      state.customAudioName = file.name || 'custom.mp3';
      updateCustomAudioLabels();
      if (state.screen === 'street') {
        showReaction('CUSTOM MP3 LOADED — handa nang sumabog!', { level: 1, hold: 2200 });
      }
      if (state.audioOn) playTick();
    } catch (_) {
      updateCustomAudioLabels();
      if (state.screen === 'street') {
        showReaction('Hindi ma-decode ang MP3. Subukan ang ibang file.', { level: 1, hold: 2200 });
      }
    } finally {
      e.target.value = '';
    }
  }

  bindClick(el.prevBtn, () => cycleArsenal(-1));
  bindClick(el.nextBtn, () => cycleArsenal(1));
  bindClick(el.slotPrev, () => cycleArsenal(-1));
  bindClick(el.slotNext, () => cycleArsenal(1));
  bindClick(el.slotActive, enterStreet);
  bindClick(el.takeToStreetBtn, enterStreet);
  bindClick(el.openIndexBtn, openIndex);
  bindClick(el.closeIndexBtn, closeIndex);
  bindClick(el.arsenalUploadBtn, openUploadPicker);
  bindClick(el.streetUploadBtn, openUploadPicker);
  bindClick(el.toggleAudioBtn, toggleAudio);
  el.reneAudioInput.addEventListener('change', handleAudioUpload);

  [el.slotPrev, el.slotActive, el.slotNext].forEach((node, idx) => {
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (idx === 1) enterStreet();
        else cycleArsenal(idx === 0 ? -1 : 1);
      }
    });
  });

  bindClick(el.streetHomeBtn, () => goToScreen('arsenal'));
  bindClick(el.resetStreetBtn, () => clearStage(true));
  bindClick(el.streetPrevBtn, () => stepCracker(-1));
  bindClick(el.streetNextBtn, () => stepCracker(1));
  bindClick(el.throwBtn, () => {
    ensureAudio();
    launchThrow();
  });
  bindClick(el.replayBtn, () => {
    ensureAudio();
    clearStage(true);
  });
  function buildStoryPdfBytes(jpegBytes, imgW, imgH) {
    const enc = new TextEncoder();
    const partsOut = [];
    const offsets = [0];
    let byteLen = 0;
    const pushBytes = (arr) => {
      partsOut.push(arr);
      byteLen += arr.length;
    };
    const pushStr = (s) => pushBytes(enc.encode(s));
    const startObj = (n) => {
      offsets[n] = byteLen;
      pushStr(`${n} 0 obj\n`);
    };

    const pageW = 324;
    const pageH = 576;
    pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

    startObj(1);
    pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    startObj(2);
    pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

    startObj(3);
    pushStr(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);

    startObj(4);
    pushStr(`<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
    pushBytes(jpegBytes);
    pushStr('\nendstream\nendobj\n');

    const content = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
    startObj(5);
    pushStr(`<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);

    const xrefPos = byteLen;
    pushStr(`xref\n0 6\n0000000000 65535 f \n`);
    for (let i = 1; i <= 5; i++) {
      pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);
    return new Blob(partsOut, { type: 'application/pdf' });
  }

  function downloadScoreStoryPdf() {
    const W = 1080;
    const H = 1920;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');

    // Sunburst background
    g.fillStyle = '#ffd21f';
    g.fillRect(0, 0, W, H);
    const rays = 20;
    g.save();
    g.translate(W / 2, H * 0.44);
    g.fillStyle = 'rgba(255, 248, 230, 0.42)';
    for (let i = 0; i < rays; i++) {
      const a0 = (i / rays) * Math.PI * 2;
      const a1 = a0 + Math.PI / rays;
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, 1500, a0, a1);
      g.closePath();
      g.fill();
    }
    g.restore();

    // Comic frame border
    g.strokeStyle = '#1b120c';
    g.lineWidth = 22;
    g.strokeRect(42, 42, W - 84, H - 84);

    // Top starburst badge
    g.save();
    g.translate(W / 2, 340);
    g.rotate(-0.04);
    const drawStar = (radOuter, radInner, spikes, fill) => {
      g.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? radOuter : radInner;
        const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
        if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    };
    drawStar(270, 195, 16, '#1b120c');
    drawStar(252, 180, 16, '#e63322');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.font = `900 84px ${DISPLAY_FONT}`;
    g.lineWidth = 14;
    g.strokeStyle = '#1b120c';
    g.strokeText('HOY!', 0, -48);
    g.fillStyle = '#ffd21f';
    g.fillText('HOY!', 0, -48);
    g.font = `900 108px ${DISPLAY_FONT}`;
    g.strokeText('PAPUTOK!', 0, 48);
    g.fillStyle = '#fff8e6';
    g.fillText('PAPUTOK!', 0, 48);
    g.restore();

    // Score card poster
    const cx = 110;
    const cy = 660;
    const cwCard = W - 220;
    const chCard = 840;
    g.fillStyle = '#1b120c';
    g.beginPath();
    g.roundRect(cx + 18, cy + 18, cwCard, chCard, 48);
    g.fill();
    g.fillStyle = '#fff8e6';
    g.strokeStyle = '#1b120c';
    g.lineWidth = 14;
    g.beginPath();
    g.roundRect(cx, cy, cwCard, chCard, 48);
    g.fill();
    g.stroke();

    // Ribbon
    g.fillStyle = '#e63322';
    g.beginPath();
    g.roundRect(W / 2 - 220, cy - 42, 440, 84, 999);
    g.fill();
    g.stroke();
    g.fillStyle = '#fff8e6';
    g.font = `900 36px ${UI_FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('TAPOS NA! · 10.0s', W / 2, cy);

    // Big score
    g.font = `900 260px ${DISPLAY_FONT}`;
    g.lineWidth = 22;
    g.strokeStyle = '#1b120c';
    g.strokeText(String(state.score), W / 2, cy + 250);
    g.fillStyle = '#ffd21f';
    g.fillText(String(state.score), W / 2, cy + 250);

    g.font = `900 44px ${UI_FONT}`;
    g.fillStyle = '#1b120c';
    g.fillText('POINTS', W / 2, cy + 390);

    // Quote
    const quote = (el.scoreQuote && el.scoreQuote.textContent) || 'Certified Barangay GOAT!';
    g.font = `700 40px ${UI_FONT}`;
    g.fillStyle = '#c9271a';
    const words = quote.split(' ');
    const lines = [];
    let cur = '';
    words.forEach((w) => {
      const test = cur ? `${cur} ${w}` : w;
      if (test.length > 26 && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    });
    if (cur) lines.push(cur);
    lines.slice(0, 2).forEach((ln, i) => g.fillText(ln, W / 2, cy + 485 + i * 52));

    // Stats pills
    const drawStat = (sx, val, lbl) => {
      g.fillStyle = '#ffd21f';
      g.lineWidth = 8;
      g.strokeStyle = '#1b120c';
      g.beginPath();
      g.roundRect(sx - 165, cy + 625, 330, 145, 28);
      g.fill();
      g.stroke();
      g.fillStyle = '#1b120c';
      g.font = `900 66px ${DISPLAY_FONT}`;
      g.fillText(String(val), sx, cy + 682);
      g.font = `900 28px ${UI_FONT}`;
      g.fillText(lbl, sx, cy + 738);
    };
    drawStat(W / 2 - 190, state.thrownCount, 'THROWS');
    drawStat(W / 2 + 190, state.bestScore, 'BEST');

    // Footer
    const item = ARSENAL[state.activeIndex];
    g.fillStyle = '#1b120c';
    g.font = `900 38px ${UI_FONT}`;
    g.fillText(`${item.name.toUpperCase()} · HAPPY NEW YEAR!`, W / 2, 1650);
    g.font = `700 34px ${UI_FONT}`;
    g.fillStyle = '#c9271a';
    g.fillText('paputok-five.vercel.app', W / 2, 1730);

    const dataUrl = c.toDataURL('image/jpeg', 0.9);
    const binStr = atob(dataUrl.split(',')[1]);
    const jpegBytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) jpegBytes[i] = binStr.charCodeAt(i);
    const pdfBlob = buildStoryPdfBytes(jpegBytes, W, H);
    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hoy-paputok-${state.score}pts.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  bindClick(el.copyScoreBtn, () => {
    try {
      downloadScoreStoryPdf();
      el.copyScoreBtn.textContent = '✓ PDF SAVED!';
    } catch (_) {
      el.copyScoreBtn.textContent = 'SAVE FAILED';
    }
    setTimeout(() => {
      if (el.copyScoreBtn) el.copyScoreBtn.textContent = 'DOWNLOAD SCORE';
    }, 1800);
  });
  bindClick(el.scoreArsenalBtn, () => {
    clearStage(false);
    goToScreen('arsenal');
  });

  function canvasPoint(e) {
    const r = el.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  el.canvas.addEventListener('pointerdown', (e) => {
    if (state.screen !== 'street') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (pointerId !== null) return;
    pointerId = e.pointerId;
    const pt = canvasPoint(e);
    aim.active = true;
    aim.x = clamp(pt.x, 12, cw - 12);
    aim.y = clamp(pt.y, 70, ch - 60);
    try { el.canvas.setPointerCapture(e.pointerId); } catch (_) {}
    ensureAudio();
    e.preventDefault();
  });

  el.canvas.addEventListener('pointermove', (e) => {
    if (state.screen !== 'street') return;
    if (pointerId !== null && pointerId !== e.pointerId) return;
    if (e.pointerType !== 'mouse' && !aim.active) return;
    const pt = canvasPoint(e);
    aim.x = clamp(pt.x, 12, cw - 12);
    aim.y = clamp(pt.y, 70, ch - 60);
    if (e.pointerType === 'mouse' && !state.roundOver) aim.active = true;
  });

  el.canvas.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse' && pointerId === null) aim.active = false;
  });

  function endPointer(e, cancel) {
    if (pointerId !== e.pointerId) return;
    pointerId = null;
    const wasActive = aim.active;
    const pt = canvasPoint(e);
    aim.active = false;
    try { el.canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    if (cancel || !wasActive) return;
    launchThrow({
      x: clamp(pt.x, 20, cw - 20),
      y: clamp(pt.y, Math.max(90, ch * 0.16), ch - 96)
    });
  }

  el.canvas.addEventListener('pointerup', (e) => endPointer(e, false));
  el.canvas.addEventListener('pointercancel', (e) => endPointer(e, true));
  el.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const key = e.key;
    const onControl = e.target && e.target.closest && e.target.closest('button, [role="button"]');

    if (!el.indexOverlay.classList.contains('hidden')) {
      if (key === 'Escape') {
        e.preventDefault();
        closeIndex();
      }
      return;
    }

    if (state.screen === 'arsenal') {
      if (onControl && (key === 'Enter' || key === ' ')) return;
      if (key >= '1' && key <= String(ARSENAL.length)) {
        e.preventDefault();
        state.activeIndex = Number(key) - 1;
        renderArsenal();
        syncStreetUI();
      } else if (key === 'ArrowLeft') { e.preventDefault(); cycleArsenal(-1); }
      else if (key === 'ArrowRight') { e.preventDefault(); cycleArsenal(1); }
      else if (key === 'Enter' || key === ' ') { e.preventDefault(); enterStreet(); }
      return;
    }

    if (state.roundOver) {
      if (((key === 'Enter' || key === ' ' || key.toLowerCase() === 'r') && Date.now() - state.roundEndTs > 500)) {
        e.preventDefault();
        ensureAudio();
        clearStage(true);
      } else if (key === 'Escape') {
        e.preventDefault();
        clearStage(false);
        goToScreen('arsenal');
      }
      return;
    }

    if (onControl && (key === ' ' || key === 'Enter')) return;

    const kLow = key.toLowerCase();
    if (key === ' ' || key === 'Spacebar' || ((kLow === 'z' || kLow === 'x' || kLow === 'f' || kLow === 'j') && !e.repeat)) {
      e.preventDefault();
      ensureAudio();
      launchThrow();
    } else if (key >= '1' && key <= String(ARSENAL.length)) {
      e.preventDefault();
      state.activeIndex = Number(key) - 1;
      renderArsenal();
      syncStreetUI();
      showReaction(`${ARSENAL[state.activeIndex].code} ${ARSENAL[state.activeIndex].name.toUpperCase()}!`, { level: 0, hold: 900 });
    } else if (kLow === 'r' && !e.repeat) {
      e.preventDefault();
      ensureAudio();
      clearStage(true);
    } else if (['w', 'a', 's', 'd'].includes(kLow)) {
      e.preventDefault();
      if (!aim.active) {
        aim.x = cw / 2;
        aim.y = ch * 0.48;
      }
      const step = Math.max(24, Math.min(cw, ch) * 0.035);
      if (kLow === 'a') aim.x -= step;
      if (kLow === 'd') aim.x += step;
      if (kLow === 'w') aim.y -= step;
      if (kLow === 's') aim.y += step;
      aim.x = clamp(aim.x, 20, cw - 20);
      aim.y = clamp(aim.y, Math.max(90, ch * 0.16), ch - 96);
      aim.active = true;
    } else if (key === 'ArrowLeft') {
      e.preventDefault();
      stepCracker(-1);
    } else if (key === 'ArrowRight') {
      e.preventDefault();
      stepCracker(1);
    } else if (key === 'Escape') {
      e.preventDefault();
      goToScreen('arsenal');
    }
  });

  let resizeRaf = 0;
  function onViewportChange() {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      resizeCanvas();
      updateHint();
    });
  }
  window.addEventListener('resize', onViewportChange);
  window.addEventListener('orientationchange', () => setTimeout(onViewportChange, 220));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', onViewportChange);

  /* ============================================================
     9. BOOT
  ============================================================ */
  function setupIntroSplash() {
    const splash = document.getElementById('intro-splash');
    if (!splash) return;
    const remove = () => splash.remove();
    const dismiss = () => {
      ensureAudio();
      startBgm();
      if (splash.classList.contains('is-leaving')) return;
      splash.classList.add('is-leaving');
      setTimeout(remove, 260);
    };
    splash.addEventListener('click', dismiss, { once: true });
    splash.addEventListener('animationend', (e) => {
      if (e.target === splash && e.animationName === 'intro-exit') remove();
    });
    setTimeout(remove, 2000);
  }

  setupIntroSplash();
  startBgm();
  if (el.bgmSong) {
    el.bgmSong.addEventListener('canplay', () => {
      if (state.screen === 'arsenal' && state.audioOn && el.bgmSong.paused) startBgm();
    }, { once: true });
  }
  const unlockArsenalBgm = () => {
    if (state.screen === 'arsenal' && state.audioOn) startBgm();
  };
  window.addEventListener('pointerdown', unlockArsenalBgm, { once: true });
  window.addEventListener('touchstart', unlockArsenalBgm, { once: true, passive: true });
  window.addEventListener('keydown', unlockArsenalBgm, { once: true });
  renderArsenal();
  clearStage(false);
  syncStreetUI();
  resizeCanvas();
  requestAnimationFrame(resizeCanvas);

})();
