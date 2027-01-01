import { createSoundEngine } from './sfx.js';
import { downloadResultCard } from './share.js?v=18';
import { cryptoIndex, cryptoShuffle, fingerprintItem } from './live.js?v=18';
import { reservoir } from './reservoir.js?v=18';

const ROUNDS_PER_GAME = 10;
const STATS_KEY = 'slop_on_it_stats_v1';
const SEEN_KEY = 'slop_seen_v2';
const PRINTS_KEY = 'slop_prints_v1';
const DIFF_KEY = 'slop_difficulty_v1';
const isCoarse = window.matchMedia('(pointer: coarse)').matches;
const BLANK_GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const DEMO_FILES = [
  'store', 'hotel', 'train', 'sky', 'bridge',
  'lift', 'turtle', 'docks', 'gallop', 'cove-hero',
];

const $ = (sel) => document.querySelector(sel);

const els = {
  brandLink: $('#brand-link'),
  roundCount: $('#round-count'),
  modeTabs: [...document.querySelectorAll('.mode-tab')],
  soundToggle: $('#sound-toggle'),
  soundLabel: $('#sound-label'),
  restartBtn: $('#restart-btn'),
  playView: $('#play-view'),
  activeCard: $('#active-card'),
  activeImg: $('#active-img'),
  activeAudioPanel: $('#active-audio-panel'),
  activeTextPanel: $('#active-text-panel'),
  activeText: $('#active-text'),
  activeNum: $('#active-num'),
  activeHint: $('#active-hint'),
  inspectCue: $('#inspect-cue'),
  audioTime: $('#audio-time'),
  audioWave: $('#audio-wave'),
  audioPlayBtn: $('#audio-play-btn'),
  audioPlayLabel: $('#audio-play-label'),
  nextCard: $('#next-card'),
  nextImg: $('#next-img'),
  nextAudioPreview: $('#next-audio-preview'),
  nextWave: $('#next-wave'),
  nextTextPreview: $('#next-text-preview'),
  nextText: $('#next-text'),
  nextNum: $('#next-num'),
  stampSlop: $('#stamp-slop'),
  stampLegit: $('#stamp-legit'),
  btnSlop: $('#btn-slop'),
  btnLegit: $('#btn-legit'),
  diffBtns: [...document.querySelectorAll('.diff-btn')],
  confBtns: [...document.querySelectorAll('.conf-btn')],
  footHint: $('#foot-hint'),
  progressBars: $('#progress-bars'),
  modeIndicator: $('#mode-indicator'),
  resultsView: $('#results-view'),
  scoreDisplay: $('#score-display'),
  scoreSummary: $('#score-summary'),
  scoreStats: $('#score-stats'),
  demoBanner: $('#demo-banner'),
  downloadBtn: $('#download-btn'),
  downloadLabel: $('#download-label'),
  replayBtn: $('#replay-btn'),
  filterTabs: [...document.querySelectorAll('.filter-tab')],
  fAll: $('#f-all'),
  fMissed: $('#f-missed'),
  fAi: $('#f-ai'),
  fHuman: $('#f-human'),
  contactSheet: $('#contact-sheet'),
  lightbox: $('#lightbox'),
  lightboxImg: $('#lightbox-img'),
  lightboxText: $('#lightbox-text'),
  lightboxMeta: $('#lightbox-meta'),
  lightboxViewport: $('#lightbox-viewport'),
  zoomToggle: $('#zoom-toggle'),
  liveStatus: $('#live-status'),
};

const sfx = createSoundEngine();
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let reducedMotion = motionQuery.matches;
motionQuery.addEventListener?.('change', (e) => { reducedMotion = e.matches; });

// Single shared audio element for both active card and contact-sheet playback
const clipAudio = new Audio();
clipAudio.preload = 'metadata';
let activeAudioBtn = null;

const state = {
  catalog: [],
  livePool: [],
  demoMode: false,
  mode: 'all', // 'all' | 'image' | 'audio' | 'text'
  difficulty: loadDifficulty(), // 'easy' | 'medium' | 'hard'
  deck: [],
  index: 0,
  answers: [],
  confidence: null, // null | 50 | 75 | 100
  busy: false,
  filter: 'all',
  stats: loadStats(),
  seen: loadSeen(),
  prints: loadPrints(),
};

/* ---------------- Persistence ---------------- */

function loadDifficulty() {
  try {
    const v = localStorage.getItem(DIFF_KEY);
    if (v === 'easy' || v === 'medium' || v === 'hard') return v;
  } catch {}
  return 'medium';
}

function saveDifficulty(d) {
  try { localStorage.setItem(DIFF_KEY, d); } catch {}
}

function loadPrints() {
  try {
    const list = JSON.parse(localStorage.getItem(PRINTS_KEY) || '[]');
    return new Set(Array.isArray(list) ? list : []);
  } catch {
    return new Set();
  }
}

function savePrints() {
  try {
    localStorage.setItem(PRINTS_KEY, JSON.stringify([...state.prints].slice(-2000)));
  } catch {}
}

function loadStats() {
  try {
    const raw = JSON.parse(localStorage.getItem(STATS_KEY) || 'null');
    if (raw && typeof raw.games === 'number') return raw;
  } catch {}
  return { games: 0, totalCorrect: 0, totalRounds: 0, bestScore: null };
}

function saveStats(stats) {
  try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); } catch {}
}

function loadSeen() {
  try {
    const list = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
    return new Set(Array.isArray(list) ? list : []);
  } catch {
    return new Set();
  }
}

function saveSeen() {
  try {
    // Cap at 8000 IDs so storage stays tiny even after 100+ games
    localStorage.setItem(SEEN_KEY, JSON.stringify([...state.seen].slice(-8000)));
  } catch {}
}

function markSeen(item) {
  if (!item || !item.id || state.demoMode) return;
  state.seen.delete(item.id);
  state.seen.add(item.id);
  const fp = item.fp || fingerprintItem(item.type, item.creator, item.title);
  state.prints.delete(fp);
  state.prints.add(fp);
  if(state.seen.size>8000)state.seen.delete(state.seen.values().next().value);
  if(state.prints.size>2000)state.prints.delete(state.prints.values().next().value);
  saveSeen();
  savePrints();
}

