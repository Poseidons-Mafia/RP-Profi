// Rechnet nach, wie viel Glitzer eine Box im Schnitt zurückbringt – sie darf sich nie selbst bezahlen,
// auch nicht, wenn jemand schon alles besitzt und jeder Fund ein Doppelter ist.
import { katalogLaden } from "./katalog-laden.mjs";
const k = katalogLaden();
const rueck = Object.fromEntries(k.SELTENHEITEN.map((s) => [s.id, s.rueck]));
// Großzügig gerechnet, als gehörten beide Seiten derselben Person:
rueck.wander = 140;   // 100 ✦ Trostpreis für die eine, ein Tag Preisgeld (40 ✦) für die andere Seite
rueck.geschenk = 180; // 60 ✦ Dankeschön, 90 ✦ fürs doppelte Geschenk, ein Drittel von Nigels Päckchen
const schnitt = (s, thema, typen) => {
  const l = k.BELOHNUNGEN.filter((b) => b.s === s && (!thema || b.thema === thema) && (!typen || typen.includes(b.typ)));
  const g = (b) => (b.typ === "sticker" ? 0.7 : 1) * (b.typ === "glitzer" ? 1 : 0.6); // Gewichte wie kawaii_ziehen, alles schon besessen
  const summe = l.reduce((a, b) => a + g(b), 0);
  return l.reduce((a, b) => a + (g(b) / summe) * (b.typ === "glitzer" ? b.wert : rueck[s]), 0);
};
let schlimm = 0;
for (const x of k.BOXEN) {
  // Alles schon da: Unikate weg → Mythisch, Kanzleischätze fertig → Episch
  if (x.regel === "neu" || x.regel === "tausch") { console.log(`    ${x.id.padEnd(11)} liefert nur Fehlendes und bleibt zu, wenn nichts mehr fehlt`); continue; }
  const wert = (s, typen) => (s === "unikat" ? schnitt("mythisch") : s === "kanzlei" ? schnitt("episch") : schnitt(s, x.regel === "thema" ? "kueche" : "", typen));
  const alles = x.regel === "gleich"
    ? (() => { const p = k.BELOHNUNGEN.filter((b) => !["gebraut", "orden", "unikat", "kanzlei"].includes(b.s)); return p.reduce((a, b) => a + (b.typ === "glitzer" ? b.wert : rueck[b.s]), 0) / p.length; })()
    : Math.max(...(x.typen || [undefined]).map((typen) => Object.entries(x.chancen).reduce((a, [s, c]) => a + (c / 100) * wert(s, typen), 0))); // Kiste des Tages: der beste Wochentag
  const garantie = 0.025 * (0.9 * schnitt("legendaer") + 0.1 * schnitt("mythisch")); // spätestens jede 40. Box
  const kapsel = x.regel === "kapsel" ? [[1, alles], [3, 3 * alles], [7, 4 * alles + schnitt("legendaer")], [14, 6 * alles + schnitt("mythisch")]] : null;
  const quote = (alles + garantie) / (x.preis * (x.regel ? 1 : 0.9));
  const text = kapsel ? kapsel.map(([t, w]) => `${t} T. ${Math.round(w)}`).join(", ") : `${Math.round(alles)} ✦ (${Math.round(quote * 100)} %)`;
  console.log(`    ${x.id.padEnd(11)} ${String(x.preis).padStart(5)} ✦ → wenn man alles hat: ${text}`);
  if (!kapsel && quote > 0.85) { schlimm++; console.error(`    ^ zu großzügig`); }
}
if (schlimm) process.exit(1);
console.log("ok  Keine Box bezahlt sich selbst");
