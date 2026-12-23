// Weiche Bewegungen, die bei jeder Bildrate gleich aussehen.
import { Math } from './math.js';

// Kritisch gedämpfte Feder: zieht o[k] ohne Überschwingen zum Ziel, v[k] ist die Geschwindigkeit.
// Anders als eine einfache Annäherung läuft sie auch weich an.
export function spring(o, v, k, target, w, dt) {
  const x = o[k] - target, j = (v[k] || 0) + w * x, e = Math.exp(-w * dt);
  o[k] = target + (x + j * dt) * e;
  v[k] = ((v[k] || 0) - w * j * dt) * e;
}

// Verfolgt ein Ziel, das sich im letzten Bild von `from` nach `to` bewegt hat.
// Der Abstand hängt nur vom Tempo ab, nicht von der Dauer einzelner Bilder.
export function chase(value, from, to, rate, dt) {
  if (dt <= 0) return value;
  const lag = (to - from) / (dt * rate);
  return to - lag + (value - from + lag) * Math.exp(-rate * dt);
}

export const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
