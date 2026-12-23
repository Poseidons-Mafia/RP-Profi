// Kettenreaktion: Raffinerie am Hafen in der Abendglut. Jedes Fass wirft einen von sich weg, von Seite zu Seite.
import { Math } from '../math.js';
import { faesser } from '../mech/faesser.js';

export default {
  id: 'faesser', cat: 'faesser', name: 'Kettenreaktion', info: 'Nah am Fass vorbei, dann zünden',
  sky: { low: 0xffa040, rim: 0xff7240, mid: 0x9c4a62, top: 0x2e2348, disc: 0xfff0b8, glow: 0x7a3208, sun: [-0.24, 0.13, -0.96], fog: 0xd9805a,
    hemi: [0xf0c4b8, 0x8a5a58, 1.8], light: [0xffc690, 2.7], cloud: 0xd86a50, city: [0x8a6a70, 0x6a5468, 0x9a6a5c], night: 0.6 },
  goal: { s: 628, x: 0, y: 16 },
  thumb: { s: 187, x: -4, y: 4.5 },
  build({ roof, mech, course }) {
    // Links am Fass vorbei wirft nach rechts, danach umgekehrt
    roof(0, 0, 1.5, 28, 16);
    roof(17, 0, 50, 82, 16);
    // Rollendes Fass: links vorbei wirft es nach links, rechts vorbei nach rechts, dahinter ist überall Platz
    roof(-6, 1, 108, 142, 26);
    roof(-2, 2, 168, 206, 34);
    // Zwei Wege: links zündet die Kette und trägt quer über den Hafen, rechts liegen Dächer
    roof(17, 0, 232, 256, 16);
    roof(-2, 1, 290, 326, 24);
    // Hafenbecken: rechts ein Dach, schneller geht es darüber hinweg von Kran zu Kran
    roof(22, -1, 362, 396, 24);
    roof(-15, 1, 466, 516, 24);
    // Zwei Fässer auf einmal, dann die letzte Kette bis in den Ring
    roof(9, 3, 548, 578, 22);
    mech(faesser(course, [
      { s: 21, x: -4.5, y: 0 },
      { s: 75, x: 21.5, y: 0 },
      { s: 133, x: -6, y: 1, roll: [7, 4.4] },
      { s: 200, x: -14, y: 2 },
      { row: 9, line: u => [209 + u * 74, -11 + 14 * Math.sin(Math.min(1, u * 1.3) * Math.PI / 2), -1 + Math.sin(u * Math.PI) * 4] },
      { s: 199, x: 8, y: 2 },
      { s: 250, x: 21, y: 0 },
      { s: 319, x: -8, y: 1 },
      { s: 355, x: 20, y: 6, hang: 1 },
      { s: 389, x: 30, y: -1 },
      { s: 422, x: 11, y: 3, hang: 1 },
      { s: 400, x: -6, y: 2, hang: -1 },   // für den ganz direkten Weg geradeaus
      { s: 503, x: -23, y: 1 }, { s: 510, x: -23, y: 1 },
      { s: 570, x: 15, y: 3 },
      { row: 4, line: u => [578 + u * 28, 10 - u * 10, u * 4] },
    ]));
  },
  hints: [
    { s: -9, t: ['Lauf dicht am Fass vorbei und schieß es hinter dir ab: Es schleudert dich weg'] },
    { s: 46, t: ['Der helle Ring zeigt den Volltreffer. Fass rechts wirft nach links'] },
    { s: 104, t: ['Das Fass rollt: Lauf auf der Seite vorbei, auf die du nicht willst'] },
    { s: 166, t: ['Links zündet die Kette, rechts geht es über Dächer'] },
    { s: 222, t: [''] },
    { s: 288, t: ['Große Lücke: rechts aufs Dach, oder darüber hinweg von Kran zu Kran'] },
    { s: 458, t: ['Zwei auf einmal: Das zweite schiebt nach'] },
    { s: 546, t: ['Letzte Kette: rechts zünden, sie trägt bis in den Ring'] },
    { s: 585, t: [''] },
  ],
};
