// Flipper-Schlucht: fast ohne Boden, per Schuss zwischen Leuchtflächen links und rechts hin und her
import { schlucht } from '../mech/schlucht.js';

const L = -1, R = 1;
export default {
  id: 'leuchtspur', cat: 'speedrun', name: 'Leuchtspur', info: 'Flipper-Schlucht: von Wand zu Wand, fast ohne Boden', sky: 'nacht',
  goal: { s: 474, x: 0, y: 10 },
  build({ roof, vault, prop, pad, plate, boxes, mech }) {
    // Flächen im Takt: Seiten der Reihe nach, erste bei s, dann alle step Meter, jede um rise höher
    const beat = (sides, { s, step, len, x, top, h, rise = 0 }) =>
      sides.forEach((k, i) => plate(k * x, top + i * rise, s + i * step, s + i * step + len, h));
    roof(0, 0, 1.5, 26, 12);
    vault(0, 0, 13, 12);
    // Gleichmäßiger Takt zum Reinkommen
    beat([L, R, L, R], { s: 31, step: 18, len: 12, x: 7, top: 8, h: 17 });
    roof(0, -5, 95, 125, 16);
    prop(-5.5, -5, 108, 2, 2, 3);
    // Weiter auseinander und steigend, oben eine breite Platte zum Fangen
    beat([R, L, R, L], { s: 130, step: 18, len: 13, x: 8.5, top: 4, h: 18, rise: 1 });
    pad(0, -4, 195, 221, 16);
    // Doppelfolge: zweimal links, einmal rechts
    beat([L, L, R, L, L], { s: 229, step: 17, len: 13, x: 7, top: 6, h: 18 });
    roof(0, -6, 310, 338, 16);
    prop(5.5, -6, 322, 2, 2, 3);
    // Boden und Wand gemischt: Winkel aus Platte und Wand, abwechselnd links und rechts
    for (const [i, k] of [L, R, L].entries()) {
      pad(k * 4.5, -6 + i, 345 + i * 23, 361 + i * 23, 12);
      plate(k * 10.7, 7 + i, 345 + i * 23, 361 + i * 23, 12.4);
    }
    // Schlussspurt durch Tore, die zum Ring hin enger werden
    for (const [i, x] of [9.5, 8.5, 7.5].entries()) for (const k of [L, R]) plate(k * x, 8 + i, 414 + i * 17, 427 + i * 17, 18);
    mech(schlucht(boxes.filter(b => b.side)));
  },
  hints: [
    { s: -9, t: ['Hier gibt es kaum Boden: Schieß in die blauen Wände, sie kosten nichts'] },
    { s: 14, t: ['Linke Wand schiebt nach rechts, rechte nach links. Immer im Wechsel'] },
    { s: 60, t: [''] },
    { s: 100, t: ['Jetzt weiter auseinander: flach schießen trägt weit, steil trägt hoch'] },
    { s: 200, t: ['Doppelt: zweimal links, einmal rechts, zweimal links'] },
    { s: 250, t: [''] },
    { s: 312, t: ['Boden hebt, Wand schiebt: beides abwechselnd nutzen'] },
    { s: 375, t: [''] },
  ],
};
