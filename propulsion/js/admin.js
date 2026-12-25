// Admin-Menü zum Ausprobieren von Anzahl, Stärke und Ladezeit der Schüsse. Nur mit ?admin in der Adresse, sonst gibt es null
// und das Spiel läuft mit den Werten aus CFG. Steht neben dem Menü und der Pause, die Tasten 1 bis 6 gehen auch im Lauf.
import { CFG } from './player.js';

const SAVE = 'propulsion-admin-v2', BASE = { cells: CFG.cells, power: 180, reload: CFG.reload }, SHOT = 10.5;   // SHOT: Rückstoß bei 100 %
const FIELDS = {
  cells: { label: 'Anzahl', min: 1, max: 10, step: 1, text: v => `${v}`, keys: ['Digit1', 'Digit2'] },
  power: { label: 'Stärke', min: 25, max: 200, step: 5, text: v => `${v} %`, keys: ['Digit3', 'Digit4'] },
  reload: { label: 'Ein Schuss lädt in', min: 0.2, max: 5, step: 0.1, text: v => `${v.toFixed(1).replace('.', ',')} s`, keys: ['Digit5', 'Digit6'] },
};
const fit = (k, v) => {
  const { min, max, step } = FIELDS[k];
  return Number.isFinite(v) ? Math.min(max, Math.max(min, +(Math.round(v / step) * step).toFixed(2))) : BASE[k];
};

// onChange: Ein Wert ist neu eingestellt
export function buildAdmin(menu, hud, onChange) {
  if (!new URLSearchParams(location.search).has('admin')) return null;
  const now = { ...BASE }, rows = {};
  try { const v = JSON.parse(localStorage.getItem(SAVE)); for (const k in BASE) now[k] = fit(k, v?.[k]); } catch { /* egal */ }

  const root = document.createElement('aside'), badge = document.createElement('div');
  root.id = 'admin'; badge.id = 'adminNow';
  root.innerHTML = `<h2>Admin: Schüsse</h2>
    ${Object.entries(FIELDS).map(([k, f]) => `<label>${f.label} <output></output><input type="range" data-k="${k}" min="${f.min}" max="${f.max}" step="${f.step}"></label>`).join('')}
    <button>Auf Standard zurücksetzen</button>
    <p>Im Lauf: Tasten 1 und 2 ändern die Anzahl, 3 und 4 die Stärke, 5 und 6 die Ladezeit.</p>
    <p>Mit geänderten Werten ist es ein Testlauf. Er zählt nicht für Bestzeit, Medaillen und Weltrangliste.</p>`;
  for (const i of root.querySelectorAll('input')) {
    rows[i.dataset.k] = { input: i, out: i.previousElementSibling };
    i.addEventListener('input', () => set({ [i.dataset.k]: +i.value }));
  }
  root.querySelector('button').addEventListener('click', () => set(BASE));
  menu.append(root); hud.append(badge);

  function apply() {
    CFG.cells = now.cells; CFG.shot = SHOT * now.power / 100; CFG.reload = now.reload;
    for (const k in rows) { rows[k].input.value = now[k]; rows[k].out.textContent = FIELDS[k].text(now[k]); }
  }
  function set(next) {
    const old = { ...now };
    for (const k in next) now[k] = fit(k, next[k]);
    if (Object.keys(now).every(k => now[k] === old[k])) return;
    try { localStorage.setItem(SAVE, JSON.stringify(now)); } catch { /* egal */ }
    apply(); onChange();
  }
  apply();
  return {
    get changed() { return Object.keys(BASE).some(k => now[k] !== BASE[k]); },
    // Anzeige im Lauf. test: Dieser Versuch zählt nicht
    show(test) { badge.textContent = `${test ? 'Testlauf' : 'Standard'}: ${now.cells} ${now.cells === 1 ? 'Schuss' : 'Schüsse'}, Stärke ${now.power} %, lädt in ${FIELDS.reload.text(now.reload)}`; },
    key(code) {
      for (const k in FIELDS) {
        const i = FIELDS[k].keys.indexOf(code);
        if (i >= 0) { set({ [k]: now[k] + (i ? 1 : -1) * FIELDS[k].step }); return true; }
      }
      return false;
    },
  };
}
