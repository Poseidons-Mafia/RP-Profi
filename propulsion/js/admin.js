// Admin-Menü zum Verfeinern des Spielgefühls: Regler für die Werte aus CFG. Nur mit ?admin in der Adresse, sonst gibt es null
// und das Spiel läuft mit CFG, wie es ist. Steht neben dem Menü und der Pause. Im Lauf wählen die Tasten 1 und 2 eine
// Einstellung, 3 und 4 verstellen sie.
import { CFG } from './player.js';

const SAVE = 'propulsion-admin-v3';   // nur geänderte Werte: { Schlüssel aus CFG: Wert in der Einheit des Reglers }
// Schlüssel in CFG: Name, von, bis, Schritt, Einheit, wie viel in CFG eine Einheit ist
const GROUPS = {
  Schüsse: {
    cells: ['Anzahl Schüsse', 1, 10, 1, ''],
    shot: ['Schussstärke', 20, 400, 5, '%', 0.105],
    reload: ['Ladezeit je Schuss', 0.2, 5, 0.1, 's'],
    shotGap: ['Pause zwischen Schüssen', 0.02, 1, 0.02, 's'],
    shotKeep: ['Steigen bleibt beim Schuss', 0, 100, 5, '%', 0.01],
    nearBoost: ['Extra dicht über dem Boden', 0, 200, 5, '%', 0.01],
    padBoost: ['Stärke auf Blau', 50, 300, 5, '%', 0.01],
  },
  Tempo: {
    time: ['Spieltempo', 50, 200, 5, '%', 0.01],
    run: ['Lauftempo', 3, 25, 0.5, 'm/s'],
    accel: ['Anlaufen', 5, 100, 1, 'm/s²'],
    accelTop: ['Anlaufen ab 6 m/s', 1, 60, 1, 'm/s²'],
    topSpeed: ['Schüsse schieben voll bis', 5, 60, 1, 'm/s'],
    overPush: ['Schub darüber', 0, 100, 5, '%', 0.01],
    maxSpeed: ['Höchsttempo', 8, 60, 1, 'm/s'],
    overrun: ['Schwungverlust am Boden', 0, 3, 0.1, ''],
    brake: ['Bremsen beim Loslassen', 0, 150, 5, 'm/s²'],
    turn: ['Lenken am Boden', 1, 20, 0.5, ''],
  },
  'Sprung und Flug': {
    jump: ['Sprungkraft', 2, 25, 0.5, 'm/s'],
    gravity: ['Schwerkraft', 5, 60, 1, 'm/s²'],
    maxFall: ['Falltempo höchstens', 5, 60, 1, 'm/s'],
    airTurn: ['Lenken in der Luft', 0, 10, 0.1, ''],
    airAccel: ['Schieben in der Luft', 0, 80, 1, 'm/s²'],
    airBack: ['Bremsen in der Luft', 0, 100, 1, 'm/s²'],
  },
  'Rutschen und Landen': {
    slideBoost: ['Schub beim Rutschen', 0, 10, 0.1, 'm/s'],
    slideMax: ['Rutschschub bis', 5, 40, 0.5, 'm/s'],
    slideFriction: ['Bremsen beim Rutschen', 0, 15, 0.5, 'm/s²'],
    hardFall: ['Harte Landung ab', 5, 60, 1, 'm/s'],
    hardKeep: ['Tempo nach harter Landung', 0, 100, 1, '%', 0.01],
  },
  Wandlauf: {
    wallTime: ['Dauer des Wandlaufs', 0.2, 5, 0.1, 's'],
    wallSpeed: ['Tempo an der Wand', 3, 30, 0.5, 'm/s'],
    wallGravity: ['Absinken an der Wand', 0, 25, 0.5, 'm/s²'],
    wallUp: ['Absprung nach oben', 0, 20, 0.2, 'm/s'],
    wallOut: ['Absprung von der Wand weg', 0, 20, 0.5, 'm/s'],
  },
  'Zeitlupe und Kamera': {
    focus: ['Zeitlupe je Flug', 0, 6, 0.1, 's'],
    slow: ['Tempo in der Zeitlupe', 5, 100, 5, '%', 0.01],
    camDist: ['Kameraabstand', 50, 250, 5, '%', 0.01],
    camFov: ['Blickwinkel', 40, 100, 1, '°'],
  },
};
const FIELDS = Object.fromEntries(Object.values(GROUPS).flatMap(g => Object.entries(g)).map(([k, [label, min, max, step, unit, scale = 1]]) => [k, { label, min, max, step, unit, scale }]));
const KEYS = Object.keys(FIELDS), round = v => +v.toFixed(2);
const REAL = Object.fromEntries(KEYS.map(k => [k, CFG[k]])), BASE = Object.fromEntries(KEYS.map(k => [k, round(CFG[k] / FIELDS[k].scale)]));
const num = v => `${round(v)}`.replace('.', ','), text = (k, v) => `${num(v)}${FIELDS[k].unit && ` ${FIELDS[k].unit}`}`;
const fit = (k, v) => {
  const { min, max, step } = FIELDS[k];
  return Number.isFinite(v) ? Math.min(max, Math.max(min, round(Math.round(v / step) * step))) : BASE[k];
};

