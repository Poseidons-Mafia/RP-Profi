// Weiß 2: dasselbe in der Höhe. Stufen hinauf mit Schüssen nach unten, dann weite Flüge hinab.
// Schneller ist, wer oben bleibt und die Dächer im Tal überfliegt
export default {
  id: 'weiss2', cat: 'weiss', name: 'Über den Dächern', info: 'Stufen hinauf, weite Flüge hinab', sky: 'mittag',
  thumb: { s: 104, x: 2, y: 11.5 },
  goal: { s: 334, x: 8, y: 4 },
  build({ roof, prop }) {
    roof(0, 0, 1.5, 28, 16);
    prop(6.6, 0, 8, 2, 2, 3);
    roof(0, 2, 34, 58, 18);
    prop(-7.4, 2, 42, 2, 1.8, 3);
    roof(-14, 4.5, 64, 90, 20);
    prop(-22.4, 4.5, 72, 2, 2.4, 3);
    roof(2, 7.5, 96, 124, 20);           // Gipfel
    prop(10.4, 7.5, 102, 2, 2, 3);
    roof(20, 0, 138, 166, 22);         // Tal, außen
    prop(29.4, 0, 146, 2, 2.4, 3);
    roof(2, 2.5, 172, 197, 20);
    roof(-14, 5.5, 203, 229, 20);
    prop(-22.4, 5.5, 211, 2, 2, 3);
    roof(2, 8.5, 235, 262, 20);         // zweiter Gipfel, höher
    prop(-6.4, 8.5, 241, 2, 2, 3);
    roof(16, -4, 280, 308, 24);        // tiefer Fall, Anlauf zum Ring
  },
  hints: [],   // die Kampagne erklärt nichts
};
