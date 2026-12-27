// Ein Lauf ohne Grafik: Eingaben -> Physik -> Uhr. Das Spiel fährt damit im Browser, und die Prüfung der Rangliste
// (server/) spielt mit denselben Zeilen einen eingeschickten Lauf nach. Darum darf hier nichts vom Bild abhängen.
import { Math } from './math.js';
import { Player } from './player.js';
import { levels } from './level.js';
import { reached } from './goal.js';
import { started } from './spawn.js';
import { boardKey } from './save.js';
import { Recorder, fits, wallSide } from './trail.js';

export const STEP = 1 / 120;
const YAW_MAX = 4;             // rad/s, greift nur weit neben der Strecke
const MAX = 5 * 60 / STEP;     // längere Versuche kommen nicht in die Rangliste
const UNIT = 1000;             // Stick und Arm in Tausendsteln, damit die Aufzeichnung genau stimmt
const JUMP = 1, HOLD = 2, SLIDE = 4, FIRE = 8;
const N = 6;                   // Zahlen je Eintrag: Schritte seit dem letzten Eintrag, Knöpfe, Stick x y, Arm x y

export class Run {
  constructor(player) { this.player = player; this.tape = []; }

  // Neuer Versuch ab dem Ort at auf der Strecke
  reset(level, at = level.start) {
    const { player } = this, { course } = level, from = course.place(at.s, at.x);
    this.level = level;
    player.reset(from.x, at.y, from.z); player.yaw = from.yaw;
    this.where = course.locate(player.pos);
    this.yaw = this.yawFrom = course.heading(this.where.s);   // Blickrichtung, davor: im vorigen Schritt
    this.steps = this.clock = 0;   // Schritte insgesamt und seit der Lichtschranke
    this.tape = []; this.last = null; this.since = 0;
  }
  get time() { return this.clock * STEP; }

  // Ein Physikschritt. raw: { mx, my, ax, ay, jump, hold, slide, fire }; liefert 'goal', 'fall' oder null
  step(raw) {
    const { player, level } = this, r = v => Math.round(v * UNIT) || 0;
    const row = [(raw.jump ? JUMP : 0) | (raw.hold ? HOLD : 0) | (raw.slide ? SLIDE : 0) | (raw.fire ? FIRE : 0), r(raw.mx), r(raw.my), r(raw.ax), r(raw.ay)];
    this.since++;
    if (this.steps < MAX && (!this.last || row.some((v, i) => v !== this.last[i]))) { this.tape.push(this.since, ...row); this.last = row; this.since = 0; }
    this.steps++;
    const [keys, mx, my, ax, ay] = row.map((v, i) => i ? v / UNIT : v);
    // Die Blickrichtung hängt nur vom Ort auf der Strecke ab. Steuerung und Arm drehen mit ihr,
    // dadurch steht der Arm in der Kurve still im Bild, solange die Maus still steht
    this.where = level.course.locate(player.pos, this.where);
    this.yawFrom = this.yaw;
    const dy = level.course.heading(this.where.s) - this.yaw;
    this.yaw += Math.max(-YAW_MAX * STEP, Math.min(YAW_MAX * STEP, dy));
    const f = { x: -Math.sin(this.yaw), z: -Math.cos(this.yaw) };
    this.aim = { x: ax * -f.z + ay * -f.x, z: ax * f.x + ay * -f.z };   // Zielscheibe mit der Kamera drehen
    player.step(STEP, {
      x: f.x * my - f.z * mx, z: f.z * my + f.x * mx,
      jump: !!(keys & JUMP), hold: !!(keys & HOLD), slide: !!(keys & SLIDE), fire: !!(keys & FIRE), aim: this.aim,
    });
    if (started(player)) this.clock++;   // die Uhr läuft ab der Lichtschranke
    const { s } = level.course.locate(player.pos, this.where);
    return reached(level.goal, s) ? 'goal' : player.pos.y < level.kill(s) ? 'fall' : null;
  }

  // Aufzeichnung nach dem Ziel, oder null, wenn der Versuch zu lang war
  record() { return this.steps > MAX ? null : { level: boardKey(this.level), clock: this.clock, tape: [...this.tape, this.since + 1, 0, 0, 0, 0, 0] }; }
}

const find = key => levels.find(l => boardKey(l) === key);

// Spielt eine Aufzeichnung nach. Liefert die Schritte der Uhr bis ins Ziel, oder null, wenn der Lauf so nicht ins Ziel kommt.
// Der angegebenen Zeit glaubt niemand: Es zählt nur, was die Physik ergibt
// rec: Recorder, der dabei den Geist aufzeichnet
// Läufe von vor dem 2026-12-27 folgen noch den alten Regeln für blaue Flächen (Player.old). Sie zählen weiter: für gespeicherte
// Replays und für Zeiten aus einer Seite, die beim Update noch offen war
export function replay(key, tape, rec) {
  const now = play(key, tape, rec, false);
  if (now !== null) return now;
  rec?.reset();
  return play(key, tape, rec, true);
}
// Nach welchen Regeln ergibt der Lauf seine Zeit? false = heutige, true = alte, null = gar nicht mehr
export const rulesOf = run => [false, true].find(old => play(run.level, run.tape, null, old) === run.clock) ?? null;

function play(key, tape, rec, old) {
  const level = find(key);
  if (!level || !Array.isArray(tape) || !tape.length || tape.length % N || tape.length > MAX * N) return null;
  for (let i = 0; i < tape.length; i++) {
    const v = tape[i], k = i % N;
    if (!Number.isInteger(v) || (k === 0 ? v < 0 || v > MAX : k === 1 ? v < 0 || v > 15 : v < -UNIT || v > UNIT)) return null;
  }
  const run = new Run(new Player(level.boxes, e => { if (rec && e === 'shot') rec.shot = true; }, level.parts));
  run.player.old = old;
  run.reset(level);
  // Ein Eintrag gilt ab seinem Schritt bis zum nächsten, der letzte sagt nur, wie lange der vorige noch gilt
  let raw = null;
  for (let i = 0; i < tape.length; i += N) {
    const [wait, keys, mx, my, ax, ay] = tape.slice(i, i + N);
    if (!raw && wait !== 1) return null;
    for (let n = raw ? wait : 0; n > 0; n--) {
      if (run.steps >= MAX) return null;
      const end = run.step(raw);
      if (rec && started(run.player)) rec.step(run.player, wallSide(run.player), run.aim);
      if (end) return end === 'goal' ? run.clock : null;
    }
    raw = { mx: mx / UNIT, my: my / UNIT, ax: ax / UNIT, ay: ay / UNIT, jump: keys & JUMP, hold: keys & HOLD, slide: keys & SLIDE, fire: keys & FIRE };
  }
  return null;
}

// Eingaben einer geprüften Aufzeichnung, eine je Physikschritt, für die Wiedergabe im Spiel (film.js)
export function* cue(tape) {
  for (let i = 0; i + N < tape.length; i += N) {
    const [keys, mx, my, ax, ay] = tape.slice(i + 1, i + N);
    for (let n = tape[i + N]; n > 0; n--) yield { mx: mx / UNIT, my: my / UNIT, ax: ax / UNIT, ay: ay / UNIT, jump: !!(keys & JUMP), hold: !!(keys & HOLD), slide: !!(keys & SLIDE), fire: !!(keys & FIRE) };
  }
}

// Für den Server: Er zeichnet Geister beim Nachspielen auf und nimmt für alte Rekorde die Aufzeichnung aus dem Browser
export { Recorder };
export const ghostFits = (key, steps, data) => { const level = find(key); return !!level && fits(level, steps, data); };
