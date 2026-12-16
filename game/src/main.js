// Twinlight — game state, input, HUD, markers, modes.
//
// Two canvases show the same scene rendered from base params (First Light)
// and mutated params (Second Light). Markers, hint pulses, the magnifier and
// the keyboard ring are drawn over the cached pictures every frame, so
// animation never repaints the artwork.

import { SCENES, LEVELS, buildLevel, dailyLevel, hashSeed, W, H } from './scenes.js';
import { drawPicture } from './art.js';
import * as Snd from './audio.js';

const $ = (id) => document.getElementById(id);
const cvA = $('pic-a'), cvB = $('pic-b');
const gA = cvA.getContext('2d'), gB = cvB.getContext('2d');
const offA = document.createElement('canvas'), offB = document.createElement('canvas');
offA.width = offB.width = W; offA.height = offB.height = H;

const FIND_LINES = {
  vanish: 'Gone — it was there a moment ago.',
  appear: 'New arrival. It was not there before.',
  colour: 'Same thing, different colours.',
  move: 'It moved when nobody was looking.',
  size: 'It grew — or shrank. Either way, changed.',
  flip: 'Turned clean around.',
  count: 'Count them again — the number changed.',
  label: 'Read it closely. The words changed.',
};
const MISS_LINES = [
  'Nothing changed there. Keep looking…',
  'That part is identical in both lights.',
  'Not that one — compare the two pictures again.',
  'Same in both. The change is elsewhere.',
];

