// Schwarz 2: offenes Viertel, neu sind Sprengfässer. Wohin sie werfen, entscheidet der eigene Platz
import { faesser } from '../mech/faesser.js';

export default {
  id: 'schwarz2', cat: 'schwarz', name: 'Pulverfass', info: 'Ein Treffer ins Fass, und du fliegst',
  // Pulverdampf im späten Licht: Pflaume oben, Gold am Horizont
  sky: { low: 0xffd08a, rim: 0xf3bfae, mid: 0x9a78b0, top: 0x46336e, disc: 0xfff4cf, glow: 0x5a3418, sun: [-0.5, 0.17, -0.85], fog: 0xe9c0bb,
    hemi: [0xdccdf2, 0xd79c8c, 2.1], light: [0xffe6c0, 2.7], cloud: 0xf6cfc4, city: [0xecd3cf, 0xc692a2, 0x9288b4], night: 0 },
  thumb: { s: 108, x: 15, y: 8 },
  goal: { s: 455, x: 0, y: 24 },
  clear: [-42, 42],
  build(tools) {
    const { roof, pad, wall, plate, mech, boxes, course } = tools;
    // Blaue Fläche an einer Hauswand oder frei stehend. wirft: -1 nach links, 1 nach rechts, x = Hauswand
    const blau = (x, top, s0, s1, h, wirft) => plate(x + wirft * 0.4, top, s0, s1, h, -wirft);
    // Freie Scheibe, beide Seiten zum Laufen, Farbe je Seite: 0 rot, 1 blau
    const scheibe = (x, top, s0, s1, h, links, rechts) => {
      wall(x, top, s0, s1, h);
      if (links) blau(x - 0.3, top, s0, s1, h, -1);
      if (rechts) blau(x + 0.3, top, s0, s1, h, 1);
    };
    // Dächer, Hauswände, Scheiben
    // In jedem Block kommt das tiefste Dach zuerst, daran hängt die Absturzgrenze
    roof(0, 14, 1.5, 26, 18);
    // Block A: die Fässer der ersten Gruppe stehen auf dem linken Dach
    roof(15, 6, 38, 53, 9);
    roof(-15, 15, 36, 50, 9);
    roof(-12, 11, 60, 80, 13);
    roof(5, 28, 58, 78, 8);
    blau(1, 27, 63, 77, 19, -1); blau(9, 27, 59, 73, 19, 1);
    roof(-30, 13, 54, 76, 11);
    roof(27, 12, 58, 76, 9);
    pad(17, 7, 70, 82, 10);
    roof(15, 11, 98, 109, 8);
    roof(-5, 19, 94, 106, 8);
    roof(-24, 7, 96, 110, 8);
    roof(29, 13, 94, 109, 10);
    // Block mit Hof: in der Mitte nur Fässer, ringsum Häuser und Scheiben
    roof(-19, 8, 128, 142, 8);
    roof(22, 18, 126, 141, 9);
    blau(17.5, 17, 129, 139, 10, -1);
    scheibe(-11, 22, 146, 160, 19, 1, 0);
    scheibe(-32, 24, 120, 138, 19, 0, 1);
    roof(-26, 22, 154, 170, 9);
    blau(-21.5, 21, 155, 169, 17, 1);
    roof(21, 12, 160, 172, 8);
    roof(0, 12, 187, 197, 8);
    roof(-17, 10, 185, 199, 8);
    roof(20, 22, 180, 197, 9);
    blau(15.5, 21, 182, 196, 18, -1);
    // Schlucht: nur Scheiben
    scheibe(-3, 24, 202, 217, 16, 1, 1);
    pad(-20, 9, 225, 236, 10);   // hier landet, wer von der Fasskette nach links geworfen wird
    scheibe(-22, 23, 209, 224, 16, 0, 1);
    scheibe(12, 21, 221, 236, 16, 1, 1);
    scheibe(-10, 22, 225, 240, 16, 1, 1);
    scheibe(-28, 25, 237, 252, 16, 0, 1);
    // Block C
    roof(-13, 9, 275, 287, 8);
    roof(12, 16, 275, 286, 8);
    roof(-30, 17, 272, 294, 11);
    roof(30, 9, 274, 296, 12);
    roof(0, 27, 288, 308, 8);
    blau(-4, 26, 292, 307, 19, -1); blau(4, 26, 289, 304, 19, 1);
    roof(14, 10, 302, 322, 13);
    roof(-16, 12, 305, 320, 10);
    roof(28, 15, 308, 326, 10);
    pad(-2, 7, 319, 327, 8);
    roof(-24, 21, 328, 344, 9);
    roof(-7, 13, 342, 354, 7);
    roof(16, 20, 336, 351, 9);
    // Letzte Schlucht, danach kommt man hoch an
    scheibe(-18, 29, 355, 370, 16, 0, 1);
    scheibe(4, 28, 361, 374, 16, 1, 0);
    scheibe(25, 24, 357, 372, 16, 1, 0);
    scheibe(-8, 25, 379, 394, 16, 1, 1);
    scheibe(13, 23, 379, 396, 16, 1, 1);
    // Letzte Häuser
    roof(-12, 12, 411, 422, 8);
    roof(12, 19, 412, 422, 8);
    roof(-28, 15, 402, 420, 10);
    pad(0, 7, 428, 437, 8);
    roof(20, 14, 432, 443, 11);
    // Sprengfässer, keines ist Pflicht
    // Fass auf dem Dach, das dort steht
    const auf = (s, x) => ({ s, x, y: Math.max(...boxes.filter(b => b.kind === 'roof' && b.s0 < s && b.s1 > s && Math.abs(b.x - x) < b.w / 2).map(b => b.max.y)) });
    mech(faesser(course, [
      // Das erste steht frei hinten auf einem Dach: vorbei, zurückschießen, weiter fliegen als sonst
      auf(74, -12),
      // Im Hof eine Kette auf Schloten: Wer sie von unten zündet, reitet sie über die Schlucht
      { row: 5, line: u => [132 + u * 36, 0, 11 + u * 7] },
      // Vom Dach aus eine steigende Kette: Sie hebt über die Häuser vor der letzten Schlucht hinweg
      auf(317, 15), { row: 3, line: u => [325 + u * 16, 9.5 - u * 6, 13 + u * 6] },
    ], { raffinerie: false }));
  },
  hints: [],   // die Kampagne erklärt nichts
};
