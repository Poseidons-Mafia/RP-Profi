// Obsidian 2: ein offenes Viertel fast ohne Boden. Wände, Kranlasten und Fässer tragen, Dächer sind nur kurze Inseln dazwischen
import { kraene } from '../mech/baustelle.js';
import { faesser } from '../mech/faesser.js';

export default {
  id: 'obsidian2', cat: 'obsidian', name: 'Bodenlos', info: 'Wände, Lasten, Fässer, nur fast kein Boden',
  // Kaltes Licht nach dem Sturm: Tinte oben, Türkis am Horizont
  sky: { low: 0xc8fff0, rim: 0x86bdc4, mid: 0x3a6284, top: 0x131c38, disc: 0xf4fffb, glow: 0x123c3a, sun: [-0.36, 0.24, -0.9], fog: 0x7fb0ba,
    hemi: [0xc6e2f2, 0x86a0a4, 2.1], light: [0xeafff6, 2.8], cloud: 0x5f8496, city: [0x86a2aa, 0x5d7a8c, 0x47607a], night: 0 },
  thumb: { s: 112, x: 0, y: 20 },
  goal: { s: 480, x: 0, y: 26 },
  clear: [-42, 42],
  build(tools) {
    const { roof, pad, wall, plate, mech, course } = tools;
    // Blaue Fläche an einer Hauswand. wirft: -1 nach links, 1 nach rechts, x = Hauswand
    const blau = (x, top, s0, s1, h, wirft) => plate(x + wirft * 0.4, top, s0, s1, h, -wirft);
    // Freie Scheibe, beide Seiten zum Laufen, Farbe je Seite: 0 rot, 1 blau
    const scheibe = (x, top, s0, s1, h, links, rechts) => {
      wall(x, top, s0, s1, h);
      if (links) blau(x - 0.3, top, s0, s1, h, -1);
      if (rechts) blau(x + 0.3, top, s0, s1, h, 1);
    };
    // In jedem Abschnitt kommt die tiefste Insel zuerst, daran hängt die Absturzgrenze
    roof(0, 14, 1.5, 26, 16);
    // Wände statt Straßen
    roof(0, 6, 70, 84, 5);
    scheibe(-9, 19, 36, 46, 9, 1, 1);
    scheibe(12, 18, 40, 50, 9, 1, 1);
    scheibe(-24, 18, 50, 60, 9, 0, 1);
    scheibe(27, 19, 58, 68, 9, 1, 0);
    scheibe(-13, 20, 72, 82, 9, 1, 1);
    scheibe(13, 20, 78, 88, 9, 1, 1);
    roof(-24, 12, 92, 106, 5);
    roof(24, 9, 94, 108, 5);
    // Drehkran, seine Lasten sind hier der meiste Boden
    scheibe(-11, 20, 112, 122, 9, 1, 1);
    scheibe(-26, 21, 128, 138, 9, 0, 1);
    scheibe(-9, 22, 150, 160, 9, 1, 1);
    scheibe(27, 21, 162, 172, 9, 1, 0);
    roof(-22, 10, 172, 186, 5);
    roof(6, 16, 182, 196, 5);
    // Fässer über dem Abgrund
    scheibe(-14, 21, 202, 212, 9, 1, 1);
    scheibe(22, 21, 206, 216, 9, 1, 1);
    scheibe(-26, 22, 224, 234, 9, 0, 1);
    scheibe(14, 22, 232, 242, 9, 1, 1);
    scheibe(-11, 23, 246, 256, 9, 1, 1);
    roof(0, 9, 266, 280, 5);
    roof(24, 14, 262, 276, 5);
    roof(-25, 13, 272, 286, 5);
    // Laufkatzen
    scheibe(-14, 22, 290, 300, 9, 1, 1);
    scheibe(17, 22, 294, 304, 9, 1, 1);
    scheibe(-17, 23, 318, 328, 9, 1, 1);
    scheibe(20, 23, 324, 334, 9, 1, 1);
    roof(-2, 11, 352, 366, 5);
    roof(23, 17, 354, 368, 5);
    roof(-24, 16, 348, 362, 5);
    // Letzter Abgrund
    scheibe(-10, 24, 372, 382, 9, 1, 1);
    scheibe(12, 23, 376, 386, 9, 1, 1);
    scheibe(-25, 24, 390, 400, 9, 0, 1);
    scheibe(1, 25, 398, 408, 9, 1, 1);
    scheibe(25, 24, 400, 410, 9, 1, 0);
    scheibe(-12, 24, 418, 428, 9, 1, 1);
    scheibe(13, 24, 422, 432, 9, 1, 1);
    roof(10, 12, 444, 458, 5);
    roof(-14, 15, 441, 455, 5);
    mech(kraene(tools, [
      { way: 'karussell', x: 14, s: 136, r: 14, T: 9, at: 5, n: 3, top: 11, last: 'container' },
      { way: 'bahn', x: -4, s0: 304, s1: 336, T: 10, at: 15, n: 2, dx: 9, up: 13, top: 13, last: 'traeger' },
    ]));
    mech(faesser(course, [{ row: 5, line: u => [204 + u * 40, 4 - u * 6, 13 + u * 5] }], { raffinerie: false }));
  },
  hints: [],   // die Kampagne erklärt nichts
};
