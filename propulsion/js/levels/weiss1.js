// Weiß 1: breite, flache Dächer in weiten Bögen. Jedes Dach ist mit einem Sprung und einem Schuss zu erreichen.
// Schneller ist, wer ein Dach am Außenrand auslässt und schräg über die Lücke abkürzt
export default {
  id: 'weiss1', cat: 'weiss', name: 'Morgenrunde', info: 'Weite Bögen über breite Dächer', sky: 'morgen',
  thumb: { s: 60, x: 2, y: 6 },
  goal: { s: 330, x: 6, y: 8 },
  build({ roof, prop }) {
    roof(0, 0, 1.5, 32, 16);
    prop(-6.6, 0, 10, 2, 1.8, 3);
    roof(0, 0, 38, 62, 16);            // geht noch ohne Schuss
    prop(6.6, 0, 44, 2, 2.2, 3);
    roof(18, 0, 71, 94, 18);
    prop(25.4, 0, 78, 2, 2, 3);
    roof(40, 0, 103, 126, 18);         // Außenrand rechts
    prop(47.4, 0, 110, 2, 2.4, 3);
    roof(19, 0, 136, 160, 18);
    roof(-3, 0, 170, 194, 18);
    prop(-10.4, 0, 178, 2, 2, 3);
    roof(-25, 0, 203, 226, 18);        // Außenrand links
    prop(-32.4, 0, 210, 2, 2.4, 3);
    roof(-5, 0, 236, 262, 18);
    roof(6, 0, 277, 304, 20);          // Anlauf zum Ring
    prop(14.4, 0, 283, 2, 1.8, 3);
  },
  hints: [],   // die Kampagne erklärt nichts
};
