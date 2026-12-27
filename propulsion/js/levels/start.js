// Aufwärmen: jede Idee einmal, und von Anfang an geht es auch zur Seite
export default {
  id: 'start', cat: 'speedrun', name: 'Erste Schüsse', info: 'Schießen in alle Richtungen', sky: 'abend',
  goal: { s: 264, x: 0, y: 9 },
  build({ roof, vault, beam, prop, pad, plate }) {
    // Aufwärmen, dann der erste Schuss nach hinten: zu weit für einen normalen Sprung
    roof(0, 0, 1.5, 26, 12);
    vault(0, 0, 12, 12);
    prop(-4.6, 0, 6, 2, 1.6, 3); prop(4.4, 0, 2, 2.2, 2.2, 2.6);
    roof(0, 0, 37, 60, 12);
    beam(0, 0, 45, 12);
    prop(-4.6, 0, 39, 1.8, 1.7, 2.4);
    // Fläche links: trägt nach rechts aufs weit versetzte Dach
    plate(-7, 5, 58, 72, 12);
    roof(22, 0, 66, 92, 14);
    prop(27.4, 0, 72, 1.8, 2, 3);
    // Gegenstück rechts, zurück nach links
    plate(30, 5, 90, 104, 12);
    roof(0, 0, 98, 124, 14);
    prop(-5.4, 0, 104, 2, 1.6, 3);
    // Leuchtfläche am Boden, der Weg zieht weiter nach links
    pad(-7, -1, 130, 144, 14);
    roof(-14, 0, 150, 170, 14);
    // Zum Schluss alles zusammen: Schlucht aus Wandflächen schräg zurück zur Mitte, Boden, und dahinter schwebt das Ziel
    plate(-21, 8, 170, 188, 18);
    plate(7, 8, 186, 203, 18);
    plate(-8, 8, 201, 217, 18);
    plate(8, 8, 215, 229, 18);
    pad(0, -1, 230, 252, 20);
  },
  hints: [
    { s: -9, t: ['WASD zum Laufen. Die Maus bewegt deinen Arm', 'Links ziehen zum Laufen, rechts ziehen zum Zielen'] },
    { s: 13, t: ['Springen, hinter dich zielen, klicken: Der Rückstoß trägt dich rüber', 'Springen, rechts nach unten ziehen und loslassen: Der Rückstoß trägt dich rüber'] },
    { s: 38, t: ['Umschalt halten: unter der Tafel durchrutschen', 'Rutschen halten: unter der Tafel durch'] },
    { s: 48, t: ['Springen und nach links auf die blaue Fläche schießen: Du fliegst nach rechts'] },
    { s: 78, t: ['Jetzt andersherum: nach rechts schießen, nach links fliegen'] },
    { s: 106, t: ['Blaue Flächen gibt es auch am Boden. Jede wirkt nur einmal, und nur mit einem Schuss im Vorrat'] },
    { s: 151, t: ['Immer die nächste blaue Wand treffen: links, rechts, links, rechts'] },
    { s: 190, t: ['Rechtsklick halten: Zeitlupe, und du siehst, wohin du fliegst', 'Beim Zielen läuft die Zeit langsamer'] },
    { s: 224, t: [''] },   // freie Sicht auf den Ring
  ],
};
