// Aufzeichnung eines Laufs für den Geist: 60 Bilder je Sekunde ab der Lichtschranke. Ohne Grafik, denn auch der Server
// der Rangliste zeichnet damit auf, wenn er einen Lauf nachspielt (run.js).
import { reached } from './goal.js';

const STEP = 1 / 120, EVERY = 2, DT = STEP * EVERY;   // jeder zweite Physikschritt, also 60 Bilder je Sekunde
const MAX = 180;                                      // längere Läufe nicht aufzeichnen, der Speicher im Browser ist knapp
const STATES = ['ground', 'air', 'slide', 'roll', 'vault', 'wallrun', 'rail', 'ramp'];
const N = 11;   // Zahlen je Bild: x y z, Steigen, yaw, Beintempo, Zustand, Wandseite, Ziel x z, Merker
const GROUNDED = 1, STUN = 2, SHOT = 4, GLIDE = 8;
const LEFT = 16, RIGHT = 32, HALF = 64;   // Schwerkraft zur Wand; HALF: gewechselt schon im Schritt zwischen zwei Bildern

export class Recorder {
  constructor() { this.reset(); }
  reset() { this.n = 0; this.half = this.was = 0; this.shot = false; this.data = []; }
  // Einmal je Physikschritt, sobald die Uhr läuft; aim: Zielscheibe in Weltrichtung
  step(p, side, aim) {
    const k = p.mech?.side?.k ?? 0;
    if (this.n++ % EVERY || this.n * STEP > MAX) { this.half = k; return; }
    const r = Math.round, { pos, vel } = p;
    this.data.push(r(pos.x * 1000), r(pos.y * 1000), r(pos.z * 1000), r(vel.y * 100), r(p.yaw * 1000), r(p.pace * 100),
      Math.max(0, STATES.indexOf(p.state)), side, r(aim.x * 100), r(aim.z * 100),
      (p.grounded ? GROUNDED : 0) | (p.stun > 0 ? STUN : 0) | (this.shot ? SHOT : 0) | (p.mech?.glide ? GLIDE : 0)
      | (k < 0 ? LEFT : k > 0 ? RIGHT : 0) | (k !== this.was && this.half === k ? HALF : 0));
    this.shot = false; this.was = k;
  }
  // Fertiger Lauf oder null, wenn er zu lang war
  run(time) { return time > MAX || !this.data.length ? null : { time, data: this.data }; }
}

export const valid = r => r?.time > 0 && Array.isArray(r.data) && r.data.length >= N && r.data.length % N === 0 && r.data.every(Number.isFinite);

// Stand des Laufs zur Zeit t der Uhr. Nach dem letzten Bild fliegt die Figur geradeaus weiter in den Ring
export function sample({ data }, t) {
  const last = data.length / N - 1, u = Math.max(0, t / STEP - 1) / EVERY;   // das erste Bild entsteht nach einem Schritt
  const i = Math.min(Math.floor(u), Math.max(0, last - 1)), j = Math.min(i + 1, last), f = u - i, g = Math.min(1, f);
  const v = (k, w = f) => data[i * N + k] + (data[j * N + k] - data[i * N + k]) * w;
  // Dreht die Schwerkraft, springt der Ort in einen anderen Raum: bis dahin und danach nicht mischen, die Höhe läuft mit ihrem Tempo weiter
  const flag = k => data[k * N + 10], swap = (flag(i) ^ flag(j)) & (LEFT | RIGHT), over = g >= (flag(j) & HALF ? 0.49 : 0.99);
  const own = swap && over ? j : i, x = swap ? data[own * N] / 1000 : v(0) / 1000;
  const y = swap ? data[own * N + 1] / 1000 + data[own * N + 3] / 100 * DT * (own === i ? f : f - 1) : v(1) / 1000;
  const now = g < 1 ? i : j, at = k => data[now * N + k];
  let since = now;   // Beginn des Zustands, die Animation von Rolle und Sprung hängt daran
  while (since > 0 && data[(since - 1) * N + 6] === at(6)) since--;
  const turn = (data[j * N + 4] - data[i * N + 4]) / 1000;
  return {
    i: now, pos: { x, y, z: v(2) / 1000 }, vel: { y: v(3, g) / 100 },
    yaw: data[i * N + 4] / 1000 + Math.atan2(Math.sin(turn), Math.cos(turn)) * g, pace: v(5, g) / 100,
    state: STATES[at(6)] ?? 'ground', t: (u - since) * DT, side: at(7), aim: { x: v(8, g) / 100, z: v(9, g) / 100 },
    grounded: !!(at(10) & GROUNDED), stun: at(10) & STUN ? 1 : 0, cells: 0, mech: { glide: !!(at(10) & GLIDE) },
    k: flag(own) & LEFT ? -1 : flag(own) & RIGHT ? 1 : 0,
  };
}
export const shotBetween = ({ data }, a, b) => { for (let i = a + 1; i <= b; i++) if (data[i * N + 10] & SHOT) return true; return false; };

// +1: Wand rechts von der Laufrichtung, -1: links, 0: kein Wandlauf
export function wallSide({ wallN: n, vel: v, state }) {
  return state === 'wallrun' && n ? Math.sign(n.x * v.z - n.z * v.x) || 1 : 0;
}

// Passt eine Aufzeichnung ohne Eingaben zu einem Lauf über so viele Schritte in diesem Level? Beweisen lässt sich das nicht,
// aber Länge, Weg und Tempo müssen stimmen. Für Rekorde aus der Zeit, als nur der Browser den Geist kannte
export function fits(level, steps, data) {
  if (!valid({ time: steps, data }) || data.length / N !== Math.ceil(steps / EVERY)) return false;
  if (!data.every(v => Number.isInteger(v) && Math.abs(v) < 1e7)) return false;
  for (let i = N; i < data.length; i += N) {
    const d = k => Math.abs(data[i + k] - data[i - N + k]) / 1000, turn = (data[i + 10] ^ data[i - 1]) & (LEFT | RIGHT);
    if (d(2) > 1.5 || (!turn && (d(0) > 1.5 || d(1) > 1.5))) return false;
  }
  const s = i => level.course.locate({ x: data[i] / 1000, y: data[i + 1] / 1000, z: data[i + 2] / 1000 }).s;
  return Math.abs(s(0)) < 2 && reached(level.goal, s(data.length - N) + 1);
}
