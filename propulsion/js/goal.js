// Ziel: ein Ring in der Luft. Es zählt die ganze Ebene davor, in jeder Höhe und Breite,
// deshalb kann niemand am Ziel vorbeifliegen. Danach zieht der Ring die Figur in seine Mitte.
import { Math } from './math.js';
export const RING = 3.4;   // Radius
export const CATCH = 3;           // so weit vor dem Ring greift er zu

// s: Ort der Figur auf der Strecke
export const reached = (goal, s) => s >= goal.s - CATCH;

// Flug in die Ringmitte (Weltkoordinaten): beginnt mit dem Tempo der Figur und kommt sanft an
export function pullIn(ring, pos, vel) {
  const from = { ...pos }, v = { ...vel }, to = { x: ring.x, y: ring.y - 0.9, z: ring.z };
  const dist = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
  const dur = Math.min(0.75, 0.4 + dist * 0.02);
  return {
    dur,
    at(t) {
      const u = Math.min(1, t / dur), a = u * u * (3 - 2 * u), b = u * (1 - u) ** 2 * dur, p = {};
      for (const k of ['x', 'y', 'z']) p[k] = from[k] + (to[k] - from[k]) * a + v[k] * b;
      return p;
    },
  };
}