/* ---------------- Catalog & Infinite Never-Repeat Deck ---------------- */

function isValidCatalogItem(item) {
  if (!item || typeof item !== 'object') return false;
  if (item.verified !== true) return false;
  if (item.label !== 'ai' && item.label !== 'human') return false;
  const type = item.type || 'image';
  if (!['image', 'audio', 'text'].includes(type)) return false;
  if (type === 'image' && (!item.image || !item.sourceUrl?.startsWith('https://'))) return false;
  if (type === 'audio' && (!item.audio || !item.sourceUrl?.startsWith('https://'))) return false;
  if (type === 'text' && (typeof item.text !== 'string' || item.text.length < 40)) return false;
  if (typeof item.creator !== 'string' || !item.creator.trim()) return false;
  if (typeof item.origin !== 'string' || !item.origin.trim()) return false;
  return true;
}

function buildDemoCatalog() {
  return DEMO_FILES.map((name, idx) => ({
    id: `demo-${idx + 1}`,
    type: 'image',
    title: `Unverified sample ${idx + 1}`,
    label: null,
    verified: false,
    image: `concepts/dist/${name}.webp`,
    creator: 'Unverified sample',
    origin: 'Concept mockup asset',
    license: 'Demo only',
    sourceUrl: '',
    explanation: 'Included only as an unscored fallback sample when verified catalog media is unavailable.',
  }));
}

async function loadCatalog() {
  const forceDemo = new URLSearchParams(window.location.search).get('demo') === '1';
  if (forceDemo) {
    state.demoMode = true;
    state.catalog = buildDemoCatalog();
    return;
  }

  try {
    const res = await fetch('data/catalog.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const rawItems = Array.isArray(data?.items) ? data.items : [];
    const verified = rawItems.filter(isValidCatalogItem).map((x) => ({
      ...x,
      type: x.type || 'image',
    }));
    const aiCount = verified.filter((x) => x.label === 'ai').length;
    const humanCount = verified.filter((x) => x.label === 'human').length;

    if (verified.length >= ROUNDS_PER_GAME && aiCount >= 4 && humanCount >= 4) {
      state.demoMode = false;
      state.catalog = verified;
      return;
    }
  } catch {
    // Fall through to explicit unscored demo mode
  }

  state.demoMode = true;
  state.catalog = buildDemoCatalog();
}

function shuffle(arr) {
  return cryptoShuffle(arr);
}

function getAllItems(type) {
  // Live image categories identify the generator, not visual difficulty.
  const combined = [...state.catalog, ...state.livePool].filter(
    x => x.type !== 'image' || x.difficulty === state.difficulty
  );
  return type === 'all' ? combined : combined.filter((x) => x.type === type);
}

const topUpLiveLibraryIfNeeded = reservoir(state, () => {
  if (state.deck.length) renderProgress();
});

function pickBalancedUnseen(type, count, aiCount = Math.floor(count/2)) {
  const pool = getAllItems(type);
  const age = new Map([...state.seen].map((id,index)=>[id,index]));

  const take = (label, target) => {
    const available = shuffle(pool.filter(x=>x.label===label))
      .sort((a,b)=>(age.get(a.id) ?? -1)-(age.get(b.id) ?? -1));
    const chosen = [];
    const creators = new Set();
    const sources = new Set();
    while (chosen.length < target && available.length) {
      const freshSource=x=>!age.has(x.id)&&!sources.has(x.audioSource||x.sourceUrl||x.id);
      let i = available.findIndex(x=>freshSource(x) && !creators.has(x.creator));
      if(i<0)i=available.findIndex(freshSource);
      const [card] = available.splice(Math.max(0,i),1);
      creators.add(card.creator);
      sources.add(card.audioSource||card.sourceUrl||card.id);
      chosen.push(card);
    }
    return chosen;
  };
  const cards = shuffle([...take('ai',aiCount),...take('human',count-aiCount)]);
  // Separate repeated contributors whenever the deal allows it.
  for (let i=1;i<cards.length;i++) {
    if (cards[i-1].creator!==cards[i].creator) continue;
    const j=cards.findIndex((x,k)=>k>i && x.creator!==cards[i].creator);
    if(j>i) [cards[i],cards[j]]=[cards[j],cards[i]];
  }
  return cards;
}

function dealDeck() {
  if (state.demoMode) {
    return shuffle(state.catalog).slice(0, ROUNDS_PER_GAME);
  }

  if (state.mode === 'all') {
    const pics = pickBalancedUnseen('image', 4);
    const audioAI = 1 + cryptoIndex(2);
    const audio = pickBalancedUnseen('audio', 3, audioAI);
    const texts = pickBalancedUnseen('text', 3, 3-audioAI);
    return shuffle([...pics, ...audio, ...texts]);
  }

  return pickBalancedUnseen(state.mode, ROUNDS_PER_GAME);
}

/* ---------------- Audio Playback ---------------- */

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function renderWaveBars(container, peaks = []) {
  const bars = peaks.length ? peaks : Array.from({ length: 32 }, (_, i) => 0.25 + ((i * 7) % 10) * 0.06);
  container.innerHTML = bars
    .map((p) => `<span style="--h:${Math.max(12, Math.round(p * 100))}%"></span>`)
    .join('');
}

function updateWaveProgress(ratio) {
  const spans = els.audioWave.children;
  const filled = Math.round(ratio * spans.length);
  for (let i = 0; i < spans.length; i++) {
    spans[i].classList.toggle('is-played', i < filled);
  }
  els.audioWave.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
}

function stopClipAudio() {
  clipAudio.pause();
  clipAudio.currentTime = 0;
  els.audioPlayBtn.classList.remove('is-playing');
  els.audioPlayLabel.textContent = 'Play clip';
  if (activeAudioBtn) {
    activeAudioBtn.textContent = '▶ Listen';
    activeAudioBtn = null;
  }
  updateWaveProgress(0);
}

function toggleActiveAudio() {
  const item = state.deck[state.index];
  if (!item || item.type !== 'audio') return;
  sfx.unlock();

  if (clipAudio.dataset.itemId !== item.id) {
    stopClipAudio();
    clipAudio.src = item.audio;
    clipAudio.dataset.itemId = item.id;
    clipAudio.dataset.clipStart = String(item.clipStart || 0);
    clipAudio.dataset.clipDur = String(item.duration || 11);
  }

  if (clipAudio.paused) {
    const startAt = Number(clipAudio.dataset.clipStart || 0);
    if (startAt > 0 && clipAudio.currentTime < startAt) {
      try { clipAudio.currentTime = startAt; } catch {}
    }
    clipAudio.play().catch(() => {
      if(clipAudio.dataset.itemId!==item.id || state.deck[state.index]!==item)return;
      els.audioPlayBtn.classList.remove('is-playing');
      els.audioPlayLabel.textContent='Retry clip';
      announce('Playback failed. Tap to retry.');
    });
    els.audioPlayBtn.classList.add('is-playing');
    els.audioPlayLabel.textContent = 'Pause';
  } else {
    clipAudio.pause();
    els.audioPlayBtn.classList.remove('is-playing');
    els.audioPlayLabel.textContent = 'Play clip';
  }
}

clipAudio.addEventListener('timeupdate', () => {
  const startAt = Number(clipAudio.dataset.clipStart || 0);
  const clipDur = Number(clipAudio.dataset.clipDur || state.deck[state.index]?.duration || 11);
  const elapsed = Math.max(0, (clipAudio.currentTime || 0) - startAt);
  if (startAt > 0 && elapsed >= clipDur) {
    clipAudio.pause();
    clipAudio.currentTime = startAt;
    els.audioPlayBtn.classList.remove('is-playing');
    els.audioPlayLabel.textContent = 'Replay clip';
    if (activeAudioBtn) {
      activeAudioBtn.textContent = '▶ Listen';
      activeAudioBtn = null;
    }
    return;
  }
  const ratio = clipDur > 0 ? Math.min(1, elapsed / clipDur) : 0;
  if (state.index < ROUNDS_PER_GAME && state.deck[state.index]?.type === 'audio') {
    els.audioTime.textContent = `${formatTime(elapsed)} / ${formatTime(clipDur)}`;
    updateWaveProgress(ratio);
  }
});

clipAudio.addEventListener('ended', () => {
  els.audioPlayBtn.classList.remove('is-playing');
  els.audioPlayLabel.textContent = 'Replay clip';
  if (activeAudioBtn) {
    activeAudioBtn.textContent = '▶ Listen';
    activeAudioBtn = null;
  }
});

/* ---------------- Preloading ---------------- */

function preloadItem(item) {
  if (!item) return;
  if (item.type === 'image' && item.image) {
    const img = new Image();
    img.decoding = 'async';
    img.src = item.image;
  }
}

/* ---------------- Rendering ---------------- */

function announce(msg) {
  els.liveStatus.textContent = '';
  requestAnimationFrame(() => { els.liveStatus.textContent = msg; });
}

function updateSoundUI() {
  const on = !sfx.isMuted();
  els.soundToggle.setAttribute('aria-pressed', String(on));
  els.soundLabel.textContent = on ? 'Sound' : 'Muted';
}

function updateModeTabsUI() {
  document.querySelector('.difficulty-bar').hidden = state.demoMode || ['audio','text'].includes(state.mode);
  els.modeTabs.forEach((tab) => {
    const m = tab.dataset.mode;
    tab.hidden = state.demoMode && m !== 'all';
    tab.setAttribute('aria-selected', String(m === state.mode));
  });
}

function updateDifficultyUI() {
  els.diffBtns.forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.dataset.difficulty === state.difficulty));
  });
}

