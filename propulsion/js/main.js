import * as THREE from '../lib/three.module.min.js';
import { Player, CFG } from './player.js';
import { Runner } from './runner.js';
import { buildScene } from './scene.js';
import { levels } from './level.js';
import { pullIn } from './goal.js';
import { started } from './spawn.js';
import { Run, STEP } from './run.js';
import { SAVE, keyOf, boardKey, replayKey } from './save.js';
import { Film, buildFilmBar, playable } from './film.js';
import { input, touch, initInput } from './input.js';
import { spring, chase } from './ease.js';
import { buildDial } from './dial.js';
import { contact, rayCurve } from './course.js';
import { Ghost } from './ghost.js';
import { Recorder, valid, wallSide } from './trail.js';
import { buildPicker } from './picker.js';
import { buildBoard } from './board.js';
import { buildAdmin } from './admin.js';
import { categories } from './categories.js';
import { MEDALS, GOLD, MINT, times as limits, medalFor, nextMedal, medalIcon } from './medals.js';
import { toWorld, toOwn } from './tilt.js';
import * as sound from './sound.js';

const $ = id => document.getElementById(id);
const canvas = $('view');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(3).padStart(6, '0')}`.replace('.', ',');
const LAST = 'dachlauf-level-v1';
let bests = {}, level = levels[0];
try {
  const v = JSON.parse(localStorage.getItem(SAVE));
  for (const l of levels) if (v?.[keyOf(l)] > 0) bests[l.id] = v[keyOf(l)];
  level = levels.find(l => l.id === localStorage.getItem(LAST)) ?? level;
} catch { /* ohne Speicher spielbar */ }

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('start').textContent = '3D nicht verfügbar';
  $('lead').textContent = 'Dieser Browser stellt kein WebGL bereit. Bitte Hardwarebeschleunigung einschalten oder einen anderen Browser nutzen.';
  throw e;
}
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const world = buildScene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 700);
const runner = new Runner();
world.actor.add(runner.root);
const dial = buildDial(world.scene);
const ghost = new Ghost(world.scene), rival = new Ghost(world.scene, 0x12b85c, 0x0a7a3a), rec = new Recorder();
// Schnellster aufgezeichneter Lauf je Level, bei Bedarf geladen. Der Schlüssel hängt an SAVE:
// Zählt dort die Version hoch, weil die Strecken anders sind, verschwinden auch die Geister
const ghosts = {}, ghostKey = id => `${SAVE}-geist-${keyOf(levels.find(l => l.id === id))}`;
function ghostRun(id) {
  if (!(id in ghosts)) {
    ghosts[id] = null;
    try { const v = JSON.parse(localStorage.getItem(ghostKey(id))); if (valid(v)) ghosts[id] = v; } catch { /* egal */ }
  }
  return ghosts[id];
}

// Eingaben für Replays: letzter Lauf ins Ziel, seit die Seite offen ist, und der schnellste mit Aufzeichnung in diesem Browser
const TAPE_MAX = 200_000;    // Zeichen; der Speicher im Browser ist knapp
const tapes = {}, lastTapes = {};
function tapeOf(l) {
  if (!(l.id in tapes)) {
    tapes[l.id] = null;
    try { const v = JSON.parse(localStorage.getItem(replayKey(l))); if (v?.clock > 0 && v.level === boardKey(l) && Array.isArray(v.tape)) tapes[l.id] = v; } catch { /* egal */ }
  }
  return tapes[l.id];
}
function keepTape(l, record) {
  if (!record) return;
  lastTapes[l.id] = record;
  if (tapeOf(l)?.clock <= record.clock) return;
  tapes[l.id] = record;
  const text = JSON.stringify(record);
  try { if (text.length <= TAPE_MAX) localStorage.setItem(replayKey(l), text); else localStorage.removeItem(replayKey(l)); } catch { /* voll: bleibt bis zum Neuladen */ }
}

let ratio = Math.min(devicePixelRatio, 2);
function resize() {
  renderer.setPixelRatio(ratio);
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// Spielzustand
let mode = 'menu';           // menu | play | pause | goal (Flug in den Ring)
const lasts = {};            // letzte Zeit je Level, seit die Seite offen ist
let pull = null, pullT = 0;
let film = null, skip = false;   // laufendes Replay; skip: es spult gerade, ohne Bild und Ton
const pad = () => film?.pad ?? input;   // wer die Figur steuert
let yaw = 0, slowmo = 0, focusLeft = 1, holdT = 0, trace = null, shake = 0, dist = 5.4, punch = 0, punchTo = 0, aimH = CFG.height, hintNow = '', toastT = 0, stepPhase = 0;
const muzzle = new THREE.Vector3(), back = new THREE.Vector3();
const cam = { inset: 0, aside: 0, pitch: 0.3, lean: 0, fov: 62 }, camV = {};
let armX = 0, armY = 0;
const HOLD = touch ? 0.1 : 0;  // Tippen soll am Handy keine Zeitlupe auslösen
const flow = () => film ? film.speed : CFG.time * (1 - (1 - CFG.slow) * slowmo);   // so schnell läuft das Spiel gerade
// Effekte, die eine Mechanik auslösen darf
const fx = {
  ...sound.fx,
  puff: n => world.puff(player.pos, n),
  shake: k => { if (!calm) shake = k; },
  punch: k => { if (!calm) punchTo += k; },   // weitet das Bild kurz
};
const player = new Player(level.boxes, (e, d) => {
  if (skip) { if (e === 'side') turnOver(d); return; }
  sound.play(e, d);
  for (const m of level.parts) m.on?.(e, d, fx);
  if (e === 'shot') {
    rec.shot = true;
    runner.muzzle.getWorldPosition(muzzle);
    runner.fire(); world.shot(d, muzzle);
    if (!calm) { shake = d.pad ? 0.26 : 0.16; punchTo += d.pad ? 14 : 9; }
  }
  if (e === 'fling' && !calm) punchTo += 8;
  if (e === 'side') turnOver(d);
  if (e === 'dry') { runner.sputter(); flash('dry'); }
  if (e === 'reload') { world.reload(); showCells(); const c = $('cells').children[player.cells - 1]; c.classList.remove('new'); void c.offsetWidth; c.classList.add('new'); }
  if (e === 'land') world.puff(player.pos, 5);
  if (e === 'roll' || e === 'slide') world.puff(player.pos, 8);
  if (e === 'hardland') { world.puff(player.pos, 14); shake = calm ? 0 : 0.25; }
}, level.parts);
// Schwerkraft gedreht: letzter Ort und Effekte ziehen in den neuen Raum um, der Körper dreht sich weich hinterher
function turnOver(d) { Object.assign(prev, d.feet(prev)); world.tilt(d.point, d.dir); runner.lay = d.lay; }
const run = new Run(player);   // der laufende Versuch: Schritte, Uhr, Blickrichtung, Aufzeichnung für die Rangliste
const prev = { ...player.pos }, shown = { ...player.pos };
const focus = new THREE.Vector3(), eye = new THREE.Vector3(), aimed = new THREE.Vector3();   // aimed: Kameraziel im letzten Bild

const EYE = 1.45;            // Blickhöhe der Kamera über den Füßen
// Wo die Füße in der Welt stünden, wenn der Körper an seinem Ort aufrecht wäre. Kamera und Zielring bleiben dadurch
// ruhig, wenn die Schwerkraft dreht
function upright(p) {
  const m = player.mech.side;
  if (!m?.k) return p;
  const c = toWorld(m, { x: p.x, y: p.y + CFG.height / 2, z: p.z });
  c.y -= CFG.height / 2;
  return c;
}
// Admin-Menü (?admin): Mit verstellten Werten ist der Versuch ein Testlauf und wird nirgends gewertet
let test = false;
const admin = buildAdmin($('menu'), $('hud'), () => {
  if (mode !== 'goal') test = started(player) || admin.changed;   // vor der Lichtschranke zählt nur, was jetzt eingestellt ist
  player.cells = started(player) ? Math.min(player.cells, CFG.cells) : CFG.cells;
  admin.show(test);
});
function restart(at = level.start) {
  pull = null;
  test = !film && !!admin?.changed; admin?.show(test);
  rec.reset(); ghost.reset(film ? null : ghostRun(level.id)); rival.reset(film ? null : board.rival(level));   // im Replay ist die Figur allein
  player.old = !!film?.old;
  run.reset(level, at);
  player.drawn = 0;
  Object.assign(prev, player.pos); Object.assign(shown, player.pos);
  cam.inset = camV.inset = cam.aside = camV.aside = 0;
  cam.pitch = 0.3; camV.pitch = 0; punch = punchTo = 0; focusLeft = CFG.focus; slowmo = 0; input.held = input.fire = false;
  aimH = CFG.height; settle();
  input.jump = false;
}
// Kamera und Figur sofort dorthin, wo der Lauf jetzt steht
function settle() {
  yaw = run.yaw;
  const at = upright(player.pos); focus.set(at.x, at.y + EYE, at.z); aimed.copy(focus);
  runner.reset(player.yaw);
}
// Levelauswahl: liegt über Menü oder Pause, der laufende Versuch endet erst mit der Wahl
const picker = buildPicker($('picker'), levels, {
  best: l => bests[l.id], fmt,
  onPick(l) { picker.hide(); pick(l); play(); },
  onClose: closePicker,
});
function openPicker() { $('menu').hidden = true; picker.show(level); }
function closePicker() { picker.hide(); $('menu').hidden = false; $('choose').focus(); }
// Weltrangliste, liegt genauso über dem Menü
const board = buildBoard($('board'), levels, {
  fmt, onRank: showRank, onClose: closeBoard, trail: l => ghostRun(l.id),
  onReplay(l, r, name) { return watch(l, r, name, () => { $('menu').hidden = true; board.show(l); }); },
  // Geist aus der Rangliste gewählt: gleich gegen ihn antreten. Abgewählt: Er verschwindet sofort
  onRival(l) {
    if (board.rival(l)) { board.hide(); pick(l); play(); } else if (l === level) { rival.reset(null); showBest(); }
  },
});
function closeBoard() { board.hide(); $('menu').hidden = false; $('world').focus(); }
// Replay ansehen. back: wohin es danach geht. Liefert false, wenn die Aufzeichnung nicht mehr zum Spiel passt.
// Ein Replay ändert keine Bestzeit, keine Medaille und schickt nichts an die Weltrangliste: finish() hört vorher auf
let afterFilm = null;
const bar = buildFilmBar($('film'), {
  fmt, close: endFilm,
  hold() { if (mode === 'freeze') { film.want = 0; film.hold = false; } else film.hold = !film.hold; },
  seek(n) { film.want = Math.round(n); },
});
function watch(l, record, who, back) {
  if (!playable(record)) return false;
  sound.unlock();
  board.hide();
  if (l !== level) pick(l);
  film = new Film(record, who); afterFilm = back;
  restart();
  mode = 'play'; $('menu').hidden = true;
  $('toast').className = ''; $('hint').classList.remove('on'); hintNow = '';
  document.body.classList.add('playing', 'filming');
  if (document.pointerLockElement) document.exitPointerLock();
  bar.show(film, level);
  return true;
}
function endFilm() {
  film = null; bar.show(null);
  document.body.classList.remove('filming');
  sound.servoSpeed(0);
  pick(level);
  afterFilm();
}
// Vor- und zurückspulen: rechnet den Lauf bis zum Schritt n nach. Zurück geht nur von vorn
function wind(n) {
  if (n < run.steps || mode !== 'play') { film.rewind(); restart(); mode = 'play'; }
  skip = true;
  while (run.steps < n && mode === 'play') tick();
  skip = false;
  acc = 0; Object.assign(prev, player.pos); Object.assign(shown, player.pos);
  settle();
}
function showFilms() {
  const best = tapeOf(level), last = lastTapes[level.id];
  $('filmBest').hidden = !best; $('filmLast').hidden = !last || last === best;
  if (best) $('filmBest').textContent = `Replay: schnellster Lauf ${fmt(best.clock * STEP)}`;
  if (last) $('filmLast').textContent = `Replay: letzter Lauf ${fmt(last.clock * STEP)}`;
}
function watchOwn(record, who) {
  if (!watch(level, record, who, () => $('start').focus())) $('lead').textContent = admin?.changed ? 'Mit geänderten Werten im Admin-Menü lässt sich das Replay nicht abspielen. Setz sie erst auf Standard.' : 'Dieses Replay stammt aus einer älteren Version des Spiels und lässt sich nicht mehr abspielen.';
}
function showRank(l) {
  if (l !== level) return;
  const r = board.rank(level);
  $('hudWorld').textContent = r ? `Weltweit Platz ${r.rank} von ${r.total}` : !board.name && bests[level.id] ? 'Weltrangliste: Name im Menü eintragen' : '';
}
function showBest() {
  const t = bests[level.id];
  $('hudLast').textContent = lasts[level.id] ? fmt(lasts[level.id]) : '–';
  $('hudBest').textContent = t ? fmt(t) : '–';
  // Links die beste Medaille, darunter das nächste Ziel. Ab Gold gibt es keines mehr
  const got = medalFor(level.id, t), next = nextMedal(level.id, t);
  $('hudMedal').replaceChildren(...(got < 0 ? [] : [medalIcon(got), MEDALS[got].name]));
  $('hudNext').replaceChildren(...(next ? [medalIcon(next.i, true), `${MEDALS[next.i].name} ${fmt(next.limit)}`] : []));
  $('goals').replaceChildren(...MEDALS.map((m, i) => {
    if (!limits[level.id] || (i > GOLD && got < i)) return '';   // Mint erst, wenn man es hat
    const li = document.createElement('li');
    li.append(medalIcon(i, i > got), `${m.name} ${fmt(limits[level.id][i])}`);
    return li;
  }));
  $('levelName').textContent = level.name;
  const foe = board.rival(level);
  $('hudRival').textContent = foe ? `Geist: ${foe.name} ${fmt(foe.time)}` : '';
  showRank(level); board.peek(level);
  $('info').textContent = `${categories.find(c => c.id === level.cat).name}: ${level.info}`;
}
function pick(l) {
  if (l !== level) {
    level = l;
    try { localStorage.setItem(LAST, l.id); } catch { /* egal */ }
    player.boxes = l.boxes; player.parts = l.parts; world.load(l);
    hintNow = ''; $('hint').classList.remove('on');
    $('toast').className = '';
  }
  restart(); showBest();
  mode = 'menu';
  panel('Propulsion', LEAD, 'Loslaufen');
}
const LEAD = $('lead').textContent;
// Vorrat unten in der Mitte: Das nächste Feld füllt sich, bis der Schuss geladen ist. Wackelt beim Klick ohne Schuss
function flash(cls) {
  const a = $('ammo');
  a.classList.remove(cls); void a.offsetWidth; a.classList.add(cls);
}
let cellsNow = -1;
function showCells() {
  const all = $('cells').children;
  $('cells').style.setProperty('--p', `${Math.min(100, player.charge / CFG.reload * 100)}%`);
  if (player.cells === cellsNow && all.length === CFG.cells) return;
  cellsNow = player.cells;
  if (all.length !== CFG.cells) $('cells').replaceChildren(...Array.from({ length: CFG.cells }, () => document.createElement('i')));
  [...all].forEach((c, i) => { c.classList.toggle('on', i < cellsNow); c.classList.toggle('load', i === cellsNow); if (i >= cellsNow) c.classList.remove('new'); });
  $('ammo').classList.toggle('empty', cellsNow === 0);
}
function toast(text, cls = '') {
  const t = $('toast');
  t.textContent = text; t.className = 'on ' + cls; toastT = 1.8;
}
// Neue Medaille: groß im Bild, der nächste Lauf geht dabei schon los
function award(i) {
  const text = document.createElement('span'), mint = i === MINT;
  text.textContent = mint ? 'Mint-Medaille!' : i === GOLD ? 'Gold! Level gemeistert' : MEDALS[i].name;
  toast('', `award ${MEDALS[i].id}`);
  $('toast').append(medalIcon(i), text);
  toastT = mint ? 3.4 : 2.2;
  sound.medal(i);
  if (mint) { const m = $('mint'); m.classList.remove('on'); void m.offsetWidth; m.classList.add('on'); }
}
function panel(title, lead, button) {
  $('title').textContent = title; $('lead').textContent = lead; $('start').textContent = button;
  $('again').hidden = mode !== 'pause';
  $('next').hidden = mode !== 'pause' || level === levels.at(-1);
  $('chosen').hidden = mode !== 'menu';
  showFilms();
  $('menu').hidden = false; document.body.classList.remove('playing');
}
function play() {
  sound.unlock();
  mode = 'play';
  $('menu').hidden = true;
  document.body.classList.add('playing');
  $('start').blur();
  if (!touch) {
    // Wird die Zeigersperre verweigert, bleibt Ziehen mit der Maus
    // Rohdaten ohne Mausbeschleunigung des Systems, wo der Browser es kann
    const plain = () => canvas.requestPointerLock()?.catch?.(() => {});
    try { canvas.requestPointerLock({ unadjustedMovement: true })?.catch?.(plain); } catch { /* egal */ }
  }
}
function pause() {
  if (film) { film.hold = true; return; }
  if (mode === 'goal') finish();   // im Flug in den Ring zählt der Lauf schon
  if (mode !== 'play') return;
  sound.servoSpeed(0);
  mode = 'pause';
  if (document.pointerLockElement) document.exitPointerLock();
  panel('Pause', `${level.name}, Zeit bisher ${fmt(run.time)}`, 'Weiter');
}
// Ziel erreicht: Die Uhr steht, der Ring zieht die Figur in seine Mitte, dann geht es sofort von vorn los
function enterGoal() {
  mode = 'goal';
  const { goal, course } = level;
  pull = pullIn({ ...goal, ...course.place(goal.s, goal.x) }, player.pos, player.vel); pullT = 0;
  player.path = null; player.stand(); player.state = 'air';
  $('time').textContent = fmt(run.time); $('hint').classList.remove('on'); hintNow = '';
  sound.servoSpeed(0); sound.play('goal'); world.burst(medalFor(level.id, run.time) === MINT ? MEDALS[MINT].color : undefined);
}
function finish() {
  if (film) { mode = 'freeze'; return; }   // Replay zu Ende, das letzte Bild bleibt stehen
  const { time } = run, old = bests[level.id], record = !old || time < old - 1e-6;
  lasts[level.id] = time;
  if (test) {
    showBest();
    toast(`Testlauf ${fmt(time)}${old ? `, ${fmt(Math.abs(time - old))} ${time < old ? 'schneller als die' : 'hinter der'} Bestzeit` : ''}`);
    restart(); mode = 'play';
    return;
  }
  if (record) {
    bests[level.id] = time;
    try { localStorage.setItem(SAVE, JSON.stringify(Object.fromEntries(levels.filter(l => bests[l.id]).map(l => [keyOf(l), bests[l.id]])))); } catch { /* egal */ }
  }
  // Bestzeiten von früher haben keine Aufzeichnung, dann läuft vorerst der schnellste Lauf seitdem mit
  const trail = rec.run(time), own = ghostRun(level.id);
  if (trail && (!own || time < own.time)) {
    ghosts[level.id] = trail;
    try { localStorage.setItem(ghostKey(level.id), JSON.stringify(trail)); } catch { /* egal */ }
  }
  const tape = run.record();
  board.add(tape);
  keepTape(level, tape);
  showBest();
  const medal = medalFor(level.id, time);
  if (medal > medalFor(level.id, old)) award(medal);
  else toast(!old ? 'Erste Zeit gesetzt' : record ? `Neue Bestzeit, ${fmt(old - time)} schneller` : `${fmt(time - old)} hinter der Bestzeit`, record ? 'good' : '');
  $('times').classList.remove('new', 'record'); void $('times').offsetWidth; $('times').classList.add(record ? 'record' : 'new');
  restart(); mode = 'play';
}

initInput(canvas, {
  active: () => !film && (mode === 'play' || mode === 'goal'),   // im Ziel gedrückte Tasten gelten gleich für den nächsten Lauf
  onLockLost() { if (!film) pause(); },
  onKey(code) {
    if (code === 'KeyM') { $('mute').textContent = sound.toggleMute() ? 'Ton an' : 'Ton aus'; return true; }
    if (film) return bar.key(code);
    if (!board.open && !picker.open && admin?.key(code)) return true;
    if (code === 'Escape' && board.open) { closeBoard(); return true; }
    if (code === 'Escape' && picker.open) { closePicker(); return true; }
    if (code === 'Escape' || code === 'KeyP') { pause(); return true; }
    if (code === 'KeyR' && mode === 'goal') { finish(); return true; }
    if (mode !== 'play') return false;
    if (code === 'KeyR') { restart(); return true; }
    return false;
  },
});
const SENS = 'dachlauf-tempo-v1';
try { const v = +localStorage.getItem(SENS); if (v >= 0.4 && v <= 2.5) input.sens = v; } catch { /* egal */ }
$('sens').value = input.sens;
$('sens').addEventListener('input', () => {
  input.sens = +$('sens').value;
  try { localStorage.setItem(SENS, input.sens); } catch { /* egal */ }
});
$('start').addEventListener('click', play);
$('again').addEventListener('click', () => { restart(); play(); });
$('choose').addEventListener('click', openPicker);
$('world').addEventListener('click', () => { $('menu').hidden = true; board.show(level); });
$('filmBest').addEventListener('click', () => watchOwn(tapeOf(level), 'dein schnellster Lauf'));
$('filmLast').addEventListener('click', () => watchOwn(lastTapes[level.id], 'dein letzter Lauf'));
$('next').addEventListener('click', () => { pick(levels[levels.indexOf(level) + 1]); play(); });
$('pause').addEventListener('click', pause);
$('mute').addEventListener('click', () => { $('mute').textContent = sound.toggleMute() ? 'Ton an' : 'Ton aus'; });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

function tick() {
  Object.assign(prev, player.pos);
  const end = run.step(film ? film.next() : input);
  input.jump = input.fire = false;
  if (started(player)) rec.step(player, wallSide(player), run.aim);
  if (end === 'goal') enterGoal();
  if (end === 'fall') { sound.play('fall'); toast('Abgestürzt', 'bad'); restart(); }
}

// Strecke vom Kopf zur Kamera: erste Box, die im Weg steht
function clearDistance(o, d, max) {
  let hit = max;
  for (const b of level.boxes) {
    if (b.see || b.sling || b.soft) continue;   // Schleuderwände werden durchsichtig, statt die Kamera heranzuholen
    if (b.curve) { hit = rayCurve(b, o, d, hit, 0.3)?.t ?? hit; continue; }
    let a = 0, z = max, ok = true;
    for (const k of ['x', 'y', 'z']) {
      const lo = b.min[k] - 0.2, hi = b.max[k] + 0.2;
      if (Math.abs(d[k]) < 1e-6) { if (o[k] < lo || o[k] > hi) { ok = false; break; } continue; }
      let t1 = (lo - o[k]) / d[k], t2 = (hi - o[k]) / d[k];
      if (t1 > t2) [t1, t2] = [t2, t1];
      a = Math.max(a, t1); z = Math.min(z, t2);
      if (a > z) { ok = false; break; }
    }
    if (ok && a < hit) hit = a;
  }
  return Math.max(0.7, hit);
}
const dir = new THREE.Vector3();
// Hinter der Figur läge die Kamera in der Kurve hinter der Wand. So weit muss sie zur Kurveninnenseite
// rücken, damit sie frei steht; positiv = nach rechts
const CLEAR = 1.1;
function curveInset(o, d, len) {
  let best = 0;
  const rx = Math.cos(yaw), rz = -Math.sin(yaw);
  for (const b of level.boxes) {
    if (!b.curve || o.y > b.max.y + 1 || o.y < b.min.y - 1) continue;
    const here = contact(b.curve, o.x, o.z, 4);   // schon kurz vor der Wand ausweichen
    if (!here || here.d < 0 || here.d > 8) continue;
    const side = b.curve.dir;
    let q = 0;
    for (let i = 0; i < 4; i++) {
      const k = contact(b.curve, o.x + d.x * len + rx * side * q, o.z + d.z * len + rz * side * q, 12);
      if (k) q = Math.max(0, q + CLEAR - k.d);
    }
    if (q > Math.abs(best)) best = side * q;
  }
  return best;
}
function moveCamera(dt, now) {
  if (mode === 'menu') {
    const a = calm ? 0.7 : 0.7 + Math.sin(now * 0.12) * 0.25, y = level.start.y, z = -level.start.s;
    camera.position.set(Math.sin(a) * 4.6, y + 1.5, z - Math.cos(a) * 4.4);
    // Figur neben bzw. über das Menü rücken
    camera.lookAt(innerWidth > 760 ? 1.6 : 0, y + (innerWidth > 760 ? 1.35 : 0.3), z);
    camera.fov = 52; camera.updateProjectionMatrix();
    return;
  }
  // Die Kamera schaut immer die Strecke entlang; in der Luft etwas steiler, damit man Ziele unter sich sieht
  const air = player.state === 'air' || player.state === 'wallrun' || player.state === 'rail' || player.state === 'ramp';
  spring(cam, camV, 'pitch', air ? level.pitch ?? 0.46 : 0.3, 4.5, dt);
  // Höhe und Winkel bleiben beim Rutschen und Rollen gleich, sonst verschiebt sich das Ziel unter der Maus
  const at = upright(shown);
  for (const [k, to, rate] of [['x', at.x, 18], ['z', at.z, 18], ['y', at.y + EYE, 10]]) {
    focus[k] = chase(focus[k], aimed[k], to, rate, dt);
    aimed[k] = to;
  }
  dir.set(Math.sin(yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(yaw) * Math.cos(cam.pitch));
  const reach = (air ? 6.4 : 5.4) * CFG.camDist;
  spring(cam, camV, 'inset', curveInset(focus, dir, reach), 12, dt);
  // aside: Eine Mechanik rückt die Kamera seitlich, Meter nach rechts. Der Blickpunkt rückt mit, gedreht wird nie
  spring(cam, camV, 'aside', level.parts.reduce((a, m) => a + (m.aside?.(player) ?? 0), 0), 5, dt);
  const off = cam.inset + cam.aside;
  eye.copy(focus); eye.x += Math.cos(yaw) * off; eye.z -= Math.sin(yaw) * off;
  const want = clearDistance(eye, dir, reach);
  dist += (want - dist) * (1 - Math.exp(-dt * (want < dist ? 30 : 5)));
  camera.position.copy(eye).addScaledVector(dir, dist);
  // Bei sehr hohem Tempo kommt die Feder nicht ganz nach: nie dichter als einen halben Meter an die Wand
  for (const b of level.boxes) {
    const k = b.curve && !b.sling && camera.position.y < b.max.y + 0.5 && contact(b.curve, camera.position.x, camera.position.z);
    if (k && k.d < 0.5 && k.d > -1.5 && contact(b.curve, eye.x, eye.z)?.d > 0) {
      // Blickpunkt mitschieben, damit sich die Richtung nicht ändert
      for (const o of [camera.position, eye]) { o.x += k.n.x * (0.5 - k.d); o.z += k.n.z * (0.5 - k.d); }
    }
  }
  if (shake > 0) {
    camera.position.x += Math.sin(now * 71) * shake * 0.2;
    camera.position.y += Math.sin(now * 93 + 1) * shake * 0.2;
    shake -= dt;
  }
  camera.lookAt(eye);
  runner.root.visible = dist > 1;
  const side = wallSide(player);
  spring(cam, camV, 'lean', player.state === 'wallrun' && !calm && !player.mech.side?.k ? side * 0.13 : 0, 14, dt);
  camera.rotateZ(-cam.lean);
  const portrait = camera.aspect < 0.8 ? 12 : 0;
  const wantFov = portrait + (calm ? CFG.camFov + 4 : CFG.camFov + Math.max(0, Math.min(player.drive, CFG.maxSpeed, 30) - 5) * 1.3 - slowmo * 7);
  spring(cam, camV, 'fov', wantFov, 8, dt);
  // Rückstoß weitet das Bild kurz, ohne zu springen
  punchTo *= Math.exp(-dt * 4);
  punch += (punchTo - punch) * (1 - Math.exp(-dt * 40));
  camera.fov = cam.fov + punch; camera.updateProjectionMatrix();
}

let last = performance.now(), acc = 0, slow = 0, frames = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  const raw = (ms - last) / 1000, dt = Math.min(Math.max(raw, 0), 0.1);
  last = ms;
  const now = ms / 1000;
  if (film && film.want !== null) { wind(film.want); film.want = null; }
  if (mode === 'play') {
    // Halten in der Luft: Zeitlupe, solange der Fokus reicht
    holdT = pad().held ? holdT + dt : 0;
    const airborne = !player.grounded && !player.path;
    const slow1 = started(player) && holdT > HOLD && airborne && focusLeft > 0 && (player.cells > 0 || trace?.pad);
    if (slow1) focusLeft -= dt; else if (!airborne || player.state === 'rail' || player.state === 'ramp') focusLeft = Math.min(CFG.focus, focusLeft + dt * 3);
    slowmo += ((slow1 ? 1 : 0) - slowmo) * (1 - Math.exp(-dt * 16));
    acc += dt * flow();
    while (acc >= STEP && mode === 'play') { tick(); acc -= STEP; if (window.game.watch?.()) mode = 'freeze'; }
    const a = Math.min(1, acc / STEP);
    player.drawn = player.time - STEP * (1 - a);   // Zeitpunkt des gezeichneten Bilds, für bewegte Teile
    yaw = run.yawFrom + (run.yaw - run.yawFrom) * a;
    for (const k of ['x', 'y', 'z']) shown[k] = prev[k] + (player.pos[k] - prev[k]) * a;
    // Auf schwachen Geräten Auflösung schrittweise senken
    frames++; slow += dt;
    if (frames === 90) {
      if (slow / 90 > 1 / 42 && ratio > 0.75) { ratio = Math.max(0.75, ratio * 0.8); resize(); }
      frames = slow = 0;
    }
    if ((player.state === 'ground' || player.state === 'wallrun') && player.speed > 2) {
      const h = Math.floor(runner.phase / Math.PI + 0.5);
      if (h !== stepPhase) { stepPhase = h; sound.play('step'); }
    }
    const s = run.where.s;
    let text = '';
    if (!film) for (const h of level.hints) if (s >= h.s) text = h.t[touch ? 1 : 0] ?? h.t[0];
    if (text !== hintNow) { hintNow = text; if (text) $('hint').textContent = text; $('hint').classList.toggle('on', !!text); }
    $('time').textContent = fmt(run.time);
    $('hud').classList.toggle('wait', !started(player));
    $('hud').classList.toggle('rookie', !Object.keys(bests).length);   // Erklärung nur bis zum ersten Ziel
    showCells();
    if (toastT > 0 && (toastT -= dt) <= 0) $('toast').className = '';
  }
  if (mode === 'goal') {
    pullT += film ? dt * film.speed : dt; slowmo *= Math.exp(-dt * 16);
    Object.assign(player.pos, pull.at(pullT)); Object.assign(shown, player.pos);
    if (pullT >= pull.dur) finish();
  }
  if (mode !== 'pause') {
    const on = mode === 'play' || mode === 'freeze';
    const c = Math.cos(yaw), n = Math.sin(yaw);
    aimH += (player.h - aimH) * (1 - Math.exp(-dt * 20));
    const arm = pad(), ax = arm.ax * c + arm.ay * n, az = -arm.ax * n + arm.ay * c;
    trace = player.trace({ x: ax, z: az }, shown, aimH);
    dial(on && player.state === 'air', upright(shown), ax, az, dt);
    const held = arm.held && holdT > HOLD;
    runner.update(dt * flow(), player, shown, wallSide(player), on ? trace.point : { x: shown.x + 0.5, y: shown.y + 0.5, z: shown.z - 0.9 }, held ? 1 : 0);
    runner.muzzle.getWorldPosition(muzzle);
    world.aim(on && started(player) && !player.path && player.state !== 'roll', trace, muzzle, held, player.cells * 3 / CFG.cells);
    const turn = Math.hypot(arm.ax - armX, arm.ay - armY) * CFG.shotTilt / Math.max(dt, 0.004);
    armX = arm.ax; armY = arm.ay;
    sound.servoSpeed(mode === 'play' ? turn : 0);
    // Tempo spürbar machen: Lichtstreifen, sobald man schneller ist als normales Laufen
    const pace = mode === 'play' ? Math.min(1, Math.max(0, player.drive - CFG.run - 0.5) / 8) : 0;
    if (!calm && mode !== 'freeze') {
      runner.torso.getWorldPosition(back); back.y += 0.36;
      world.trail(dt * flow(), back, runner.turn.yaw, pace);
    }
    $('focus').style.opacity = slowmo;
  }
  if (film) bar.update(run.steps, mode === 'freeze');
  moveCamera(dt, now);
  if (mode !== 'pause') {
    const on = mode !== 'menu' && started(player);
    const t = on ? run.time + (mode === 'goal' ? pullT : acc - STEP) : 0;
    for (const g of [ghost, rival]) g.update(dt * flow(), t, upright(shown), camera.position, player.mech.side);
  }
  // Flugrichtung nur in der Zeitlupe, blendet mit ihr ein und aus
  if (mode !== 'pause') world.arc((mode === 'play' || mode === 'freeze') && slowmo > 0.03 && player.flight(trace.vel, shown), toOwn(player.mech.side, camera.position), slowmo);
  world.update(dt, now, upright(mode === 'menu' ? player.pos : shown), camera.position, player);
  world.lie(player.mech.side);   // erst jetzt, davor rechnet alles im Raum der Figur
  renderer.render(world.scene, camera);
  world.lie(null);
}

world.load(level);
restart();
showBest();
document.body.classList.toggle('touch', touch);
$('keys').open = !Object.keys(bests).length;   // wer schon im Ziel war, kennt die Tasten
$('start').disabled = false; $('start').textContent = 'Loslaufen';
requestAnimationFrame(frame);
// Für Tests in der Konsole
// watch: Funktion, die das Spiel im passenden Physikschritt einfriert
window.game = {
  // Winkel zwischen Arm und Ziel in Grad
  arm() {
    const a = runner.aR.getWorldPosition(new THREE.Vector3()), m = runner.muzzle.getWorldPosition(new THREE.Vector3()).sub(a);
    return [m.angleTo(new THREE.Vector3().copy(trace.point).sub(a)) * 57.3, input.ax, input.ay];
  },
  ghost, rival, run, get film() { return film; }, watch: null, resume() { mode = 'play'; }, player, input, CFG, renderer, get mode() { return mode; }, get time() { return run.time; }, get yaw() { return yaw; }, set yaw(v) { yaw = run.yaw = run.yawFrom = v; }, warp: restart, pick: id => pick(levels.find(l => l.id === id)) };
