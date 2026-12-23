// Kleine Geräusche per WebAudio, keine Dateien nötig.
let ctx, noise;
export let muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function unlock() {
  try {
    ctx ??= new AudioContext();
    ctx.resume();
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
  } catch { ctx = null; }
}
function hiss(freq, dur, vol) {
  if (!ctx || muted) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
  s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(ctx.destination);
  s.start(t, Math.random() * 0.1, Math.min(dur, 0.4));
}
function tone(freq, at, dur, vol) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = 'triangle'; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur);
}
function sweep(from, to, dur, vol, type = 'sawtooth') {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur);
}
// Servo der Hand: surrt je nach Drehgeschwindigkeit (rad/s)
let servo;
export function servoSpeed(w) {
  if (!ctx) return;
  if (!servo) {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 2; g.gain.value = 0;
    o.connect(f).connect(g).connect(ctx.destination); o.start();
    servo = { o, f, g };
  }
  const k = Math.min(1, w / 14), t = ctx.currentTime;
  servo.g.gain.setTargetAtTime(muted || k < 0.03 ? 0 : 0.012 + k * 0.035, t, 0.03);
  servo.o.frequency.setTargetAtTime(95 + k * 190, t, 0.04);
  servo.f.frequency.setTargetAtTime(700 + k * 1500, t, 0.04);
}
export const fx = { tone, sweep, hiss };   // Bausteine für eigene Geräusche der Mechaniken
// Medaille, i = Stufe: Bronze bis Gold je ein Ton mehr, Mint ein eigener, langer Klang
export function medal(i) {
  if (i < 3) return [784, 988, 1175].slice(0, i + 1).forEach((f, k) => { tone(f, 0.05 + k * 0.1, 0.6, 0.13); tone(f * 2, 0.05 + k * 0.1, 0.4, 0.05); });
  sweep(300, 2400, 0.9, 0.05, 'sine');
  [523, 659, 784, 988, 1175, 1568, 1976, 2349].forEach((f, k) => tone(f, k * 0.09, 1.4, 0.09));
  for (const f of [523, 784, 1175, 1976]) tone(f, 0.85, 2.6, 0.08);
}
export function play(e, d) {
  if (e === 'shot') {
    sweep(d.pad ? 900 : 620, 55, d.pad ? 0.34 : 0.22, 0.16);
    sweep(150, 38, 0.3, 0.45, 'sine'); hiss(1500, 0.16, 0.45);
    if (d.pad) { tone(880, 0.03, 0.25, 0.1); tone(1320, 0.08, 0.3, 0.1); }
  } else if (e === 'dry') tone(130, 0, 0.09, 0.2);
  else if (e === 'reload') { tone(740, 0, 0.09, 0.07); tone(1110, 0.05, 0.16, 0.07); }
  else if (e === 'step') hiss(500 + Math.random() * 250, 0.07, 0.16);
  else if (e === 'jump' || e === 'walljump') hiss(1100, 0.14, 0.18);
  else if (e === 'fling') { sweep(240, 980, 0.26, 0.07, 'triangle'); hiss(900, 0.2, 0.25); }
  else if (e === 'land' || e === 'vault') hiss(320, 0.16, 0.4);
  else if (e === 'hardland') hiss(160, 0.35, 1);
  else if (e === 'slide' || e === 'roll') hiss(800, 0.45, 0.3);
  else if (e === 'goal') [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.5, 0.14));
  else if (e === 'fall') { tone(220, 0, 0.3, 0.12); tone(150, 0.12, 0.4, 0.12); }
}