const store = {
  get(k, d) { try { const v = localStorage.getItem('twinlight-' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('twinlight-' + k, JSON.stringify(v)); } catch { /* private mode */ } },
};

const game = {
  mode: 'campaign', // campaign | timed | zen | daily
  levelIdx: Math.min(store.get('level', 0), LEVELS.length - 1),
  level: null, sceneName: '', timeLimit: 0,
  found: 0, score: 0, streak: 0, bestStreak: store.get('bestStreak', 0),
  misses: 0, hints: 0, elapsed: 0, running: false, over: false, paused: false,
  hintId: null, hintUntil: 0, lens: false, lensPos: null, lensPic: 'a',
  reticle: { pic: 'a', x: W / 2, y: H / 2, shown: false },
  ripples: [], // {pic,x,y,t0,good}
  stars: store.get('stars', {}),
  seedSalt: 0,
};

function toast(html) { $('toast').innerHTML = html; $('status').textContent = $('toast').textContent; }
function fmtTime(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

function startLevel() {
  const today = new Date().toISOString().slice(0, 10);
  let lvl, name, tag, limit = 0, label;
  if (game.mode === 'daily') {
    lvl = dailyLevel(today);
    name = lvl.scene.name; tag = 'Daily hunt · ' + today + ' · same for everyone today';
    label = 'Daily';
  } else {
    const spec = LEVELS[game.levelIdx];
    const seed = hashSeed(`twinlight-${game.mode}-${spec.n}-${game.seedSalt}`);
    lvl = buildLevel(spec.scene, spec.diffs, seed, spec.subtle);
    name = lvl.scene.name; tag = lvl.scene.tag;
    label = String(spec.n);
    if (game.mode === 'timed') limit = spec.time;
  }
  game.level = lvl; game.sceneName = name; game.timeLimit = limit;
  game.found = 0; game.streak = 0; game.misses = 0; game.hints = 0;
  game.elapsed = 0; game.running = true; game.over = false; game.paused = false;
  game.hintId = null; game.ripples = [];
  if (game.mode === 'campaign') game.score = store.get('score', 0);
  drawPicture(offA.getContext('2d'), lvl.scene, lvl.base);
  drawPicture(offB.getContext('2d'), lvl.scene, lvl.alt);
  $('scene-name').textContent = name;
  $('scene-tag').textContent = tag;
  $('pill-level').innerHTML = (game.mode === 'daily' ? 'Daily hunt' : 'Level <b>' + label + '</b>');
  $('btn-mode').textContent = 'Mode: ' + game.mode[0].toUpperCase() + game.mode.slice(1);
  hideOverlay();
  toast(`<b>${lvl.answers.length} differences</b> hide between the two lights. Click one in either picture.`);
  updateHud();
}

function remaining() { return game.level.answers.length - game.found; }

function updateHud() {
  $('remain').innerHTML = `<b>${remaining()}</b> difference${remaining() === 1 ? '' : 's'} remain`;
  $('pill-score').innerHTML = 'Score <b>' + game.score + '</b>';
  $('pill-streak').innerHTML = 'Streak <b>' + game.streak + '</b>';
  const t = game.mode === 'timed' ? game.timeLimit - game.elapsed : game.elapsed;
  $('pill-time').innerHTML = (game.mode === 'timed' ? 'Left <b>' : 'Time <b>') + fmtTime(t) + '</b>';
  $('pill-time').classList.toggle('urgent', game.mode === 'timed' && t <= 15 && !game.over);
}

function guess(pic, x, y) {
  if (!game.running || game.over || game.paused) return;
  const hit = game.level.answers.find((a) => !a.found && Math.hypot(a.x - x, a.y - y) <= Math.max(a.r, 34));
  if (hit) {
    hit.found = true; game.found++; game.streak++;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    store.set('bestStreak', game.bestStreak);
    const pts = 100 + (game.streak - 1) * 25;
    game.score += pts;
    if (game.hintId === hit.id) game.hintId = null;
    game.ripples.push({ pic: 'a', x: hit.x, y: hit.y, t0: performance.now(), good: true });
    game.ripples.push({ pic: 'b', x: hit.x, y: hit.y, t0: performance.now(), good: true });
    Snd.sndFind(game.streak - 1);
    toast(`<b>Found it!</b> ${FIND_LINES[hit.type]} <b>+${pts}</b>${game.streak >= 3 ? ` · streak ×${game.streak}` : ''}`);
    if (remaining() === 0) winLevel();
  } else {
    game.misses++; game.streak = 0;
    game.score = Math.max(0, game.score - 15);
    if (game.mode === 'timed') game.elapsed += 4;
    game.ripples.push({ pic, x, y, t0: performance.now(), good: false });
    const frame = pic === 'a' ? $('frame-a') : $('frame-b');
    frame.classList.remove('shake'); void frame.offsetWidth; frame.classList.add('shake');
    Snd.sndMiss();
    toast(MISS_LINES[game.misses % MISS_LINES.length] + (game.mode === 'timed' ? ' <b>−4s</b>' : ' <b>−15</b>'));
  }
  updateHud();
}

function starsFor() {
  let s = 3;
  if (game.misses >= 3 || game.hints >= 2) s = 2;
  if (game.misses >= 7 || game.hints >= 4) s = 1;
  return s;
}

function winLevel() {
  game.over = true; game.running = false;
  const timeBonus = game.mode === 'timed' ? Math.max(0, Math.round(game.timeLimit - game.elapsed)) * 5 : 0;
  game.score += timeBonus;
  const stars = starsFor();
  if (game.mode === 'campaign') {
    const n = LEVELS[game.levelIdx].n;
    game.stars[n] = Math.max(game.stars[n] || 0, stars);
    store.set('stars', game.stars); store.set('score', game.score);
    store.set('level', Math.min(game.levelIdx + 1, LEVELS.length - 1));
  }
  Snd.sndWin();
  const last = game.levelIdx >= LEVELS.length - 1;
  showSheet(`
    <h2>${game.mode === 'daily' ? 'Daily hunt complete' : 'Level complete'}</h2>
    <div class="stars">${'★'.repeat(stars)}<span class="off">${'★'.repeat(3 - stars)}</span></div>
    <p>Every difference found in <b>${game.sceneName}</b> — ${fmtTime(game.elapsed)},
       ${game.misses} miss${game.misses === 1 ? '' : 'es'}, ${game.hints} hint${game.hints === 1 ? '' : 's'}${timeBonus ? `, time bonus +${timeBonus}` : ''}.</p>
    <p>Score <b>${game.score}</b> · best streak <b>${game.bestStreak}</b></p>
    <div class="row">
      ${game.mode !== 'daily' && !last ? '<button class="primary" id="ov-next">Next level →</button>' : ''}
      ${game.mode !== 'daily' && last ? '<p><b>You finished all 16 levels.</b> The two lights hold no more secrets.</p>' : ''}
      <button id="ov-again">Play again</button>
      <button id="ov-levels">Levels</button>
    </div>`);
  const next = $('ov-next');
  if (next) next.onclick = () => { game.levelIdx++; game.seedSalt = 0; startLevel(); };
  $('ov-again').onclick = () => { game.seedSalt++; startLevel(); };
  $('ov-levels').onclick = showLevels;
  updateHud();
}

function loseLevel() {
  game.over = true; game.running = false;
  Snd.sndLose();
  // reveal the ones that got away, ringed in grey-blue
  for (const a of game.level.answers) if (!a.found) a.revealed = true;
  showSheet(`
    <h2>The light faded…</h2>
    <p>Time ran out in <b>${game.sceneName}</b> with <b>${remaining()}</b> difference${remaining() === 1 ? '' : 's'} still hiding.
       They are ringed in blue-grey behind this card — study them, then try again.</p>
    <div class="row">
      <button class="primary" id="ov-retry">Try again</button>
      <button id="ov-zen">Switch to Zen</button>
    </div>`);
  $('ov-retry').onclick = () => { game.seedSalt++; startLevel(); };
  $('ov-zen').onclick = () => { game.mode = 'zen'; startLevel(); };
}

function useHint() {
  if (!game.running || game.over || game.paused || remaining() === 0) return;
  const open = game.level.answers.filter((a) => !a.found);
  const pick = open[Math.floor(Math.random() * open.length)];
  game.hintId = pick.id; game.hintUntil = performance.now() + 2600;
  game.hints++; game.score = Math.max(0, game.score - 60);
  Snd.sndHint();
  toast('A firefly circles one of the hiding places… <b>−60</b>');
  updateHud();
}

function showSheet(html) { $('sheet').innerHTML = html; $('overlay').classList.add('show'); }
function hideOverlay() { $('overlay').classList.remove('show'); }

function showLevels() {
  const cells = LEVELS.map((spec, i) => {
    const st = game.stars[spec.n] || 0;
    return `<button data-lvl="${i}"><b>${spec.n}</b> · ${SCENES[spec.scene].name.replace(/^The /, '')}<br>
      ${spec.diffs} differences<br><span class="st">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span></button>`;
  }).join('');
  showSheet(`
    <h2>Levels</h2>
    <p>Four places, sixteen hunts. Differences climb from 5 to 11 and get slyer as you go.</p>
    <div class="modes">
      ${['campaign', 'timed', 'zen', 'daily'].map((m) =>
        `<button data-mode="${m}" class="${game.mode === m ? 'on' : ''}">${m[0].toUpperCase() + m.slice(1)}</button>`).join('')}
    </div>
    <div class="levels">${cells}</div>
    <div class="row"><button id="ov-close">Close</button></div>`);
  $('sheet').querySelectorAll('[data-lvl]').forEach((b) => b.onclick = () => {
    game.levelIdx = +b.dataset.lvl; if (game.mode === 'daily') game.mode = 'campaign';
    game.seedSalt = 0; startLevel();
  });
  $('sheet').querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => {
    game.mode = b.dataset.mode; game.seedSalt = 0; startLevel();
  });
  $('ov-close').onclick = hideOverlay;
}

function showHelp() {
  showSheet(`
    <h2>How to play</h2>
    <p>Two pictures of the same place, taken under two lights. Between them,
       a handful of things changed: something vanished, appeared, changed colour,
       moved, grew, turned around, multiplied, or was re-labelled.</p>
    <p><b>Click</b> a difference in either picture. Finds in a row build a streak
       and score more; a miss costs 15 points (4 seconds in Timed mode).
       A <b>hint</b> sends a firefly to circle one hiding place for 60 points.
       The <b>magnifier</b> enlarges both pictures at the same spot.</p>
    <p>Keyboard: <b>arrows</b> move the ring, <b>Enter</b> guesses, <b>Tab</b> swaps picture,
       <b>H</b> hint, <b>L</b> magnifier, <b>P</b> pause, <b>R</b> restart, <b>M</b> mute.</p>
    <p>Modes: <b>Campaign</b> (16 levels, stars), <b>Timed</b> (beat the clock),
       <b>Zen</b> (no clock, no pressure), <b>Daily</b> (one hunt a day, same for everyone).</p>
    <div class="row"><button class="primary" id="ov-close">Start hunting</button></div>`);
  $('ov-close').onclick = hideOverlay;
}

// ---------- drawing overlays ----------
function drawMarkers(g, pic, now) {
  for (const a of game.level.answers) {
    if (a.found) {
      const r = Math.max(a.r * 0.92, 30);
      g.beginPath(); g.arc(a.x, a.y, r, 0, Math.PI * 2);
      g.lineWidth = 5; g.strokeStyle = '#c9502e'; g.stroke();
      g.beginPath(); g.arc(a.x, a.y, r + 5, 0, Math.PI * 2);
      g.lineWidth = 2.4; g.strokeStyle = 'rgba(255,248,236,0.9)'; g.stroke();
      // little flag tick at the top of the ring
      g.beginPath(); g.arc(a.x, a.y - r, 9, 0, Math.PI * 2);
      g.fillStyle = '#c9502e'; g.fill();
      g.beginPath(); g.moveTo(a.x - 4.5, a.y - r); g.lineTo(a.x - 1, a.y - r + 4); g.lineTo(a.x + 5, a.y - r - 4);
      g.lineWidth = 2.6; g.strokeStyle = '#fff8ec'; g.lineCap = 'round'; g.stroke();
    } else if (a.revealed) {
      g.beginPath(); g.arc(a.x, a.y, Math.max(a.r * 0.92, 30), 0, Math.PI * 2);
      g.lineWidth = 4; g.setLineDash([9, 7]); g.strokeStyle = '#5a7d9e'; g.stroke(); g.setLineDash([]);
    }
  }
  if (game.hintId && now < game.hintUntil) {
    const a = game.level.answers.find((x) => x.id === game.hintId);
    if (a && !a.found) {
      const t = (now % 900) / 900;
      const r = 26 + Math.sin(t * Math.PI * 2) * 9;
      g.beginPath(); g.arc(a.x, a.y, r + 16, 0, Math.PI * 2);
      g.lineWidth = 3.4; g.setLineDash([7, 8]); g.strokeStyle = '#e0a526'; g.stroke(); g.setLineDash([]);
      const fx = a.x + Math.cos(now / 260) * (r + 16), fy = a.y + Math.sin(now / 260) * (r + 16);
      const glow = g.createRadialGradient(fx, fy, 1, fx, fy, 20);
      glow.addColorStop(0, 'rgba(255,240,170,0.95)'); glow.addColorStop(1, 'rgba(255,240,170,0)');
      g.fillStyle = glow; g.fillRect(fx - 22, fy - 22, 44, 44);
      g.beginPath(); g.arc(fx, fy, 4.4, 0, Math.PI * 2); g.fillStyle = '#fff3c9'; g.fill();
    }
  }
  for (const r of game.ripples) {
    if (r.pic !== pic) continue;
    const age = (now - r.t0) / 620;
    if (age > 1) continue;
    g.beginPath(); g.arc(r.x, r.y, 12 + age * 46, 0, Math.PI * 2);
    g.lineWidth = 4 * (1 - age) + 1;
    g.strokeStyle = r.good ? `rgba(201,80,46,${1 - age})` : `rgba(90,70,60,${0.8 * (1 - age)})`;
    g.stroke();
    if (!r.good) {
      const s = 11;
      g.lineWidth = 4.4; g.strokeStyle = `rgba(165,42,32,${1 - age * 0.6})`; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(r.x - s, r.y - s); g.lineTo(r.x + s, r.y + s);
      g.moveTo(r.x + s, r.y - s); g.lineTo(r.x - s, r.y + s);
      g.stroke();
    }
  }
  if (game.reticle.shown && game.reticle.pic === pic) {
    const { x, y } = game.reticle;
    g.beginPath(); g.arc(x, y, 30, 0, Math.PI * 2);
    g.lineWidth = 3.4; g.strokeStyle = '#2e2118'; g.stroke();
    g.beginPath(); g.arc(x, y, 30, 0, Math.PI * 2);
    g.lineWidth = 1.6; g.strokeStyle = '#fff8ec'; g.stroke();
    g.beginPath(); g.arc(x, y, 3.4, 0, Math.PI * 2); g.fillStyle = '#c9502e'; g.fill();
  }
  if (game.lens && game.lensPos) {
    const { x, y } = game.lensPos;
    const src = pic === 'a' ? offA : offB;
    const R = 84, zoom = 2.1, srcR = R / zoom;
    g.save();
    g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.clip();
    g.drawImage(src, x - srcR, y - srcR, srcR * 2, srcR * 2, x - R, y - R, R * 2, R * 2);
    g.restore();
    g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2);
    g.lineWidth = 6; g.strokeStyle = '#6e4526'; g.stroke();
    g.beginPath(); g.arc(x, y, R - 5, 0, Math.PI * 2);
    g.lineWidth = 2; g.strokeStyle = 'rgba(255,248,236,0.85)'; g.stroke();
    g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fillStyle = '#c9502e'; g.fill();
  }
}

