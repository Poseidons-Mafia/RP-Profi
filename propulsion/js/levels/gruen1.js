// Grün 1: Leuchtflächen. Erst eine breite am Boden, dann je eine an der Wand, zum Schluss trägt eine kurze Schlucht allein
export default {
  id: 'gruen1', cat: 'gruen', name: 'Blaulicht', info: 'Blaue Flächen werfen dich weiter', sky: 'abend',
  thumb: { s: 92, x: -2, y: 6 },
  goal: { s: 344, x: 0, y: 9 },
  build({ roof, prop, pad, plate }) {
    roof(0, 0, 1.5, 32, 16);
    prop(-6.6, 0, 10, 2, 1.8, 3);
    pad(0, -1, 38, 54, 18);            // Boden: mitten im Weg, breit
    roof(0, 0, 62, 86, 18);
    prop(7.4, 0, 70, 2, 2.2, 3);
    plate(11, 8, 88, 106, 16);         // rechts: wirft nach links
    roof(-24, 0, 98, 124, 18);
    prop(-31.4, 0, 106, 2, 2.4, 3);
    plate(-35, 8, 126, 144, 16);       // links: wirft nach rechts
    roof(2, 0, 136, 162, 20);
    prop(10.4, 0, 144, 2, 2, 3);
    pad(12, -1, 170, 188, 18);         // Boden, zieht nach rechts
    roof(22, 0, 198, 224, 20);
    prop(30.4, 0, 206, 2, 2, 3);
    // Schlucht ohne Dach: rechts, links, rechts, darunter fängt ein breiter Boden
    plate(33, 9, 226, 244, 18);
    plate(2, 9, 244, 262, 18);
    plate(18, 9, 262, 280, 18);
    pad(4, -2, 286, 306, 22);
    roof(0, 0, 312, 330, 20);
  },
  hints: [],   // die Kampagne erklärt nichts
};
