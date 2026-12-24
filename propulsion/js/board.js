// Weltweite Rangliste. Ohne Anmeldung: Ein Spitzname im Browser genügt, gleicher Name heißt gleicher Spieler.
// Verschickt wird die Aufzeichnung des Laufs, nicht die Zeit. Der Server spielt sie nach (server/index.ts).
// Ist er nicht erreichbar, bleibt der Lauf im Browser liegen und wird beim nächsten Mal nachgereicht. Das Spiel wartet nie darauf.
import { SAVE, boardKey } from './save.js';
import { STEP } from './run.js';
import { categories, inCategory } from './categories.js';

const HOST = 'https://vbvaebvhhfseilbkrspz.supabase.co', KEY = 'sb_publishable_q669m4Uabn2WTrpaLvLEJQ_cVTI_zua';   // öffentlich, darf nur lesen
const NAME = 'propulsion-name', SENT = `${SAVE}-gesendet`, WAIT = `${SAVE}-lauf-`;
const read = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch { return or; } };
const write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* egal */ } };

async function call(path, body) {
  const r = await fetch(HOST + path, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  const v = await r.json();
  if (!r.ok) throw Object.assign(new Error(v?.error), { code: v?.error });
  return v;
}

// fmt: Sekunden -> Text. onRank(level): Der eigene Platz in einem Level ist neu bekannt. onClose: Ansicht verlassen
export function buildBoard(root, levels, { fmt, onRank, onClose }) {
  const $ = q => root.querySelector(q), byKey = new Map(levels.map(l => [boardKey(l), l]));
  let name = read(NAME, ''), shown = levels[0], busy = false;
  const ranks = {};                    // Schlüssel -> { rank, total }, für die Anzeige im Spiel
  const waiting = new Map();           // Läufe, die noch nicht angekommen sind; auch im Speicher, falls man die Seite schließt
  for (const k of byKey.keys()) { const r = read(WAIT + k, null); if (r?.clock > 0) waiting.set(k, r); }
  const mine = () => name.toLowerCase();
  const sent = () => read(SENT, {})[mine()] ?? {};   // schnellste bekannte Zeiten dieses Namens
  function learn(key, board) {
    if (board.me) { const all = read(SENT, {}); (all[mine()] ??= {})[key] = board.me.steps; write(SENT, all); }
    ranks[key] = board.me && { rank: board.me.rank, total: board.total };
    onRank(byKey.get(key));
  }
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

  const el = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
  const row = q => {
    const li = el('li', name && q.name.toLowerCase() === mine() ? 'me' : '');
    li.append(el('b', '', `${q.rank}.`), el('span', '', q.name), el('time', '', fmt(q.steps * STEP)));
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
  flush();

  return {
    get open() { return !root.hidden; },
    get name() { return name; },
    get pending() { return waiting.size > 0; },
    show(level) { root.hidden = false; $('#nickState').textContent = ''; open(level); (name ? $('#boardBack') : $('#nick')).focus({ preventScroll: true }); },
    hide() { root.hidden = true; },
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
