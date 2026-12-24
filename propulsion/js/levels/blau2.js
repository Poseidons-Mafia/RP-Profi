// Talfahrt, war kurz das zweite blaue Level der Kampagne und liegt jetzt in Legacy. Die ID bleibt, daran hängen die Zeiten.
// Rampen: Die erste ist breit und liegt direkt am Dach, danach geht es von Lippe zu Lippe bis in den Ring
import { bahn, rampen } from '../mech/rampen.js';

export default {
  id: 'blau2', cat: 'rampen', name: 'Talfahrt', info: 'Rutschen, an der Lippe springen, weit fliegen',
  sky: 'mittag', pitch: 0.55,
  thumb: { s: 27, x: 0, y: 63 },
  goal: { x: -2, y: 0 },   // s und y ergeben sich aus der letzten Rampe
  build({ add, roof, prop, plate, mech }) {
    const list = [], put = o => { const r = bahn(o); list.push(o); return r; };
    roof(0, 60, 1.5, 30, 16);
    prop(-6.6, 60, 10, 2, 1.8, 3);
    const a = put({ s0: 30, s1: 66, x0: 0, x1: 7, y: 60, w: 16, steep: 0.5, lip: 0.24, entry: 0.6 });
    // Landung auf einem breiten Dach, dann wirft eine blaue Wand nach rechts
    const s1 = a.s1 + 24, y1 = a.y1 - 3;
    roof(-5, y1, s1, s1 + 38, 24);
    prop(5.4, y1, s1 + 14, 2, 2.2, 3);
    plate(-20, y1 + 9, s1 + 40, s1 + 60, 18);
    const b = put({ s0: s1 + 56, s1: s1 + 102, x0: 15, x1: 8, y: y1 - 2, w: 13 });
    // Schlucht ohne Dach: rechts, links, rechts, dazwischen lenken die Schüsse
    [21, -10, 16].forEach((x, i) => plate(x, b.y1 + 15 - i * 4, b.s1 + 28 + i * 28, b.s1 + 52 + i * 28, 26));
    // Zum Schluss die steilste Rampe in den Ring
    const d = put({ s0: b.s1 + 118, s1: b.s1 + 172, x0: -11, x1: -2, y: b.y1 - 11, w: 18, steep: 0.62, lip: 0.38 });
    mech(rampen(list, add));
    this.goal.s = d.s1 + 54; this.goal.y = d.y1;
  },
  hints: [],   // die Kampagne erklärt nichts
};
