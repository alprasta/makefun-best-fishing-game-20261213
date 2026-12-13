// Tiny WebAudio synth: no audio files, every sound is a few oscillators.
// Created lazily on the first user gesture so browsers never block it.
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    if (typeof window === 'undefined') return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo, delay) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + (delay || 0);
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain || 0.08, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain, filterFreq, delay) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + (delay || 0);
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filterFreq || 900;
  const g = a.createGain(); g.gain.value = gain || 0.06;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t0);
}

export const sfx = {
  cast()   { noise(0.35, 0.05, 2400); tone(700, 0.3, 'sine', 0.02, 180); },
  splash() { noise(0.28, 0.09, 800); tone(220, 0.18, 'sine', 0.04, 90); },
  nibble() { tone(880, 0.07, 'triangle', 0.05); tone(880, 0.07, 'triangle', 0.05, null, 0.12); },
  bite()   { tone(1320, 0.12, 'square', 0.045); tone(1760, 0.16, 'square', 0.045, null, 0.1); noise(0.2, 0.07, 1200); },
  reel()   { tone(340, 0.05, 'triangle', 0.025, 300); },
  strain() { tone(140, 0.14, 'sawtooth', 0.03, 110); },
  snap()   { noise(0.12, 0.12, 3000); tone(900, 0.25, 'sine', 0.06, 120); },
  caught() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.07, null, i * 0.09)); noise(0.3, 0.05, 1000); },
  coin()   { tone(1568, 0.09, 'square', 0.04); tone(2093, 0.18, 'square', 0.04, null, 0.07); },
  buy()    { sfx.coin(); tone(784, 0.2, 'triangle', 0.06, null, 0.05); },
  denied() { tone(196, 0.18, 'square', 0.04); tone(147, 0.22, 'square', 0.04, null, 0.1); },
  dayEnd() { [392, 494, 587, 784].forEach((f, i) => tone(f, 0.35, 'sine', 0.06, null, i * 0.14)); },
};
