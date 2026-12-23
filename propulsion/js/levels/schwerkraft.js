// Seitenlage: durch violette Felder an die linke Wand, an die rechte und zurück, quer durch eine Schlucht aus Hochhäusern
import { seite } from '../mech/seite.js';

const W = 10, Y = 8;   // Abstand der Wände von der Mitte, Höhe der Wandmitte
const L = -1, R = 1, U = 0;

export default {
  id: 'schwerkraft', cat: 'schwerkraft', name: 'Seitenlage', info: 'Durch Violett an die Wand, und dort weiter',
  // Heller, gelbgrüner Morgen: Davor fällt Violett sofort auf
  sky: { low: 0xfff0b8, rim: 0xf6e2a6, mid: 0x9cc7a4, top: 0x3d7f7a, disc: 0xffffff, glow: 0x4a3a10, sun: [-0.36, 0.2, -0.91], fog: 0xeee3b4,
    hemi: [0xe6f5e2, 0xd6dfc0, 2.2], light: [0xfff4d4, 2.2], cloud: 0xfffbe6, city: [0xf4e6c6, 0xe6bd84, 0xb9cba2], night: 0 },
  goal: { s: 416, x: 0, y: 11 },
  thumb: { s: 60, x: -W, y: 5 },
  build(tools) {
    const { roof, prop, mech } = tools, m = seite(tools, W, Y, [
      { s: 26, to: L },
      { s: 110, to: R },
      { s: 146, to: L, x: 7, w: 6, y0: 10.5, y1: 17.5 },   // freiwillig: sicher hinüber zur langen linken Bahn
      { s: 204, to: U },
      { s: 234, to: L },
      { s: 282, to: R },
      { s: 370, to: U },
    ]), { track, glow } = m;
    roof(0, 0, 1.5, 36, 14);
    track(L, -3, 11, 22, 68);
    prop(-W + 1.5, -3, 48, 3, 5, 1);   // unten versperrt: über die obere Hälfte weiter
    // Nach oben: Schüsse nach unten tragen die Wand hinauf, der blaue Sims darunter gibt einen dazu
    glow(L, 2, 14, 76, 87, 4);
    track(L, 6, 21, 92, 122, 1);
    track(R, 3, 18, 112, 154);
    // Gewagt: rechts bleiben, über die lange Lücke mit Blau. Sicher: durch das kleine Feld nach links
    glow(R, 8, 24, 162, 178, 4);
    track(R, 14, 28, 184, 216);
    track(L, 4, 20, 152, 216);
    roof(0, 4, 208, 244, W * 2);
    track(L, 1, 14, 236, 258);
    track(L, 7, 21, 262, 292);
    track(R, 8, 21, 286, 314);
    // Nach unten: von der Wand weg lenken, zu ihr hin schießen
    glow(R, 4, 20, 322, 340, 4);
    track(R, 3, 18, 346, 382, 1);
    roof(0, 4, 376, 404, W * 2);
    mech(m);
  },
  hints: [
    { s: 6, t: ['Violett zieht dich in Pfeilrichtung an die Wand: Lauf einfach weiter'] },
    { s: 30, t: ['An der Wand läufst du nach links hinauf und nach rechts hinab'] },
    { s: 56, t: ['Spring, schieß nach links zur Wand und ins Blau: Das hält dich oben'] },
    { s: 118, t: ['Oben durch das kleine Feld geht es ohne Lücke weiter, geradeaus mit Schüssen ins Blau'] },
    { s: 194, t: ['Pfeile nach unten: zurück auf den Boden'] },
    { s: 292, t: ['Spring und schieß zur Wand, hier also nach rechts'] },
  ],
};
