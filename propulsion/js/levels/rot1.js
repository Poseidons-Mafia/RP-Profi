// Rot 1: ein Stadtviertel statt einer Strecke. Dächer, Hauswände, blaue Flächen und Höhen stehen so dicht, dass von überall
// mehreres erreichbar ist. Keine Bahnen, keine Weichen: Nichts zeigt, wo es langgeht. Die Schluchten halten nur Wände bereit
import { eis } from '../mech/eis.js';

export default {
  id: 'rot1', cat: 'rot', name: 'Häusermeer', info: 'Ein ganzes Viertel, den Weg erfindest du',
  // Abendlicht
  sky: { low: 0xffb370, rim: 0xfacc9e, mid: 0x5cadbf, top: 0x216b94, disc: 0xfff2c7, glow: 0x593310, sun: [-0.42, 0.2, -0.88], fog: 0xffd9b0,
    hemi: [0xbfe6ee, 0xe8a583, 2], light: [0xfff0d2, 2.6], cloud: 0xffefd9, city: [0xf1dcc0, 0xe8a987, 0x8fb9ba], night: 0 },
  thumb: { s: 30, x: 0, y: 26 },
  goal: { s: 352, x: 0, y: 19 },
  clear: [-40, 40],
  build(tools) {
    const { roof, pad, wall, plate, mech } = tools;
    // Blaue Fläche an einer Hauswand oder frei stehend. wirft: -1 nach links, 1 nach rechts, x = Hauswand
    const blau = (x, top, s0, s1, h, wirft) => plate(x + wirft * 0.4, top, s0, s1, h, -wirft);
    // Freie Scheibe, beide Seiten zum Laufen, Farbe je Seite: 0 rot, 1 blau
    const scheibe = (x, top, s0, s1, h, links, rechts) => {
      wall(x, top, s0, s1, h);
      if (links) blau(x - 0.3, top, s0, s1, h, -1);
      if (rechts) blau(x + 0.3, top, s0, s1, h, 1);
    };
    roof(0, 10, 1.5, 28, 20);
    // Erster Block
    roof(-17, 8, 36, 60, 14);
    roof(17, 13, 38, 58, 12);
    roof(0, 24, 50, 74, 9);
    blau(-4.5, 23, 58, 73, 18, -1); blau(4.5, 23, 51, 66, 18, 1);
    roof(-30, 11, 52, 80, 12);
    roof(30, 7, 52, 82, 13);
    pad(15, 4, 68, 80, 11);
    roof(12, 10, 88, 108, 14);
    roof(-30, 8, 92, 116, 13);
    roof(29, 14, 92, 112, 12);
    // Schlucht: nur Scheiben
    scheibe(-20, 20, 114, 134, 19, 0, 1);
    scheibe(-1, 22, 118, 138, 19, 1, 0);
    scheibe(20, 20, 122, 140, 19, 1, 1);
    scheibe(-11, 23, 142, 160, 19, 1, 1);
    scheibe(9, 24, 144, 162, 19, 0, 1);
    scheibe(25, 24, 142, 160, 19, 1, 0);
    // Zweiter Block, höher, mit einem vereisten Dach
    roof(-3, 7, 178, 198, 13);
    roof(-24, 14, 164, 186, 14);
    roof(24, 11, 168, 194, 15);
    roof(9.5, 26, 186, 212, 9);
    blau(5, 25, 194, 211, 18, -1); blau(14, 25, 187, 203, 18, 1);
    pad(-22, 4, 194, 206, 13);
    roof(-31, 19, 186, 212, 11);
    roof(28, 17, 202, 226, 13);
    roof(-9, 16, 208, 230, 13);
    // Zweite Schlucht
    scheibe(-22, 26, 232, 250, 19, 0, 1);
    scheibe(27, 24, 240, 258, 19, 1, 0);
    scheibe(1, 26, 250, 270, 19, 1, 1);
    scheibe(-15, 26, 270, 288, 19, 0, 1);
    scheibe(17, 26, 268, 286, 19, 1, 0);
    // Letzter Block
    roof(-14, 6, 322, 338, 12);
    roof(-25, 12, 292, 316, 15);
    roof(0, 15, 298, 318, 13);
    roof(25, 11, 292, 314, 15);
    pad(12, 8, 318, 328, 10);
    // Zwei Dächer sind vereist
    mech(eis(tools, { ice: [[-22, -8, 72, 98, 4], [5, 19, 224, 244, 10]] }));
  },
  hints: [],   // die Kampagne erklärt nichts
};
