// Replay: spielt die aufgezeichneten Eingaben eines Laufs (Run.record) im Spiel noch einmal ab. Weil die Physik bei gleichen
// Eingaben immer gleich rechnet, ist das derselbe Lauf, Schritt für Schritt. Hier: Eingaben je Schritt und die Bedienleiste.
import { STEP, cue, rulesOf } from './run.js';

const RATES = [0.25, 0.5, 1, 2];

// run: { level, clock, tape }. Ergibt die Aufzeichnung mit der Physik nicht genau ihre Zeit, ist sie nicht mehr abspielbar
export const playable = run => !!run && rulesOf(run) !== null;

export class Film {
  constructor(run, who) {
    this.run = run; this.who = who;
    this.old = rulesOf(run) === true;   // Lauf nach den alten Regeln für blaue Flächen
    this.total = 0;   // Schritte bis ins Ziel, mit dem Anlauf vor der Lichtschranke
    for (const _ of cue(run.tape)) this.total++;
    this.rate = 1; this.hold = false; this.want = null;   // want: dorthin spulen
    this.pad = { mx: 0, my: 0, ax: 0, ay: 0.6, held: false };   // Eingaben, wie input.js sie liefert
    this.rewind();
  }
  rewind() { this.feed = cue(this.run.tape); }
  get speed() { return this.hold ? 0 : this.rate; }
  // Eingaben für den nächsten Physikschritt
  next() { return Object.assign(this.pad, this.feed.next().value); }
}

// Leiste am unteren Rand. on: { hold(), seek(Schritt), close() }
export function buildFilmBar(root, { fmt, hold, seek, close }) {
  const $ = q => root.querySelector(q), track = $('input'), play = $('#filmPlay'), rate = $('#filmRate');
  let film = null;
  const jump = s => film && seek(Math.max(0, Math.min(film.total - 1, (film.want ?? +track.value) + s / STEP)));
  const faster = d => { film.rate = RATES[Math.max(0, Math.min(RATES.length - 1, RATES.indexOf(film.rate) + d))]; };
  play.addEventListener('click', hold);
  $('#filmBack').addEventListener('click', () => jump(-3));
  $('#filmFwd').addEventListener('click', () => jump(3));
  rate.addEventListener('click', () => { film.rate = RATES[(RATES.indexOf(film.rate) + 1) % RATES.length]; });
  track.addEventListener('input', () => seek(+track.value));
  $('#filmClose').addEventListener('click', close);
  return {
    show(f, level) {
      film = f; root.hidden = !f;
      if (!f) return;
      $('b').textContent = `Replay: ${f.who}, ${level.name}, ${fmt(f.run.clock * STEP)}`;
      track.max = f.total;
      play.focus({ preventScroll: true });
    },
    // step: Schritt, der gerade zu sehen ist; done: im Ziel
    update(step, done) {
      if (film.want === null) track.value = done ? film.total : step;
      const text = done ? 'Nochmal' : film.hold ? 'Weiter' : 'Anhalten', r = `Tempo ${`${film.rate}`.replace('.', ',')}×`;
      if (play.textContent !== text) play.textContent = text;
      if (rate.textContent !== r) rate.textContent = r;
    },
    // Tasten, solange ein Replay läuft. Knöpfe behalten Leertaste und Eingabe
    key(code) {
      if (code === 'Escape') close();
      else if (code === 'KeyP' || code === 'KeyK' || (code === 'Space' && !(document.activeElement instanceof HTMLButtonElement))) hold();
      else if (code === 'ArrowLeft') jump(-3);
      else if (code === 'ArrowRight') jump(3);
      else if (code === 'ArrowUp') faster(1);
      else if (code === 'ArrowDown') faster(-1);
      else return false;
      return true;
    },
  };
}
