// Ein Slalom im Fall: Häuser ragen von links und rechts in die Schlucht, Leuchtflächen prellen zur nächsten Lücke
import { haus } from '../mech/haus.js';

export default {
  id: 'sturzflug', cat: 'speedrun', name: 'Sturzflug', info: 'Im freien Fall um die Häuser', sky: 'mittag',
  goal: { s: 374, x: 0, y: -2 },
  build({ add, mech, roof, plate }) {
    const list = [];
    // Haus quer im Weg, lässt nur eine Seite frei: to 1 = Lücke rechts von x, -1 = links davon
    const quer = (to, x, top, s0, h, wide = 24, l = 7) => {
      const x0 = to > 0 ? x - wide : x, x1 = x0 + wide;
      Object.assign(add('prop', x0 + wide / 2, top, s0, s0 + l, wide, h), { hidden: true });
      list.push({ x0, x1, top, s0, s1: s0 + l, h, to });
    };
    const bridge = (x, top, low, s0, wide, l = 7) => {
      Object.assign(add('prop', x, top, s0, s0 + l, wide, top - low), { hidden: true });
      list.push({ x0: x - wide / 2, x1: x + wide / 2, top, s0, s1: s0 + l, h: top - low, to: 0 });
    };
    roof(0, 92, 1.5, 22, 12);
    // Zwei Balkone zum Eingewöhnen, dazwischen das erste Haus
    roof(-15, 84, 30, 50, 14);
    quer(1, -3, 104, 66, 60);
    roof(9, 74, 60, 88, 16);
    // Prallschacht: kein Boden. Flächen beginnen erst hinter der Vorderkante des Hauses, sonst prellt man dagegen.
    // Jede Fläche prellt zur nächsten Lücke
    plate(17, 88, 78, 98, 22);
    quer(-1, -2.5, 104, 110, 78);
    plate(-12, 81, 114, 132, 30);
    quer(1, 2.5, 100, 140, 82);
    plate(12, 71, 144, 162, 30);
    quer(-1, 0, 95, 170, 85);
    plate(-12, 61, 174, 188, 26);
    roof(-2, 28, 182, 226, 20);
    // Brücke: nur unten durch
    bridge(-2, 76, 38, 216, 36);
    // Balkon weit draußen, dann noch einmal ohne Boden: links am Haus vorbei, rechts am nächsten
    roof(16, 17, 240, 262, 16);
    plate(25, 36, 250, 278, 30);
    quer(-1, 0, 40, 284, 60, 36);
    plate(-15, 26, 290, 308, 28);
    quer(1, 1, 32, 314, 60);
    plate(11, 14, 318, 332, 24);
    roof(0, -12, 334, 356, 22);
    mech(haus(list));
  },
  hints: [
    { s: -9, t: ['Es geht nach unten: Umschalt halten rollt beim Aufkommen ab und gibt Tempo', 'Es geht nach unten: Rutschen halten rollt ab und gibt Tempo'] },
    { s: 12, t: ['Nach rechts schießen trägt dich nach links auf den Balkon'] },
    { s: 34, t: ['Die Pfeile an den Häusern zeigen zur Lücke'] },
    { s: 70, t: ['Auf die blauen Wände schießen: Sie prellen dich zur anderen Seite, gratis'] },
    { s: 134, t: [''] },
    { s: 180, t: ['Fallen lassen und unter der Brücke durch'] },
    { s: 216, t: ['Weit nach rechts: links vom Körper schießen'] },
    { s: 256, t: ['Links am Haus vorbei, dann rechts am nächsten'] },
    { s: 296, t: [''] },   // freie Sicht auf den Ring
  ],
};
