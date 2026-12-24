// Medaillen: Zeiten je Level und das Bild dazu.
// Gold ist die höchste Stufe, die das Spiel verrät, und gilt überall als 100 %. Mint ist geheim:
// Es steht weder in der Levelauswahl noch irgendwo sonst, bevor man es auf dem Level selbst geholt hat.
export const MEDALS = [
  { id: 'bronze', name: 'Bronze', color: '#c47a45', dark: '#7d4520' },
  { id: 'silver', name: 'Silber', color: '#c9d3d8', dark: '#6d7d85' },
  { id: 'gold', name: 'Gold', color: '#ffc22e', dark: '#a56a00' },
  { id: 'mint', name: 'Mint', color: '#7dffcb', dark: '#087a5b' },
];
export const BRONZE = 0, GOLD = 2, MINT = 3;

// Sekunden für Bronze, Silber, Gold, Mint. Die Zeile für ein neues oder umgebautes Level liefert node test/fastest.js <id>.
// Gold liegt knapp unter der üblichen Zeit des Autopiloten, Mint nahe am schnellsten überhaupt gefundenen Lauf
export const times = {
  weiss1: [30.5, 24.4, 20.5, 15.1],       // schnellster gefundener Lauf 12.78, üblich 21.7
  weiss2: [33.1, 26.5, 22.1, 15.6],       // schnellster gefundener Lauf 12.80, üblich 23.6
  gruen1: [29.0, 23.2, 19.6, 15.1],       // schnellster gefundener Lauf 13.20, üblich 20.6
  gruen2: [31.3, 25.0, 21.0, 15.8],       // schnellster gefundener Lauf 13.52, üblich 22.3
  blau1: [27.6, 22.1, 18.9, 15.7],        // schnellster gefundener Lauf 14.27, üblich 19.7
  querfeldein: [29.8, 23.9, 20.2, 15.8],  // schnellster gefundener Lauf 13.89, üblich 21.3
  rot1: [29.2, 23.4, 19.8, 15.5],         // schnellster gefundener Lauf 13.60, üblich 20.8
  rot2: [30.3, 24.2, 20.5, 15.7],         // schnellster gefundener Lauf 13.71, üblich 21.6
  schwarz1: [37.8, 30.3, 25.6, 19.8],     // schnellster gefundener Lauf 17.37, üblich 27.0
  schwarz2: [36.0, 28.8, 24.2, 18.2],     // schnellster gefundener Lauf 15.57, üblich 25.7
  obsidian1: [36.9, 29.5, 25.1, 20.2],    // schnellster gefundener Lauf 18.07, üblich 26.3
  obsidian2: [34.0, 27.2, 23.3, 19.3],    // schnellster gefundener Lauf 17.64, üblich 24.2
  start: [21.5, 17.2, 14.6, 11.5],        // schnellster gefundener Lauf 10.13, üblich 15.3
  sturzflug: [30.1, 24.1, 20.4, 16.2],    // schnellster gefundener Lauf 14.43, üblich 21.4
  zickzack: [35.9, 28.8, 24.5, 19.8],     // schnellster gefundener Lauf 17.75, üblich 25.6
  leuchtspur: [32.4, 25.9, 22.4, 19.5],   // schnellster gefundener Lauf 18.22, üblich 23.1
  kurven: [27.6, 22.1, 19.0, 16.2],       // schnellster gefundener Lauf 14.97, üblich 19.7
  sprungtuch: [39.7, 31.7, 26.6, 19.8],   // schnellster gefundener Lauf 16.89, üblich 28.3
  zug: [42.8, 34.3, 29.6, 25.5],          // schnellster gefundener Lauf 23.79, üblich 30.6
  ballons: [31.6, 25.3, 21.5, 17.4],      // schnellster gefundener Lauf 15.69, üblich 22.5
  schienen: [37.2, 29.8, 25.9, 23.2],     // schnellster gefundener Lauf 21.97, üblich 26.5
  aufwind: [38.3, 30.7, 26.1, 20.9],      // schnellster gefundener Lauf 18.65, üblich 27.3
  rampen: [33.8, 27.0, 23.7, 22.2],       // schnellster gefundener Lauf 21.47, üblich 24.1
  eis: [30.8, 24.7, 21.2, 18.0],          // schnellster gefundener Lauf 16.66, üblich 22.0
  blau2: [28.7, 23.0, 19.8, 16.8],        // schnellster gefundener Lauf 15.48, üblich 20.5
  katapulte: [26.8, 21.5, 18.6, 16.1],    // schnellster gefundener Lauf 15.08, üblich 19.1
  faesser: [32.4, 25.9, 22.7, 20.8],      // schnellster gefundener Lauf 19.95, üblich 23.1
  einsturz: [34.7, 27.8, 23.7, 19.2],     // schnellster gefundener Lauf 17.33, üblich 24.7
  baustelle: [34.0, 27.2, 22.8, 16.8],    // schnellster gefundener Lauf 14.20, üblich 24.2
  schwerkraft: [36.9, 29.6, 24.8, 18.6],  // schnellster gefundener Lauf 15.96, üblich 26.3
};

// Stufe für eine Zeit: Index in MEDALS, -1 = keine. Es zählt die Zeit, wie sie angezeigt wird, auf Hundertstel
export function medalFor(id, time) {
  if (!time || !times[id]) return -1;
  const t = Math.round(time * 100) / 100;
  return times[id].findLastIndex(limit => t <= limit);
}
// Nächstes Ziel, das man zeigen darf; nach Gold kommt nichts mehr
export function nextMedal(id, time) {
  const i = medalFor(id, time) + 1;
  return times[id] && i <= GOLD ? { i, limit: times[id][i] } : null;
}

// Medaille mit Band als SVG. off: noch nicht geholt, nur der Umriss
export function medalIcon(i, off = false) {
  const { color, dark, name } = MEDALS[i], box = document.createElement('span');
  box.className = `medal${off ? ' off' : ''}`;
  // Mint hat einen gezackten Rand und ein Blatt statt des Sterns
  const rim = Array.from({ length: 32 }, (_, k) => { const a = k * Math.PI / 16, r = k % 2 ? 9.4 : 11.4; return `${(12 + r * Math.sin(a)).toFixed(1)},${(20 - r * Math.cos(a)).toFixed(1)}`; }).join(' ');
  const star = Array.from({ length: 10 }, (_, k) => { const a = k * Math.PI / 5, r = k % 2 ? 2.5 : 5.6; return `${(12 + r * Math.sin(a)).toFixed(1)},${(20 - r * Math.cos(a)).toFixed(1)}`; }).join(' ');
  box.innerHTML = `<svg viewBox="0 0 24 32" role="img" aria-label="${name}${off ? ', noch nicht geholt' : ''}">` + (off
    ? '<circle cx="12" cy="20" r="9" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3.4 2.25"/>'
    : `<path d="M4 0h7l3 11H8z" fill="#d93a26"/><path d="M20 0h-7l-3 11h6z" fill="#14303b"/>` +
      (i === MINT ? `<polygon points="${rim}" fill="${color}" stroke="${dark}" stroke-width="1.2"/><path d="M7 25C5.5 17 10 13.5 17.5 14.5 18.5 22 14.5 26 7 25zM7 25l6.5-6.5" fill="${dark}" stroke="${color}" stroke-width="1.1"/>`
        : `<circle cx="12" cy="20" r="10" fill="${color}" stroke="${dark}" stroke-width="1.5"/><polygon points="${star}" fill="${dark}"/>`)) + '</svg>';
  return box;
}
