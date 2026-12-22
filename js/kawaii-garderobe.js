// =============================================================
//  Wiwang Law – Mochis Garderobe ✂ (Fell, Hüte, Schmuck, Begleiter, Freunde)
//  Zeichnet alles, was in js/kawaii-katalog-*.js nur beschrieben ist.
//  Mochi: js/kawaii-mochi.js · Gestaltung: css/13-kawaii-designs.css
//
//  Zeichenfläche von Mochi: 120 × 120. Körper Ellipse (60,82) 46×36, Ohren
//  (40,34) und (80,34) 12×27, Augen (45,78)/(75,78), Mund (60,88),
//  Hutlinie y ≈ 50, Halsschmuck y ≈ 98–118.
//  Tiere (Begleiter, Freunde): Baukasten auf 100 × 100, siehe tierBild().
// =============================================================

let kwBildNr = 0;
const KW_TINTE = "#4a2a44";
const kwTeil = (liste, namen, ...werte) => String(namen || "keine").split("+").map((n) => (liste[n] || liste.keine)(...werte)).join("");
const kwStern = (x, y, r, f, extra = "") => {
  const k = r * 0.38;
  return `<path d="M${x} ${y - r}L${x + k} ${y - k}L${x + r} ${y}L${x + k} ${y + k}L${x} ${y + r}L${x - k} ${y + k}L${x - r} ${y}L${x - k} ${y - k}Z" fill="${f}" ${extra}/>`;
};
const kwHerz = (x, y, r, f, extra = "") => `<path d="M${x} ${y + r}s${-r} ${-r * 0.65} ${-r} ${-r * 1.3}a${r * 0.55} ${r * 0.55} 0 0 1 ${r} ${-r * 0.28} ${r * 0.55} ${r * 0.55} 0 0 1 ${r} ${r * 0.28}c0 ${r * 0.65} ${-r} ${r * 1.3} ${-r} ${r * 1.3}z" fill="${f}" ${extra}/>`;
const kwBlume = (x, y, r, f, mitte = "#fff3b0") => `<g fill="${f}">${[0, 72, 144, 216, 288].map((w) => `<circle cx="${(x + Math.sin((w * Math.PI) / 180) * r * 0.62).toFixed(1)}" cy="${(y - Math.cos((w * Math.PI) / 180) * r * 0.62).toFixed(1)}" r="${(r * 0.48).toFixed(1)}"/>`).join("")}</g><circle cx="${x}" cy="${y}" r="${(r * 0.36).toFixed(1)}" fill="${mitte}"/>`;

