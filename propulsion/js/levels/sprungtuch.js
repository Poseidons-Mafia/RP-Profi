// Markisenmarkt: Tücher weit links und rechts, von jedem quer hinüber zum nächsten.
import { sprungtuch } from '../mech/sprungtuch.js';

export default {
  id: 'sprungtuch', cat: 'tuecher', name: 'Sprungtuch', info: 'Hoch in die Luft, quer hinüber zum nächsten Tuch',
  // Klarer Morgen nach dem Regen: hellgrüner Horizont, Jade, tiefes Petrol
  sky: { low: 0xf3f7c0, rim: 0xd6f0b8, mid: 0x62bfa0, top: 0x176a68, disc: 0xfffbe0, glow: 0x3a4210, sun: [0.42, 0.34, -0.84], fog: 0xd2ebc6,
    hemi: [0xdff7e4, 0xb8c890, 2.1], light: [0xfff6d0, 2.7], cloud: 0xf8ffe8, city: [0xeaf0d0, 0xa8cfa4, 0x74ae9f], night: 0 },
  goal: { x: 0, y: 14 },   // s ergibt sich aus den Ecken
  build({ add, boxes, course, mech, roof, plate, prop }) {
    const t = mech(sprungtuch({ add, boxes, course }));
    // Leuchtfläche unter einer Markise, ragt bis 11 über die Höhe y
    const stall = (x, y, s0, s1, h) => t.markise(plate(x, y + 11, s0, s1, h));
    // Trittsteine: rechts, links, rechts. Alles liegt hoch, damit kein Haus zwischen die Tücher ragt
    roof(0, 26, 1.5, 14, 12);
    prop(-4.6, 26, 2, 2, 1.8, 3);
    t.tuch(9, 23, 18, 34);
    t.tuch(-13, 23, 41, 61, 13);
    t.tuch(13, 22, 69, 91, 13);
    // Markisengasse: Nach dem tiefen Fall trägt kein Tuch mehr. Nur die Leuchtflächen links und rechts,
    // abwechselnd bis zur Ecke
    t.tuch(-8, 15, 98, 122, 16);
    for (let i = 0; i < 4; i++) stall(i % 2 ? 10 : -10, 15, 124 + i * 18, 138 + i * 18, 17);
    // Ecke: das schräge Tuch wirft einen nach rechts
    const a = t.corner({ s: 204, dir: 1, y: 26, h: 22, half: 11, to: s => ({ s: s + 20, x: -12, y: 15 }) });
    t.tuch(-12, 15, a + 9, a + 31, 16);
    // Wandtücher: hineinschießen, sie federn quer zurück
    t.wand({ x: 11, y: 22, h: 20, s0: a + 35, s1: a + 65, to: { s: a + 82, x: -14, y: 15 } });
    t.tuch(-14, 15, a + 70, a + 94, 16);
    t.tuch(15, 15, a + 105, a + 129, 18);
    t.wand({ x: -10, y: 22, h: 20, s0: a + 132, s1: a + 164, to: { s: a + 182, x: 14, y: 3 } });
    // Höhepunkt: das Wandtuch wirft tief hinab, von dort hoch hinaus in den Ring
    t.tuch(14, 3, a + 168, a + 198, 18);
    stall(25, 3, a + 178, a + 208, 12);
    this.goal.s = a + 225; this.goal.x = -10; this.goal.y = 16;
    this.hints = [
      { s: -9, t: ['Spring ins Tuch rechts: Es federt dich hoch'] },
      { s: 19, t: ['In der Luft nach rechts schießen: Der Rückstoß trägt dich nach links zum nächsten Tuch'] },
      { s: 43, t: ['Und zurück: Jedes Tuch lädt deinen Schuss'] },
      { s: 92, t: ['Hier trägt kein Tuch: Schieß links und rechts auf die blauen Flächen, das kostet nichts'] },
      { s: 176, t: ['Flieg ins schräge Tuch: Es wirft dich um die Ecke'] },
      { s: a + 4, t: ['Schieß dich ins Tuch an der Wand: Es federt dich zurück'] },
      { s: a + 74, t: ['Und jetzt andersherum'] },
      { s: a + 150, t: [''] },
    ];
  },
};
