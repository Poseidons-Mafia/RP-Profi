// Blau 1: Eis. Erst ein kurzes, breites Stück mitten auf einem Dach, dann eine Biegung mit Bande, zum Schluss trägt es die Strecke
import { eis } from '../mech/eis.js';

export default {
  id: 'blau1', cat: 'blau', name: 'Glatteis', info: 'Das Tempo bleibt, die Richtung kommt aus der Hand',
  // Klarer Wintertag
  sky: { low: 0xf2f6ff, rim: 0xd9e8fb, mid: 0x74a9e6, top: 0x2c62b8, disc: 0xffffff, glow: 0x2a2c38, sun: [-0.3, 0.36, -0.88], fog: 0xd3e2f5,
    hemi: [0xdfeaff, 0xb4bfd8, 2], light: [0xfff4e4, 2.4], cloud: 0xffffff, city: [0xe6ecf7, 0xb7c6e2, 0x93add4], night: 0 },
  thumb: { s: 128, x: -20, y: 6 },
  goal: { s: 372, x: -18, y: 8 },
  build(tools) {
    const { roof, prop, plate, mech } = tools;
    roof(0, 0, 1.5, 32, 16);
    prop(-6.6, 0, 10, 2, 1.8, 3);
    roof(0, 0, 62, 84, 22);              // schließt an das erste Eis an
    prop(9.4, 0, 72, 2, 2.2, 3);
    plate(14, 8, 86, 106, 16);           // wirft nach links
    roof(-22, 0, 98, 122, 22);
    prop(-31.4, 0, 106, 2, 2.4, 3);
    plate(25, 9, 208, 226, 16);          // nach der Biegung zurück nach links
    // Schlucht: links, rechts, dann wartet das letzte Eis
    plate(-29, 9, 258, 276, 18);
    plate(6, 9, 278, 296, 18);
    mech(eis(tools, {
      ice: [
        [-11, 11, 39, 62, 0],
        [-33, -14, 130, 158, 0], [-33, 23, 158, 178, 0], [4, 23, 178, 206, 0],   // scharfe Biegung nach rechts
        [-19, -1, 222, 256, 0],
        [-28, -10, 300, 344, 0],
      ],
      banden: [[-33, 160, -10, 178]],    // fängt, wer zu spät nach links schießt
    }));
  },
  hints: [],   // die Kampagne erklärt nichts
};