let lastTick = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000); lastTick = now;
  if (game.running && !game.paused && !game.over) {
    const before = Math.ceil(game.timeLimit - game.elapsed);
    game.elapsed += dt;
    const after = Math.ceil(game.timeLimit - game.elapsed);
    if (game.mode === 'timed' && after !== before && after <= 10 && after > 0) Snd.sndTick();
    if (game.mode === 'timed' && game.elapsed >= game.timeLimit) { game.elapsed = game.timeLimit; loseLevel(); }
    updateHud();
  }
  game.ripples = game.ripples.filter((r) => now - r.t0 < 700);
  gA.drawImage(offA, 0, 0); gB.drawImage(offB, 0, 0);
  if (game.level) { drawMarkers(gA, 'a', now); drawMarkers(gB, 'b', now); }
  if (game.paused) {
    for (const g of [gA, gB]) {
      g.fillStyle = 'rgba(46,30,16,0.45)'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#fff8ec'; g.font = 'bold 44px Georgia, serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('Paused', W / 2, H / 2);
    }
  }
  requestAnimationFrame(frame);
}

// ---------- input ----------
function toPicture(cv, ev) {
  const r = cv.getBoundingClientRect();
  return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H };
}
for (const [cv, pic] of [[cvA, 'a'], [cvB, 'b']]) {
  cv.addEventListener('pointerdown', (ev) => {
    const p = toPicture(cv, ev);
    game.reticle = { pic, x: p.x, y: p.y, shown: false };
    guess(pic, p.x, p.y);
  });
  cv.addEventListener('pointermove', (ev) => {
    if (game.lens) { game.lensPos = toPicture(cv, ev); game.lensPic = pic; }
  });
  cv.addEventListener('pointerleave', () => { if (game.lensPic === pic) game.lensPos = null; });
}

