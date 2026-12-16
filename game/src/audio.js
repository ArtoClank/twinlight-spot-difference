// Twinlight — synthesised WebAudio sounds, no audio files. A soft marimba-ish
// pluck rises a step with every find in a streak, so a good run literally
// climbs a scale; misclicks get a muted wooden knock, never a harsh buzz.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

// One plucked note: sine fundamental + a quiet octave, fast attack, soft tail.
function pluck(freq, when = 0, gain = 0.16, dur = 0.55) {
  const ac = ensure(); if (!ac || muted) return;
  const t = ac.currentTime + when;
  for (const [mult, g] of [[1, gain], [2, gain * 0.35], [3, gain * 0.12]]) {
    const osc = ac.createOscillator(), amp = ac.createGain();
    osc.type = 'sine'; osc.frequency.value = freq * mult;
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(g, t + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
}

// C major pentatonic ladder for streaks.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];

export function sndFind(streak) {
  const f = LADDER[Math.min(streak, LADDER.length - 1)];
  pluck(f, 0, 0.17, 0.6);
  pluck(f * 1.5, 0.07, 0.08, 0.5);
}
export function sndMiss() {
  const ac = ensure(); if (!ac || muted) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator(), amp = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(170, t);
  osc.frequency.exponentialRampToValueAtTime(105, t + 0.16);
  amp.gain.setValueAtTime(0.12, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  osc.connect(amp).connect(ac.destination);
  osc.start(t); osc.stop(t + 0.25);
}
export function sndHint() { pluck(1567.98, 0, 0.1, 0.7); pluck(2093.0, 0.1, 0.08, 0.8); }
export function sndWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => pluck(f, i * 0.11, 0.16, 0.9));
  pluck(2093.0, 0.58, 0.1, 1.2);
}
export function sndLose() {
  [392.0, 349.23, 311.13].forEach((f, i) => pluck(f, i * 0.16, 0.12, 0.7));
}
export function sndClick() { pluck(880, 0, 0.05, 0.18); }
export function sndTick() { pluck(1567.98, 0, 0.045, 0.12); } // last-seconds clock warning
