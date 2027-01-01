// Procedural machine sounds via Web Audio. No audio files. Off by default;
// the browser only allows audio after a user gesture, so the context is
// created lazily on the first gesture after sound is enabled.

const KEY = 'servoskull-sound';

let actx: AudioContext | null = null;
let master: GainNode | null = null;
let humStop: (() => void) | null = null;
let on = false;
const listeners = new Set<() => void>();

try {
  on = localStorage.getItem(KEY) === 'on';
} catch {
  on = false;
}

const emit = () => listeners.forEach((fn) => fn());

export const subscribeSound = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
export const isSoundOn = () => on;

function ensureContext(): AudioContext | null {
  if (!on) return null;
  if (!actx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    actx = new Ctor();
    master = actx.createGain();
    master.gain.value = 0.5;
    master.connect(actx.destination);
  }
  if (actx.state === 'suspended') void actx.resume();
  return actx;
}

function startHum() {
  const ctx = ensureContext();
  if (!ctx || !master || humStop) return;
  const out = ctx.createGain();
  out.gain.value = 0.035;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 220;
  lp.connect(out).connect(master);
  const oscs = [55, 55.6, 110.3].map((f, i) => {
    const o = ctx.createOscillator();
    o.type = i === 2 ? 'triangle' : 'sawtooth';
    o.frequency.value = f;
    o.connect(lp);
    o.start();
    return o;
  });
  humStop = () => {
    oscs.forEach((o) => {
      try {
        o.stop();
      } catch {
        /* already stopped */
      }
    });
    out.disconnect();
    humStop = null;
  };
}

export function setSound(next: boolean) {
  on = next;
  try {
    localStorage.setItem(KEY, next ? 'on' : 'off');
  } catch {
    /* storage unavailable: sound just won't persist */
  }
  if (on) {
    startHum();
    chime();
  } else {
    humStop?.();
  }
  emit();
}

// Call from the first user gesture so a persisted "on" actually starts.
export function unlockSound() {
  if (on) startHum();
}

function tone(freq: number, end: number, dur: number, type: OscillatorType, vol: number, delay = 0) {
  const ctx = ensureContext();
  if (!ctx || !master) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(end, 1), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur: number, freq: number, vol: number) {
  const ctx = ensureContext();
  if (!ctx || !master) return;
  const buf = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * dur)), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0005, ctx.currentTime + dur);
  src.connect(bp).connect(g).connect(master);
  src.start();
}

export const tick = () => tone(1400, 900, 0.03, 'square', 0.05);
export const servo = () => {
  tone(160, 70, 0.28, 'sawtooth', 0.08);
  noise(0.22, 900, 0.05);
};
export function chime() {
  tone(220, 220, 0.12, 'square', 0.07);
  tone(330, 330, 0.18, 'square', 0.07, 0.1);
}
export const deny = () => tone(110, 70, 0.3, 'sawtooth', 0.09);
export function bootChime() {
  noise(0.5, 400, 0.08);
  tone(55, 110, 0.7, 'sawtooth', 0.08);
}