function setDifficulty(nextDiff) {
  if (state.busy || state.difficulty === nextDiff) return;
  state.difficulty = nextDiff;
  saveDifficulty(nextDiff);
  updateDifficultyUI();
  startNewGame({ playAudio: true });
}

function updateConfidenceUI() {
  els.confBtns.forEach((btn) => {
    const val = Number(btn.dataset.confidence);
    btn.setAttribute('aria-pressed', String(state.confidence === val));
  });
}

function setConfidence(val) {
  sfx.unlock();
  state.confidence = state.confidence === val ? null : val;
  updateConfidenceUI();
  sfx.tap();
}

function renderProgress() {
  const n = state.index;
  const done = n >= ROUNDS_PER_GAME;
  els.roundCount.textContent = done
    ? 'Complete'
    : `${String(n + 1).padStart(2, '0')} / ${ROUNDS_PER_GAME}`;

  const curType = state.deck[n]?.type;
  if (done) {
    els.footHint.textContent = 'Tap any proof to inspect';
  } else if (curType === 'audio') {
    els.footHint.textContent = isCoarse ? 'Tap to play · ← → to vote' : 'Space to play · ← → to vote';
  } else {
    els.footHint.textContent = 'Swipe or use ← →';
  }

  els.progressBars.innerHTML = Array.from({ length: ROUNDS_PER_GAME }, (_, i) => {
    const cls = i < n ? 'done' : i === n && !done ? 'now' : '';
    return `<b class="${cls}"></b>`;
  }).join('');

  if (state.demoMode) {
    els.modeIndicator.textContent = 'Demo / unscored';
  } else {
    const pool = getAllItems(state.mode);

    const diffLabel = state.difficulty === 'medium' ? 'Med' : state.difficulty === 'hard' ? 'Hard' : 'Easy';
    const label = ['audio','text'].includes(state.mode) ? state.mode : diffLabel;
    els.modeIndicator.textContent = `${label} · ${pool.length} cards`;
  }
}

function resetCardTransforms() {
  els.activeCard.style.transform = 'rotate(-5deg)';
  els.activeCard.style.opacity = '1';
  els.nextCard.style.transform = 'rotate(5deg) translate(2px, 4px) scale(0.955)';
  els.stampSlop.style.opacity = '0';
  els.stampLegit.style.opacity = '0';
  els.btnSlop.classList.remove('is-active');
  els.btnLegit.classList.remove('is-active');
}

