// Obsidian 1: ein offenes Viertel aus Graten. Die Dächer sind lang, aber kaum breiter als ein Schritt zur Seite.
// Bremsen muss man nirgends, treffen aber jedes Mal
export default {
  id: 'obsidian1', cat: 'obsidian', name: 'Messers Schneide', info: 'Lange Dächer, kaum breiter als du',
  // Vulkanlicht: schwarzer Rauch oben, Glut am Horizont
  sky: { low: 0xff9a5c, rim: 0xc98a86, mid: 0x5b4a66, top: 0x1c1826, disc: 0xffe9c4, glow: 0x6a2c12, sun: [0.42, 0.2, -0.88], fog: 0xb98482,
    hemi: [0xd8c8e4, 0xb98a80, 2], light: [0xffdcc0, 2.8], cloud: 0x7a6474, city: [0x8d8494, 0x6b6277, 0x51495f], night: 0 },
  thumb: { s: 96, x: 0, y: 26 },
  goal: { s: 470, x: 0, y: 26 },
  clear: [-42, 42],
  build(tools) {
    const { roof, pad, wall, plate } = tools;
    // Blaue Fläche an einer Hauswand. wirft: -1 nach links, 1 nach rechts, x = Hauswand
    const blau = (x, top, s0, s1, h, wirft) => plate(x + wirft * 0.4, top, s0, s1, h, -wirft);
    // Freie Scheibe, beide Seiten zum Laufen, Farbe je Seite: 0 rot, 1 blau
    const scheibe = (x, top, s0, s1, h, links, rechts) => {
      wall(x, top, s0, s1, h);
      if (links) blau(x - 0.3, top, s0, s1, h, -1);
      if (rechts) blau(x + 0.3, top, s0, s1, h, 1);
    };
    // Ein Grat ist ein Dach mit 3 m Breite. In jedem Block kommt der tiefste zuerst, daran hängt die Absturzgrenze
    const grat = (x, top, s0, s1, w = 3) => roof(x, top, s0, s1, w);
    roof(0, 14, 1.5, 26, 16);
    grat(11, 8, 40, 52);
    grat(-9, 15, 42, 54);
    grat(24, 15, 50, 64);
    grat(-23, 9, 52, 66);
    grat(1, 26, 62, 82, 6);
    blau(-2, 25, 64, 80, 19, -1); blau(4, 25, 64, 80, 19, 1);
    grat(-12, 8, 78, 90);
    grat(14, 13, 80, 92);
    grat(-28, 17, 84, 96);
    grat(27, 8, 86, 98);
    grat(0, 12, 100, 112);
    // Erste Schlucht
    scheibe(-18, 21, 116, 127, 10, 0, 1);
    scheibe(17, 20, 120, 131, 10, 1, 0);
    scheibe(-4, 23, 138, 149, 10, 1, 1);
    scheibe(24, 22, 146, 157, 10, 1, 0);
    scheibe(-22, 22, 152, 163, 10, 0, 1);
    scheibe(9, 21, 160, 171, 10, 1, 1);
    // Block B
    grat(-11, 7, 184, 196);
    grat(13, 13, 188, 200);
    grat(-27, 14, 190, 202);
    grat(29, 8, 192, 204);
    grat(0, 24, 200, 220, 6);
    blau(-3, 23, 202, 218, 18, -1); blau(3, 23, 202, 218, 18, 1);
    grat(-15, 15, 220, 232);
    grat(15, 7, 222, 234);
    grat(-30, 8, 224, 236);
    grat(28, 17, 226, 238);
    grat(1, 11, 242, 254);
    grat(-16, 19, 252, 264);
    grat(17, 14, 254, 266);
    // Zweite Schlucht
    scheibe(-5, 24, 276, 287, 10, 1, 1);
    scheibe(23, 22, 282, 293, 10, 1, 0);
    scheibe(-23, 23, 286, 297, 10, 0, 1);
    scheibe(8, 25, 298, 309, 10, 1, 1);
    scheibe(-14, 24, 312, 323, 10, 1, 1);
    scheibe(21, 23, 318, 329, 10, 1, 0);
    scheibe(1, 24, 330, 341, 10, 1, 1);
    // Block C, noch einmal höher
    grat(12, 9, 352, 364);
    grat(-12, 15, 354, 366);
    grat(27, 16, 360, 372);
    grat(-27, 9, 362, 374);
    grat(0, 27, 372, 392, 6);
    blau(-3, 26, 374, 390, 19, -1); blau(3, 26, 374, 390, 19, 1);
    grat(15, 12, 392, 404);
    grat(-15, 8, 394, 406);
    grat(-28, 18, 398, 410);
    grat(29, 9, 400, 412);
    grat(3, 17, 416, 428);
    grat(18, 15, 422, 434);
    grat(-17, 13, 422, 434);
    pad(3, 8, 444, 454, 5);
  },
  hints: [],   // die Kampagne erklärt nichts
};