document.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'arrowleft' || k === 'arrowright' || k === 'arrowup' || k === 'arrowdown') {
    ev.preventDefault();
    const step = ev.shiftKey ? 42 : 16;
    game.reticle.shown = true;
    if (k === 'arrowleft') game.reticle.x -= step;
    if (k === 'arrowright') game.reticle.x += step;
    if (k === 'arrowup') game.reticle.y -= step;
    if (k === 'arrowdown') game.reticle.y += step;
    game.reticle.x = Math.max(0, Math.min(W, game.reticle.x));
    game.reticle.y = Math.max(0, Math.min(H, game.reticle.y));
    if (game.lens) game.lensPos = { x: game.reticle.x, y: game.reticle.y };
  } else if (k === 'enter' || k === ' ') {
    if (game.reticle.shown) { ev.preventDefault(); guess(game.reticle.pic, game.reticle.x, game.reticle.y); }
  } else if (k === 'tab') {
    ev.preventDefault();
    game.reticle.pic = game.reticle.pic === 'a' ? 'b' : 'a';
    game.reticle.shown = true;
  } else if (k === 'h') useHint();
  else if (k === 'l') toggleLens();
  else if (k === 'p') togglePause();
  else if (k === 'r') { game.seedSalt++; startLevel(); }
  else if (k === 'm') toggleSound();
  else if (k === 'escape') hideOverlay();
});