function renderCardFace(item, isNext) {
  if (isNext) {
    els.nextImg.hidden = item.type !== 'image';
    els.nextAudioPreview.hidden = item.type !== 'audio';
    els.nextTextPreview.hidden = item.type !== 'text';
    if (item.type === 'image') {
      els.nextImg.style.objectPosition = item.focal || '50% 50%';
      els.nextImg.src = item.image;
    } else if (item.type === 'audio') {
      renderWaveBars(els.nextWave, item.peaks);
    } else {
      els.nextText.textContent = item.text;
    }
    return;
  }

  els.activeImg.hidden = item.type !== 'image';
  els.activeAudioPanel.hidden = item.type !== 'audio';
  els.activeTextPanel.hidden = item.type !== 'text';
  els.inspectCue.hidden = item.type === 'audio';

  if (item.type === 'image') {
    els.activeImg.classList.toggle('is-loading', !(els.nextImg.complete && els.nextImg.naturalWidth && els.nextImg.getAttribute('src') === item.image));
    els.activeImg.onload = () => els.activeImg.classList.remove('is-loading');
    els.activeImg.style.objectPosition = item.focal || '50% 50%';
    els.activeImg.src = item.image;
    els.activeImg.alt = `Round ${state.index + 1} challenge photograph`;
    if (els.activeImg.complete && els.activeImg.naturalWidth > 0) {
      els.activeImg.classList.remove('is-loading');
    }
    els.activeHint.textContent = 'Tap to inspect';
  } else if (item.type === 'audio') {
    els.activeImg.src = BLANK_GIF;
    renderWaveBars(els.audioWave, item.peaks);
    updateWaveProgress(0);
    els.audioTime.textContent = `0:00 / ${formatTime(item.duration || 11)}`;
    els.audioPlayLabel.textContent = 'Play clip';
    els.activeHint.textContent = isCoarse ? 'Tap to play' : 'Space to play';
  } else {
    els.activeImg.src = BLANK_GIF;
    els.activeText.textContent = item.text;
    els.activeHint.textContent = 'Tap to read';
  }
}

