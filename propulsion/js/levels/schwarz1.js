// Schwarz 1: offenes Viertel mit großen Höhenunterschieden. Alles aus der Kampagne kommt zusammen
import { eis } from '../mech/eis.js';
import { kraene } from '../mech/baustelle.js';
import { rampen } from '../mech/rampen.js';

export default {
  id: 'schwarz1', cat: 'schwarz', name: 'Hochhausschlucht', info: 'Oben, unten, mittendurch',
  // Gewitterlicht: Schiefergrau oben, heller Streifen am Horizont
  sky: { low: 0xfff3d6, rim: 0xd3dcdc, mid: 0x70889a, top: 0x2b3d50, disc: 0xfffbea, glow: 0x3a3424, sun: [0.3, 0.24, -0.92], fog: 0xc9d3d5,
    hemi: [0xd2e0ea, 0xc2ae98, 2], light: [0xfff1d6, 2.9], cloud: 0x9fb0bb, city: [0xd5d8d4, 0xb3a79c, 0x7f97a3], night: 0 },
  thumb: { s: 104, x: 0, y: 32 },
  goal: { s: 450, x: 0, y: 24 },
  clear: [-42, 42],
  build(tools) {
    const { roof, pad, wall, plate, add, mech } = tools;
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
    // Block A: drei Etagen
    roof(14, 6, 36, 56, 12);
    roof(-14, 17, 36, 54, 11);
    roof(0, 31, 52, 72, 8);
    blau(-4, 30, 56, 71, 19, -1); blau(4, 30, 53, 67, 19, 1);
    roof(27, 12, 50, 70, 11);
    roof(-28, 8, 56, 80, 12);
    pad(-14, 6, 66, 78, 10);
    pad(14, 8, 66, 78, 10);
    roof(-11, 7, 88, 105, 10);
    roof(15, 18, 84, 104, 11);
    roof(-28, 20, 88, 108, 11);
    roof(29, 8, 86, 109, 12);
    roof(2, 32, 88, 106, 8);
    blau(-2, 31, 91, 105, 19, -1); blau(6, 31, 89, 103, 19, 1);
    // Schlucht: Scheiben an beiden Seiten, die Mitte gehört dem Kran
    scheibe(-20, 23, 114, 132, 19, 0, 1);
    scheibe(19, 22, 118, 136, 19, 1, 0);
    scheibe(-29, 29, 134, 152, 19, 0, 1);
    scheibe(-15, 20, 150, 168, 19, 1, 1);
    scheibe(20, 20, 154, 171, 19, 1, 0);
    // Block B
    roof(-14, 8, 177, 193, 10);
    roof(19, 17, 181, 198, 12);
    roof(2, 25, 182, 204, 9);
    blau(-2.5, 24, 187, 203, 18, -1); blau(6.5, 24, 183, 198, 18, 1);
    roof(-31, 19, 188, 212, 10);
    roof(21, 21, 206, 224, 12);
    pad(9, 8, 207, 219, 11);
    roof(-4, 13, 234, 250, 9);
    pad(8, 8, 231, 243, 8);
    roof(-22, 20, 230, 250, 11);
    roof(-24, 8, 260, 282, 13);
    roof(21, 8, 276, 296, 13);
    // Zweite Schlucht: nur Scheiben, mal hoch, mal tief
    scheibe(-19, 25, 296, 314, 19, 0, 1);
    scheibe(3, 22, 304, 322, 19, 1, 1);
    scheibe(25, 27, 308, 326, 19, 1, 0);
    scheibe(-9, 24, 322, 340, 19, 1, 1);
    scheibe(-21, 21, 326, 344, 19, 0, 1);
    scheibe(23, 24, 336, 354, 19, 1, 0);
    scheibe(1, 28, 343, 361, 19, 1, 1);
    // Block C: enge Türme
    roof(-12, 8, 370, 388, 11);
    pad(37, 10, 326, 344, 11);   // fängt auf, wer zu weit nach rechts fliegt
    roof(14, 15, 368, 386, 11);
    roof(-28, 19, 372, 392, 10);
    roof(29, 9, 374, 394, 11);
    roof(1, 28, 386, 406, 8);
    blau(-3, 27, 390, 405, 19, -1); blau(5, 27, 387, 402, 19, 1);
    roof(17, 9, 404, 419, 10);
    roof(-15, 15, 400, 418, 11);
    pad(1, 8, 412, 422, 10);
    roof(-9, 18, 426, 439, 10);
    pad(23, 8, 425, 435, 8);
    roof(13, 11, 428, 439, 10);
    // Eis, eine Rampe, ein Kran
    // Das Eis zuerst: Sein Schnee legt sich auf alles, was vorher da ist, und gehört nicht auf Rampe und Kran
    mech(eis(tools, { ice: [[-24, -10, 200, 222, 10], [-6, 8, 268, 288, 16]] }));
    mech(rampen([{ s0: 224, s1: 262, x0: 21, y: 21, w: 12, steep: 0.45, lip: 0.3, entry: 0.7 }], add));
    // Lasten fahren mitten in der Schlucht nach vorn und hoch oben rechts zurück
    mech(kraene(tools, [{ way: 'bahn', x: 0, s0: 123, s1: 167, T: 13, at: 7, n: 2, dx: 9, up: 13, top: 14, last: 'container' }]));
  },
  hints: [],   // die Kampagne erklärt nichts
};
