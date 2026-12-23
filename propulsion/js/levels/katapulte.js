// Wurfweite: Jedes Katapult wirft auf ein nahes, breites Dach zur Seite. Wer genau im Abwurf schießt, lässt eine Station aus.
import { katapulte } from '../mech/katapulte.js';

export default {
  id: 'katapulte', cat: 'katapulte', name: 'Wurfweite', info: 'Links zielen, rechts landen: Katapulte über die Stadt',
  // Sandsturm am Horizont: Ocker und Lehm, davor leuchten die Maschinen
  sky: { low: 0xffe9b8, rim: 0xf6cd8c, mid: 0xcf9256, top: 0x6f4a3a, disc: 0xfffbe6, glow: 0x5c3a10, sun: [-0.34, 0.24, -0.91], fog: 0xeec48c,
    hemi: [0xffefd2, 0xc99a6c, 2], light: [0xfff0cc, 2.5], cloud: 0xf3d3a2, city: [0xf0d6ac, 0xd5a273, 0xb78a6a], night: 0 },
  goal: { s: 450, x: 0, y: 20 }, thumb: { s: 15, x: -2, y: 1.6 },
  build({ add, roof, prop, beam, plate, mech }) {
    const { katapult } = mech(katapulte({ add }));
    // Eins und zwei: rechts, links. Weit nach vorn links geworfen, lässt man das rechte Dach aus
    roof(0, 0, 1.5, 34, 14);
    katapult(0, 0, 25);
    roof(21, 0, 44, 76, 18);
    katapult(15, 0, 67);
    // Hier wird gelaufen: unter der Tafel durch, dann der Doppelwurf quer hinüber, von Teller zu Teller
    roof(-12, 1, 78, 124, 18);
    prop(-17, 1, 88, 3, 1.8, 3);
    beam(-12, 1, 96, 18, 1.1, 1.1);
    katapult(-6, 1, 115);
    roof(17, 1, 132, 154, 16);
    katapult(15, 1, 141, 8, 8);
    roof(-12, 0, 162, 200, 18);
    // Kein Katapult: Die Leuchtflächen tragen hinüber
    plate(-18, 13, 204, 220, 14, -1);
    plate(12, 13, 225, 241, 14, 1);
    plate(-3, 13, 248, 264, 14, -1);
    roof(21, 0, 277, 306, 18);
    katapult(15, 0, 297);
    // Sicher nach links, oder weit geradeaus bis zum letzten Dach
    roof(-12, 1, 316, 346, 18);
    katapult(-6, 1, 337);
    roof(14, 3, 345, 390, 18);
    prop(19, 3, 360, 3, 1.8, 3);
    // Der große Wurf in den Ring
    katapult(8, 3, 381);
  },
  hints: [
    { s: -9, t: ['Lauf aufs Katapult. Es wirft dich weg von deinem Arm: Ziel nach links hinten'] },
    { s: 34, t: ['Beim nächsten nach rechts hinten zielen'] },
    { s: 78, t: ['Schieß genau beim Abwurf: Das gibt viel mehr Weite'] },
    { s: 117, t: ['Doppelwurf: rechts drüben steht gleich das nächste'] },
    { s: 162, t: ['Jetzt ohne Katapult: Schieß auf die blauen Flächen, das kostet nichts'] },
    { s: 277, t: ['Arm nach unten wirft steil, Arm flach nach hinten wirft weit'] },
    { s: 346, t: ['Letzter Wurf: flach nach hinten zielen und im Abwurf schießen'] },
    { s: 390, t: [''] },
  ],
};
