// Obsidian 2: ein offenes Viertel fast ohne Boden. Rote Wände, Kranlasten und Fässer tragen, Dächer sind nur kurze Inseln.
// Häuserzeilen stehen quer im Weg, hindurch geht es nur durch enge, versetzte Gassen
import { kraene } from '../mech/baustelle.js';
import { faesser } from '../mech/faesser.js';
import { zeilen } from '../mech/obsidian.js';

export default {
  id: 'obsidian2', rev: 2, cat: 'obsidian', name: 'Bodenlos', info: 'Wände, Lasten, Fässer und fast kein Boden',
  // Kaltes Licht nach dem Sturm: Tinte oben, Türkis am Horizont
  sky: { low: 0xc8fff0, rim: 0x86bdc4, mid: 0x3a6284, top: 0x131c38, disc: 0xf4fffb, glow: 0x123c3a, sun: [-0.36, 0.24, -0.9], fog: 0x7fb0ba,
    hemi: [0xc6e2f2, 0x86a0a4, 2.1], light: [0xeafff6, 2.8], cloud: 0x5f8496, city: [0x86a2aa, 0x5d7a8c, 0x47607a], night: 0 },
  thumb: { s: 106, x: 9, y: 18 },
  goal: { s: 480, x: 0, y: 26 },
  clear: [-60, 60],
  build(tools) {
    const { roof, wall, mech, course } = tools;
    // Freie rote Wand, beide Seiten zum Laufen
    const scheibe = (x, top, s0, s1, h = 10) => wall(x, top, s0, s1, h);
    // In jedem Abschnitt kommt die tiefste Insel zuerst, daran hängt die Absturzgrenze
    const insel = (x, top, s0, s1, w = 4) => roof(x, top, s0, s1, w);
    roof(0, 14, 1.5, 26, 16);
    // Wände statt Straßen
    insel(4, 6, 72, 84);
    insel(-20, 9, 70, 82);
    insel(25, 10, 68, 80);
    scheibe(-9, 19, 36, 48);
    scheibe(10, 18, 40, 52);
    scheibe(-25, 18, 50, 62);
    scheibe(24, 19, 52, 64);
    scheibe(-3, 20, 56, 68);
    // Drehkran, seine Lasten sind hier der meiste Boden
    insel(-14, 7, 168, 180);
    insel(8, 11, 164, 176);
    insel(27, 10, 170, 182);
    scheibe(-19, 20, 116, 128);
    scheibe(-6, 21, 122, 134);
    scheibe(35, 21, 124, 136);
    scheibe(-24, 21, 140, 152);
    scheibe(-7, 22, 148, 160);
    // Fässer über dem Abgrund
    insel(-5, 6, 262, 274);
    insel(18, 11, 260, 272);
    insel(-24, 10, 258, 270);
    scheibe(-15, 21, 212, 224);
    scheibe(17, 21, 210, 222);
    scheibe(29, 22, 226, 238);
    scheibe(-23, 22, 232, 244);
    scheibe(12, 22, 238, 250);
    // Laufkatzen
    insel(-3, 7, 358, 370);
    insel(20, 12, 354, 366);
    insel(-21, 11, 356, 368);
    scheibe(-15, 22, 304, 316);
    scheibe(16, 22, 308, 320);
    scheibe(-17, 23, 330, 342);
    scheibe(18, 23, 334, 346);
    // Letzter Abgrund
    insel(3, 8, 444, 456);
    insel(-17, 12, 442, 454);
    insel(20, 11, 443, 455);
    scheibe(-9, 23, 400, 412);
    scheibe(9, 22, 402, 414);
    scheibe(26, 23, 408, 420);
    scheibe(-21, 23, 414, 426);
    scheibe(1, 24, 420, 432);
    // Häuserzeilen quer im Weg, ihre Gassen liegen versetzt
    mech(zeilen(tools, [
      [96, 103, [-25, -8, 9, 28]],
      [192, 199, [-20, -3, 17, 33]],
      [284, 291, [-29, -11, 7, 23]],
      [380, 387, [-17, 2, 15, 32]],
    ], { w: 5, glow: 0xf4fff8 }));
    mech(kraene(tools, [
      { way: 'karussell', x: 14, s: 138, r: 13, T: 9, at: 5, n: 3, top: 11, last: 'container' },
      { way: 'bahn', x: -4, s0: 312, s1: 342, T: 10, at: 15, n: 2, dx: 9, up: 13, top: 13, last: 'traeger' },
    ]));
    mech(faesser(course, [{ row: 5, line: u => [212 + u * 40, 3 - u * 8, 12 + u * 5] }], { raffinerie: false }));
  },
  hints: [],   // die Kampagne erklärt nichts
};
