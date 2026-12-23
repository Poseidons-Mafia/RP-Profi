// Schanzentisch: verschneite Schanzen weit links und rechts. Unten an der Lippe entscheidet der Absprung.
// Orange Bahnen sind breit und sicher, schwarze sind schmal, steiler und werfen über die nächste Schanze hinweg.
import { bahn, rampen } from '../mech/rampen.js';

export default {
  id: 'rampen', cat: 'rampen', name: 'Schanzen', info: 'In der Spur bleiben und genau an der Lippe abheben',
  // Wintermorgen: eisblauer Dunst, davor leuchtet der orange Lack
  sky: { low: 0xe9eefc, rim: 0xd3dcf6, mid: 0x7f9fdc, top: 0x2f4f9c, disc: 0xffffff, glow: 0x2c2838, sun: [0.36, 0.3, -0.88], fog: 0xc9d6f0,
    hemi: [0xe2ecff, 0xa9b4d4, 2.1], light: [0xfff1dc, 2.5], cloud: 0xf4f7ff, city: [0xe8edf8, 0xb9c4de, 0x8fa3c8], night: 0 },
  goal: { x: 0, y: 0 },   // s und y ergeben sich aus der letzten Schanze
  pitch: 0.6,
  thumb: { s: 404, x: 5, y: 46 },
  build({ add, roof, plate, mech }) {
    const top = 118, list = [], put = o => { const r = bahn(o); list.push(o); return r; };
    // Nächste Bahn: gap hinter der Lippe von r, fall tiefer als sie
    const next = (r, gap, fall, l, x0, x1, o) => put({ s0: r.s1 + gap, s1: r.s1 + gap + l, x0, x1, y: r.y1 - fall, w: 13, ...o });
    roof(0, top, 1.5, 11, 12);
    const fast = { fast: true, w: 8, steep: 0.74, lip: 0.4 };
    const a = put({ s0: 11, s1: 57, x0: 0, x1: 0, y: top, w: 14, entry: 0.6 });
    // Erste Wahl: links orange, rechts weiter weg schwarz. Mit ihrem Tempo reicht es über die nächste Bahn hinweg
    const b = next(a, 44, 5, 50, -14, -18);
    next(a, 58, 6, 44, 19, 13, fast);
    const c = next(b, 44, 5, 50, 15, 5);
    // Schlucht: kein Dach, nur blaue Flächen links und rechts
    [18, -13, 13].forEach((x, i) => plate(x, c.y1 + 15 - i * 4, c.s1 + 30 + i * 30, c.s1 + 54 + i * 30, 26));
    // Zweite Wahl: gleich links hinüber oder rechts draußen auf die schwarze
    const d = next(c, 126, 11, 54, -13, -6, { w: 16 });
    next(c, 138, 11, 44, 19, 15, fast);
    // Zum Schluss die große Schanze in den Ring
    const e = next(d, 47, 5, 54, 12, 2, { steep: 0.62, lip: 0.4 });
    mech(rampen(list, add));
    this.goal.s = e.s1 + 62; this.goal.x = 0; this.goal.y = e.y1 - 2;
  },
  hints: [
    { s: -9, t: ['Umschalt halten: Du rutschst die Schanze hinunter und wirst immer schneller', 'Rutschen halten: Du saust die Schanze hinunter und wirst immer schneller'] },
    { s: 20, t: ['In der weißen Spur bleiben, genau an der roten Kante springen'] },
    { s: 60, t: ['Links orange: sicher. Rechts schwarz: steiler und schneller'] },
    { s: 130, t: ['In der Luft lenken deine Schüsse: links schießen trägt nach rechts'] },
    { s: 226, t: ['Gleich kein Dach mehr: auf die blauen Flächen schießen'] },
    { s: 345, t: ['Wieder die Wahl: links sicher, rechts schnell'] },
    { s: 440, t: [''] },   // freie Sicht auf die letzte Schanze und den Ring
  ],
};
