// Tiny synthesized UI sounds (Web Audio, no files). Off by default; the choice is remembered.
let ctx: AudioContext | null = null;
let on = false;
try {
  on = localStorage.getItem('sound') === '1';
} catch {
  /* storage blocked: stay off */
}

const MASTER = 0.05; // keep it subtle

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export const isSoundOn = () => on;

export function setSound(value: boolean) {
  on = value;
  try {
    localStorage.setItem('sound', value ? '1' : '0');
  } catch {
    /* ignore */
  }
  if (value) {
    ensureCtx();
    blip(880, 0.06);
    setTimeout(() => blip(1320, 0.08), 70);
  }
}

/** Short tone. */
export function blip(freq = 1200, dur = 0.03, type: OscillatorType = 'square', vol = 1) {
  if (!on) return;
  const c = ensureCtx();
  if (!c) return;
  const t = c.currentTime;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(MASTER * vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** Rising sweep, used for page transitions. */
export function sweep(dur = 0.7) {
  if (!on) return;
  const c = ensureCtx();
  if (!c) return;
  const t = c.currentTime;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(140, t);
  osc.frequency.exponentialRampToValueAtTime(1800, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(MASTER * 0.7, t + dur * 0.5);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** Two-note confirmation. */
export function chime() {
  blip(660, 0.09, 'sine', 1.6);
  setTimeout(() => blip(990, 0.14, 'sine', 1.6), 90);
}
