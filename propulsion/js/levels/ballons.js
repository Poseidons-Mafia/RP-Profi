// Ballonfest im Morgenlicht: Ballons hängen links und rechts, ihre Druckwelle wirft einen zur anderen Seite
import { Math } from '../math.js';
import { balloons } from '../mech/balloons.js';

export default {
  id: 'ballons', cat: 'ballons', name: 'Ballonfest', info: 'Ballons links und rechts abschießen, zur anderen Seite fliegen',
  sky: { low: 0xffeec2, rim: 0xffe9cf, mid: 0x9be0e0, top: 0x3fa6d6, disc: 0xfffdf0, glow: 0x4a3a18, sun: [0.3, 0.2, -0.9], fog: 0xf3efdf,
    hemi: [0xe6faff, 0xe6c8b8, 2.1], light: [0xfff2d0, 2.6], cloud: 0xffffff, city: [0xf6f1ea, 0xd3cbe6, 0xbfe0dc], night: 0 },
  goal: { s: 408, x: 0, y: 15 },
  build({ roof, wall, add, prop, vault, mech, course }) {
    roof(0, 0, 1.5, 26, 12);
    prop(-4.6, 0, 5, 2, 1.8, 2.6);
    // Zwei große Ballons: links wirft weit nach rechts, rechts weit nach links
    roof(18, 0, 50, 74, 14);
    vault(18, 0, 61, 14);
    roof(-4, 2, 106, 128, 14);
    // Gasse ohne Boden: Bündel hängen abwechselnd an Hauswänden, von Seite zu Seite
    // Die Wand steckt unsichtbar im Haus und hält die Stadt auf Abstand
    const houses = [-1, 1, -1].map((side, i) => {
      wall(side * 20 - 2, 8 + i, 138 + i * 22, 148 + i * 22, 19);
      return add('prop', side * 20 - 2, 9 + i, 137 + i * 22, 149 + i * 22, 9, 60);
    });
    roof(12, 4, 210, 234, 16);
    // Girlande: rechts zünden, sie trägt im Bogen quer hinüber nach links
    roof(-20, 5, 306, 328, 16);
    // Schluss: Pendeln von Mast zu Mast bis in den Ring
    mech(balloons(course, [
      { hot: true, s: 37, x: -9, top: 0, r: 5.5 },
      { hot: true, s: 88, x: 28, top: 1, r: 5.5 },
      ...[-1, 1, -1].map((side, i) => ({ bunch: true, s: 143 + i * 22, x: side * 11 - 2, y: 0.5 + i })),
      { row: 16, line: u => [244 + u * 58, 21 - 44 * u * u * (3 - 2 * u), 2 + Math.sin(u * Math.PI) * 3] },
      { hot: true, s: 341, x: -30, top: 5, r: 5.5 },
      { bunch: true, s: 363, x: 2, y: 5, mast: 1 },
      { hot: true, s: 384, x: -20, top: 9, r: 5.5 },
    ], houses));
  },
  hints: [
    { s: -9, t: ['Schieß den Ballon links ab: Die Druckwelle wirft dich nach rechts'] },
    { s: 52, t: ['Jetzt umgekehrt: rechts treffen, nach links fliegen'] },
    { s: 108, t: ['Links, rechts, links: Der blaue Ring zeigt, welches Bündel dran ist'] },
    { s: 212, t: ['Zünde die Girlande rechts, sie trägt dich quer hinüber'] },
    { s: 308, t: ['Endspurt von Ballon zu Ballon: links, rechts, links'] },
    { s: 366, t: [''] },
  ],
};
