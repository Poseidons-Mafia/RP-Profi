// Obsidian 1: ein offenes Viertel aus Graten. Häuserzeilen stehen quer im Weg, ihre Gassen liegen versetzt.
// Geradeaus geht es nirgends lange, und blaue Flächen gibt es nicht: Jeder Schuss kommt aus dem eigenen Vorrat
import { zeilen } from '../mech/obsidian.js';

export default {
  id: 'obsidian1', rev: 2, cat: 'obsidian', name: 'Messers Schneide', info: 'Schmale Grate, enge Gassen, kein Blau',
  // Vulkanlicht: schwarzer Rauch oben, Glut am Horizont
  sky: { low: 0xff9a5c, rim: 0xc98a86, mid: 0x5b4a66, top: 0x1c1826, disc: 0xffe9c4, glow: 0x6a2c12, sun: [0.42, 0.2, -0.88], fog: 0xb98482,
    hemi: [0xd8c8e4, 0xb98a80, 2], light: [0xffdcc0, 2.8], cloud: 0x7a6474, city: [0x8d8494, 0x6b6277, 0x51495f], night: 0 },
  thumb: { s: 40, x: 2, y: 19 },
  goal: { s: 470, x: 0, y: 26 },
  clear: [-60, 60],
  build(tools) {
    const { roof, wall, mech } = tools;
    // Ein Grat ist ein Dach mit 3 m Breite. In jedem Abschnitt kommt der tiefste zuerst, daran hängt die Absturzgrenze
    const grat = (x, top, s0, s1, w = 3) => roof(x, top, s0, s1, w);
    const scheibe = (x, top, s0, s1, h = 10) => wall(x, top, s0, s1, h);
    roof(0, 14, 1.5, 26, 16);
    // Abschnitt 1
    grat(23, 5, 71, 81);
    grat(-11, 6, 69, 79);
    grat(-18, 7, 42, 53);
    grat(-18, 10, 64, 74);
    grat(14, 11, 45, 56);
    grat(16, 13, 66, 76);
    scheibe(-18, 20, 54, 64);
    scheibe(2, 21, 57, 67);
    scheibe(21, 22, 60, 70);
    // Abschnitt 2
    grat(24, 5, 137, 147);
    grat(-32, 6, 130, 140);
    grat(23, 7, 110, 121);
    grat(-11, 8, 111, 122);
    grat(-1, 8, 132, 142);
    grat(-18, 11, 108, 119);
    grat(16, 13, 114, 125);
    grat(-9, 13, 135, 145);
    scheibe(18, 21, 120, 130);
    scheibe(-2, 22, 123, 133);
    scheibe(-21, 20, 126, 136);
    // Abschnitt 3
    grat(25, 5, 221, 231);
    grat(-1, 7, 198, 209);
    grat(-32, 8, 192, 203);
    grat(-8, 8, 219, 229);
    grat(18, 10, 216, 226);
    grat(24, 11, 194, 205);
    grat(-9, 13, 195, 206);
    grat(-16, 13, 214, 224);
    scheibe(-18, 22, 204, 214);
    scheibe(2, 20, 207, 217);
    scheibe(21, 21, 210, 220);
    // Abschnitt 4
    grat(26, 5, 305, 315);
    grat(2, 6, 300, 310);
    grat(-8, 7, 279, 290);
    grat(25, 8, 278, 289);
    grat(-33, 8, 298, 308);
    grat(-7, 10, 303, 313);
    grat(18, 11, 282, 293);
    grat(-16, 13, 276, 287);
    scheibe(18, 20, 288, 298);
    scheibe(-2, 21, 291, 301);
    scheibe(-21, 22, 294, 304);
    // Abschnitt 5
    grat(27, 5, 389, 399);
    grat(-3, 6, 387, 397);
    grat(-33, 7, 360, 371);
    grat(2, 8, 366, 377);
    grat(-13, 10, 382, 392);
    grat(-7, 11, 363, 374);
    grat(26, 13, 362, 373);
    grat(21, 13, 384, 394);
    scheibe(-18, 21, 372, 382);
    scheibe(2, 22, 375, 385);
    scheibe(21, 20, 378, 388);
    // Auslauf: Das Ziel hängt hoch, der letzte Absprung zählt
    grat(5, 7, 444, 455);
    grat(-14, 9, 446, 457);
    grat(21, 8, 448, 459);
    // Häuserzeilen quer im Weg, ihre Gassen liegen versetzt
    mech(zeilen(tools, [
      [84, 92, [-22, -7, 12, 27]],
      [168, 176, [-28, -13, 3, 20]],
      [252, 260, [-20, -4, 14, 29]],
      [336, 344, [-29, -11, 6, 22]],
      [420, 428, [-17, 1, 17, 31]],
    ], { w: 5, glow: 0xffb36b }));
  },
  hints: [],   // die Kampagne erklärt nichts
};