function toggleLens() {
  game.lens = !game.lens;
  $('btn-lens').classList.toggle('on', game.lens);
  if (game.lens && !game.lensPos) game.lensPos = { x: W / 2, y: H / 2 };
  toast(game.lens ? 'Magnifier on — it enlarges <b>both</b> pictures at the same spot. Click through it as usual.' : 'Magnifier off.');
}
function togglePause() {
  if (game.over) return;
  game.paused = !game.paused;
  $('btn-pause').textContent = game.paused ? 'Resume' : 'Pause';
}
function toggleSound() {
  Snd.setMuted(!Snd.isMuted());
  $('btn-sound').textContent = 'Sound: ' + (Snd.isMuted() ? 'off' : 'on');
}

$('btn-hint').onclick = useHint;
$('btn-lens').onclick = toggleLens;
$('btn-levels').onclick = showLevels;
$('btn-help').onclick = showHelp;
$('btn-restart').onclick = () => { game.seedSalt++; startLevel(); };
$('btn-pause').onclick = togglePause;
$('btn-sound').onclick = toggleSound;
$('btn-mode').onclick = () => {
  const order = ['campaign', 'timed', 'zen', 'daily'];
  game.mode = order[(order.indexOf(game.mode) + 1) % order.length];
  game.seedSalt = 0; startLevel();
};

