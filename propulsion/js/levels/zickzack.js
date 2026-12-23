// Von Wand zu Wand: Wandlauf, dann gegen die blaue Wand schießen und quer über die Schlucht, dazwischen Dächer weit links und rechts
export default {
  id: 'zickzack', cat: 'speedrun', name: 'Zickzack', info: 'Von Wand zu Wand, quer durch die Stadt', sky: 'morgen',
  goal: { s: 462, x: 0, y: 10 },
  build({ roof, deck, vault, beam, wall, plate, prop }) {
    // Laufwand mit Vorderseite x. Ab blue ist sie blau und läuft bündig weiter: Hier abspringen und dagegen schießen
    const lauf = (x, top, s0, s1, blue, h = 14) => {
      const side = Math.sign(x);
      if (blue > s0) wall(x + side * 0.3, top, s0, blue, h);
      plate(x, top, blue, s1, h);
    };
    roof(0, 5, 1.5, 30, 12);
    vault(0, 5, 14, 12);
    prop(4.4, 5, 6, 2, 1.8, 2.6);
    // Breite Schlucht: links laufen, hinüber, rechts laufen, wieder zurück
    lauf(-9, 16, 34, 57, 45, 18);
    lauf(12.5, 14, 56, 80, 64, 18);
    // Dächer am Straßenrand, abwechselnd links und rechts
    roof(-11, 5, 86, 128, 14);
    prop(-14.6, 5, 108, 2, 2.4, 3);
    deck(9, 6, 132, 160, 12);
    deck(-9, 7, 166, 194, 12);
    // Aufstieg: Jede Wand hängt höher als die davor
    lauf(10, 19, 199, 229, 211, 19);
    lauf(-10, 22, 233, 263, 245, 19);
    roof(10, 10, 270, 304, 13);
    prop(14.8, 10, 288, 2, 2.4, 3);
    // Tiefer Fall auf die andere Seite, abrollen, unter der Tafel durch
    roof(-8, 0, 312, 358, 14);
    beam(-8, 0, 342, 14);
    // Schlussspurt: kurze blaue Wände, rechts, links, rechts, links
    lauf(8, 17, 362, 380, 362, 19);
    lauf(-8, 17, 384, 402, 384, 19);
    lauf(8, 17, 406, 424, 406, 19);
    lauf(-8, 17, 428, 446, 428, 19);
  },
  hints: [
    { s: 3, t: ['Links an die Wand springen. Im Blauen nach links schießen: Es wirft dich nach rechts'] },
    { s: 60, t: ['Jetzt rechts: im Blauen abspringen und nach rechts schießen'] },
    { s: 90, t: ['Das nächste Dach liegt weit rechts: abspringen und nach links schießen'] },
    { s: 134, t: ['Und zurück: nach rechts schießen'] },
    { s: 176, t: ['Aufstieg: Wand für Wand höher, schräg nach unten gegen das Blau schießen'] },
    { s: 276, t: ['Tiefer Fall nach links: Umschalt halten rollt ab', 'Tiefer Fall nach links: Rutschen halten rollt ab'] },
    { s: 345, t: ['Schlussspurt: rechts, links, rechts, links, immer gegen das Blau'] },
    { s: 386, t: [''] },
  ],
};
