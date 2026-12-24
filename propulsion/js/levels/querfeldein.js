// Blau 2: eine Strecke aus Dächern, Wandläufen und blauen Flächen. Neu ist nur eine einzige breite Rampe in der Mitte,
// direkt am Dach: Sie macht schnell und trägt über eine Lücke
import { bahn, rampen } from '../mech/rampen.js';

export default {
  id: 'querfeldein', cat: 'blau', name: 'Querfeldein', info: 'Dach, Wand, Rampe, Schlucht: quer durch die Stadt', sky: 'mittag',
  thumb: { s: 140, x: 14, y: 17 },
  goal: { s: 362, x: 6, y: 9 },
  build({ add, roof, prop, wall, plate, mech }) {
    // Laufwand, side: -1 links, 1 rechts, ab blue bündig blau
    const lauf = (side, x, top, s0, blue, s1, h = 18) => {
      wall(x + side * 0.3, top, s0, blue, h);
      plate(x, top, blue, s1, h, side);
    };
    roof(0, 13, 1.5, 32, 16);
    prop(-6.6, 13, 10, 2, 1.8, 3);
    roof(16, 12, 42, 66, 16);
    prop(22.6, 12, 50, 2, 2.2, 3);
    lauf(1, 26, 22, 68, 84, 98);          // rechts laufen, nach links hinüber
    roof(0, 12, 98, 122, 24);
    prop(-9.4, 12, 106, 2, 2, 3);
    plate(-14, 21, 122, 140, 18);         // wirft nach rechts
    roof(13, 11, 129, 152, 20);
    // Die Rampe schließt an das Dach an, ihre Lippe zielt auf ein breites Dach
    const r = { s0: 152, s1: 190, x0: 13, x1: 10, y: 11, w: 17, steep: 0.5, lip: 0.28, entry: 0.6 };
    const y = bahn(r).y1 - 3;
    roof(4, y, 220, 248, 22);
    prop(13.4, y, 230, 2, 2.4, 3);
    // Schlucht ohne Dach: blaue Wand rechts, dann Wandlauf links
    plate(19, y + 9, 250, 268, 18);
    lauf(-1, -19, y + 11, 270, 286, 300, 20);
    roof(10, y, 303, 340, 26);
    prop(21.4, y, 314, 2, 2, 3);
    mech(rampen([r], add));
    this.goal.y = y + 8;
  },
  hints: [],   // die Kampagne erklärt nichts
};
