// Leveldaten. s = Strecke nach vorn (ohne Kurven Welt: z = -s), x = seitlich, top = Höhe der Oberkante.
// Neue Hindernisse: einfach eine Zeile ergänzen, Kollision und Grafik entstehen daraus.
// Neues Level: eine Datei in js/levels/ und ein weiterer Aufruf von level(), dazu ein Vorschaubild (test/thumbs.js).
// Was ein Level seiner Kategorie ausmacht, steht dort als traits (categories.js). Ein Sturz startet von vorn, darum lieber kurz halten.
import { Math } from './math.js';
import { Course } from './course.js';
import { SPAWN, spawn } from './spawn.js';
import weiss1 from './levels/weiss1.js';
import weiss2 from './levels/weiss2.js';
import gruen1 from './levels/gruen1.js';
import gruen2 from './levels/gruen2.js';
import blau1 from './levels/blau1.js';
import querfeldein from './levels/querfeldein.js';
import rot1 from './levels/rot1.js';
import rot2 from './levels/rot2.js';
import schwarz1 from './levels/schwarz1.js';
import schwarz2 from './levels/schwarz2.js';
import obsidian1 from './levels/obsidian1.js';
import obsidian2 from './levels/obsidian2.js';
import blau2 from './levels/blau2.js';
import start from './levels/start.js';
import sturzflug from './levels/sturzflug.js';
import zickzack from './levels/zickzack.js';
import kurven from './levels/kurven.js';
import leuchtspur from './levels/leuchtspur.js';
import sprungtuch from './levels/sprungtuch.js';
import zug from './levels/zug.js';
import ballons from './levels/ballons.js';
import schienen from './levels/schienen.js';
import aufwind from './levels/aufwind.js';
import rampen from './levels/rampen.js';
import eis from './levels/eis.js';
import katapulte from './levels/katapulte.js';
import faesser from './levels/faesser.js';
import einsturz from './levels/einsturz.js';
import baustelle from './levels/baustelle.js';
import schwerkraft from './levels/schwerkraft.js';

// Alle Boxen haben von Anfang an dieselben Felder, sonst rechnet die Kollision bei gemischten Teilen fünfmal so lange
const BLANK = { top: undefined, side: undefined, n: undefined, soft: undefined, floor: undefined, hoch: undefined, hidden: undefined, see: undefined, ice: undefined, x0: undefined, x1: undefined, curve: undefined, blau: undefined, face: undefined };
export const levels = [];
// Worauf man landen kann: Dächer, Türme, Leuchtplatten und alles mit floor: true. hoch: true = Haus, auf dessen Dach niemand kommt
export const isFloor = b => (b.kind === 'roof' && !b.hoch) || (b.kind === 'pad' && !b.side) || b.kind === 'tuch' || b.floor || (b.kind === 'move' && b.max.y - b.min.y > 20);

