// Goldrausch: abgerissene goldene Schienen weit links und rechts, Loren im Weg, eine Weiche und zum Schluss die Achterbahn.
import { rails } from '../mech/rails.js';

export default {
  id: 'schienen', cat: 'schienen', name: 'Goldrausch', info: 'Von Schiene zu Schiene, bevor sie abreißt',
  // Polarlicht: dunkles Grün, davor leuchtet das Gold der Schienen
  sky: { low: 0x9be8b4, rim: 0x4fb893, mid: 0x14566a, top: 0x06182e, disc: 0xf2fff0, glow: 0x10402c, sun: [0.34, 0.3, -0.88], fog: 0x3d8f80,
    hemi: [0xa8f0d8, 0x3f6a6c, 1.8], light: [0xe6ffe4, 1.9], cloud: 0x4fa890, city: [0x6f9c98, 0x4a7480, 0x587c74], night: 0.8 },
  goal: { s: 572, x: 14, y: 16 },
  build({ roof, plate, mech }) {
    roof(0, 18, 1.5, 32, 12);
    roof(14, 15, 206, 256, 28);
    roof(14, 11, 316, 354, 32);
    roof(14, 3, 510, 546, 14);   // unter der Schanze
    // Der große Abriss: Nur die Leuchtflächen tragen hinüber, abwechselnd links und rechts
    plate(7, 27, 60, 73, 15);
    plate(-7, 28, 80, 93, 16);
    plate(7, 28, 100, 113, 16);
    // Neben der abgerissenen Achterbahn
    plate(2, 37, 448, 468, 10, -1);
    mech(rails([
      [[14, 0, 18.35], [24, 0, 18.7], [40, 0, 20], [56, 0, 20.5]],
      // Bruchstücke, jedes weiter rechts
      [[120, -8, 16.5], [142, -11.5, 17.5], [166, -14, 20]],
      [[172, 2, 20], [186, 2, 20], [198, 2, 20.2]],
      [[204, 18, 19.7], [216, 18, 19.7], [230, 18, 19]],
      // Loren: zwei Schienen nebeneinander, auf jeder steht mal ein Zug
      [[244, 7, 15.4], [270, 7, 16.5], [310, 7, 17], [344, 7, 18]],
      [[244, 21, 15.4], [270, 21, 16.5], [310, 21, 17], [334, 21, 18], [346, 18, 18.6], [358, 14, 19.5]],
      // Weiche: links ruhig, rechts steil bergab und schneller
      [[362, 2, 14.5], [380, 1, 15.5], [404, 2, 19.5]],
      [[364, 26, 14.5], [382, 26, 10], [392, 25, 10], [402, 24, 14]],
      // Achterbahn: hinauf, oben abgerissen, drüben hinunter und über die Schanze
      [[410, 14, 15.5], [428, 14, 17], [444, 9, 25], [456, 6, 30], [464, 6, 30.5]],
      [[468, 20, 29], [482, 20, 27.5], [497, 18.5, 20], [512, 15, 11], [522, 14, 7.4], [532, 14, 7.4], [545, 14, 12.5]],
    ], { carts: [[4, 272, 284], [5, 300, 312], [4, 328, 340]], ramps: [9] }));
  },
  hints: [
    { s: -9, t: ['Lauf auf die goldene Schiene: Du gleitest von allein und lädst deinen Schuss'] },
    { s: 30, t: ['Gleich reißt sie ab: springen und rechts auf die blaue Fläche schießen, dann immer im Wechsel'] },
    { s: 78, t: [''] },
    { s: 118, t: ['Rote Lampen: abgerissen. Nach rechts springen und nach links schießen'] },
    { s: 208, t: ['Loren im Weg: vorher auf die andere Schiene wechseln'] },
    { s: 316, t: ['Weiche: links lang und ruhig, rechts steil bergab und schneller'] },
    { s: 380, t: [''] },
    { s: 412, t: ['Die Achterbahn ist oben abgerissen: nach links schießen, rechts geht es weiter'] },
    { s: 466, t: [''] },   // freie Sicht auf Talfahrt und Ring
  ],
};
