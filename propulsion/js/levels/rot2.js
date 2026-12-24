// Rot 2: wieder ein offenes Viertel ohne vorgegebenen Weg. Neu sind zwei Kräne, einer dreht sich über einer Baugrube,
// einer fährt längs durch die Schlucht. Ihre Lasten sind Dächer, die sich bewegen, und nie der einzige Weg
import { kraene } from '../mech/baustelle.js';

export default {
  id: 'rot2', cat: 'rot', name: 'Großbaustelle', info: 'Mitten durchs Viertel, und über der Baugrube drehen sich Kräne',
  // Klarer Morgen
  sky: { low: 0xffe6bf, rim: 0xe3eef2, mid: 0x86c1ea, top: 0x2f78cc, disc: 0xffffff, glow: 0x40301a, sun: [0.55, 0.3, -0.78], fog: 0xe2e8e6,
    hemi: [0xdcefff, 0xd9c3a2, 2.1], light: [0xfff0d8, 2.8], cloud: 0xffffff, city: [0xf1ead9, 0xdcc3a3, 0xa9c3cf], night: 0 },
  thumb: { s: 112, x: -2, y: 21 },
  goal: { s: 356, x: 0, y: 20 },
  clear: [-40, 40],
  build(tools) {
    const { roof, pad, wall, plate, mech } = tools, decks = [];
    // Blaue Fläche an einer Hauswand oder frei stehend. wirft: -1 nach links, 1 nach rechts, x = Hauswand
    const blau = (x, top, s0, s1, h, wirft) => plate(x + wirft * 0.4, top, s0, s1, h, -wirft);
    // Freie Scheibe, beide Seiten zum Laufen, Farbe je Seite: 0 rot, 1 blau
    const scheibe = (x, top, s0, s1, h, links, rechts) => {
      wall(x, top, s0, s1, h);
      if (links) blau(x - 0.3, top, s0, s1, h, -1);
      if (rechts) blau(x + 0.3, top, s0, s1, h, 1);
    };
    // Decke im Rohbau, läuft sich wie ein Dach
    const decke = (...a) => decks.push(Object.assign(roof(...a), { hidden: true }));
    roof(0, 12, 1.5, 28, 20);
    // Häuser vor der Grube
    roof(17, 10, 36, 60, 14);
    roof(-17, 15, 38, 58, 13);
    roof(1, 27, 54, 78, 10);
    blau(-4, 26, 55, 70, 18, -1); blau(6, 26, 63, 78, 18, 1);
    roof(-30, 11, 54, 82, 13);
    roof(30, 15, 56, 80, 12);
    pad(-14, 7, 70, 82, 11);
    roof(16, 7, 78, 98, 13);
    roof(-6, 12, 92, 110, 12);
    roof(-28, 16, 94, 114, 12);
    roof(28, 11, 104, 122, 12);
    // Baugrube: Karussell in der Mitte, Rohbauten und Scheiben ringsum
    decke(-22, 12, 128, 150, 12);
    scheibe(-9, 25, 122, 140, 19, 1, 1);
    scheibe(32, 25, 128, 146, 19, 1, 0);
    decke(-3, 9, 162, 180, 11);
    scheibe(-27, 27, 158, 176, 19, 0, 1);
    decke(23, 13, 172, 194, 13);
    // Häuser dahinter
    roof(-17, 14, 184, 206, 13);
    roof(4, 25, 190, 214, 9);
    blau(-0.5, 24, 198, 213, 18, -1); blau(8.5, 24, 191, 206, 18, 1);
    pad(-14, 7, 212, 224, 12);
    roof(20, 9, 204, 228, 14);
    roof(-29, 18, 212, 234, 12);
    roof(1, 12, 224, 242, 12);
    // Schlucht: Lasten in der Mitte, Scheiben daneben
    scheibe(-18, 27, 242, 260, 19, 0, 1);
    scheibe(20, 26, 240, 258, 19, 1, 1);
    scheibe(-13, 28, 272, 290, 19, 1, 1);
    scheibe(16, 28, 266, 284, 19, 1, 0);
    // Letzte Häuser
    roof(24, 11, 294, 314, 15);
    roof(-23, 13, 295, 318, 15);
    roof(1, 16, 302, 318, 12);
    pad(-11, 8, 322, 332, 11);
    roof(13, 8, 324, 340, 12);
    mech(kraene(tools, [
      { way: 'karussell', x: 14, s: 143, r: 14, T: 9, at: 6, n: 3, top: 11, last: 'container' },
      { way: 'bahn', x: 0, s0: 254, s1: 284, T: 10, at: 13, n: 2, dx: 9, up: 13, top: 12, last: 'container' },
    ], { decks }));
  },
  hints: [],   // die Kampagne erklärt nichts
};
