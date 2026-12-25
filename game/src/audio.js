// Aurelia Drift — procedural WebAudio: wind, road hum, chimes for crystals and
// a great low bell when a colossus wakes. No files, no network, starts on first key.

let ctx = null;
let master = null;
let windGain = null;
let humOsc = null;
let humGain = null;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch { return; }
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  // Wind: filtered noise, breathing slowly.
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer; noise.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = 480; filter.Q.value = 0.7;
  windGain = ctx.createGain(); windGain.gain.value = 0.045;
  noise.connect(filter); filter.connect(windGain); windGain.connect(master);
  noise.start();
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 170;
  lfo.connect(lfoGain); lfoGain.connect(filter.frequency);
  lfo.start();
  // Skiff hum: a soft sail-drone whose pitch follows speed.
  humOsc = ctx.createOscillator();
  humOsc.type = 'triangle'; humOsc.frequency.value = 72;
  humGain = ctx.createGain(); humGain.gain.value = 0;
  humOsc.connect(humGain); humGain.connect(master);
  humOsc.start();
}

export function setSailAudio(speedK, riding) {
  if (!ctx) return;
  const t = ctx.currentTime;
  windGain.gain.setTargetAtTime(0.04 + speedK * 0.11, t, 0.25);
  humGain.gain.setTargetAtTime(riding ? 0.015 + speedK * 0.05 : 0, t, 0.2);
  humOsc.frequency.setTargetAtTime(66 + speedK * 88, t, 0.2);
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export function chimeCrystal() { tone(1318, 0.5, 'sine', 0.14); tone(1975, 0.65, 'sine', 0.1, null, 0.07); }
export function chimeParcel() { tone(784, 0.35, 'triangle', 0.16); tone(1046, 0.5, 'triangle', 0.14, null, 0.1); }
export function chimePhoto() { tone(1568, 0.16, 'square', 0.05); tone(2093, 0.3, 'sine', 0.1, null, 0.05); }
export function chimeTalk() { tone(659, 0.22, 'triangle', 0.1); tone(880, 0.3, 'triangle', 0.08, null, 0.09); }
export function chimeMount() { tone(392, 0.4, 'triangle', 0.12, 587); }
export function bellColossus() {
  tone(98, 3.4, 'sine', 0.34);
  tone(147, 2.8, 'sine', 0.2, null, 0.04);
  tone(196, 2.2, 'sine', 0.13, null, 0.08);
  tone(523, 1.6, 'sine', 0.1, null, 0.35);
  tone(784, 1.8, 'sine', 0.09, null, 0.55);
  tone(1046, 2.0, 'sine', 0.07, null, 0.8);
}
export function fanfareWin() {
  [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.85, 'triangle', 0.15, null, i * 0.17));
}
export function softLose() {
  [392, 370, 349, 311].forEach((f, i) => tone(f, 0.9, 'sine', 0.13, null, i * 0.3));
}