// ---------- screenshot staging (?shot=cover|alpine|reef|balloons) ----------
// Stages a real mid-game moment for the maker's screenshots: some differences
// already found and ringed, several still hiding, counter showing the rest.
function stageShot(kind) {
  const conf = {
    cover: { level: 0, found: 2, score: 250, streak: 2, elapsed: 58 },
    alpine: { level: 5, mode: 'timed', found: 4, score: 640, streak: 2, elapsed: 41 },
    reef: { level: 10, mode: 'zen', found: 5, score: 925, streak: 4, elapsed: 132, hint: true },
    balloons: { level: 15, found: 6, score: 1180, streak: 3, elapsed: 96, lens: true },
  }[kind];
  if (!conf) return;
  if (conf.mode) game.mode = conf.mode;
  game.levelIdx = conf.level;
  startLevel();
  game.score = conf.score; game.streak = conf.streak; game.elapsed = conf.elapsed;
  game.level.answers.slice(0, conf.found).forEach((a) => { a.found = true; });
  game.found = conf.found;
  if (conf.hint) {
    const open = game.level.answers.find((a) => !a.found);
    game.hintId = open.id; game.hintUntil = performance.now() + 60000;
  }
  if (conf.lens) {
    game.lens = true; $('btn-lens').classList.add('on');
    const open = game.level.answers.find((a) => !a.found);
    game.lensPos = { x: open.x, y: open.y };
  }
  toast(`<b>Found it!</b> ${game.found} down, ${remaining()} still hiding between the lights.`);
  updateHud();
}

const params = new URLSearchParams(location.search);
startLevel();
if (params.get('shot')) stageShot(params.get('shot'));
requestAnimationFrame(frame);

// Test hook: lets the maker's headless checks read state and guess by
// coordinate exactly as a click would. Harmless in normal play.
window.__twinlight = { game, guess, startLevel, useHint };
