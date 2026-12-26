// Weltweite Rangliste. Ohne Anmeldung: Ein Spitzname im Browser genügt, gleicher Name heißt gleicher Spieler.
// Verschickt wird die Aufzeichnung des Laufs, nicht die Zeit. Der Server spielt sie nach (server/index.ts).
// Ist er nicht erreichbar, bleibt der Lauf im Browser liegen und wird beim nächsten Mal nachgereicht. Das Spiel wartet nie darauf.
import { SAVE, boardKey } from './save.js';
import { STEP } from './run.js';
import { valid } from './trail.js';
import { categories, inCategory } from './categories.js';

const HOST = 'https://vbvaebvhhfseilbkrspz.supabase.co', KEY = 'sb_publishable_q669m4Uabn2WTrpaLvLEJQ_cVTI_zua';   // öffentlich, darf nur lesen
const NAME = 'propulsion-name', SENT = `${SAVE}-gesendet`, WAIT = `${SAVE}-lauf-`, GHOST = `${SAVE}-geist-da`;
const read = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch { return or; } };
const write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* egal */ } };

async function call(path, body) {
  const r = await fetch(HOST + path, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  const v = await r.json();
  if (!r.ok) throw Object.assign(new Error(v?.error), { code: v?.error });
  return v;
}

// fmt: Sekunden -> Text. onRank(level): Der eigene Platz in einem Level ist neu bekannt. onClose: Ansicht verlassen.
// onReplay(level, { level, clock, tape }, Name): Replay abspielen, liefert false, wenn es nicht mehr zum Spiel passt.
// onRival(level): Geist eines anderen gewählt oder abgewählt. trail(level): eigener Geist aus diesem Browser oder null
export function buildBoard(root, levels, { fmt, onRank, onClose, onRival, onReplay, trail }) {
  const $ = q => root.querySelector(q), byKey = new Map(levels.map(l => [boardKey(l), l]));
  let name = read(NAME, ''), shown = levels[0], busy = false;
  const ranks = {};                    // Schlüssel -> { rank, total }, für die Anzeige im Spiel
  const waiting = new Map();           // Läufe, die noch nicht angekommen sind; auch im Speicher, falls man die Seite schließt
  for (const k of byKey.keys()) { const r = read(WAIT + k, null); if (r?.clock > 0) waiting.set(k, r); }
  const rivals = {};                   // Schlüssel -> gewählter Geist { name, time, data }, bis die Seite neu lädt
  const mine = () => name.toLowerCase();
  const sent = () => read(SENT, {})[mine()] ?? {};   // schnellste bekannte Zeiten dieses Namens
  function learn(key, board) {
    if (board.me) { const all = read(SENT, {}); (all[mine()] ??= {})[key] = board.me.steps; write(SENT, all); }
    if (board.me?.ghost) markGhost(key, board.me.steps);
    ranks[key] = board.me && { rank: board.me.rank, total: board.total };
    onRank(byKey.get(key));
  }
  // Für welche eigenen Zeiten der Server schon einen Geist hat
  function markGhost(key, steps) { const all = read(GHOST, {}); (all[mine()] ??= {})[key] = steps; write(GHOST, all); }
  const drop = key => { waiting.delete(key); write(WAIT + key, null); };

  async function flush() {
    if (busy || !name) return;
    busy = true;
    for (const [key, run] of [...waiting]) {
      const as = name;
      if (sent()[key] <= run.clock) { drop(key); continue; }
      try {
        const { board } = await call('/functions/v1/rangliste', { name: as, ...run });
        if (as === name) learn(key, board);
        if (as === name && waiting.get(key) === run) drop(key);
        if (!root.hidden && boardKey(shown) === key) draw(board);
      } catch (e) {
        if (e.code !== 'invalid' && e.code !== 'size') break;   // nicht erreichbar: später noch einmal
        console.warn('Rangliste: Lauf nicht anerkannt', key);
        if (waiting.get(key) === run) drop(key);
      }
    }
    busy = false;
  }

  // Rekorde von früher: Der Server kennt nur die Zeit, der Geist liegt noch in diesem Browser. Einmal nachreichen
  async function handIn() {
    if (!name) return;
    for (const [key, level] of byKey) {
      const as = name, steps = sent()[key], own = trail(level);
      if (!steps || !own || Math.round(own.time / STEP) !== steps || read(GHOST, {})[mine()]?.[key] === steps) continue;
      try {
        await call('/functions/v1/rangliste', { name: as, level: key, steps, ghost: own.data });
      } catch (e) {
        if (e.code !== 'invalid') return;   // nicht erreichbar: beim nächsten Start noch einmal
      }
      if (as !== name) return;
      markGhost(key, steps);
    }
  }

  // Gegen den Geist eines Eintrags antreten, oder ihn wieder abwählen
  async function choose(q, button) {
    const level = shown, key = boardKey(level);
    if (rivals[key]?.name === q.name) { delete rivals[key]; button.textContent = 'Geist jagen'; button.setAttribute('aria-pressed', false); onRival(level); return; }
    button.disabled = true; button.textContent = 'Lädt …';
    try {
      const g = await call('/rest/v1/rpc/ghost', { p_level: key, p_name: q.name }), run = g && { name: g.name, time: g.steps * STEP, data: g.data };
      if (!valid(run)) throw new Error('kein Geist');
      if (root.hidden || shown !== level) return;   // inzwischen woanders
      rivals[key] = run;
      onRival(level);
    } catch {
      if (shown === level) $('#boardState').textContent = 'Der Geist lässt sich gerade nicht laden. Versuch es gleich noch einmal.';
    } finally { button.disabled = false; button.textContent = 'Geist jagen'; }
  }

  // Den Lauf eines Eintrags ansehen
  async function watch(q, button) {
    const level = shown, key = boardKey(level);
    let text = 'Das Replay lässt sich gerade nicht laden. Versuch es gleich noch einmal.';
    button.disabled = true; button.textContent = 'Lädt …';
    try {
      const r = await call('/rest/v1/rpc/replay', { p_level: key, p_name: q.name });
      if (root.hidden || shown !== level) return;   // inzwischen woanders
      if (!r) throw new Error('kein Replay');
      if (onReplay(level, { level: key, clock: r.steps, tape: r.data }, r.name)) return;
      text = 'Dieses Replay passt nicht zu den aktuellen Spielwerten und lässt sich nicht abspielen.';
    } catch { /* Meldung steht schon in text */ } finally { button.disabled = false; button.textContent = 'Replay'; }
    if (shown === level) $('#boardState').textContent = text;
  }

  const el = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
  const row = q => {
    const li = el('li', name && q.name.toLowerCase() === mine() ? 'me' : '');
    li.append(el('b', '', `${q.rank}.`), el('span', '', q.name), el('time', '', fmt(q.steps * STEP)));
    if (q.replay) {
      const b = el('button', 'replay', 'Replay');
      b.setAttribute('aria-label', `Replay ansehen: ${q.name}`);
      b.addEventListener('click', () => watch(q, b));
      li.append(b);
    }
    if (q.ghost && !li.className) {
      const on = rivals[boardKey(shown)]?.name === q.name, b = el('button', 'hunt', on ? 'Geist aus' : 'Geist jagen');
      b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', `${b.textContent}: ${q.name}`);
      b.addEventListener('click', () => choose(q, b));
      li.append(b);
    }
    return li;
  };
  function draw(board) {
    $('ol').replaceChildren(...board.top.map(row), ...(board.me && board.me.rank > board.top.length ? [row(board.me)] : []));
    $('#boardState').textContent = !board.total ? 'Hier war noch niemand im Ziel. Hol dir Platz 1!' : board.me ? `Du bist auf Platz ${board.me.rank} von ${board.total}.` : `${board.total} Spieler. Deine nächste Zeit in diesem Level zählt${name ? '' : ', sobald du einen Namen hast'}.`;
  }
  async function load(level) {
    const key = boardKey(level), as = name;
    const board = await call('/rest/v1/rpc/ranking', { p_level: key, p_name: as || null });
    if (as === name) learn(key, board);
    return board;
  }
  async function open(level) {
    shown = level; $('select').value = level.id;
    $('ol').replaceChildren(); $('#boardState').textContent = 'Lädt …';
    try {
      const board = await load(level);
      if (shown === level) draw(board);
    } catch {
      if (shown === level) $('#boardState').textContent = 'Die Rangliste ist gerade nicht erreichbar. Deine Läufe bleiben gespeichert und werden nachgereicht.';
    }
  }

  $('select').append(...categories.map(c => {
    const g = Object.assign(document.createElement('optgroup'), { label: c.folder ? `${c.folder}: ${c.name}` : c.name });
    g.append(...inCategory(levels, c).map(l => new Option(l.name, l.id)));
    return g;
  }).filter(g => g.children.length));
  $('select').addEventListener('change', e => open(levels.find(l => l.id === e.target.value)));
  $('#boardBack').addEventListener('click', onClose);
  $('#nick').value = name;
  $('form').addEventListener('submit', async e => {
    e.preventDefault();
    const next = $('#nick').value.normalize('NFKC').replace(/\s+/g, ' ').trim();
    // Dieselbe Regel wie auf dem Server
    if (!/^[\p{Script=Latin}\p{Nd} ._-]{2,16}$/u.test(next) || !/[\p{L}\p{Nd}]/u.test(next)) { $('#nickState').textContent = '2 bis 16 Zeichen: Buchstaben, Ziffern, Leerzeichen, Punkt, Strich.'; return; }
    name = next; write(NAME, name); $('#nick').value = name;
    for (const k in ranks) delete ranks[k];
    $('#nickState').textContent = 'Gespeichert. Deine Bestzeiten zählen jetzt weltweit.';
    onRank(shown);
    await flush();
    open(shown);
  });
  flush().then(handIn);

  return {
    get open() { return !root.hidden; },
    get name() { return name; },
    get pending() { return waiting.size > 0; },
    show(level) { root.hidden = false; $('#nickState').textContent = ''; open(level); (name ? $('#boardBack') : $('#nick')).focus({ preventScroll: true }); },
    hide() { root.hidden = true; },
    rival: level => rivals[boardKey(level)] ?? null,
    rank: level => ranks[boardKey(level)],
    // Eigenen Platz im Hintergrund holen, falls er noch nicht bekannt ist
    peek(level) { if (name && !(boardKey(level) in ranks)) load(level).catch(() => {}); },
    // Lauf aus Run.record() nach dem Ziel
    add(run) {
      if (!run || waiting.get(run.level)?.clock <= run.clock || (name && sent()[run.level] <= run.clock)) return;
      waiting.set(run.level, run); write(WAIT + run.level, run);
      flush();
    },
  };
}
