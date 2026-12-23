// Kranballett: feste Rohbaudecken links und rechts als sicherer Weg, dazwischen Lasten an sechs Kränen als schnelle Linie
import { kraene } from '../mech/baustelle.js';

const L = -1, R = 1;
export default {
  id: 'baustelle', cat: 'baustelle', name: 'Kranballett', info: 'Auf schwebenden Lasten mitfahren und dich schleudern lassen',
  // Klarer Morgen: warmes Licht flach von rechts, blauer Himmel ohne Dunst
  sky: { low: 0xffe6bf, rim: 0xe3eef2, mid: 0x86c1ea, top: 0x2f78cc, disc: 0xffffff, glow: 0x40301a, sun: [0.55, 0.3, -0.78], fog: 0xe2e8e6,
    hemi: [0xdcefff, 0xd9c3a2, 2.1], light: [0xfff0d8, 2.8], cloud: 0xffffff, city: [0xf1ead9, 0xdcc3a3, 0xa9c3cf], night: 0 },
  goal: { s: 446, x: 0, y: 6 },
  clear: [-4, 4],   // unter den Lasten in der Mitte stehen keine Häuser
  thumb: { s: 30, x: 0, y: 5 },
  build(tools) {
    const { roof, plate, add, mech } = tools, decks = [], planes = [];
    const slab = (...a) => { const b = Object.assign(roof(...a), { hidden: true }); decks.push(b); return b; };
    // Blaue Plane am Gerüst. Sein Bohlendach hält Schüsse von weit oben ab
    const plane = (x, top, s0, s1, h) => {
      planes.push(plate(x, top, s0, s1, h));
      Object.assign(add('prop', x - Math.sign(x) * 0.7, top + 0.35, s0 - 0.4, s1 + 0.4, 3.4, 0.35), { hidden: true });
    };
    slab(0, 0, 1.5, 26, 14);
    // Zickzack aus Rohbaudecken, dazwischen Schwenkkran und Laufkatzen
    slab(L * 12, 0, 42, 64, 10);
    plane(L * 18.5, 6, 58, 74, 9);
    slab(R * 11.5, 0, 77, 99, 11);
    plane(R * 18.5, 6, 94, 110, 9);
    slab(L * 11, 0, 114, 139, 12);
    slab(R * 4, -2, 153, 174, 16);
    // Hochhaus im Rohbau: unten durchs offene Stockwerk oder mit dem Hubkran übers Dach
    slab(L * 8, -2, 192, 228, 16);
    const lid = Object.assign(add('roof', L * 8, 7, 196, 228, 16, 1.2), { hidden: true });
    // Kein Boden, nur zwei Planen links: Beide schieben nach rechts hinüber
    plane(L * 17, 5, 232, 246, 11);
    plane(L * 12, 5, 252, 267, 11);
    slab(R * 13, -3, 279, 300, 12);
    // Gegenläufiges Paar quer, außen herum wieder Decken
    slab(L * 13, -3, 316, 334, 11);
    plane(L * 19.5, 3, 330, 344, 9);
    slab(R * 13, -3, 352, 374, 11);
    slab(L * 4, -3, 397, 419, 13);
    mech(kraene(tools, [
      { way: 'schwenk', x: 20, s: 62, r: 22.5, amp: 0.66, T: 8, at: 2.6, top: -0.6, last: 'container' },
      { way: 'bahn', x: 2.4, s0: 92, s1: 142, T: 12.6, at: 5.5, n: 3, dx: 8, up: 15, top: -0.6, last: 'traeger' },
      { way: 'hub', x: 4, s: 185, vor: 5, up: 9, T: 4.6, at: 6.2, mast: [24, 188], top: -2.8, last: 'container', size: { l: 9 } },
      { way: 'quer', x: 0, s: 308, amp: 11, T: 6, at: 10.4, dir: L, top: -3.6, last: 'container', size: { w: 9, l: 7 } },
      { way: 'quer', x: 0, s: 341, amp: 11, T: 6, at: 11.8, dir: R, top: -3.6, last: 'container', size: { w: 9, l: 7 } },
      { way: 'karussell', x: -22, s: 372, r: 19, T: 9.6, at: 12.6, n: 3, top: -3.6, last: 'traeger' },
    ], { decks, lid, planes }));
  },
  hints: [
    { s: -9, t: ['Gelb-schwarze Lasten tragen dich. Fahren sie nach vorn, schleudert dich der Absprung weiter'] },
    { s: 20, t: ['Fester Boden links und rechts, kürzer geht es über den Container in der Mitte'] },
    { s: 84, t: ['Orange Pfeile zeigen, wo die Last gleich ist'] },
    { s: 146, t: ['Links durchs offene Stockwerk oder rechts mit dem Container hoch hinaus'] },
    { s: 200, t: ['Kein Boden: Schieß nach links auf die blauen Planen, das schiebt dich hinüber'] },
    { s: 278, t: ['Container fahren quer: in ihre Richtung abspringen'] },
    { s: 350, t: ['Zum Schluss dreht sich das Karussell: innen fährt es nach vorn'] },
    { s: 392, t: [''] },
  ],
};
