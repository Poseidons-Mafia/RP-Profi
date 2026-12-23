// Aufwind: Ventilatoren im Dach heben, Ventilatoren in Hauswänden blasen quer, Röhren aus Luft schieben.
// Dagegen halten oder sich tragen lassen, dazwischen lenkt der Rückstoß von Säule zu Säule.
import { wind } from '../mech/wind.js';

export default {
  id: 'aufwind', cat: 'wind', name: 'Aufwind', info: 'Seitenwind: dagegenhalten oder tragen lassen',
  // Kurz vor dem Gewitter: graugrüner Himmel, gelbes Licht am Horizont
  sky: { low: 0xffc4a8, rim: 0xe0a8c4, mid: 0x7a64a8, top: 0x33285e, disc: 0xfff0d8, glow: 0x5a2c30, sun: [0.3, 0.2, -0.93], fog: 0xb994b4,
    hemi: [0xdccaf4, 0x94708c, 1.9], light: [0xffdcc4, 2.4], cloud: 0xc89cc0, city: [0xb8a4c0, 0x8c78a4, 0x665c90], night: 0.35 },
  goal: { s: 484, x: 0, y: 56 },
  build({ roof, plate, prop, mech, add }) {
    const fans = [], gusts = [], fan = (s, x, y, r, top) => fans.push({ s, x, y, r, top });
    const tower = (s, x, top, y) => { roof(x, y, s - 8, s + 13, 18); fan(s, x, y, 6.5, top); };
    // Haus mit Ventilatoren in der Wand bei x, bläst quer über die Schlucht
    const gust = (x, s0, s1, y0, y1, reach, o) => {
      const dir = -Math.sign(x), box = Object.assign(add('house', x - dir * 6, y1 + 1.5, s0 - 1, s1 + 1, 12, y1 + 42), { hidden: true });
      gusts.push({ s0, s1, y0, y1, x, dir, reach, box, ...o });
    };
    // Gegen den Wind: Er drückt nach rechts, das nächste Dach liegt links
    roof(0, 30, 1.5, 32, 14);
    prop(-5.4, 30, 3, 2, 2, 3); prop(5.2, 30, 12, 2, 1.7, 2.6);
    gust(-28, 34, 55, 24, 44, 44, { gust: 22 }); plate(9, 41, 36, 58, 14);
    roof(-17, 28, 59, 94, 18); fan(85, -17, 28, 7, 47);
    // Mit dem Wind: oben aus der Säule in die Böe, sie trägt quer hinüber
    gust(-28, 94, 118, 34, 56, 44, { side: 22, float: 0.5 });
    // Von Säule zu Säule: außen hängt oben die Leuchtfläche, die einen auf die andere Seite wirft
    tower(125, 13, 56, 30); plate(22, 57, 127, 144, 16);
    tower(156, -12, 58, 31); plate(-21, 63, 157, 174, 16);
    roof(4, 36, 175, 218, 22);
    // Windgasse ohne Boden: Jede Böe drückt auf die Leuchtfläche gegenüber, die wirft einen zurück
    gust(13, 222, 240, 32, 52, 24); plate(-9, 52, 228, 244, 20);
    gust(-13, 246, 264, 32, 52, 24); plate(9, 52, 252, 268, 20);
    roof(-5, 34, 279, 320, 20);
    // Die Röhre (unten) hebt auf die rechte Seite. Schluss: von der Leuchtfläche rechts zur letzten Säule links, dann von links gegen den Wind zurück
    plate(23, 65, 372, 390, 16);
    tower(400, -10, 66, 40);
    gust(25, 410, 428, 42, 62, 44, { gust: 18 }); plate(-20, 68, 402, 420, 16);
    roof(6, 44, 434, 470, 20);
    mech(wind({ fans, gusts, tubes: [
      { r: 5, path: [[327, -5, 40], [344, -2, 46], [358, 10, 53], [372, 14, 56]] },
    ] }));
  },
  hints: [
    { s: -9, t: ['Der Wind drückt nach rechts: Schieß nach rechts, das hält dich links'] },
    { s: 62, t: ['Über den Ventilator nach oben, dann trägt dich der Wind hinüber'] },
    { s: 116, t: ['Von Säule zu Säule: Oben auf die Leuchtfläche schießen'] },
    { s: 188, t: ['Windgasse: Der Wind drückt dich zur Leuchtfläche, sie wirft dich zurück'] },
    { s: 288, t: ['Hinein in die Röhre: Sie wirft dich hoch über der Stadt hinaus'] },
    { s: 366, t: ['Nach rechts schießen trägt dich zur letzten Säule'] },
    { s: 404, t: ['Noch einmal gegen den Wind: Nach links schießen bringt dich nach rechts'] },
    { s: 440, t: [''] },
  ],
};
