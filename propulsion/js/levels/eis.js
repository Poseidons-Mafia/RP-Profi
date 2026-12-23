// Blitzeis: Das Tempo bleibt, die Richtung kommt aus der Hand. Ein flacher Schuss quer bringt einen ins Gleiten,
// einer dagegen fängt es wieder. Banden führen sicher herum. Die schnelle Linie sieht man: violettes Blitzeis dicht an den Innenkanten
import { eis } from '../mech/eis.js';

export default {
  id: 'eis', rev: 2, cat: 'eis', name: 'Blitzeis', info: 'Vor der Biegung quer schießen, dann gleiten lassen',
  // Klarer Wintermorgen: tiefe Sonne, kaltes Blau, Dunst über verschneiten Dächern
  sky: { low: 0xffe2cc, rim: 0xe9e6f4, mid: 0x8fb0e4, top: 0x3f6cb8, disc: 0xffffff, glow: 0x4a3420, sun: [0.16, 0.17, -0.97], fog: 0xdfe6f4,
    hemi: [0xdbe8ff, 0xb9bdd6, 1.9], light: [0xfff0dc, 2.3], cloud: 0xffffff, city: [0xe9edf6, 0xc9c3d6, 0xa3b4d2], night: 0.12 },
  goal: { s: 470, x: 14, y: 4 },
  thumb: { s: 24, x: 5.6, y: 0.02 },
  build(tools) {
    const { plate, mech } = tools;
    mech(eis(tools, {
      ice: [
        // Ein Band aus Eis mit zwei Biegungen: rechts, dann scharf links
        [-11, 11, 1.5, 46, 0], [-11, 28, 46, 64, 0], [4, 28, 64, 98, 0], [-24, 28, 98, 117, 0], [-24, -2, 117, 164, 0],
        // Rechts der Steg, links das breite Dach
        [-5.4, -2, 164, 226, 0], [-40, -18, 174, 212, -1.5],
        [-17.4, 17.4, 226, 360, -3],
        [2.6, 6, 360, 424, -3], [-27, -2, 372, 412, -5],
        [-6, 28, 424, 454, -6],
      ],
      dry: [[-4, 4, 1.5, 9], [-24, -5.4, 150, 156], [-27, -2, 388, 394]],
      // Die schnelle Linie: immer dicht an der Innenkante, über beide Stege und zum Schluss für alle
      blitz: [[7.2, 10.4, 20, 52], [4.6, 7.8, 70, 100], [-5.4, -2, 126, 226], [2.6, 6, 342, 424], [6.5, 19, 432, 454]],
      banden: [
        [-11, 37, 4, 64], [28, 58, 28, 80],
        [-24, 104, -24, 140],
        [-40, 188, -28, 210],
        // Bobbahn: vier Knicke. Wer über eine Ecke springt, kommt über den Schnee dahinter wieder in die Bahn
        [17, 232, -3, 254], [-17, 254, 3, 282], [-3, 254, 17, 282, 1],
        [3, 282, -17, 310, -1], [17, 282, -3, 310], [-17, 310, 3, 338], [-3, 310, 17, 338, 1],
        // Außen herum: So fällt auch nach einem falschen Sprung niemand aus der Bahn
        [17, 232, 17, 338], [17, 338, 7.5, 357], [-17, 254, -17, 340],
      ],
      posts: [[-4, 21, 0.8, 'mann'], [4.5, 33, 0.8, 'mann'], [15, 82, 1.1, 'schlot'], [-3, 108, 1, 'kristall'],
        [-10, 136, 0.8, 'mann'], [-29, 196, 0.9, 'schlot'], [-21, 379, 0.8, 'mann'], [21.5, 440, 0.9, 'kristall'], [25, 447, 0.9, 'kristall']],
    }));
    // Blau an den drei Stellen, an denen es quer hinübergeht
    plate(32, 9, 96, 118, 11);
    plate(-43, 7, 188, 208, 12);
    plate(-31, 4, 402, 424, 12);
  },
  hints: [
    { s: -9, t: ['Punkt im gelben Feld: Schuss hebt dich ab. Außerhalb: Schuss schiebt dich'] },
    { s: 14, t: ['Biegung nach rechts: nach links schießen und hinübergleiten'] },
    { s: 48, t: ['Gegenschuss stoppt das Gleiten. Violettes Eis macht schnell'] },
    { s: 74, t: ['Scharfe Biegung nach links: früh nach rechts schießen'] },
    { s: 126, t: ['Links ist es breit, rechts der violette Steg ist schneller'] },
    { s: 160, t: ['Kies gibt Halt: Hier lenken die Füße'] },
    { s: 182, t: ['Weiter nach rechts: links in die blaue Fläche schießen'] },
    { s: 224, t: ['Bobbahn: Banden lenken dich um. Springen kürzt die Ecken ab'] },
    { s: 342, t: ['Breites Dach links oder violetter Steg rechts'] },
    { s: 394, t: ['Zurück nach rechts: nach links schießen und springen'] },
    { s: 424, t: ['Volle Fahrt: über die Kante in den Ring'] },
  ],
};
