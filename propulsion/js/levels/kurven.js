// Schleuderwände links und rechts neben einer geraden Strecke. Jede Wand macht schneller, kostet aber Weg:
// Ausfahren ist sicher, spät einsteigen, früh abspringen oder auslassen ist schneller. Die Kamera dreht nie
export default {
  id: 'kurven', rev: 2, cat: 'kurven', name: 'Kurvenrausch', info: 'Schwung holen oder abkürzen?', sky: 'daemmerung',
  goal: { s: 398, x: 0, y: 14 },
  build({ roof, prop, sling }) {
    const L = -1, R = 1, big = { r: 32, turn: 60, lead: 7 };
    roof(0, 0, 1.5, 24, 14);
    // Zum Lernen: eine Wand hinüber, eine zurück, danach Boden
    sling({ side: L, x: 11, s: 32, r: 28, turn: 58, lead: 6, top: 16, h: 21 });
    sling({ side: R, x: 14, s: 64, ...big, top: 17, h: 24 });
    roof(-7, 0, 101, 130, 16);
    prop(-6, 0, 116, 2, 2.4, 4);
    // Vier Wände im Wechsel, ihre Enden ragen über die Mitte: ausfahren, spät einsteigen oder außen herum
    sling({ side: R, x: 12, s: 139, ...big, top: 17, h: 23 });
    sling({ side: L, x: 14, s: 174, ...big, top: 19, h: 26 });
    sling({ side: R, x: 14, s: 209, ...big, top: 21, h: 28 });
    sling({ side: L, x: 14, s: 244, ...big, top: 21, h: 28 });
    roof(7, 2, 282, 308, 16);
    // Schluss: zweimal kurz rechts oder links weit ausholen
    sling({ side: R, x: 14, s: 317, r: 20, turn: 55, lead: 5, top: 20, h: 24 });
    sling({ side: L, x: 17, s: 317, r: 50, turn: 50, lead: 5, top: 22, h: 26 });
    sling({ side: R, x: 14, s: 352, r: 20, turn: 55, lead: 5, top: 22, h: 26 });
    this.hints = [
      { s: -9, t: ['Zur linken Wand springen und zu ihr hin lenken: Sie macht dich schnell und wirft dich hinüber', 'Zur linken Wand springen und zu ihr hin ziehen: Sie macht dich schnell und wirft dich hinüber'] },
      { s: 44, t: ['Im Flug zur nächsten Wand lenken, Schüsse halten dich oben'] },
      { s: 100, t: ['Lange an der Wand: mehr Tempo. Auslassen: kürzerer Weg'] },
      { s: 180, t: ['Beim Abflug ins blaue Wandende schießen: Gratisschub'] },
      { s: 282, t: ['Links weit ausholen oder rechts zweimal kurz?'] },
      { s: 340, t: [''] },
    ];
  },
};
