// Grün 2: Wandläufe. Die erste Wand steht neben einer Lücke, die auch so zu schaffen ist, später führen nur noch Wände weiter.
// Jede Wand wird am Ende blau: abspringen und dagegen schießen
export default {
  id: 'gruen2', cat: 'gruen', name: 'Wandertag', info: 'An den Wänden entlang, quer hinüber', sky: 'daemmerung',
  thumb: { s: 222, x: 2, y: 7 },
  goal: { s: 352, x: 0, y: 9 },
  build({ roof, prop, wall, plate }) {
    // Laufwand mit Vorderseite x, ab blue bündig blau
    const lauf = (x, top, s0, blue, s1, h = 16) => {
      const side = Math.sign(x - mid);
      wall(x + side * 0.3, top, s0, blue, h);
      plate(x, top, blue, s1, h, side);
    };
    let mid = 0;
    roof(0, 0, 1.5, 32, 16);
    prop(6.6, 0, 10, 2, 1.8, 3);
    lauf(-8, 9, 30, 42, 54);
    roof(0, 0, 55, 84, 18);
    prop(7.4, 0, 66, 2, 2.2, 3);
    lauf(9, 10, 86, 102, 116);
    roof(-13, 0, 112, 146, 20);
    prop(-21.4, 0, 122, 2, 2.4, 3);
    mid = -14; lauf(-23, 10, 146, 160, 174);
    roof(1, 0, 172, 200, 22);
    prop(10.4, 0, 180, 2, 2, 3);
    // Schlucht: zwei Wände nacheinander, ohne Dach dazwischen
    mid = 2; lauf(14, 11, 202, 218, 232, 19);
    lauf(-12, 12, 234, 250, 264, 19);
    roof(8, 0, 262, 292, 24);
    mid = 8; lauf(20, 10, 294, 308, 322);
    roof(5, 0, 312, 341, 32);
  },
  hints: [],   // die Kampagne erklärt nichts
};