// soft: true = Box ohne Kollision. Sie sagt nur Absturzgrenze, Stadt und Autopilot, wo eine Mechanik eigenen Boden hat
// d: id (Schlüssel der Bestzeit, nicht ändern), rev (nach einem Umbau hochzählen, dann gilt die alte Zeit nicht mehr), cat (siehe categories.js), name, info, sky (Tageszeit, siehe scene.js),
//    thumb (Stelle für das Vorschaubild: s, x, y), goal (Mitte des Zielrings, dahinter darf nichts mehr stehen), hints ab Strecke s: [Tastatur, Touch], build,
//    freiwillig: pitch (Neigung der Kamera in der Luft, sonst 0.46), clear ([x0, x1]: Streifen ohne Häuser)
export function level(d) {
  const boxes = [], parts = [], course = new Course(boxes);
  // s0, s1, x, w: Lage und Breite auf der Strecke, auch hinter Kurven
  const add = (kind, x, top, s0, s1, w, h) => Object.assign(course.box(kind, x, top, s0, s1, w, h), { s0, s1, x, w, ...BLANK });
  d.build({
    roof: (x, top, s0, s1, w = 10) => add('roof', x, top, s0, s1, w, 40 + top),
    deck: (x, top, s0, s1, w = 8) => add('move', x, top, s0, s1, w, 40 + top),   // Turm mit rotem Rand
    vault: (x, base, s, w, h = 1, l = 0.5) => add('move', x, base + h, s, s + l, w, h),
    beam: (x, base, s, w, clear = 1.1, h = 3) => { add('move', x, base + clear + h, s, s + 0.5, w, h).see = true; }, // see: Kamera darf hindurch
    wall: (x, top, s0, s1, h) => add('move', x, top, s0, s1, 0.6, h),
    prop: (x, base, s, w, h, l) => add('prop', x, base + h, s, s + l, w, h),
    pad: (x, top, s0, s1, w = 8) => add('pad', x, top, s0, s1, w, 0.6),
    // Leuchtfläche an der Wand, senkrecht: side -1 = hängt links und schiebt nach rechts, 1 = umgekehrt. x = Vorderseite
    plate: (x, top, s0, s1, h = 6, side = Math.sign(x)) => {
      const { yaw } = course.place(s0), b = add('pad', x + side * 0.2, top, s0, s1, 0.4, h);
      return Object.assign(b, { side, n: { x: -side * Math.cos(yaw), z: side * Math.sin(yaw) } });
    },
    add, boxes, course,
    mech: m => { parts.push(m); return m; },   // besondere Mechanik, siehe js/mech/README.md
    sling: o => course.sling(o),   // Schleuderwand neben der Strecke, siehe course.js
    curve: o => course.curve(o),   // Wand an der Außenseite, liefert s am Bogenende; siehe course.js
  });
  // Davor schwebt immer die Spawnplattform, das erste Dach beginnt darum erst bei s = 1.5
  const base = add('spawn', 0, boxes[0].max.y + SPAWN.up, SPAWN.s0, SPAWN.s1, SPAWN.w, 0.8);
  Object.assign(base, { hidden: true, floor: true });   // gezeichnet wird sie in spawn.js
  boxes.unshift(boxes.pop()); parts.push(spawn(base.max.y));
  const start = { s: SPAWN.at, x: 0, y: base.max.y };
  for (const b of boxes) b.top ??= b.max.y;   // Höhe zu Beginn, auch wenn eine Mechanik die Box später bewegt; Laufbahnen an der Wand (seite.js) bringen ihre eigene mit
  // Blaue Flächen: blau = Nummer, unter der p.mech.blau sich Treffer merkt, face = Richtung der leuchtenden Seite
  boxes.forEach((b, i) => {
    if (b.kind === 'pad') { b.blau = i; b.face = b.side ? { x: b.n.x, y: 0, z: b.n.z } : b.wall ? { x: -b.wall, y: 0, z: 0 } : { x: 0, y: 1, z: 0 }; }
    else if (b.curve) b.blau = i;
  });
  // Absturz: deutlich unter allem, was als Nächstes kommt. So wartet in hohen Leveln niemand auf den Boden
  const floors = boxes.filter(isFloor);
  const kill = s => {
    const on = floors.filter(b => b.s1 > s - 3), near = on.filter((b, i) => !i || b.s0 < s + 40);
    return Math.min(...(near.length ? near : floors.slice(-1)).map(b => b.top)) - 9;
  };
  levels.push({ ...d, boxes, parts, course, start, kill });
  return levels.at(-1);
}

// Je eine Datei in js/levels/, in der Reihenfolge des Menüs (nach Kategorien, siehe categories.js)
level(weiss1);
level(weiss2);
level(gruen1);
level(gruen2);
level(blau1);
level(querfeldein);
level(rot1);
level(rot2);
level(schwarz1);
level(schwarz2);
level(obsidian1);
level(obsidian2);
level(start);
level(sturzflug);
level(zickzack);
level(leuchtspur);
level(kurven);
level(sprungtuch);
level(zug);
level(ballons);
level(schienen);
level(aufwind);
level(rampen);
level(blau2);
level(eis);
level(katapulte);
level(faesser);
level(einsturz);
level(baustelle);
level(schwerkraft);