// onChange: Ein Wert ist neu eingestellt
export function buildAdmin(menu, hud, onChange) {
  if (!new URLSearchParams(location.search).has('admin')) return null;
  const now = { ...BASE }, rows = {};
  let chosen = 0;   // Einstellung, die die Tasten im Lauf verstellen
  try { const v = JSON.parse(localStorage.getItem(SAVE)) ?? {}; for (const k of KEYS) if (k in v) now[k] = fit(k, v[k]); } catch { /* egal */ }

  const root = document.createElement('aside'), badge = document.createElement('div');
  root.id = 'admin'; badge.id = 'adminNow';
  root.innerHTML = `<h2>Admin: Spielgefühl</h2>
    <p id="adminSum"></p>
    ${Object.entries(GROUPS).map(([name, g], i) => `<details${i < 3 ? ' open' : ''}><summary>${name}</summary>${Object.keys(g).map(k => { const f = FIELDS[k]; return `<div data-k="${k}"><label>${f.label} <output></output><input type="range" min="${f.min}" max="${f.max}" step="${f.step}"></label><button hidden>Zurück auf ${text(k, BASE[k])}</button></div>`; }).join('')}</details>`).join('')}
    <h3>Deine Änderungen</h3>
    <textarea rows="5" spellcheck="false" aria-label="Geänderte Werte" placeholder="Noch nichts geändert. Kopierte Werte kannst du hier einfügen."></textarea>
    <button id="adminCopy">Werte kopieren</button>
    <button id="adminReset">Alles auf Standard</button>
    <p>Im Lauf: 1 und 2 wählen eine Einstellung, 3 und 4 verstellen sie.</p>
    <p>Mit geänderten Werten zählt ein Lauf nicht für Bestzeit, Medaillen und Weltrangliste.</p>`;
  const $ = q => root.querySelector(q), area = $('textarea');
  for (const row of root.querySelectorAll('[data-k]')) {
    const { k } = row.dataset, input = row.querySelector('input'), back = row.querySelector('button');
    rows[k] = { row, input, back, out: row.querySelector('output') };
    input.addEventListener('input', () => { chosen = KEYS.indexOf(k); set({ [k]: +input.value }); });
    back.addEventListener('click', () => { set({ [k]: BASE[k] }); input.focus(); });
  }
  const list = () => KEYS.filter(k => now[k] !== BASE[k]).map(k => `${FIELDS[k].label}: ${text(k, now[k])}`).join('\n');
  // Zeilen wie "Lauftempo: 11 m/s", auch mitten aus einer Nachricht. Was nicht dasteht, ist Standard
  area.addEventListener('input', () => {
    const next = { ...BASE };
    for (const line of area.value.split('\n')) {
      const [, label, v] = /^\W*(.+?):\s*(\d+(?:[.,]\d+)?)/.exec(line) ?? [], k = KEYS.find(q => FIELDS[q].label === label);
      if (k) next[k] = +v.replace(',', '.');
    }
    set(next);
  });
  area.addEventListener('blur', () => { area.value = list(); });
  area.addEventListener('keydown', e => e.stopPropagation());   // hier wird getippt
  $('#adminCopy').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(list() || 'Alles Standard'); b.textContent = 'Kopiert'; } catch { area.select(); b.textContent = 'Markiert, jetzt Strg+C'; }
    setTimeout(() => { b.textContent = 'Werte kopieren'; }, 1500);
  });
  $('#adminReset').addEventListener('click', () => set(BASE));
  menu.append(root); hud.append(badge);

  function apply() {
    for (const k of KEYS) {
      const { input, out, back } = rows[k], same = now[k] === BASE[k];
      CFG[k] = same ? REAL[k] : now[k] * FIELDS[k].scale;
      input.value = now[k]; out.textContent = text(k, now[k]); out.classList.toggle('new', !same); back.hidden = same;
    }
    if (document.activeElement !== area) area.value = list();
    // Was die Werte zusammen ergeben: Sprung mit gehaltener Taste, Schuss aus dem Stand senkrecht nach unten (Hand etwa 1,3 m über dem Dach)
    const { jump, gravity: g, run, shot, nearBoost, shotNear } = CFG, up = shot * (1 + nearBoost * (1 - 1.3 / shotNear));
    $('#adminSum').textContent = `Sprung: ${num(+(jump * jump / 2 / g).toFixed(1))} m hoch, ${num(+(2 * jump / g * run).toFixed(1))} m weit im Lauf. Schuss nach unten: ${num(+(up * up / 2 / g).toFixed(1))} m hoch.`;
  }
  function set(next) {
    const old = { ...now };
    for (const k in next) now[k] = fit(k, next[k]);
    if (KEYS.every(k => now[k] === old[k])) return;
    try { localStorage.setItem(SAVE, JSON.stringify(Object.fromEntries(KEYS.filter(k => now[k] !== BASE[k]).map(k => [k, now[k]])))); } catch { /* egal */ }
    apply(); onChange();
  }
  apply();
  let testing = false;
  // Anzeige im Lauf. test: Dieser Versuch zählt nicht
  function show(test = testing) {
    testing = test;
    const k = KEYS[chosen];
    badge.textContent = `${test ? 'Testlauf' : 'Standard'} | ${FIELDS[k].label}: ${text(k, now[k])}${now[k] === BASE[k] ? '' : ` (Standard ${text(k, BASE[k])})`}`;
  }
  return {
    get changed() { return KEYS.some(k => now[k] !== BASE[k]); },
    show,
    key(code) {
      const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code), k = KEYS[chosen];
      if (i < 0) return false;
      if (i < 2) { chosen = (chosen + (i ? 1 : -1) + KEYS.length) % KEYS.length; show(); } else set({ [k]: now[k] + (i === 3 ? 1 : -1) * FIELDS[k].step });
      return true;
    },
  };
}