function renderRound({ animateEnter = false } = {}) {
  stopClipAudio();
  document.body.classList.remove('is-results');
  els.playView.hidden = false;
  els.resultsView.hidden = true;
  renderProgress();
  updateConfidenceUI();
  updateModeTabsUI();
  resetCardTransforms();

  const current = state.deck[state.index];
  const next = state.deck[state.index + 1];
  if (!current) return;

  els.activeNum.textContent = `№ ${String(state.index + 1).padStart(2, '0')} · ${current.type}`;
  markSeen(current);
  renderCardFace(current, false);

  if (next) {
    els.nextCard.dataset.empty = 'false';
    els.nextNum.textContent = `№ ${String(state.index + 2).padStart(2, '0')} · ${next.type}`;
    renderCardFace(next, true);
  } else {
    els.nextCard.dataset.empty = 'true';
    els.nextImg.src = BLANK_GIF;
  }

  preloadItem(state.deck[state.index + 2]);
  preloadItem(state.deck[state.index + 3]);
  if (state.index === 5) topUpLiveLibraryIfNeeded();

  if (!animateEnter && next && !reducedMotion) {
    els.nextCard.animate([
      {transform:'rotate(7.5deg) translate(6px,5px) scale(.95)',opacity:0},
      {transform:els.nextCard.style.transform,opacity:1}
    ],{duration:180,easing:'ease-out'});
  }
  if (animateEnter && !reducedMotion) {
    els.activeCard.animate(
      [
        { transform: 'rotate(2deg) translate(2px, 4px) scale(0.955)', opacity: 0.92 },
        { transform: 'rotate(-5deg) translate(0px, 0px) scale(1)', opacity: 1 },
      ],
      { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }
}

/* ---------------- Voting & Physics ---------------- */

function computeConfidenceStats(results) {
  const rated = results.filter((r) => typeof r.confidence === 'number');
  if (!rated.length) return null;
  const avgConfidence = Math.round(
    rated.reduce((sum, r) => sum + r.confidence, 0) / rated.length
  );
  const ratedAcc = Math.round(
    (rated.filter((r) => r.correct).length / rated.length) * 100
  );
  const diff = avgConfidence - ratedAcc;
  let calibrationLabel = 'well calibrated';
  if (diff >= 10) calibrationLabel = `overconfident by +${diff}%`;
  else if (diff <= -10) calibrationLabel = `underconfident by ${Math.abs(diff)}%`;
  return { count: rated.length, avgConfidence, ratedAcc, diff, calibrationLabel };
}

async function submitVote(dir, { startX = 0, startY = 0, startRot = -5 } = {}) {
  if (state.busy || state.index >= ROUNDS_PER_GAME) return;
  if (els.lightbox.open) return;

  state.busy = true;
  stopClipAudio();
  sfx.unlock();

  const guess = dir < 0 ? 'ai' : 'human';
  const item = state.deck[state.index];
  const confidence = state.confidence;



  const activeStamp = dir < 0 ? els.stampSlop : els.stampLegit;
  activeStamp.style.opacity = '1';
  activeStamp.style.transform = `rotate(${dir < 0 ? 10 : -10}deg) scale(1)`;
  (dir < 0 ? els.btnSlop : els.btnLegit).classList.add('is-active');

  sfx.stamp(dir);
  setTimeout(() => sfx.shuffle(dir), 55);

  if (!motionQuery.matches) {
    const exitX = dir * Math.max(window.innerWidth * 0.78, 420);
    const exitY = startY - 24;
    const exitRot = startRot + dir * 20;

    let lift;
    const topAnim = els.activeCard.animate(
      [
        { transform: `translate3d(${startX}px, ${startY}px, 0) rotate(${startRot}deg)`, opacity: 1 },
        { transform: `translate3d(${exitX}px, ${exitY}px, 0) rotate(${exitRot}deg)`, opacity: 0 },
      ],
      { duration: 240, easing: 'cubic-bezier(0.32, 0, 0.67, 0)', fill: 'forwards' }
    );

    if (els.nextCard.dataset.empty !== 'true') {
      lift = els.nextCard.animate(
        [
          { transform: els.nextCard.style.transform || 'rotate(5deg) translate(2px, 4px) scale(0.955)' },
          { transform: 'rotate(-5deg) translate(0px, 0px) scale(1)' },
        ],
        { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill:'forwards' }
      );
    }

    await topAnim.finished.catch(() => {});
    lift?.cancel();
    topAnim.cancel();
  }

  recordPicture(item,guess);
  state.answers.push({
    round: state.index + 1,
    item,
    guess,
    confidence,
    correct: state.demoMode ? null : guess === item.label,
  });

  state.index += 1;
  state.confidence = null;

  if (state.index >= ROUNDS_PER_GAME) {
    finishGame();
    topUpLiveLibraryIfNeeded();
  } else {
    renderRound({ animateEnter: false });
    announce(`Round ${state.index + 1} of ${ROUNDS_PER_GAME}`);
  }

  state.busy = false;
}

/* Pointer Drag + Momentum + Tap-to-Inspect */
let drag = null;
let suppressNextClick = false;

function onPointerDown(e) {
  if (state.busy || state.index >= ROUNDS_PER_GAME) return;
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  if (e.target.closest('#audio-play-btn, #audio-wave')) return;
  if (drag) return;

  sfx.unlock();
  const rect = els.activeCard.getBoundingClientRect();
  const grabRelY = (e.clientY - rect.top) / rect.height - 0.5;

  drag = {
    id: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    lastX: e.clientX,
    lastTime: performance.now(),
    vx: 0,
    dx: 0,
    dy: 0,
    moved: false,
    grabSign: grabRelY > 0.15 ? -1 : 1,
  };

  els.activeCard.setPointerCapture(e.pointerId);
  els.activeCard.classList.add('is-dragging');
}

function onPointerMove(e) {
  if (!drag || e.pointerId !== drag.id) return;

  const now = performance.now();
  const dt = Math.max(1, now - drag.lastTime);
  const dx = e.clientX - drag.startX;
  const dy = e.clientY - drag.startY;
  drag.vx = (e.clientX - drag.lastX) / dt;
  drag.lastX = e.clientX;
  drag.lastTime = now;
  drag.dx = dx;
  drag.dy = dy;

  if (Math.hypot(dx, dy) > 8) {
    drag.moved = true;
  }

  const threshold = Math.min(130, window.innerWidth * 0.28);
  const ratio = Math.min(1, Math.abs(dx) / threshold);
  const rot = -5 + (dx / 18) * (0.85 + 0.2 * drag.grabSign);
  const dampY = dy * 0.35;

  els.activeCard.style.transform = `translate3d(${dx}px, ${dampY}px, 0) rotate(${rot.toFixed(2)}deg)`;

  if (els.nextCard.dataset.empty !== 'true') {
    const scale = 0.955 + 0.045 * ratio;
    const nextRot = 5 - 10 * ratio;
    const liftY = 4 * (1 - ratio);
    const liftX = 2 * (1 - ratio);
    els.nextCard.style.transform = `translate3d(${liftX.toFixed(1)}px, ${liftY.toFixed(1)}px, 0) rotate(${nextRot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
  }

  const stampAlpha = Math.max(0, Math.min(1, (Math.abs(dx) - 18) / (threshold * 0.72)));
  const stampScale = 1.14 - 0.14 * stampAlpha;
  if (dx < 0) {
    els.stampSlop.style.opacity = stampAlpha.toFixed(2);
    els.stampSlop.style.transform = `rotate(10deg) scale(${stampScale.toFixed(3)})`;
    els.stampLegit.style.opacity = '0';
    els.btnSlop.classList.toggle('is-active', stampAlpha > 0.45);
    els.btnLegit.classList.remove('is-active');
  } else if (dx > 0) {
    els.stampLegit.style.opacity = stampAlpha.toFixed(2);
    els.stampLegit.style.transform = `rotate(-10deg) scale(${stampScale.toFixed(3)})`;
    els.stampSlop.style.opacity = '0';
    els.btnLegit.classList.toggle('is-active', stampAlpha > 0.45);
    els.btnSlop.classList.remove('is-active');
  } else {
    els.stampSlop.style.opacity = '0';
    els.stampLegit.style.opacity = '0';
  }
}

function springBack(curX, curY, curRot) {
  if (!reducedMotion && Math.abs(curX) > 4) {
    sfx.flip();
    els.activeCard.animate(
      [
        { transform: `translate3d(${curX}px, ${curY}px, 0) rotate(${curRot}deg)` },
        { transform: 'translate3d(0px, 0px, 0) rotate(-5deg)' },
      ],
      { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
    if (els.nextCard.dataset.empty !== 'true') {
      els.nextCard.animate(
        [
          { transform: els.nextCard.style.transform },
          { transform: 'rotate(5deg) translate(2px, 4px) scale(0.955)' },
        ],
        { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
  }
  resetCardTransforms();
}

function onPointerEnd(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag;
  drag = null;
  els.activeCard.classList.remove('is-dragging');
  try { els.activeCard.releasePointerCapture(e.pointerId); } catch {}

  if (!d.moved) {
    resetCardTransforms();
    suppressNextClick = false;
    return;
  }

  suppressNextClick = true;
  setTimeout(() => { suppressNextClick = false; }, 120);

  const threshold = Math.min(110, window.innerWidth * 0.24);
  const velocityCommit = Math.abs(d.vx) > 0.52 && Math.abs(d.dx) > 36;
  const distanceCommit = Math.abs(d.dx) >= threshold;
  const curRot = -5 + (d.dx / 18) * (0.85 + 0.2 * d.grabSign);

  if (distanceCommit || velocityCommit) {
    const dir = Math.sign(d.dx || d.vx);
    submitVote(dir, { startX: d.dx, startY: d.dy * 0.35, startRot: curRot });
  } else {
    springBack(d.dx, d.dy * 0.35, curRot);
  }
}

function onPointerCancel(e) {
  if (!drag || e.pointerId !== drag.id) return;
  drag = null;
  els.activeCard.classList.remove('is-dragging');
  resetCardTransforms();
}

/* ---------------- Lightbox Inspection ---------------- */

function setLightboxZoom(zoomed) {
  els.lightboxViewport.classList.toggle('is-zoomed', zoomed);
  els.zoomToggle.setAttribute('aria-pressed', String(zoomed));
  els.zoomToggle.textContent = zoomed ? '1× Fit' : '2× Zoom';
}

function openLightbox(item, { revealMeta = false, round = null } = {}) {
  if (!item || item.type === 'audio') return;
  sfx.unlock();
  sfx.flip();
  setLightboxZoom(false);

  const isText = item.type === 'text';
  els.lightboxImg.hidden = isText;
  els.lightboxText.hidden = !isText;
  els.zoomToggle.hidden = isText;

  if (isText) {
    els.lightboxText.textContent = item.text;
  } else {
    els.lightboxImg.src = item.image;
    els.lightboxImg.alt = revealMeta ? item.title : `Round ${round} challenge photograph`;
  }

  if (revealMeta) {
    const tag = item.label === 'ai' ? 'AI-generated' : item.label === 'human' ? 'Human-made' : 'Demo';
    els.lightboxMeta.textContent = `${String(round).padStart(2, '0')} · ${tag} · ${item.origin}`;
  } else {
    els.lightboxMeta.textContent = `№ ${String(round).padStart(2, '0')} · ${isText ? 'Full excerpt' : 'Inspect close-up'}`;
  }

  if (!els.lightbox.open) {
    els.lightbox.showModal();
  }
}

if (!('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  els.lightbox.addEventListener('pointerdown', (e) => {
    pressedOutside = isOutside(e, els.lightbox);
  });
  els.lightbox.addEventListener('pointerup', (e) => {
    if (pressedOutside && isOutside(e, els.lightbox)) els.lightbox.close();
  });
}

/* ---------------- Results & Contact Sheet ---------------- */

// Only count the first answer per picture on this browser. No remote telemetry.
const pictureResults = new Map();
try {
  for(const entry of JSON.parse(localStorage.getItem('slop_picture_results_v1') || '[]')){
    if(Array.isArray(entry)&&entry.length===2)pictureResults.set(...entry);
  }
} catch {}

function recordPicture(item,guess){
  if(state.demoMode || item.type!=='image'||pictureResults.has(item.id))return;
  pictureResults.set(item.id,{tier:item.difficulty,label:item.label,correct:guess===item.label});
  if(pictureResults.size>3000)pictureResults.delete(pictureResults.keys().next().value);
  try { localStorage.setItem('slop_picture_results_v1',JSON.stringify([...pictureResults])); } catch {}
}

function showPictureStats(){
  const panel=document.querySelector('#picture-stats');
  panel.hidden=state.demoMode || !state.answers.some(r=>r.item.type==='image');
  if(panel.hidden)return;
  const rows=[...pictureResults.values()];
  document.querySelector('#tier-results').replaceChildren(...['easy','medium','hard'].map(tier=>{
    const votes=rows.filter(r=>r.tier===tier);
    const hits=votes.filter(r=>r.correct).length;
    const row=document.createElement('div');
    row.textContent=tier+'   '+(votes.length ? hits+'/'+votes.length+' correct · '+Math.round(hits*100/votes.length)+'%' : 'No answers yet');
    return row;
  }));
}

function deckName() {
  const mode = {all:'Mixed',image:'Pics',audio:'Audio',text:'Text'}[state.mode];
  return state.mode==='image'||state.mode==='all' ? mode+' · '+state.difficulty : mode;
}

function finishGame() {
  stopClipAudio();
  document.body.classList.add('is-results');
  els.playView.hidden = true;
  els.resultsView.hidden = false;
  state.filter = 'all';

  const score = state.answers.filter((r) => r.correct).length;
  const confStats = state.demoMode ? null : computeConfidenceStats(state.answers);

  if (!state.demoMode) {
    state.stats.games += 1;
    state.stats.totalCorrect += score;
    state.stats.totalRounds += ROUNDS_PER_GAME;
    if (state.stats.bestScore === null || score > state.stats.bestScore) {
      state.stats.bestScore = score;
    }
    saveStats(state.stats);
  }

  renderProgress();

  if (state.demoMode) {
    const slopCount = state.answers.filter((r) => r.guess === 'ai').length;
    els.scoreDisplay.innerHTML = `${slopCount} <i>Slop</i> · ${ROUNDS_PER_GAME - slopCount} <i>Legit</i>`;
    els.scoreSummary.textContent = 'Completed unscored demo deck.';
    els.scoreStats.textContent = '';
    els.demoBanner.hidden = false;
  } else {
    els.demoBanner.hidden = true;
    els.scoreDisplay.innerHTML = `${score} <i>/ ${ROUNDS_PER_GAME}</i>`;
    const ai = state.answers.filter(r=>r.item.label==='ai');
    const human = state.answers.filter(r=>r.item.label==='human');
    const hits = group=>group.filter(r=>r.correct).length;
    els.scoreSummary.textContent = score===10 ? 'Perfect read. You caught every fake.' :
      `Caught ${hits(ai)} of ${ai.length} fakes. Recognized ${hits(human)} of ${human.length} human originals.`;
    if(confStats) els.scoreSummary.textContent += ` On rated guesses, ${confStats.avgConfidence}% confident and ${confStats.ratedAcc}% correct.`;
    const avgPct = Math.round((state.stats.totalCorrect / Math.max(1, state.stats.totalRounds)) * 100);
    els.scoreStats.textContent = `Played ${state.stats.games} · Best ${state.stats.bestScore}/${ROUNDS_PER_GAME} · Lifetime avg ${avgPct}%`;
  }

  document.getElementById('copy-score').hidden=state.demoMode;
  const breakdown = document.getElementById('score-breakdown');
  breakdown.replaceChildren();
  if(!state.demoMode){
    for(const [type,label] of [['image','Pics'],['audio','Audio'],['text','Text']]){
      const group = state.answers.filter(r=>r.item.type===type);
      if(!group.length)continue;
      const field=document.createElement('span');
      field.textContent=(state.mode==='all'?label:deckName())+' ';
      const mark=document.createElement('b');
      mark.textContent=group.filter(r=>r.correct).length+'/'+group.length;
      field.append(mark);
      breakdown.append(field);
    }
  }
  showPictureStats();
  const missedCount = state.answers.filter((r) => r.correct === false).length;
  const aiCount = state.answers.filter((r) => r.item.label === 'ai').length;
  const humanCount = state.answers.filter((r) => r.item.label === 'human').length;
  els.fAll.textContent = String(state.answers.length);
  els.fMissed.textContent = String(missedCount);
  els.fAi.textContent = String(aiCount);
  els.fHuman.textContent = String(humanCount);

  els.filterTabs.forEach((tab) => {
    const f = tab.dataset.filter;
    tab.hidden = state.demoMode && f !== 'all';
    tab.setAttribute('aria-selected', String(f === 'all'));
  });

  renderContactSheet();
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  announce(state.demoMode ? 'Demo round complete.' : `Finished. You scored ${score} out of ${ROUNDS_PER_GAME}.`);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderContactSheet() {
  const list = state.answers.filter((r) => {
    if (state.filter === 'missed') return r.correct === false;
    if (state.filter === 'ai') return r.item.label === 'ai';
    if (state.filter === 'human') return r.item.label === 'human';
    return true;
  });

  if (!list.length) {
    els.contactSheet.innerHTML = `<li class="proof-card" style="--tilt:0deg"><p class="proof-title">No rounds in this filter.</p><p class="proof-explain">Zero missed calls on this deck.</p></li>`;
    return;
  }

  const tilts = [-1.1, 0.9, -0.6, 1.2, -0.8, 0.7, -1.0, 0.6, -0.7, 1.0];

  els.contactSheet.innerHTML = list.map((entry, idx) => {
    const { item, round, guess, correct, confidence } = entry;
    const tilt = tilts[(round - 1) % tilts.length];
    const callText = guess === 'ai' ? 'Slop (AI)' : 'Legit (Human)';
    const actualText = state.demoMode
      ? 'Unverified demo'
      : item.label === 'ai' ? 'AI-generated' : 'Human-made';
    const actualClass = state.demoMode ? '' : item.label === 'ai' ? 'is-ai' : 'is-human';
    const stampClass = state.demoMode ? 'is-demo' : correct ? 'is-hit' : 'is-miss';
    const stampText = state.demoMode ? 'DEMO' : correct ? '✓ HIT' : '× MISS';
    const confPart = typeof confidence === 'number' ? ` · ${confidence}%` : '';

    let mediaHtml = '';
    if (item.type === 'image') {
      mediaHtml = `
        <button type="button" class="proof-thumb-btn" data-round="${round}" aria-label="Enlarge round ${round}: ${escapeHtml(item.title)}">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" style="object-position:${escapeHtml(item.focal || '50% 50%')}" loading="${idx < 4 ? 'eager' : 'lazy'}" decoding="async">
          <span class="proof-index">${String(round).padStart(2, '0')} · PIC</span>
          <span class="proof-stamp ${stampClass}">${stampText}</span>
        </button>`;
    } else if (item.type === 'audio') {
      const bars = (item.peaks || []).map((p) => `<span style="--h:${Math.max(14, Math.round(p * 100))}%"></span>`).join('');
      mediaHtml = `
        <div class="proof-media-box proof-audio-box">
          <span class="proof-index">${String(round).padStart(2, '0')} · AUDIO</span>
          <span class="proof-stamp ${stampClass}">${stampText}</span>
          <div class="wave-bars">${bars}</div>
          <button type="button" class="proof-audio-play" data-audio-round="${round}">▶ Listen</button>
        </div>`;
    } else {
      mediaHtml = `
        <button type="button" class="proof-media-box proof-text-box" data-round="${round}" aria-label="Read full text from round ${round}">
          <span class="proof-index">${String(round).padStart(2, '0')} · TEXT</span>
          <span class="proof-stamp ${stampClass}">${stampText}</span>
          <p>${escapeHtml(item.text)}</p>
        </button>`;
    }

    const sourceLink = item.sourceUrl
      ? `<a class="proof-source" href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">Source &amp; license ↗</a>`
      : item.sourceNote
        ? `<span class="proof-source" style="text-decoration:none;color:var(--ink-soft);cursor:default">${escapeHtml(item.sourceNote)}</span>`
        : '';

    return `
      <li class="proof-card" style="--tilt:${tilt}deg">
        ${mediaHtml}
        <div class="proof-body">
          <div class="proof-verdict-row">
            <span class="proof-actual ${actualClass}">${actualText}</span>
            <span class="proof-call">You: ${callText}${confPart}</span>
          </div>
          <h3 class="proof-title">${escapeHtml(item.title)}</h3>
          <p class="proof-explain">${escapeHtml(item.explanation)}</p>
          <dl class="proof-meta">
            <div><dt>Creator</dt><dd>${escapeHtml(item.creator)}</dd></div>
            <div><dt>Origin</dt><dd>${escapeHtml(item.origin)}</dd></div>
            <div><dt>License</dt><dd>${escapeHtml(item.license || 'Verified')}</dd></div>
          </dl>
          ${sourceLink}
        </div>
      </li>
    `;
  }).join('');
}

/* ---------------- Restart & Controls ---------------- */

function startNewGame({ playAudio = false } = {}) {
  if (state.busy) return;
  stopClipAudio();
  if (els.lightbox.open) els.lightbox.close();
  state.deck = dealDeck();
  state.index = 0;
  state.answers = [];
  state.confidence = null;
  state.filter = 'all';
  if (playAudio) {
    sfx.unlock();
    sfx.shuffle(0);
  }
  renderRound({ animateEnter: true });
  window.scrollTo({ top: 0, behavior: 'auto' });
  announce(`New 10-round ${state.mode} deck dealt.`);
  topUpLiveLibraryIfNeeded();
}

function setMode(nextMode) {
  if (state.busy || state.mode === nextMode) return;
  state.mode = nextMode;
  updateModeTabsUI();
  startNewGame({ playAudio: true });
}

function bindEvents() {
  els.activeCard.addEventListener('pointerdown', onPointerDown);
  els.activeCard.addEventListener('pointermove', onPointerMove);
  els.activeCard.addEventListener('pointerup', onPointerEnd);
  els.activeCard.addEventListener('pointercancel', onPointerCancel);

  els.activeCard.addEventListener('click', (e) => {
    if (e.target.closest('#audio-play-btn, #audio-wave')) return;
    if (suppressNextClick || state.busy || state.index >= ROUNDS_PER_GAME) return;
    const item = state.deck[state.index];
    if (item?.type === 'audio') {
      toggleActiveAudio();
    } else {
      openLightbox(item, { revealMeta: false, round: state.index + 1 });
    }
  });

  els.activeCard.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const item = state.deck[state.index];
      if (item?.type === 'audio') toggleActiveAudio();
      else openLightbox(item, { revealMeta: false, round: state.index + 1 });
    }
  });

  els.audioPlayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleActiveAudio();
  });

  els.audioWave.addEventListener('click', (e) => {
    e.stopPropagation();
    const item = state.deck[state.index];
    if (!item || item.type !== 'audio') return;
    const rect = els.audioWave.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    if (clipAudio.dataset.itemId !== item.id) {
      clipAudio.src = item.audio;
      clipAudio.dataset.itemId = item.id;
    }
    const dur = clipAudio.duration || item.duration || 11;
    clipAudio.currentTime = ratio * dur;
    if (clipAudio.paused) toggleActiveAudio();
  });

  els.modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => setMode(tab.dataset.mode));
  });

  els.diffBtns.forEach((btn) => {
    btn.addEventListener('click', () => setDifficulty(btn.dataset.difficulty));
  });

  els.btnSlop.addEventListener('click', () => submitVote(-1));
  els.btnLegit.addEventListener('click', () => submitVote(1));

  els.confBtns.forEach((btn) => {
    btn.addEventListener('click', () => setConfidence(Number(btn.dataset.confidence)));
  });

  els.soundToggle.addEventListener('click', () => {
    sfx.toggleMuted();
    updateSoundUI();
  });

  els.restartBtn.addEventListener('click', () => startNewGame({ playAudio: true }));
  els.replayBtn.addEventListener('click', () => startNewGame({ playAudio: true }));
  els.brandLink.addEventListener('click', (e) => {
    e.preventDefault();
    startNewGame({ playAudio: true });
  });

  els.filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.filter = tab.dataset.filter;
      els.filterTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      sfx.tap();
      renderContactSheet();
    });
  });

  els.contactSheet.addEventListener('click', (e) => {
    const audioBtn = e.target.closest('.proof-audio-play');
    if (audioBtn) {
      const round = Number(audioBtn.dataset.audioRound);
      const entry = state.answers.find((r) => r.round === round);
      if (!entry) return;
      if (activeAudioBtn === audioBtn && !clipAudio.paused) {
        stopClipAudio();
        return;
      }
      stopClipAudio();
      clipAudio.src = entry.item.audio;
      clipAudio.dataset.itemId = entry.item.id;
      clipAudio.play().catch(() => {});
      activeAudioBtn = audioBtn;
      audioBtn.textContent = '❚❚ Pause';
      return;
    }

    const btn = e.target.closest('[data-round]');
    if (!btn) return;
    const round = Number(btn.dataset.round);
    const entry = state.answers.find((r) => r.round === round);
    if (entry) openLightbox(entry.item, { revealMeta: true, round });
  });

  els.zoomToggle.addEventListener('click', () => {
    setLightboxZoom(!els.lightboxViewport.classList.contains('is-zoomed'));
  });
  els.lightboxViewport.addEventListener('click', () => {
    if (!els.lightboxImg.hidden) {
      setLightboxZoom(!els.lightboxViewport.classList.contains('is-zoomed'));
    }
  });

  const copyScore=document.getElementById('copy-score');
  copyScore.addEventListener('click',async()=>{
    const score=state.answers.filter(r=>r.correct).length;
    const strip=state.answers.map(r=>r.correct?'🟦':'⬜').join('');
    const link=['localhost','127.0.0.1','[::1]'].includes(location.hostname)?'':'\n'+location.origin+location.pathname;
    try{
      await navigator.clipboard.writeText(`Slop on it. ${score}/10 · ${deckName()}\n${strip}\nCan you beat my score?${link}`);
      copyScore.textContent='Copied';
    }catch{copyScore.textContent='Copy failed';}
    setTimeout(()=>copyScore.textContent='Copy score',1600);
  });

  els.downloadBtn.addEventListener('click', async () => {
    const score = state.answers.filter((r) => r.correct).length;
    const confStats = state.demoMode ? null : computeConfidenceStats(state.answers);
    els.downloadLabel.textContent = 'Rendering…';
    const ok = await downloadResultCard({
      results: state.answers,
      deck: deckName(),
      score,
      total: ROUNDS_PER_GAME,
      demoMode: state.demoMode,
      confidenceStats: confStats,
      bestScore: state.stats.bestScore,
    });
    sfx.tap();
    els.downloadLabel.textContent = ok ? 'Saved PNG' : 'Could not save';
    setTimeout(() => { els.downloadLabel.textContent = 'Save result PNG'; }, 1600);
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (els.lightbox.open) return;

    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.key === 'm' || e.key === 'M') {
      sfx.toggleMuted();
      updateSoundUI();
      return;
    }

    if (e.key === 'r' || e.key === 'R') {
      startNewGame({ playAudio: true });
      return;
    }

    if (state.index < ROUNDS_PER_GAME) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        submitVote(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        submitVote(1);
      } else if (e.key === ' ' && state.deck[state.index]?.type === 'audio' && document.activeElement !== els.activeCard) {
        e.preventDefault();
        toggleActiveAudio();
      } else if (e.key === '1') {
        setConfidence(50);
      } else if (e.key === '2') {
        setConfidence(75);
      } else if (e.key === '3') {
        setConfidence(100);
      }
    }
  });
}

/* ---------------- Boot ---------------- */

async function init() {
  updateSoundUI();
  updateDifficultyUI();
  const extra = fetch('data/extra-text.txt').then(r=>r.ok?r.text():'').catch(()=>'');
  await Promise.all([loadCatalog(), Promise.race([topUpLiveLibraryIfNeeded.ready, new Promise(resolve=>setTimeout(resolve,100))])]);
  if (!state.demoMode) {
    await extra.then(body=>{
      body.trim().split('\n').filter(t=>t.length>100).forEach((text,i)=>state.catalog.push({
        id:'original-prose-'+i, type:'text', label:'ai', verified:true, text,
        title:text.split(' ').slice(0,6).join(' ')+'…', creator:'ChatGPT', origin:'Slop on It',
        sourceNote:'Written for this game', license:'Original game content',
        explanation:'An original AI-generated passage written for this collection.'
      }));
      if(state.deck.length)renderProgress();
    }).catch(()=>{});
  }
  bindEvents();
  updateModeTabsUI();
  startNewGame({ playAudio: false });
}

init();