// ---------- Fellmuster ----------
// k = auf dem Körper (wird am Körper abgeschnitten), l/r = linkes/rechtes Ohr. f = Musterfarbe
const FELL_MUSTER = {
  flecken: (f) => ({ k: `<path d="M12 70q6-20 26-22 14 0 12 14-2 14-16 15-18 3-22-7z" fill="${f}"/><path d="M82 96q14-10 24-2-2 18-20 24-14-8-4-22z" fill="${f}"/><path d="M66 46q12-2 14 6-4 8-13 5-6-6-1-11z" fill="${f}"/>`, r: `<ellipse cx="80" cy="13" rx="13" ry="10" fill="${f}"/>` }),
  streifen: (f) => ({ k: `<g fill="none" stroke="${f}" stroke-width="4.2" stroke-linecap="round"><path d="M60 46v13M50 47l2 9M70 47l-2 9"/><path d="M13 76q8 0 12 4M14 88q8-1 12 3M107 76q-8 0-12 4M106 88q-8-1-12 3M22 104q7-4 12-1M98 104q-7-4-12-1"/></g>`, l: `<path d="M28 18h9M28 26h7" stroke="${f}" stroke-width="3.6"/>`, r: `<path d="M92 18h-9M92 26h-7" stroke="${f}" stroke-width="3.6"/>` }),
  zebra: (f) => ({ k: `<g fill="${f}"><path d="M56 44h8l-4 18zM42 46l9 1-1 16zM78 46l-9 1 1 16z"/><path d="M12 70l16 5-15 4zM12 84l18 3-17 6zM18 100l17-4-12 11zM108 70l-16 5 15 4zM108 84l-18 3 17 6zM102 100l-17-4 12 11z"/><path d="M40 118l5-14 5 14zM70 118l5-14 5 14z"/></g>`, l: `<path d="M27 12l12 4-12 4zM27 28l10 3-10 4z" fill="${f}"/>`, r: `<path d="M93 12l-12 4 12 4zM93 28l-10 3 10 4z" fill="${f}"/>` }),
  maske: (f) => ({ k: `<path d="M13 86q16-10 30 2 17 14 34 0 14-12 30-2-2 34-47 34t-47-34z" fill="${f}"/>`, l: `<ellipse cx="40" cy="8" rx="13" ry="8" fill="${KW_TINTE}" opacity=".75"/>`, r: `<ellipse cx="80" cy="8" rx="13" ry="8" fill="${KW_TINTE}" opacity=".75"/>` }),
  panda: (f) => ({ k: `<ellipse cx="43" cy="78" rx="11" ry="13" fill="${f}" transform="rotate(18 43 78)"/><ellipse cx="77" cy="78" rx="11" ry="13" fill="${f}" transform="rotate(-18 77 78)"/><g fill="#fff"><circle cx="45" cy="78" r="7.4"/><circle cx="75" cy="78" r="7.4"/></g><path d="M12 104q48-16 96 0v18H12z" fill="${f}"/>`, l: `<rect x="26" y="4" width="28" height="60" fill="${f}"/>`, r: `<rect x="66" y="4" width="28" height="60" fill="${f}"/>` }),
  rosetten: (f) => ({ k: `<g fill="none" stroke="${f}" stroke-width="2.8" stroke-linecap="round">${[[24, 66], [38, 56], [60, 52], [83, 56], [97, 67], [20, 84], [101, 85], [30, 103], [48, 109], [72, 109], [90, 103]].map(([x, y]) => `<path d="M${x - 4} ${y - 1}a4 4 0 0 1 6-3M${x + 4} ${y}a4 4 0 0 1-3 4M${x - 2} ${y + 4}a4 4 0 0 1-2-2"/><circle cx="${x}" cy="${y}" r="1.1"/>`).join("")}</g>`, l: `<path d="M34 16a4 4 0 0 1 6-2M44 26a4 4 0 0 1-3 4" fill="none" stroke="${f}" stroke-width="2.6"/>`, r: `<path d="M74 16a4 4 0 0 1 6-2M84 26a4 4 0 0 1-3 4" fill="none" stroke="${f}" stroke-width="2.6"/>` }),
  punkte: (f) => ({ k: `<g fill="${f}">${[[22, 72, 5], [36, 58, 4], [60, 53, 5], [84, 58, 4], [98, 72, 5], [24, 98, 4], [44, 109, 5], [76, 109, 5], [96, 98, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`, l: `<circle cx="40" cy="15" r="4" fill="${f}"/>`, r: `<circle cx="80" cy="15" r="4" fill="${f}"/>` }),
  streusel: (f) => ({ k: `<g stroke-width="3" stroke-linecap="round">${[[24, 66, 30, 62, f], [44, 52, 48, 56, "#ffb703"], [66, 51, 71, 50, "#5ec8f2"], [88, 58, 90, 63, f], [100, 76, 104, 79, "#ffb703"], [16, 84, 21, 86, "#3ddc97"], [28, 104, 33, 101, "#5ec8f2"], [46, 112, 52, 111, f], [70, 110, 74, 113, "#3ddc97"], [92, 100, 96, 104, f]].map(([a, b, c, d, x]) => `<path d="M${a} ${b}L${c} ${d}" stroke="${x}"/>`).join("")}</g>`, l: `<path d="M36 14l5 2M42 24l-3 3" stroke="${f}" stroke-width="2.6" stroke-linecap="round"/>`, r: `<path d="M77 16l5-2M82 25l3 3" stroke="#3ddc97" stroke-width="2.6" stroke-linecap="round"/>` }),
  blumen: (f) => ({ k: [[25, 66, 7], [60, 53, 6.5], [95, 66, 7], [22, 95, 6], [98, 95, 6], [43, 110, 6], [77, 110, 6]].map(([x, y, r]) => kwBlume(x, y, r, f, "#ffd36b")).join(""), l: kwBlume(40, 15, 5, f, "#ffd36b"), r: kwBlume(80, 15, 5, f, "#ffd36b") }),
  herzen: (f) => ({ k: [[24, 68, 5], [42, 54, 4], [62, 52, 5], [82, 55, 4], [97, 69, 5], [25, 98, 4], [46, 110, 5], [75, 110, 4.5], [95, 99, 4.5]].map(([x, y, r]) => kwHerz(x, y, r, f)).join(""), l: kwHerz(40, 15, 4, f), r: kwHerz(80, 15, 4, f) }),
  sterne: (f) => ({ k: [[24, 68, 6], [42, 54, 4], [62, 52, 6], [83, 55, 4], [97, 69, 6], [25, 99, 5], [47, 110, 5], [75, 110, 5], [95, 99, 5]].map(([x, y, r]) => kwStern(x, y, r, f)).join(""), l: kwStern(40, 15, 5, f), r: kwStern(80, 15, 5, f) }),
  karo: (f) => ({ k: `<g fill="${f}" opacity=".45">${[14, 38, 62, 86].map((x) => `<rect x="${x}" y="44" width="12" height="78"/>`).join("")}${[50, 74, 98].map((y) => `<rect x="10" y="${y}" width="100" height="12"/>`).join("")}</g>`, l: `<rect x="26" y="12" width="30" height="8" fill="${f}" opacity=".45"/>`, r: `<rect x="66" y="12" width="30" height="8" fill="${f}" opacity=".45"/>` }),
  bauch: (f) => ({ k: `<ellipse cx="60" cy="104" rx="30" ry="19" fill="${f}"/><ellipse cx="60" cy="91" rx="14" ry="9" fill="${f}"/>`, l: "", r: "" }),
  ruecken: (f) => ({ k: `<path d="M8 84Q12 44 60 44t52 40q-10-8-20-6-10-12-16-10-8 6-16 12-8-6-16-12-6-2-16 10-10-2-20 6z" fill="${f}"/>`, l: `<rect x="26" y="4" width="28" height="30" fill="${f}"/>`, r: `<rect x="66" y="4" width="28" height="30" fill="${f}"/>` }),
  glasur: (f) => ({ k: `<path d="M8 40h104v32q-6 10-10 0-3-8-8 1-5 14-10 0-4-9-9-2-5 12-10 0-5-7-10 0-5 9-9 0-5-8-10 2-6 12-10 0-4-9-9-1-5 6-9-1-5-3-9 1z" fill="${f}"/><path d="M22 58q8-8 18-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`, l: `<path d="M26 4h28v18q-4 6-7 0-3 5-7 0-3 6-7 0-4 4-7 0z" fill="${f}"/>`, r: `<path d="M66 4h28v18q-4 6-7 0-3 5-7 0-3 6-7 0-4 4-7 0z" fill="${f}"/>` }),
  schuppen: (f) => ({ k: `<g fill="none" stroke="${f}" stroke-width="2.2">${[52, 62, 100, 110].map((y, i) => Array.from({ length: 9 }, (_, n) => { const x = 8 + n * 13 + (i % 2) * 6.5; return `<path d="M${x - 6.5} ${y}a6.5 6.5 0 0 0 13 0"/>`; }).join("")).join("")}</g>`, l: `<path d="M30 16a5 5 0 0 0 10 0a5 5 0 0 0 10 0" fill="none" stroke="${f}" stroke-width="2"/>`, r: `<path d="M70 16a5 5 0 0 0 10 0a5 5 0 0 0 10 0" fill="none" stroke="${f}" stroke-width="2"/>` }),
  galaxie: (f) => ({ k: `<ellipse cx="32" cy="66" rx="34" ry="15" fill="${f}" opacity=".5" transform="rotate(-24 32 66)"/><ellipse cx="88" cy="104" rx="30" ry="14" fill="#6ee7ff" opacity=".4" transform="rotate(-20 88 104)"/><g fill="#fff">${[[24, 74], [36, 57], [54, 52], [70, 55], [88, 62], [100, 78], [22, 92], [34, 106], [52, 112], [74, 108], [94, 98]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.1 : 1.8}"/>`).join("")}</g>${kwStern(84, 53, 5, "#fff3b0")}${kwStern(27, 100, 4, "#fff3b0")}`, l: `<ellipse cx="40" cy="16" rx="12" ry="8" fill="${f}" opacity=".5"/><circle cx="37" cy="13" r="1.4" fill="#fff"/>`, r: `<ellipse cx="80" cy="16" rx="12" ry="8" fill="#6ee7ff" opacity=".4"/><circle cx="83" cy="13" r="1.4" fill="#fff"/>` }),
  naehte: (f) => ({ k: `<g fill="none" stroke="${f}" stroke-width="2.4" stroke-linecap="round"><path d="M22 66q12-4 16-14M22 60l5 5M28 56l5 6M86 100q8-2 14 4M88 96l1 8M95 97l-1 8"/><path d="M52 106h16M55 103v6M60 103v6M65 103v6"/></g><rect x="70" y="48" width="16" height="13" rx="2" fill="${f}" opacity=".3" stroke="${f}" stroke-dasharray="3 2"/>`, l: `<path d="M30 20l18-3M35 15l1 8M42 14l1 8" stroke="${f}" stroke-width="2" stroke-linecap="round"/>`, r: "" }),
  patchwork: (f) => ({ k: `<g stroke="#fff" stroke-width="1.6" stroke-dasharray="3 2.4"><rect x="8" y="44" width="30" height="26" fill="${f}" opacity=".55"/><rect x="66" y="44" width="28" height="22" fill="#7ee0c3" opacity=".6"/><rect x="86" y="66" width="28" height="28" fill="#ffd36b" opacity=".6"/><rect x="12" y="92" width="26" height="28" fill="#9cc7ff" opacity=".6"/><rect x="60" y="100" width="28" height="22" fill="${f}" opacity=".5"/></g>`, l: `<rect x="26" y="4" width="28" height="18" fill="#ffd36b" opacity=".6" stroke="#fff" stroke-dasharray="3 2.4"/>`, r: `<rect x="66" y="4" width="28" height="18" fill="${f}" opacity=".5" stroke="#fff" stroke-dasharray="3 2.4"/>` }),
  blitze: (f) => ({ k: `<g fill="${f}"><path d="M24 60l8-2-4 7 6-1-11 13 3-9-6 1zM92 58l8 2-3 6 6 1-12 11 3-9-5-1zM56 48l8 0-4 6 5 1-9 9 2-7-5 0zM40 104l7 0-4 5 5 1-8 8 2-6-5 0zM78 103l7 1-4 5 5 1-9 8 2-7-4 0z"/></g>`, l: `<path d="M37 10l7 0-4 5 5 1-8 9 2-7-5 0z" fill="${f}"/>`, r: `<path d="M77 10l7 0-4 5 5 1-8 9 2-7-5 0z" fill="${f}"/>` }),
  noten: (f) => ({ k: `<g fill="${f}" font-family="serif" font-weight="800">${[[18, 74, 15, "♪"], [50, 58, 14, "♫"], [90, 70, 15, "♪"], [24, 106, 14, "♫"], [54, 116, 13, "♪"], [84, 108, 15, "♫"]].map(([x, y, s, z]) => `<text x="${x}" y="${y}" font-size="${s}">${z}</text>`).join("")}</g>`, l: `<text x="34" y="20" font-size="13" fill="${f}">♪</text>`, r: `<text x="75" y="20" font-size="13" fill="${f}">♪</text>` }),
  paragrafen: (f) => ({ k: `<g fill="${f}" font-family="serif" font-weight="800">${[[17, 76, 17], [38, 60, 14], [58, 58, 16], [80, 61, 14], [94, 77, 17], [24, 104, 15], [45, 115, 14], [68, 116, 15], [89, 106, 15]].map(([x, y, s]) => `<text x="${x}" y="${y}" font-size="${s}">§</text>`).join("")}</g>`, l: `<text x="35" y="21" font-size="14" font-weight="800" font-family="serif" fill="${f}">§</text>`, r: `<text x="75" y="21" font-size="14" font-weight="800" font-family="serif" fill="${f}">§</text>` }),
  schnee: (f) => ({ k: `<g fill="none" stroke="${f}" stroke-width="1.7" stroke-linecap="round">${[[24, 70, 6], [44, 55, 4.5], [64, 52, 5.5], [86, 57, 4.5], [98, 73, 6], [25, 100, 5], [48, 110, 5], [74, 110, 5], [95, 99, 5]].map(([x, y, r]) => [0, 60, 120].map((w) => `<path d="M${x - r} ${y}h${2 * r}" transform="rotate(${w} ${x} ${y})"/>`).join("")).join("")}</g>`, l: `<path d="M35 15h10M37.5 10.7l5 8.6M42.5 10.7l-5 8.6" stroke="${f}" stroke-width="1.6" stroke-linecap="round"/>`, r: `<path d="M75 15h10M77.5 10.7l5 8.6M82.5 10.7l-5 8.6" stroke="${f}" stroke-width="1.6" stroke-linecap="round"/>` }),
  wellen: (f) => ({ k: `<g fill="none" stroke="${f}" stroke-width="3" stroke-linecap="round">${[54, 64, 102, 111].map((y) => `<path d="M6 ${y}q7-6 14 0t14 0 14 0 14 0 14 0 14 0 14 0 14 0"/>`).join("")}</g>`, l: `<path d="M26 16q4-4 7 0t7 0 7 0 7 0" fill="none" stroke="${f}" stroke-width="2.6"/>`, r: `<path d="M66 16q4-4 7 0t7 0 7 0 7 0" fill="none" stroke="${f}" stroke-width="2.6"/>` }),
  tropfen: (f) => ({ k: `<g fill="${f}">${[[26, 68, 5], [44, 55, 4], [62, 53, 5], [84, 57, 4], [96, 71, 5], [26, 100, 4], [48, 110, 4.5], [74, 111, 4.5], [95, 100, 4]].map(([x, y, r]) => `<path d="M${x} ${y - r * 1.5}q${r} ${r * 1.2} ${r} ${r * 1.8}a${r} ${r} 0 0 1 ${-2 * r} 0q0 ${-r * 0.6} ${r} ${-r * 1.8}z"/>`).join("")}</g>`, l: "", r: "" }),
  ringel: (f) => ({ k: `<g fill="${f}">${[46, 60, 98, 111].map((y) => `<rect x="8" y="${y}" width="104" height="7"/>`).join("")}</g>`, l: `<rect x="26" y="12" width="28" height="6" fill="${f}"/><rect x="26" y="24" width="28" height="6" fill="${f}"/>`, r: `<rect x="66" y="12" width="28" height="6" fill="${f}"/><rect x="66" y="24" width="28" height="6" fill="${f}"/>` }),
  pixel: (f) => ({ k: `<g fill="${f}">${[[16, 66], [24, 66], [24, 58], [56, 50], [64, 50], [64, 58], [92, 60], [100, 68], [92, 68], [20, 98], [28, 106], [28, 98], [52, 110], [60, 110], [84, 106], [92, 98], [92, 106]].map(([x, y]) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="8"/>`).join("")}</g>`, l: `<path d="M34 12h7v7h-7zM41 19h6v6h-6z" fill="${f}"/>`, r: `<path d="M74 12h7v7h-7zM81 19h6v6h-6z" fill="${f}"/>` }),
  verlauf: (f, nr) => ({ k: `<defs><linearGradient id="kwv${nr}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f}" stop-opacity="0"/><stop offset="1" stop-color="${f}"/></linearGradient></defs><rect x="10" y="44" width="100" height="78" fill="url(#kwv${nr})"/>`, l: `<rect x="26" y="4" width="28" height="18" fill="${f}" opacity=".7"/>`, r: `<rect x="66" y="4" width="28" height="18" fill="${f}" opacity=".7"/>` }),
  regenbogen: (f, nr) => {
    const bunt = (id, x2, y2) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${["#ffb3c7", "#ffd9a0", "#fff3a0", "#bdf5c4", "#aee0ff", "#d8bdff"].map((c, i) => `<stop offset="${i * 0.2}" stop-color="${c}"/>`).join("")}</linearGradient></defs>`;
    return { k: `${bunt(`kwb${nr}`, 1, 0.35)}<rect x="10" y="44" width="100" height="78" fill="url(#kwb${nr})"/>`, l: `${bunt(`kwbl${nr}`, 0, 1)}<rect x="26" y="4" width="28" height="60" fill="url(#kwbl${nr})"/>`, r: `<rect x="66" y="4" width="28" height="60" fill="url(#kwbl${nr})"/>` };
  },
  mauer: (f) => ({ k: `<path d="M8 56h104M8 68h104M8 98h104M8 109h104M34 44v12M60 44v12M86 44v12M22 56v12M47 56v12M73 56v12M98 56v12M18 98v11M42 98v11M78 98v11M102 98v11M34 109v11M60 109v11M86 109v11" fill="none" stroke="${f}" stroke-width="2.4"/>`, l: `<path d="M26 16h28M26 26h28M40 6v10M34 16v10M46 26v10" fill="none" stroke="${f}" stroke-width="2.2"/>`, r: `<path d="M66 16h28M66 26h28M80 6v10M74 16v10M86 26v10" fill="none" stroke="${f}" stroke-width="2.2"/>` }),
  strick: (f) => ({ k: `<g fill="none" stroke="${f}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${[52, 61, 100, 109].map((y) => `<path d="M10 ${y}${"l5 5 5-5".repeat(10)}"/>`).join("")}</g>`, l: `<path d="M29 14l5.5 5 5.5-5 5.5 5 5.5-5" fill="none" stroke="${f}" stroke-width="2.4"/>`, r: `<path d="M69 14l5.5 5 5.5-5 5.5 5 5.5-5" fill="none" stroke="${f}" stroke-width="2.4"/>` }),
  leitung: (f) => ({ k: `<g fill="none" stroke="${f}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 74h12l7-9h10M60 48v9l-7 6M104 74H92l-7-9H75M18 96h13l6 8h9M102 96H89l-6 8h-9M60 117v-9"/></g><g fill="${f}">${[[45, 65], [53, 63], [75, 65], [46, 104], [74, 104], [60, 108], [16, 74], [104, 74]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8"/>`).join("")}</g>`, l: `<path d="M40 8v9l-5 5v8" fill="none" stroke="${f}" stroke-width="2"/><circle cx="35" cy="31" r="2.4" fill="${f}"/>`, r: `<path d="M80 8v9l5 5v8" fill="none" stroke="${f}" stroke-width="2"/><circle cx="85" cy="31" r="2.4" fill="${f}"/>` }),
  laub: (f) => ({ k: `<g fill="${f}">${[[24, 68, 20], [43, 54, -30], [62, 53, 40], [84, 56, -20], [98, 72, 30], [24, 99, -40], [47, 111, 15], [76, 110, -25], [97, 98, 50]].map(([x, y, w]) => `<path d="M0-7q7 5 0 14-7-9 0-14zM0 5v5" stroke="${f}" stroke-width="1.4" transform="translate(${x} ${y}) rotate(${w})"/>`).join("")}</g>`, l: `<path d="M40 9q6 5 0 13-6-8 0-13z" fill="${f}"/>`, r: `<path d="M80 9q6 5 0 13-6-8 0-13z" fill="${f}"/>` }),
  loecher: (f) => ({ k: `<g fill="${f}">${[[24, 70, 7], [43, 55, 4.5], [63, 54, 7], [86, 60, 5], [99, 78, 6], [22, 95, 4.5], [40, 110, 6.5], [66, 112, 4.5], [86, 104, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`, l: `<circle cx="38" cy="15" r="4" fill="${f}"/>`, r: `<circle cx="82" cy="16" r="4" fill="${f}"/>` }),
  monde: (f) => ({ k: `<g fill="${f}">${[[24, 68], [44, 54], [64, 52], [85, 57], [98, 73], [25, 98], [48, 110], [76, 110], [95, 99]].map(([x, y]) => `<path d="M${x} ${y - 6}a6 6 0 1 0 5.5 8.500 5 5 0 0 1-5.5-8.500z"/>`).join("")}</g>`, l: `<path d="M41 9a6 6 0 1 0 5 8.500 5 5 0 0 1-5-8.500z" fill="${f}"/>`, r: `<path d="M81 9a6 6 0 1 0 5 8.500 5 5 0 0 1-5-8.500z" fill="${f}"/>` }),
  zahlen: (f) => ({ k: `<g fill="${f}" font-family="monospace" font-weight="800" font-size="11">${["1011010", "0110101"].map((z, i) => [54, 66, 104, 116].map((y, n) => (n % 2 === i ? `<text x="14" y="${y}" textLength="92">${z}01</text>` : "")).join("")).join("")}</g>`, l: `<text x="36" y="20" font-size="11" font-weight="800" font-family="monospace" fill="${f}">1</text>`, r: `<text x="76" y="20" font-size="11" font-weight="800" font-family="monospace" fill="${f}">0</text>` }),
  fragen: (f) => ({ k: `<g fill="${f}" font-family="sans-serif" font-weight="900">${[[17, 76, 17], [38, 60, 13], [57, 58, 16], [80, 60, 13], [94, 77, 17], [22, 105, 14], [46, 116, 13], [70, 116, 15], [90, 105, 14]].map(([x, y, s], i) => `<text x="${x}" y="${y}" font-size="${s}" transform="rotate(${i % 2 ? 14 : -12} ${x} ${y})">?</text>`).join("")}</g>`, l: `<text x="36" y="21" font-size="14" font-weight="900" font-family="sans-serif" fill="${f}">?</text>`, r: `<text x="76" y="21" font-size="14" font-weight="900" font-family="sans-serif" fill="${f}">?</text>` }),
  wirbel: (f) => ({ k: `<g fill="none" stroke="${f}" stroke-width="2.6" stroke-linecap="round">${[[24, 72], [43, 56], [64, 54], [87, 58], [98, 78], [24, 98], [48, 110], [76, 110], [95, 100]].map(([x, y]) => `<path d="M${x} ${y}q3-3 5 0 1 5-5 5.5-7 0-7-6.500 1-8 9-7"/>`).join("")}</g>`, l: `<path d="M40 16q3-2 4 1 0 4-4 4-6-1-5-6 1-6 7-5" fill="none" stroke="${f}" stroke-width="2.2"/>`, r: `<path d="M80 16q3-2 4 1 0 4-4 4-6-1-5-6 1-6 7-5" fill="none" stroke="${f}" stroke-width="2.2"/>` }),
  schach: (f) => ({ k: `<g fill="${f}">${[46, 58, 94, 106].map((y, n) => Array.from({ length: 5 }, (_, i) => `<rect x="${10 + i * 24 + (n % 2 ? 12 : 0)}" y="${y}" width="12" height="12"/>`).join("")).join("")}</g>`, l: `<path d="M28 8h12v10H28zM40 18h14v10H40z" fill="${f}"/>`, r: `<path d="M68 8h12v10H68zM80 18h14v10H80z" fill="${f}"/>` }),
  getunkt: (f) => ({ k: `<path d="M8 98q7 5 13 0t13 1 13-1 13 1 13-1 13 1 13-1 13 0v24H8z" fill="${f}"/>`, l: `<path d="M26 5h28v15q-4 5-7 0-4 6-7 0-4 5-7 0-4 4-7 0z" fill="${f}"/>`, r: `<path d="M66 5h28v15q-4 5-7 0-4 6-7 0-4 5-7 0-4 4-7 0z" fill="${f}"/>` }),
  halb: (f) => ({ k: `<rect x="60" y="44" width="52" height="78" fill="${f}"/>`, l: "", r: `<rect x="66" y="4" width="28" height="60" fill="${f}"/>` }),
  locken: (f) => ({ k: `<g fill="${f}" stroke="#fff" stroke-opacity=".6" stroke-width="1.4">${[[20, 72, 9], [33, 58, 9], [48, 51, 9], [64, 50, 9], [80, 53, 9], [94, 62, 9], [102, 76, 8], [20, 98, 9], [34, 109, 9], [50, 115, 8], [68, 115, 8], [84, 110, 9], [99, 99, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`, l: `<circle cx="40" cy="12" r="9" fill="${f}"/>`, r: `<circle cx="80" cy="12" r="9" fill="${f}"/>` }),
  brand: (f) => ({ k: `<path d="M8 74q12-32 52-32t52 32q-24-6-26 6-14 6-26-4-14 10-26 3-4-11-26-5z" fill="${f}" opacity=".8"/>`, l: `<rect x="26" y="4" width="28" height="24" fill="${f}" opacity=".8"/>`, r: "" }),
  mondgesicht: (f) => ({ k: `<path d="M60 46a40 34 0 0 0 0 72q-52 6-52-36t52-36z" fill="${f}" opacity=".55"/>`, l: `<rect x="26" y="4" width="28" height="60" fill="${f}" opacity=".55"/>`, r: "" }),
};
function fellTeile(b, nr) {
  const m = b && b.muster && FELL_MUSTER[b.muster] ? FELL_MUSTER[b.muster](b.mf || "#ff8cc6", nr) : null;
  if (!m) return null;
  const clip = (id, e) => `<clipPath id="${id}">${e}</clipPath>`;
  return {
    k: `<g class="kw-muster">${clip(`kwk${nr}`, `<ellipse cx="60" cy="82" rx="44.6" ry="34.6"/>`)}<g clip-path="url(#kwk${nr})">${m.k}</g></g>`,
    l: m.l ? `<g class="kw-muster">${clip(`kwl${nr}`, `<ellipse cx="40" cy="34" rx="10.6" ry="25.6"/>`)}<g clip-path="url(#kwl${nr})">${m.l}</g></g>` : "",
    r: m.r ? `<g class="kw-muster">${clip(`kwr${nr}`, `<ellipse cx="80" cy="34" rx="10.6" ry="25.6"/>`)}<g clip-path="url(#kwr${nr})">${m.r}</g></g>` : "",
  };
}

// Hüte, die schon in MOCHI_SVG gezeichnet sind (alt: true), dort herausholen
function hutZeichnung(b) {
  if (!b) return "";
  if (b.svg) return b.svg;
  const zeile = MOCHI_SVG.split("\n").find((z) => z.includes(`kw-hut-${b.id.replace(/^hu-/, "")}"`)) || "";
  return zeile.replace(/^\s*<g class="[^"]*">/, "").replace(/<\/g>\s*$/, "");
}
// Kleines Standbild von Mochi für Sammlung und Fundkarten
function mochiBild({ fell = null, hut = null, hals = null } = {}) {
  const nr = ++kwBildNr;
  const [f, rand] = fell ? fell.farben : ["#fff", "#f2b3d1"];
  const innen = (fell && fell.innen) || "#ffc6df";
  const m = fellTeile(fell, nr);
  const ohr = (x, teil) => `<g transform="rotate(${x < 60 ? -8 : 8} ${x} 60)"><ellipse cx="${x}" cy="34" rx="12" ry="27" fill="${f}" stroke="${rand}" stroke-width="3"/>${teil || ""}<ellipse cx="${x}" cy="36" rx="5.5" ry="18" fill="${innen}"/></g>`;
  return `<svg class="kw-bild" viewBox="0 0 120 122" aria-hidden="true">${ohr(40, m && m.l)}${ohr(80, m && m.r)}
    <ellipse cx="60" cy="82" rx="46" ry="36" fill="${f}" stroke="${rand}" stroke-width="3"/>${m ? m.k : ""}
    <ellipse cx="34" cy="90" rx="7.5" ry="4.2" fill="#ff9ec6" opacity=".85"/><ellipse cx="86" cy="90" rx="7.5" ry="4.2" fill="#ff9ec6" opacity=".85"/>
    <ellipse cx="45" cy="78" rx="5" ry="6.5" fill="${KW_TINTE}"/><circle cx="46.8" cy="75.6" r="1.9" fill="#fff"/><ellipse cx="75" cy="78" rx="5" ry="6.5" fill="${KW_TINTE}"/><circle cx="76.8" cy="75.6" r="1.9" fill="#fff"/>
    <path d="M54 88q3 4 6 0q3 4 6 0" fill="none" stroke="${KW_TINTE}" stroke-width="2.4" stroke-linecap="round"/>
    ${hals ? hals.svg : ""}${hut ? hutZeichnung(hut) : `<path d="M92 52c-5-6-13-6-12 0 1 5 8 6 12 0zm0 0c5-6 13-6 12 0-1 5-8 6-12 0z" fill="#ff6fb0" stroke="#fff" stroke-width="1.6"/><circle cx="92" cy="52" r="3" fill="#ff8cc6" stroke="#fff" stroke-width="1.4"/>`}</svg>`;
}

// Fell, Hut und Schmuck an der lebenden Mochi anbringen (von mochiAccessoire aufgerufen)
function garderobeAnlegen(el, { fell, hut, hals }) {
  const svg = el.querySelector("svg");
  if (!svg) return;
  const an = [fell, hut, hals].map((b) => (b ? b.id + (b.form ?? "") : "")).join("|"); // form: Gestalt von Wandelbarem
  if (el.dataset.garderobe === an) return;
  el.dataset.garderobe = an;
  svg.querySelectorAll(".kw-muster, .kw-hut-neu, .kw-hals").forEach((n) => n.remove());
  const neu = fell && !fell.alt;
  el.classList.toggle("fell-neu", !!neu);
  for (const [k, w] of [["--fell", neu && fell.farben[0]], ["--fell-rand", neu && fell.farben[1]], ["--fell-innen", neu && fell.innen]]) {
    if (w) el.style.setProperty(k, w); else el.style.removeProperty(k);
  }
  const teile = fellTeile(fell, "live");
  if (teile) {
    svg.querySelector(".kw-koerper > ellipse").insertAdjacentHTML("afterend", teile.k);
    if (teile.l) svg.querySelector(".kw-ohr.links > ellipse").insertAdjacentHTML("afterend", teile.l);
    if (teile.r) svg.querySelector(".kw-ohr.rechts > ellipse").insertAdjacentHTML("afterend", teile.r);
  }
  if (hals && hals.svg) svg.querySelector(".kw-koerper").insertAdjacentHTML("beforeend", `<g class="kw-hals">${hals.svg}</g>`);
  if (hut && hut.svg) svg.querySelector(".kw-zzz").insertAdjacentHTML("beforebegin", `<g class="kw-hut-neu">${hut.svg}</g>`);
  el.classList.toggle("hut-neu", !!(hut && hut.svg));
}

// ---------- Tier-Baukasten (Begleiter und neue Freunde) ----------
// tier: { form, f: [Haupt, Rand, Bauch, Akzent], ohren, schwanz, fluegel, muster, mund, extra, augen }
const TIER_FORM = {
  rund: { d: "M50 34c20 0 31 13 31 30S70 92 50 92 19 81 19 64s11-30 31-30z", kopf: 34, breit: 31, auge: 60 },
  birne: { d: "M50 28c14 0 20 9 21 20 1 10 12 16 12 28 0 12-13 17-33 17S17 88 17 76c0-12 11-18 12-28 1-11 7-20 21-20z", kopf: 28, breit: 22, auge: 50 },
  hoch: { d: "M50 24c17 0 25 14 25 34 0 22-8 35-25 35S25 80 25 58c0-20 8-34 25-34z", kopf: 24, breit: 24, auge: 50 },
  breit: { d: "M50 44c25 0 38 9 38 25S72 92 50 92 12 85 12 69s13-25 38-25z", kopf: 44, breit: 36, auge: 64 },
  tropfen: { d: "M50 20c6 14 30 26 30 48 0 16-13 25-30 25s-30-9-30-25c0-22 24-34 30-48z", kopf: 26, breit: 14, auge: 62 },
  geist: { d: "M50 26c19 0 28 14 28 32v32q-5 6-9 0-5-6-10 0-4 6-9 0-5-6-9 0-5 6-10 0-4-6-9 0V58c0-18 9-32 28-32z", kopf: 26, breit: 27, auge: 54, schwebt: true },
  stern: { d: "M50 18l9.5 21L82 41.5 65.5 57l5 24L50 69 29.5 81l5-24L18 41.5 40.5 39z", kopf: 24, breit: 14, auge: 50, schwebt: true },
  kuerbis: { d: "M50 41c7-6 17-5 21 1 12 2 17 13 17 24 0 16-12 26-38 26S12 82 12 66c0-11 5-22 17-24 4-6 14-7 21-1z", kopf: 38, breit: 36, auge: 62 },
  wolke: { d: "M28 88c-14 0-20-9-19-19 1-9 8-14 15-14 1-14 12-22 25-22 12 0 21 8 23 19 12 0 19 7 19 18s-8 18-20 18z", kopf: 35, breit: 38, auge: 62, schwebt: true },
  herz: { d: "M50 92C21 73 13 60 13 47c0-12 9-20 19-20 8 0 14 4 18 11 4-7 10-11 18-11 10 0 19 8 19 20 0 13-8 26-37 45z", kopf: 33, breit: 32, auge: 50, schwebt: true },
  wuerfel: { d: "M26 34h48q8 0 8 8v42q0 8-8 8H26q-8 0-8-8V42q0-8 8-8z", kopf: 34, breit: 28, auge: 60 },
};
const TIER_OHREN = {
  hase: (k, f, r, a) => `<ellipse cx="37" cy="${k - 12}" rx="7" ry="20" fill="${f}" stroke="${r}" stroke-width="2.4" transform="rotate(-10 37 ${k})"/><ellipse cx="63" cy="${k - 12}" rx="7" ry="20" fill="${f}" stroke="${r}" stroke-width="2.4" transform="rotate(10 63 ${k})"/><ellipse cx="37" cy="${k - 11}" rx="3" ry="13" fill="${a}" transform="rotate(-10 37 ${k})"/><ellipse cx="63" cy="${k - 11}" rx="3" ry="13" fill="${a}" transform="rotate(10 63 ${k})"/>`,
  katze: (k, f, r, a) => `<path d="M27 ${k + 14}l-2-24 20 11zM73 ${k + 14}l2-24-20 11z" fill="${f}" stroke="${r}" stroke-width="2.4" stroke-linejoin="round"/><path d="M30 ${k + 5}l-1-9 8 4.5zM70 ${k + 5}l1-9-8 4.5z" fill="${a}"/>`,
  baer: (k, f, r, a) => `<circle cx="28" cy="${k + 3}" r="9.5" fill="${f}" stroke="${r}" stroke-width="2.4"/><circle cx="72" cy="${k + 3}" r="9.5" fill="${f}" stroke="${r}" stroke-width="2.4"/><circle cx="28" cy="${k + 3}" r="4.5" fill="${a}"/><circle cx="72" cy="${k + 3}" r="4.5" fill="${a}"/>`,
  schlapp: (k, f, r) => `<path d="M30 ${k + 5}q-18-2-17 20 1 14 9 13 9-2 8-16zM70 ${k + 5}q18-2 17 20-1 14-9 13-9-2-8-16z" fill="${r}" stroke="${r}" stroke-width="1.5" stroke-linejoin="round"/>`,
  horn: (k, f, r, a) => `<path d="M43 ${k + 3}L50 ${k - 21}L57 ${k + 3}Z" fill="${a}" stroke="${r}" stroke-width="2" stroke-linejoin="round"/><path d="M46 ${k - 5}l7-3M45 ${k + 1}l10-3" stroke="#fff" stroke-width="1.6" opacity=".8"/>`,
  hoerner: (k, f, r, a) => `<path d="M33 ${k + 7}q-12-6-10-20 7 1 9 7 3 6 8 7zM67 ${k + 7}q12-6 10-20-7 1-9 7-3 6-8 7z" fill="${a}" stroke="${r}" stroke-width="2" stroke-linejoin="round"/>`,
  antenne: (k, f, r, a) => `<path d="M40 ${k + 3}q-3-14-11-16M60 ${k + 3}q3-14 11-16" fill="none" stroke="${r}" stroke-width="2.8" stroke-linecap="round"/><circle cx="28" cy="${k - 14}" r="4.5" fill="${a}" stroke="${r}" stroke-width="1.5"/><circle cx="72" cy="${k - 14}" r="4.5" fill="${a}" stroke="${r}" stroke-width="1.5"/>`,
  blatt: (k, f, r, a) => `<path d="M50 ${k + 3}v-10" stroke="${r}" stroke-width="3" stroke-linecap="round"/><path d="M50 ${k - 6}q-16 2-19-12 15-2 19 12zM50 ${k - 6}q16 2 19-12-15-2-19 12z" fill="${a}" stroke="${r}" stroke-width="1.8" stroke-linejoin="round"/>`,
  feder: (k, f, r, a) => `<path d="M50 ${k + 3}q-10-8-7-18 6 2 7 9 0-10 5-14 5 6 1 14 4-5 9-4 0 9-9 13z" fill="${a}" stroke="${r}" stroke-width="1.8" stroke-linejoin="round"/>`,
  flosse: (k, f, r, a) => `<path d="M38 ${k + 5}q0-18 14-23 10 10 11 23z" fill="${a}" stroke="${r}" stroke-width="2.2" stroke-linejoin="round"/>`,
  pilzhut: (k, f, r, a) => `<path d="M12 ${k + 15}q2-33 38-33t38 33q-38 9-76 0z" fill="${a}" stroke="${r}" stroke-width="2.4" stroke-linejoin="round"/><g fill="#fff" opacity=".9"><circle cx="34" cy="${k + 1}" r="5"/><circle cx="55" cy="${k - 7}" r="4.5"/><circle cx="70" cy="${k + 5}" r="4"/></g>`,
  flamme: (k, f, r, a) => `<path d="M50 ${k + 5}q-18-4-13-18 4 4 7 3-3-10 7-17 0 9 7 12 3-3 2-7 9 9 5 18-3 8-15 9z" fill="${a}" stroke="${r}" stroke-width="1.8" stroke-linejoin="round"/><path d="M50 ${k + 3}q-8-3-5-10 4 2 5-3 7 5 6 9-1 3-6 4z" fill="#fff3b0"/>`,
  kiemen: (k, f, r, a) => `<g fill="none" stroke="${a}" stroke-width="6" stroke-linecap="round"><path d="M26 ${k + 12}q-11-6-15-15M22 ${k + 20}q-12-2-19-7M22 ${k + 28}q-10 2-17-1M74 ${k + 12}q11-6 15-15M78 ${k + 20}q12-2 19-7M78 ${k + 28}q10 2 17-1"/></g><g fill="${a}" stroke="${r}" stroke-width="1.4"><circle cx="10" cy="${k - 4}" r="4"/><circle cx="2" cy="${k + 12}" r="4"/><circle cx="4" cy="${k + 27}" r="3.6"/><circle cx="90" cy="${k - 4}" r="4"/><circle cx="98" cy="${k + 12}" r="4"/><circle cx="96" cy="${k + 27}" r="3.6"/></g>`,
  stacheln: (k, f, r, a) => `<path d="M16 ${k + 34}l-9-7 11-3-7-10 12 1-3-12 11 6 1-12 9 9 5-11 5 11 9-9 1 12 11-6-3 12 12-1-7 10 11 3-9 7z" fill="${a}" stroke="${r}" stroke-width="2" stroke-linejoin="round"/>`,
  elch: (k, f, r, a) => `<path d="M36 ${k + 7}q-6-12-14-12-9 1-13-7M22 ${k - 5}q-1-7-6-11M64 ${k + 7}q6-12 14-12 9 1 13-7M78 ${k - 5}q1-7 6-11" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round"/>`,
  maus: (k, f, r, a) => `<g stroke="${r}" stroke-width="2.4"><circle cx="25" cy="${k}" r="14" fill="${f}"/><circle cx="75" cy="${k}" r="14" fill="${f}"/></g><circle cx="25" cy="${k}" r="8" fill="${a}"/><circle cx="75" cy="${k}" r="8" fill="${a}"/>`,
  kamm: (k, f, r, a) => `<path d="M35 ${k + 5}q-5-11 5-13 1-9 9-8 7-5 11 4 10 0 5 13-14 5-30 4z" fill="${a}" stroke="${r}" stroke-width="2" stroke-linejoin="round"/>`,
  zipfel: (k, f, r, a) => `<path d="M24 ${k + 12}Q34 ${k - 24} 66 ${k - 27}q-7 11 10 39-26 9-52 0z" fill="${a}" stroke="${r}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="66" cy="${k - 26}" r="5" fill="#fff" stroke="${r}" stroke-width="1.6"/>`,
  puschel: (k, f, r, a) => `<g fill="${a}" stroke="${r}" stroke-width="2"><circle cx="24" cy="${k + 10}" r="10"/><circle cx="76" cy="${k + 10}" r="10"/><circle cx="41" cy="${k - 1}" r="9"/><circle cx="59" cy="${k - 1}" r="9"/><circle cx="50" cy="${k - 9}" r="9"/></g>`,
  stiel: (k, f, r, a) => `<path d="M45 ${k + 5}q-1-11-7-15l8-3q8 4 9 18z" fill="${a}" stroke="${r}" stroke-width="2" stroke-linejoin="round"/>`,
  keine: () => "",
};
const TIER_SCHWANZ = {
  fuchs: (f, r, a) => `<path d="M74 82q24 2 20-28-10 2-14 11-5 8-14 9z" fill="${f}" stroke="${r}" stroke-width="2.4" stroke-linejoin="round"/><path d="M94 54q-7 1-10 8 6 2 10-1 1-4 0-7z" fill="${a}"/>`,
  katze: (f, r) => `<path d="M76 84q18 0 14-20-1-7 5-9" fill="none" stroke="${r}" stroke-width="8" stroke-linecap="round"/><path d="M76 84q18 0 14-20-1-7 5-9" fill="none" stroke="${f}" stroke-width="4.5" stroke-linecap="round"/>`,
  drache: (f, r, a) => `<path d="M72 84q22 4 22-18" fill="none" stroke="${r}" stroke-width="10" stroke-linecap="round"/><path d="M72 84q22 4 22-18" fill="none" stroke="${f}" stroke-width="6" stroke-linecap="round"/><path d="M94 70l-8-6 8-12 8 12z" fill="${a}" stroke="${r}" stroke-width="1.8" stroke-linejoin="round"/>`,
  fisch: (f, r, a) => `<path d="M76 70q14-3 20-16 4 9 0 16 4 7 0 16-6-13-20-16z" fill="${a}" stroke="${r}" stroke-width="2.2" stroke-linejoin="round"/>`,
  teufel: (f, r, a) => `<path d="M74 84q20 0 18-20" fill="none" stroke="${r}" stroke-width="3.6" stroke-linecap="round"/><path d="M92 66l-8-2 8-11 8 11z" fill="${a}" stroke="${r}" stroke-width="1.5" stroke-linejoin="round"/>`,
  pfau: (f, r, a) => `<g stroke="${r}" stroke-width="1.6">${[-62, -38, -14, 14, 38, 62].map((w) => `<g transform="rotate(${w} 50 74)"><path d="M46 60q-5-34 4-44 9 10 4 44z" fill="${f}"/><circle cx="50" cy="24" r="5" fill="${a}"/><circle cx="50" cy="24" r="2" fill="${r}"/></g>`).join("")}</g>`,
  ringel: (f, r, a) => `<path d="M74 84q26 2 21-32-12 2-15 13-5 9-14 10z" fill="${f}" stroke="${r}" stroke-width="2.4" stroke-linejoin="round"/><path d="M80 66q7 5 14 3M77 74q9 6 16 2M84 58q5 4 11 3" fill="none" stroke="${a}" stroke-width="3.6"/>`,
  biber: (f, r) => `<path d="M72 86q8-14 22-9 8 8 0 16-12 5-22-7z" fill="${r}" stroke="${r}" stroke-width="2" stroke-linejoin="round"/><path d="M78 81l12 11M84 77l10 10M79 90l10-13M87 93l7-11" stroke="${f}" stroke-width="1.2" opacity=".7"/>`,
  pferd: (f, r, a) => `<path d="M73 74q20-10 21 6 0 10 7 13-15 4-21-7-3-6-7-3z" fill="${a}" stroke="${r}" stroke-width="2" stroke-linejoin="round"/>`,
  stummel: (f, r) => `<circle cx="81" cy="80" r="7" fill="${f}" stroke="${r}" stroke-width="2.2"/>`,
  maus: (f, r) => `<path d="M75 87q17 4 18-8 0-9 6-10" fill="none" stroke="${r}" stroke-width="3.6" stroke-linecap="round"/>`,
  locke: (f, r) => `<path d="M77 77q10-8 13 0 1 7-6 6-6-3 1-9 7-5 13 2" fill="none" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>`,
  schnur: (f, r) => `<path d="M50 91q3 7 13 4t13 2q6 2 12-3" fill="none" stroke="${r}" stroke-width="2.2" stroke-linecap="round"/><path d="M45 95l5-6 5 6z" fill="${f}" stroke="${r}" stroke-width="2" stroke-linejoin="round"/>`,
  keine: () => "",
};
const TIER_FLUEGEL = {
  engel: (f, r) => `<path d="M24 62Q4 58 2 40q9 1 13 5-3-8 0-13 13 6 16 22zM76 62q20-4 22-22-9 1-13 5 3-8 0-13-13 6-16 22z" fill="#fff" stroke="${r}" stroke-width="2" stroke-linejoin="round"/>`,
  drache: (f, r, a) => `<path d="M24 60L4 34q0 14-2 20 6-1 8 3 1 5 6 6 5-2 8 3zM76 60l20-26q0 14 2 20-6-1-8 3-1 5-6 6-5-2-8 3z" fill="${a}" stroke="${r}" stroke-width="2" stroke-linejoin="round"/>`,
  fee: (f, r, a) => `<g fill="${a}" opacity=".7" stroke="${r}" stroke-width="1.6"><ellipse cx="13" cy="48" rx="9" ry="17" transform="rotate(-38 13 48)"/><ellipse cx="87" cy="48" rx="9" ry="17" transform="rotate(38 87 48)"/><ellipse cx="14" cy="70" rx="6" ry="11" transform="rotate(-110 14 70)"/><ellipse cx="86" cy="70" rx="6" ry="11" transform="rotate(110 86 70)"/></g>`,
  vogel: (f, r) => `<path d="M21 58Q6 60 5 76q9 2 17-6zM79 58q15 2 16 18-9 2-17-6z" fill="${f}" stroke="${r}" stroke-width="2.2" stroke-linejoin="round"/>`,
  flosse: (f, r, a) => `<path d="M20 64Q4 64 3 78q10 3 19-6zM80 64q16 0 17 14-10 3-19-6z" fill="${a}" stroke="${r}" stroke-width="2" stroke-linejoin="round"/>`,
  scheren: (f, r) => `<g fill="${f}" stroke="${r}" stroke-width="2.2" stroke-linejoin="round"><path d="M20 70Q8 66 9 54M80 70q12-4 11-16" fill="none" stroke-width="4.5" stroke-linecap="round"/><path d="M9 55Q-3 46 4 32q3-5 8-5-3 7 0 12 4-5 9-6 4 14-12 22zM91 55q12-9 5-23-3-5-8-5 3 7 0 12-4-5-9-6-4 14 12 22z"/></g>`,
  keine: () => "",
};
const TIER_MUSTER = {
  flecken: (a) => `<ellipse cx="30" cy="48" rx="11" ry="8" fill="${a}"/><ellipse cx="74" cy="76" rx="9" ry="11" fill="${a}"/><ellipse cx="60" cy="38" rx="7" ry="4" fill="${a}"/>`,
  streifen: (a) => `<g stroke="${a}" stroke-width="3.5" stroke-linecap="round"><path d="M50 34v9M42 35l1.5 7M58 35l-1.5 7M20 62l8 2M20 72l8 1M80 62l-8 2M80 72l-8 1"/></g>`,
  punkte: (a) => `<g fill="${a}"><circle cx="30" cy="48" r="3.5"/><circle cx="70" cy="46" r="4"/><circle cx="25" cy="68" r="3"/><circle cx="76" cy="66" r="3.5"/><circle cx="50" cy="39" r="3"/><circle cx="33" cy="84" r="3"/><circle cx="68" cy="85" r="3"/></g>`,
  sterne: (a) => kwStern(30, 47, 5, a) + kwStern(71, 46, 4.5, a) + kwStern(76, 72, 5, a) + kwStern(24, 74, 4, a) + kwStern(50, 40, 3.5, a),
  schuppen: (a) => `<g fill="none" stroke="${a}" stroke-width="2">${[0, 1, 2, 3, 4].map((i) => `<path d="M${22 + i * 11} 46a5.5 5.5 0 0 0 11 0"/>`).join("")}</g>`,
  herz: (a) => kwHerz(50, 78, 7, a),
  ringel: (a) => `<g fill="${a}"><rect x="6" y="38" width="88" height="7"/><rect x="6" y="76" width="88" height="6"/><rect x="6" y="87" width="88" height="6"/></g>`,
  maske: (a, y) => `<path d="M18 ${y - 2}q10-12 22-9 10 4 10 8 0-4 10-8 12-3 22 9-2 13-15 13-12 0-17-8-5 8-17 8-13 0-15-13z" fill="${a}" opacity=".85"/><g fill="#fff"><ellipse cx="39" cy="${y}" rx="7" ry="8"/><ellipse cx="61" cy="${y}" rx="7" ry="8"/></g>`,
  kerne: () => `<g fill="#fff3b0">${[[28, 44], [40, 38], [60, 38], [72, 44], [24, 58], [76, 58], [34, 72], [50, 76], [66, 72], [50, 88]].map(([x, y]) => `<path d="M${x} ${y - 3}q2.6 3 0 6-2.6-3 0-6z"/>`).join("")}</g>`,
  rippen: (a) => `<g fill="none" stroke="${a}" stroke-width="2.4" stroke-linecap="round" opacity=".75"><path d="M50 42v6M50 80v12M31 43q-10 24 2 46M69 43q10 24-2 46"/></g>`,
  keine: () => "",
};
const TIER_EXTRA = {
  haengeohren: (k, y, f, r) => `<path d="M31 ${k + 3}q-17 0-19 16-1 15 7 17 8 0 9-13 1-9 6-15zM69 ${k + 3}q17 0 19 16 1 15-7 17-8 0-9-13-1-9-6-15z" fill="${r}" stroke="${r}" stroke-width="1.6" stroke-linejoin="round"/>`,
  ruessel: (k, y, f, r) => `<path d="M50 ${y + 7}q-3 14 1 20 5 6 13 1" fill="none" stroke="${r}" stroke-width="13" stroke-linecap="round"/><path d="M50 ${y + 7}q-3 14 1 20 5 6 13 1" fill="none" stroke="${f}" stroke-width="8.4" stroke-linecap="round"/><path d="M46 ${y + 13}h7M46 ${y + 19}h7" stroke="${r}" stroke-width="1.5" stroke-linecap="round"/>`,
  zaehne: (k, y) => `<path d="M31 ${y + 9}q-5 15 8 18-5-8-2-17zM69 ${y + 9}q5 15-8 18 5-8 2-17z" fill="#fffaf0" stroke="#c9b48a" stroke-width="1.7" stroke-linejoin="round"/>`,
  brille: (k, y) => `<g fill="rgba(255,255,255,.25)" stroke="${KW_TINTE}" stroke-width="2.2"><circle cx="39" cy="${y}" r="8"/><circle cx="61" cy="${y}" r="8"/><path d="M47 ${y - 1}q3-3 6 0"/></g>`,
  monokel: (k, y) => `<circle cx="61" cy="${y}" r="8" fill="rgba(255,255,255,.3)" stroke="#d4a61c" stroke-width="2.2"/><path d="M67 ${y + 5}q5 8 1 18" fill="none" stroke="#d4a61c" stroke-width="1.5"/>`,
  zylinder: (k) => `<rect x="38" y="${k - 20}" width="24" height="22" rx="2" fill="#34302b"/><rect x="38" y="${k - 6}" width="24" height="4.5" fill="#ff6fb0"/><rect x="31" y="${k}" width="38" height="5" rx="2.5" fill="#2a2622"/>`,
  schleife: (k) => `<path d="M66 ${k + 5}c-4-5-11-5-10 0 1 4 7 5 10 0zm0 0c4-5 11-5 10 0-1 4-7 5-10 0z" fill="#ff6fb0" stroke="#fff" stroke-width="1.4"/>`,
  schal: () => `<path d="M24 76q26 14 52 0l1 7q-27 14-54 0z" fill="#ff5c7a"/><path d="M64 82l9 14-9 2-6-13z" fill="#e0455f"/>`,
  fliege: () => `<path d="M50 80l-10-6v12zM50 80l10-6v12z" fill="#34302b"/><circle cx="50" cy="80" r="3" fill="#ff6fb0"/>`,
  blume: (k) => kwBlume(66, k + 6, 9, "#ffb3d1", "#ffd36b"),
  schein: (k) => `<ellipse cx="50" cy="${k - 10}" rx="17" ry="4.5" fill="none" stroke="#ffe066" stroke-width="3.5"/>`,
  kristall: () => `<path d="M50 70l7 7-7 12-7-12z" fill="#9be8ff" stroke="#fff" stroke-width="1.5"/>`,
  krawatte: () => `<path d="M50 77l-5 3 3 5-4 9 6 5 6-5-4-9 3-5z" fill="#3d7fd6" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>`,
  tasse: () => `<g transform="translate(63 71)"><path d="M-1 0h17v8q0 7-7 7H6q-7 0-7-7z" fill="#fff" stroke="#a88fc0" stroke-width="1.8"/><path d="M16 2q7 0 6 5-1 4-7 4" fill="none" stroke="#a88fc0" stroke-width="1.8"/><path d="M4-4q-2-3 0-6M10-4q-2-3 0-6" fill="none" stroke="#c9b8d8" stroke-width="1.8" stroke-linecap="round"/></g>`,
  koffer: () => `<g transform="translate(60 75)"><path d="M7 0v-4h9v4" fill="none" stroke="#6f4520" stroke-width="2.2"/><rect width="23" height="16" rx="3" fill="#b87d48" stroke="#6f4520" stroke-width="1.8"/><path d="M0 7h23" stroke="#6f4520" stroke-width="1.4"/><rect x="9" y="4.5" width="5" height="5" rx="1" fill="#ffd36b"/></g>`,
  akte: () => `<g transform="translate(62 68) rotate(9)"><rect width="18" height="23" rx="2" fill="#fff" stroke="#a88fc0" stroke-width="1.8"/><path d="M4 6h10M4 11h10M4 16h6" stroke="#8a7ca0" stroke-width="1.8" stroke-linecap="round"/></g>`,
  lupe: () => `<circle cx="22" cy="72" r="10" fill="rgba(200,235,255,.6)" stroke="#6b4a2f" stroke-width="3.2"/><path d="M29 80l8 9" stroke="#6b4a2f" stroke-width="5" stroke-linecap="round"/>`,
  kopfhoerer: (k, y) => `<path d="M19 ${y}Q17 ${k - 8} 50 ${k - 8}T81 ${y}" fill="none" stroke="#4a5270" stroke-width="5"/><rect x="11" y="${y - 9}" width="12" height="19" rx="6" fill="#ff8cc6" stroke="#4a5270" stroke-width="1.8"/><rect x="77" y="${y - 9}" width="12" height="19" rx="6" fill="#ff8cc6" stroke="#4a5270" stroke-width="1.8"/>`,
  nachtmuetze: (k) => `<path d="M27 ${k + 9}Q32 ${k - 18} 56 ${k - 17}q20 2 23 23-6-7-13-7 5 5 5 11-22-7-44 0-3 1 0-10z" fill="#8fb4ff" stroke="#5d7fd0" stroke-width="2" stroke-linejoin="round"/><circle cx="79" cy="${k + 9}" r="5.5" fill="#fff" stroke="#5d7fd0" stroke-width="1.5"/>`,
  kochmuetze: (k) => `<path d="M35 ${k + 4}v-10q-9-2-7-11 3-8 12-5 3-8 11-6 8-2 11 6 10-2 11 6 1 8-8 10v10q-15 5-30 0z" fill="#fff" stroke="#cbbfd8" stroke-width="2" stroke-linejoin="round"/>`,
  nasenhorn: (k, y) => `<path d="M43 ${y + 7}Q46 ${y - 8} 53 ${y - 14}q3 12 4 21-7 4-14 0z" fill="#fff6e0" stroke="#b9a37a" stroke-width="2" stroke-linejoin="round"/>`,
  bart: (k, y) => `<path d="M33 ${y + 5}q8 5 17 0 9 5 17 0 4 18-9 24-3 6-8 7-5-1-8-7-13-6-9-24z" fill="#fff" stroke="#d5cbe0" stroke-width="1.8" stroke-linejoin="round"/><path d="M45 ${y + 12}q5 4 10 0" fill="none" stroke="${KW_TINTE}" stroke-width="2.2" stroke-linecap="round"/>`,
  haus: (k, y, f, r, a) => `<circle cx="74" cy="62" r="22" fill="${a}" stroke="${r}" stroke-width="2.4"/><path d="M74 62m0-4a4 4 0 1 1-4 4a8.5 8.5 0 1 1 8.5 8.5a14 14 0 1 1-14-14" fill="none" stroke="${r}" stroke-width="2.4" stroke-linecap="round"/>`,
  tentakel: (k, y, f, r) => `<g fill="none" stroke="${f}" stroke-width="7" stroke-linecap="round"><path d="M30 86q-6 8-14 5M41 90q-2 8-9 8M59 90q2 8 9 8M70 86q6 8 14 5"/></g>`,
  keine: () => "",
};
function tierGesicht(y, art, mund, a) {
  const auge = {
    normal: `<ellipse cx="39" cy="${y}" rx="4.6" ry="6" fill="${KW_TINTE}"/><circle cx="40.6" cy="${y - 2.2}" r="1.8" fill="#fff"/><ellipse cx="61" cy="${y}" rx="4.6" ry="6" fill="${KW_TINTE}"/><circle cx="62.6" cy="${y - 2.2}" r="1.8" fill="#fff"/>`,
    gross: `<circle cx="39" cy="${y}" r="7" fill="${KW_TINTE}"/><circle cx="41.5" cy="${y - 2.6}" r="2.6" fill="#fff"/><circle cx="37" cy="${y + 2.6}" r="1.3" fill="#fff"/><circle cx="61" cy="${y}" r="7" fill="${KW_TINTE}"/><circle cx="63.5" cy="${y - 2.6}" r="2.6" fill="#fff"/><circle cx="59" cy="${y + 2.6}" r="1.3" fill="#fff"/>`,
    froh: `<path d="M34 ${y + 1}q5-7 10 0M56 ${y + 1}q5-7 10 0" fill="none" stroke="${KW_TINTE}" stroke-width="2.8" stroke-linecap="round"/>`,
    muede: `<path d="M34 ${y}q5 4 10 0M56 ${y}q5 4 10 0" fill="none" stroke="${KW_TINTE}" stroke-width="2.6" stroke-linecap="round"/>`,
    eins: `<circle cx="50" cy="${y - 2}" r="10" fill="#fff" stroke="${KW_TINTE}" stroke-width="2"/><circle cx="50" cy="${y - 1}" r="5.5" fill="${KW_TINTE}"/><circle cx="52" cy="${y - 3.5}" r="2" fill="#fff"/>`,
  }[art] || "";
  const m = y + 9;
  const maul = {
    w: `<path d="M44 ${m}q3 4 6 0q3 4 6 0" fill="none" stroke="${KW_TINTE}" stroke-width="2.2" stroke-linecap="round"/>`,
    froh: `<path d="M44 ${m - 1}q6 9 12 0z" fill="${KW_TINTE}"/><path d="M47 ${m + 2.5}q3 2.5 6 0" stroke="#ff8cc6" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    schnabel: `<path d="M44 ${m - 4}h12l-6 8z" fill="#ff9f43" stroke="#e07b1a" stroke-width="1.2" stroke-linejoin="round"/>`,
    breit: `<path d="M36 ${m}q14 9 28 0" fill="none" stroke="${KW_TINTE}" stroke-width="2.4" stroke-linecap="round"/>`,
    zahn: `<path d="M43 ${m}q7 5 14 0" fill="none" stroke="${KW_TINTE}" stroke-width="2.2" stroke-linecap="round"/><path d="M46 ${m + 1}l2 4.5 2-3.8M50 ${m + 1.5}l2 4 2-4.5" fill="#fff" stroke="${KW_TINTE}" stroke-width=".9"/>`,
    ruessel: `<ellipse cx="50" cy="${m}" rx="8" ry="5.5" fill="${a}" stroke="${KW_TINTE}" stroke-width="1.5"/><circle cx="47" cy="${m}" r="1.4" fill="${KW_TINTE}"/><circle cx="53" cy="${m}" r="1.4" fill="${KW_TINTE}"/>`,
    o: `<ellipse cx="50" cy="${m + 1}" rx="3" ry="3.6" fill="${KW_TINTE}"/>`,
  }[mund] || "";
  return `<g class="kw-t-augen">${auge}</g><ellipse cx="29" cy="${y + 8}" rx="5" ry="3" fill="#ff9ec6" opacity=".8"/><ellipse cx="71" cy="${y + 8}" rx="5" ry="3" fill="#ff9ec6" opacity=".8"/>${maul}`;
}
// stufe: 0 Ei · 1 Baby · 2 groß · 3 prächtig. riss 0–1: wie weit das Ei schon offen ist
function tierBild(tier, stufe = 2, { riss = 0 } = {}) {
  const t = Object.assign({ form: "rund", ohren: "keine", schwanz: "keine", fluegel: "keine", muster: "keine", mund: "w", extra: "keine", augen: "normal" }, tier);
  const [f, r, bauch, a] = t.f;
  const nr = ++kwBildNr;
  if (stufe === 0) {
    const risse = riss > 0.66 ? `<path d="M24 58l8-6 7 8 8-9 7 9 8-8 7 8 7-5" fill="none" stroke="${r}" stroke-width="2.4" stroke-linejoin="round"/>` : riss > 0.33 ? `<path d="M36 55l8-5 6 8 7-7" fill="none" stroke="${r}" stroke-width="2.2" stroke-linejoin="round"/>` : "";
    return `<svg class="kw-bild kw-tier stufe-0" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="94" rx="24" ry="4" fill="rgba(0,0,0,.12)"/><g class="kw-t-koerper"><clipPath id="kwt${nr}"><path d="M50 18c18 0 29 24 29 43S67 93 50 93 21 80 21 61s11-43 29-43z"/></clipPath><path d="M50 18c18 0 29 24 29 43S67 93 50 93 21 80 21 61s11-43 29-43z" fill="${f}" stroke="${r}" stroke-width="2.6"/><g clip-path="url(#kwt${nr})"><path d="M14 66q9-8 18 0t18 0 18 0 18 0v34H14z" fill="${a}" opacity=".45"/><circle cx="38" cy="42" r="5" fill="${a}" opacity=".7"/><circle cx="60" cy="35" r="3.6" fill="${a}" opacity=".7"/><circle cx="65" cy="53" r="4.5" fill="${a}" opacity=".7"/></g><path d="M36 34q4-7 9-9" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>${risse}</g></svg>`;
  }
  const form = TIER_FORM[t.form] || TIER_FORM.rund;
  const k = form.kopf, y = form.auge;
  const baby = stufe === 1;
  const koerper = `
    ${baby ? "" : kwTeil(TIER_SCHWANZ, t.schwanz, f, r, a)}
    ${baby ? "" : `<g class="kw-t-fluegel">${(TIER_FLUEGEL[t.fluegel] || TIER_FLUEGEL.keine)(f, r, a)}</g>`}
    ${t.extra === "tentakel" ? TIER_EXTRA.tentakel(k, y, f, r, a) : ""}${t.extra === "haus" && !baby ? TIER_EXTRA.haus(k, y, f, r, a) : ""}
    ${t.ohren === "pilzhut" ? "" : kwTeil(TIER_OHREN, t.ohren, k, f, r, a)}
    ${form.schwebt || t.extra === "tentakel" ? "" : `<g fill="${t.fuss || f}" stroke="${r}" stroke-width="2.2"><ellipse cx="38" cy="92" rx="8" ry="5"/><ellipse cx="62" cy="92" rx="8" ry="5"/></g>`}
    <clipPath id="kwt${nr}"><path d="${form.d}"/></clipPath>
    <path d="${form.d}" fill="${f}" stroke="${r}" stroke-width="2.6" stroke-linejoin="round"/>
    <g clip-path="url(#kwt${nr})">${bauch ? `<ellipse cx="50" cy="${form.schwebt ? 78 : 86}" rx="${form.breit * 0.68}" ry="17" fill="${bauch}"/>` : ""}${(TIER_MUSTER[t.muster] || TIER_MUSTER.keine)(a, y)}</g>
    ${t.ohren === "pilzhut" ? TIER_OHREN.pilzhut(k, f, r, a) : ""}
    ${tierGesicht(t.ohren === "pilzhut" ? Math.max(y, k + 28) : y, baby ? (t.augen === "eins" ? "eins" : "gross") : t.augen, t.mund, a)}
    ${baby || ["tentakel", "haus"].includes(t.extra) ? "" : kwTeil(TIER_EXTRA, t.extra, t.ohren === "keine" ? k : k + 2, y, f, r, a)}`;
  if (baby) {
    // Das Baby sitzt noch in der halben Eierschale
    return `<svg class="kw-bild kw-tier stufe-1" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="95" rx="24" ry="4" fill="rgba(0,0,0,.12)"/><g class="kw-t-koerper"><g transform="translate(17 22) scale(.66)">${koerper}</g><path d="M24 70l7-6 6 7 7-8 6 8 6-8 7 8 6-7 7 6q-1 24-26 24T24 70z" fill="${f}" stroke="${r}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="38" cy="82" r="3.5" fill="${a}" opacity=".7"/><circle cx="60" cy="84" r="4" fill="${a}" opacity=".7"/></g></svg>`;
  }
  const pracht = stufe === 3 ? `<path d="M39 ${k + 3}l2-13 6 6 3-9 3 9 6-6 2 13z" fill="#ffd36b" stroke="#e0a800" stroke-width="1.6" stroke-linejoin="round" ${["keine", "schlapp", "baer", "katze"].includes(t.ohren) ? "" : `transform="translate(0 -1) rotate(-14 50 ${k})"`}/>${kwStern(12, 26, 6, "#ffe066", 'class="kw-t-funkel"')}${kwStern(90, 20, 5, "#fff3b0", 'class="kw-t-funkel zwei"')}${kwStern(8, 84, 4.5, "#ffe066", 'class="kw-t-funkel zwei"')}` : "";
  return `<svg class="kw-bild kw-tier stufe-${stufe}" viewBox="-4 -10 108 110" aria-hidden="true">${stufe === 3 ? `<circle cx="50" cy="56" r="50" fill="url(#kwg${nr})"/><defs><radialGradient id="kwg${nr}"><stop offset="0" stop-color="${a}" stop-opacity=".55"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient></defs>` : ""}<ellipse cx="50" cy="97" rx="26" ry="3.5" fill="rgba(0,0,0,.12)"/><g class="kw-t-koerper">${koerper}${pracht}</g></svg>`;
}

// ---------- Begleiter: sitzt neben Mochi und wächst ----------
const WACHSTUM_STUFEN = [{ ab: 0, name: "Ei" }, { ab: 15, name: "Baby" }, { ab: 50, name: "Groß" }, { ab: 100, name: "Prächtig" }];
const wachstumStufe = (w) => (w >= 100 ? 3 : w >= 50 ? 2 : w >= 15 ? 1 : 0);
const wachstumVon = (id) => (typeof schatz === "function" ? Number(schatz().wachstum[id]) || 0 : 0);
const begleiterBild = (b, w = wachstumVon(b.id)) => tierBild(b.tier, wachstumStufe(w), { riss: w / 15 });

let begleiterEl = null;
function begleiterZeigen() {
  const b = typeof schatzAusgeruestet === "function" ? belohnung(schatzAusgeruestet("begleiter")) : null;
  if (!b || !b.tier || !kawaiiAn()) { if (begleiterEl) { begleiterEl.remove(); begleiterEl = null; } return; }
  const w = wachstumVon(b.id);
  const stufe = wachstumStufe(w);
  if (!begleiterEl) {
    begleiterEl = document.createElement("button");
    begleiterEl.type = "button";
    begleiterEl.className = "kw-begleiter";
    begleiterEl.innerHTML = `<span class="kw-begleiter-bild"></span><span class="kw-sprechblase" aria-live="polite"></span>`;
    begleiterEl.addEventListener("click", begleiterKlick);
    document.body.append(begleiterEl);
  }
  const stand = `${b.id}:${stufe}:${stufe ? "" : Math.floor(w / 5)}`;
  begleiterEl.classList.toggle("schillert", typeof schatzSchillert === "function" && schatzSchillert(b.id));
  begleiterEl.setAttribute("aria-label", `${b.name}, dein Begleiter (${WACHSTUM_STUFEN[stufe].name}) – anklicken`);
  if (begleiterEl.dataset.stand === stand) return;
  const vorher = begleiterEl.dataset.stand;
  begleiterEl.dataset.stand = stand;
  begleiterEl.querySelector(".kw-begleiter-bild").innerHTML = begleiterBild(b, w);
  // Neue Stufe erreicht: kleines Fest
  if (vorher && vorher.startsWith(b.id + ":") && Number(vorher.split(":")[1]) < stufe) setTimeout(() => begleiterFest(b, stufe), 400);
}
function begleiterSagt(text, dauer = 3000) {
  if (!begleiterEl) return;
  begleiterEl.querySelector(".kw-sprechblase").textContent = text;
  begleiterEl.classList.add("spricht");
  clearTimeout(begleiterEl._timer);
  begleiterEl._timer = setTimeout(() => begleiterEl && begleiterEl.classList.remove("spricht"), dauer);
}
function begleiterFest(b, stufe) {
  if (!begleiterEl) return;
  const r = begleiterEl.getBoundingClientRect();
  kawaiiFunken(r.left + r.width / 2, r.top + 20, { anzahl: 22, weite: 90, oben: 40 });
  kawaiiTon(stufe === 3 ? "fanfare" : "zauber");
  begleiterSagt(["", "*knack* … Hallo Welt!", `Schau mal, wie groß ich bin!`, "Ich bin jetzt prächtig! ✨"][stufe], 4200);
  mochiSagt([`${b.name} schlüpft!! 🥚💕`, `${b.name} ist geschlüpft! 🐣`, `${b.name} ist aber groß geworden! ♡`, `Wow, ${b.name} ist prächtig! 👑`][stufe], 4200);
  if (stufe === 1 && typeof kawaiiSticker === "function") kawaiiSticker("schluepf");
}
function begleiterKlick() {
  const b = belohnung(schatzAusgeruestet("begleiter"));
  if (!b) return;
  const w = wachstumVon(b.id), stufe = wachstumStufe(w);
  begleiterEl.classList.remove("huepft");
  void begleiterEl.offsetWidth;
  begleiterEl.classList.add("huepft");
  const r = begleiterEl.getBoundingClientRect();
  kawaiiFunken(r.left + r.width / 2, r.top + 16, { anzahl: 6, weite: 44 });
  kawaiiTon(stufe === 0 ? "stopp" : b.ton || "piep");
  const naechste = WACHSTUM_STUFEN[stufe + 1];
  if (stufe === 0) begleiterSagt(kwAus(["*wackel*", "*klopf klopf*", w > 9 ? "*knack*" : "*zzz*", `Noch ${naechste.ab - w} Wachstum bis zum Schlüpfen`]));
  else if (Math.random() < 0.3 && naechste) begleiterSagt(`Noch ${naechste.ab - w} Wachstum bis „${naechste.name}“ 🌱`);
  else begleiterSagt(kwAus(b.sagt || ["♡", "Hihi!", "Nochmal!"]));
}

// ---------- Neue Freunde aus dem Katalog bei den Freunden anmelden ----------
function freundeAnmelden() {
  if (typeof KAWAII_FREUNDE !== "object") return;
  for (const b of BELOHNUNGEN) {
    if (b.typ !== "freund" || !b.tier) continue;
    const id = b.id.replace(/^fr-/, "");
    if (KAWAII_FREUNDE[id]) continue;
    KAWAII_FREUNDE[id] = { name: b.name.split(",")[0], breite: b.breite || 70, dauer: b.dauer || 20, gang: b.gang || "huepfen", ton: b.ton || "piep",
      gesperrt: b.id, funkeln: !!b.funkeln, oben: b.gang === "schweben", sprueche: b.sagt || ["Hallo! ♡"], svg: tierBild(b.tier, 2) };
  }
}

// ---------- Mochis Laune (Sprüche-Paket) ----------
function mochiLaune() {
  const b = typeof schatzAusgeruestet === "function" ? belohnung(schatzAusgeruestet("spruch")) : null;
  return b && Array.isArray(b.sprueche) && b.sprueche.length ? b : null;
}
