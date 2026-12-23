// Abrisshaus: Ein ganzer Block wird gesprengt, während man darüber rennt. Oben Platten links und rechts,
// darunter aufgebrochene Stockwerke mit blauem Boden: Wer sich fallen lässt, spart den Umweg
import { einsturz } from '../mech/einsturz.js';

export default {
  id: 'einsturz', cat: 'einsturz', name: 'Abrisshaus', info: 'Über brechende Dächer, durch Löcher im Boden',
  // Staubiger Nachmittag: sandgelber Dunst, darüber blasses Grünblau
  sky: { low: 0xf0c48a, rim: 0xf0d8b0, mid: 0xb9c8b4, top: 0x6d9a9c, disc: 0xfff6dc, glow: 0x6a3c14, sun: [0.36, 0.2, -0.9], fog: 0xe6cfa8,
    hemi: [0xf4ecd8, 0xb98a6a, 2], light: [0xffe9c4, 2.6], cloud: 0xf6e6cc, city: [0xe3d3b6, 0xcdb79a, 0xa9b5a4], night: 0 },
  goal: { s: 421, x: 0, y: 2 },
  thumb: { s: 109, x: -14, y: 4 },
  build(tools) {
    const { pad, plate, mech } = tools;
    mech(einsturz(tools, {
      felder: [
        { x: 0, top: 0, s0: 1.5, s1: 29.5 },
        { x: 22, top: 0, s0: 54, s1: 82 },
        // Der Brocken schlägt die Mitte weg: außen herum bleiben oder hinunter in den Stock mit dem blauen Boden
        { x: -14, top: 0, s0: 104, s1: 139, haus: -7.5 },
        { x: -14, top: -6.5, s0: 111, s1: 139 },
        { x: 15, top: 0, s0: 158, s1: 179 },
        { x: 0, top: -5, s0: 190, s1: 211 },
        { x: -13, top: -5, s0: 226, s1: 250 },
        // Mürbe Mitte: bricht sofort durch
        { x: -20, top: -6, s0: 316, s1: 344, haus: -13, muerbe: (c, r) => c === 1 && r > 0 },
      ],
      stuerze: [
        { x: 30, s0: 88, top: 0, len: 42, quer: -1 },
        { x: -2, s0: 217, top: -5, len: 33 },
        { x: 0, s0: 359, top: -9, len: 46, w: 9, dick: 8, a: 0.11, a1: 0.03, sink: 0.03, fenster: true },
      ],
      brocken: [{ s: 125, x: -14, r: 5.2, feld: 2 }],
      haeuser: [
        // Teilt den Weg: rechts über das Dach, links ein langer Flug für Mutige
        { x: 0, w: 15, s0: 62, s1: 76, top: 30 },
        // Tragen die blauen Flächen der Straße
        ...[0, 1, 2, 3].map(i => ({ x: i % 2 ? 11.4 : -27.4, w: 22, s0: 254.5 + i * 15.5, s1: 268.5 + i * 15.5, top: i < 2 ? 22 : 17 })),
      ],
      kulisse: [
        { s: 60, x: -30, w: 14, h: 52, d: 12, to: 0 },
        { s: 120, x: 30, w: 15, h: 58, d: 12, to: 1 },
        { s: 176, x: -34, w: 14, h: 50, d: 12, to: -1 },
        { s: 266, x: -50, w: 14, h: 58, d: 13, to: -1 },
        { s: 296, x: 36, w: 14, h: 54, d: 12, to: 1 },
        { s: 340, x: 26, w: 14, h: 54, d: 12, to: 0 },
        { s: 392, x: -36, w: 15, h: 50, d: 12, to: -1 },
      ],
    }));
    plate(-9, 5, 31, 50, 12);
    plate(-24, 5, 139, 154, 12);
    pad(-12, -7, 145, 157, 10);
    pad(-6, -7, 167, 179, 10);
    // Straße zwischen den stürzenden Häusern: kein Boden, nur Blau links und rechts
    for (let i = 0; i < 4; i++) plate(i % 2 ? 0 : -16, 3, 255 + i * 15.5, 268 + i * 15.5, 15, i % 2 ? 1 : -1);
    pad(-20, -13, 322, 342, 12);
    plate(-31, 0, 342, 358, 12);
  },
  hints: [
    { s: -9, t: ['Jede Platte bricht kurz nach der Berührung. Bleib in Bewegung'] },
    { s: 22, t: ['Nach links auf die blaue Fläche schießen: Du fliegst nach rechts'] },
    { s: 60, t: ['Links hinüber. Der Schornstein fällt dir als Brücke hin'] },
    { s: 104, t: ['Unten geht es geradeaus weiter: Fall durch das Loch und schieß auf das Blau'] },
    { s: 194, t: ['Geradeaus über den Schornstein oder links über das breite Dach'] },
    { s: 236, t: ['Kein Boden: Schieß auf das Blau, links, rechts, links'] },
    { s: 298, t: ['Glühende Platten brechen sofort: darunter liegt der kurze Weg'] },
    { s: 340, t: ['Renn über den fallenden Turm und spring in den Ring'] },
    { s: 376, t: [''] },
  ],
};
