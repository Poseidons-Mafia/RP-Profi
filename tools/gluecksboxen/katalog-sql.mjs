#!/usr/bin/env node
// =============================================================
//  Glücksboxen: Katalog prüfen und für die Datenbank aufbereiten
//    node tools/gluecksboxen/katalog-sql.mjs            prüft und schreibt den Abschnitt KATALOG
//    node tools/gluecksboxen/katalog-sql.mjs --nur-pruefen
//  Quelle: js/kawaii-katalog*.js (Stücke, Boxen) und rezepte.b64 (Teekessel –
//  verschlüsselt ist das nicht, nur vor versehentlichem Mitlesen geschützt).
//  Ziel: das SQL-Update aus ZIEL, zwischen den Zeilen „>>> KATALOG“ und „<<< KATALOG“.
// =============================================================
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { katalogLaden, WURZEL } from "./katalog-laden.mjs";

const ZIEL = "supabase-update-36.sql";
const nurPruefen = process.argv.includes("--nur-pruefen");
const k = katalogLaden();
const fehler = [], hinweise = [];
const F = (id, text) => fehler.push(`${id}: ${text}`);

// ---------- Rezepte ----------
const rezepte = JSON.parse(Buffer.from(readFileSync(path.join(WURZEL, "tools/gluecksboxen/rezepte.b64"), "utf8"), "base64").toString("utf8"));

// ---------- Prüfen ----------
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const HEX6 = /^#[0-9a-f]{6}$/i;
const FLAIR = ["glanz", "streifen", "wellen", "verlauf", "punkte", "sterne", "karo", "neon", "papier", "nebel"];
const GANG = ["steigen", "fallen", "ziehen", "funkeln"];
// Emojis, die auf älteren Geräten nur als Kästchen erscheinen (ab Emoji 15)
const ZU_NEU = /[\u{1FAE8}\u{1FA75}-\u{1FA77}\u{1FAF7}\u{1FAF8}\u{1FACE}\u{1FACF}\u{1FABD}\u{1FABF}\u{1FABC}\u{1FABB}\u{1FADA}\u{1FADB}\u{1FAAD}\u{1FAAE}\u{1FA87}\u{1FA88}\u{1FAAF}\u{1F6DC}\u{1FAE9}\u{1FAC6}\u{1FABE}\u{1FADC}\u{1FA89}\u{1FA8F}\u{1FADF}]|\u{1F426}\u200D\u{1F525}|\u{1F34B}\u200D\u{1F7E9}|\u{1F344}\u200D\u{1F7EB}|\u26D3\uFE0F?\u200D\u{1F4A5}/u;

function svgPruefen(id, svg) {
  const offen = [];
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/g)) {
    if (m[1]) { if (offen.pop() !== m[2]) return F(id, `SVG: </${m[2]}> passt nicht`); }
    else if (!m[4]) offen.push(m[2]);
  }
  if (offen.length) F(id, `SVG: ${offen.join(", ")} nicht geschlossen`);
  const rest = svg.replace(/<(\/?)([a-zA-Z]+)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/g, "").replace(/>[^<]*</g, "");
  if (/[<>]/.test(rest)) F(id, `SVG: unlesbarer Rest „${rest.slice(0, 40)}“`);
  if (/NaN|undefined/.test(svg)) F(id, "SVG enthält NaN/undefined");
  for (const m of svg.matchAll(/ d="([^"]*)"/g)) if (!/^[MmZzLlHhVvCcSsQqTtAa0-9eE ,.+-]*$/.test(m[1])) F(id, `SVG-Pfad mit fremden Zeichen: ${m[1].slice(0, 40)}`);
}
const tierPruefen = (id, t) => {
  if (!t || !k.TIER_FORM[t.form]) return F(id, `tier.form „${t && t.form}“ gibt es nicht`);
  if (!Array.isArray(t.f) || t.f.length !== 4 || !t.f.every((x) => HEX6.test(x))) F(id, "tier.f braucht vier Farben");
  for (const [feld, liste] of [["ohren", k.TIER_OHREN], ["schwanz", k.TIER_SCHWANZ], ["fluegel", k.TIER_FLUEGEL], ["muster", k.TIER_MUSTER], ["extra", k.TIER_EXTRA]]) {
    for (const n of String(t[feld] || "keine").split("+")) if (!(n in liste)) F(id, `tier.${feld} „${n}“ gibt es nicht`);
  }
  if (t.mund && !["w", "froh", "schnabel", "breit", "zahn", "ruessel", "o"].includes(t.mund)) F(id, `tier.mund „${t.mund}“`);
  if (t.augen && !["normal", "gross", "froh", "muede", "eins"].includes(t.augen)) F(id, `tier.augen „${t.augen}“`);
  for (const f of Object.keys(t)) if (!["form", "f", "ohren", "schwanz", "fluegel", "muster", "extra", "mund", "augen", "fuss"].includes(f)) F(id, `tier.${f} unbekannt`);
  for (const s of [0, 1, 2, 3]) svgPruefen(id, k.tierBild(t, s));
};
const farben = (id, liste, n, muster = HEX6) => { if (!Array.isArray(liste) || (n && liste.length !== n) || !liste.length || !liste.every((x) => muster.test(x))) F(id, `farben: ${JSON.stringify(liste)}`); };

if (k.nichtEingebunden.length) fehler.push(`Nicht in index.html eingebunden: ${k.nichtEingebunden.join(", ")}`);
const ids = new Set(), namen = new Map(), motive = new Map(), aufgaben = new Map();
const grade = new Set(k.SELTENHEITEN.map((s) => s.id));
const klangTon = /const KAWAII_KLAENGE = \{/.test(k.lies("js/kawaii-toene.js")) ? k.lies("js/kawaii-toene.js") : "";
const FELD = { design: ["farben", "flair", "nacht", "alt"], muster: ["k", "h", "m"], himmel: ["zeichen", "farben", "gang"], zeiger: ["farben"], effekt: ["zeichen", "farben", "extra"], fell: ["farben", "innen", "muster", "mf", "alt"],
  hut: ["svg", "alt"], hals: ["svg"], begleiter: ["tier", "ton", "sagt"], spruch: ["sprueche"], klick: ["klang"], melodie: ["noten", "tempo", "welle"], titel: [], freund: ["tier", "gang", "breite", "dauer", "ton", "funkeln", "sagt"], sticker: ["mit", "wo"], glitzer: ["wert"] };
// Wandelbares: jede Gestalt wird geprüft wie ein eigenes Stück (probe = zweite und weitere Gestalt)
const pruefliste = k.BELOHNUNGEN.flatMap((b) => (b.wandel && k.WANDEL[b.wandel] && b.formen ? b.formen.map((_, i) => ({ ...k.wandelGestalt(b, i), ...(i ? { probe: true } : {}) })) : [b]));
for (const b of pruefliste) {
  const { id } = b;
  if (!b.probe) { if (ids.has(id)) F(id, "Kennung doppelt"); ids.add(id); }
  if (!/^[a-z]+-[a-z0-9]+$/.test(id)) F(id, "Kennung: nur Kleinbuchstaben und Ziffern");
  if (!grade.has(b.s)) F(id, `Grad „${b.s}“`);
  if (!b.emoji || !b.name) F(id, "Emoji oder Name fehlt");
  if (ZU_NEU.test([b.emoji, b.mit || "", ...(b.zeichen || [])].join(" "))) F(id, `Emoji ${b.emoji} ist zu neu`);
  const gleich = `${b.typ}|${b.name}`;
  if (namen.has(gleich) && !(b.probe && namen.get(gleich) === id)) F(id, `heißt genauso wie ${namen.get(gleich)}: ${b.name}`); namen.set(gleich, id);
  if (b.typ !== "glitzer" && !k.ALBUM_NACH_ID.has(b.thema)) F(id, `Album „${b.thema}“`);
  if (b.name.length > 46) F(id, `Name zu lang (${b.name.length})`);
  if ((b.text || "").length > 110) F(id, `Text zu lang (${b.text.length})`);
  if (b.typ === "sticker") {
    if (!b.text) hinweise.push(`${id}: Sticker ohne Text`);
    const motiv = `${b.emoji}+${b.mit || ""}`.replace(/\uFE0F/g, "");
    if (motive.has(motiv)) F(id, `sieht genauso aus wie ${motive.get(motiv)} (${b.emoji}${b.mit || ""})`); motive.set(motiv, id);
    if (b.wo && (!b.mit || !["ecke", "kopf", "links", "oben", "auge", "vorn"].includes(b.wo))) F(id, `wo „${b.wo}“`);
  }
  if (/ "|" |\.\.\./.test(`${b.name} ${b.text}`)) F(id, "gerade Anführungszeichen oder drei Punkte");
  for (const f of Object.keys(b)) if (!["id", "typ", "thema", "s", "emoji", "name", "text", "teile", "zeit", "tipp", "aufgabe", "wandel", "formen", "form", "probe", ...FELD[b.typ]].includes(f)) F(id, `Feld „${f}“ unbekannt`);
  // Regeln der Grade
  if (b.s === "fluechtig" && !b.zeit) F(id, "Flüchtig ohne zeit");
  if (b.s !== "fluechtig" && b.zeit) F(id, "zeit nur bei Flüchtigen");
  if (b.s === "relikt" && !(b.teile >= 2 && b.teile <= 8)) F(id, "Relikt braucht teile 2–8");
  if (b.s === "kanzlei" && !(b.teile >= 5 && b.teile <= 80)) F(id, "Kanzleischatz braucht teile (Ziel) 5–80");
  if (!["relikt", "kanzlei", "orden"].includes(b.s) && b.teile) F(id, "teile nur bei Relikt, Kanzleischatz und Orden");
  if ((b.s === "orden") !== !!b.aufgabe) F(id, "aufgabe genau bei Orden");
  if (b.s === "orden") {
    if (!(b.teile >= 1)) F(id, "Orden braucht teile (Ziel)");
    if (!k.aufgabeText(b)) F(id, `Aufgabe „${b.aufgabe}“ gibt es nicht`);
    const [art, was] = b.aufgabe.split(":"), alle = was ? k.BELOHNUNGEN.filter((x) => (art === "grad" ? x.s : x.typ) === was).length : Infinity;
    if (b.teile > alle) F(id, `verlangt ${b.teile}, es gibt aber nur ${alle}`);
    const doppelt = `${b.aufgabe}|${b.teile}`; if (aufgaben.has(doppelt)) F(id, `gleiche Aufgabe wie ${aufgaben.get(doppelt)}`); aufgaben.set(doppelt, id);
  }
  if ((b.s === "wandelbar") !== !!b.wandel) F(id, "wandel genau bei Wandelbarem");
  if (b.s === "wandelbar" && !b.probe) {
    if (["begleiter", "freund", "glitzer"].includes(b.typ)) F(id, `${b.typ} kann sich nicht verwandeln`);
    const w = k.WANDEL[b.wandel], n = (b.formen || []).length;
    if (!w) F(id, `wandel „${b.wandel}“ gibt es nicht`); else if (n < 2 || (w.namen && n !== w.namen.length)) F(id, `${n} Gestalten, erwartet ${w.namen ? w.namen.length : "mindestens 2"}`);
  }
  if ((b.s === "gebraut") !== !!b.tipp) F(id, "tipp genau bei Gebrautem");
  if ((b.s === "lebendig") !== (b.typ === "begleiter")) F(id, "Lebendig und Begleiter gehören zusammen");
  if (b.zeit) {
    for (const f of Object.keys(b.zeit)) if (!["std", "min", "tage", "tag", "mon", "von", "bis", "mond"].includes(f)) F(id, `zeit.${f} unbekannt`);
    if (!!b.zeit.von !== !!b.zeit.bis) F(id, "zeit.von und zeit.bis gehören zusammen");
    if (!k.zeitText(b.zeit)) F(id, "zeit ohne Text");
    let da = false; const start = Date.UTC(2026, 0, 1);
    for (let i = 0; i < 366 * 24 * 60 && !da; i += b.zeit.min ? Math.min(5, b.zeit.min[1] - b.zeit.min[0]) : 60) da = k.istUnterwegs(b.zeit, start + i * 6e4);
    if (!da) F(id, "ist nie unterwegs");
  }
  // Angaben je Art
  if (b.typ === "design") {
    farben(id, b.farben, 2);
    if (b.flair && !FLAIR.includes(b.flair)) F(id, `flair „${b.flair}“`);
    if (b.alt) { if (!k.css.includes(`[data-design="${id.slice(3)}"]`)) F(id, "alt, aber nicht im CSS"); }
    else {
      const f = k.designFarben(b), K = k.fbKontrast;
      for (const [was, w, soll] of [["at auf Weiß", K(f.at, "#ffffff"), 4.9], ["bt auf Weiß", K(f.bt, "#ffffff"), 4.9], ["a auf Nacht", K(f.a, f.n), 5.2], ["b auf Nacht", K(f.b, f.n), 5], ["Tinte auf Weiß", K(f.t, "#ffffff"), 10]]) if (w < soll) F(id, `Kontrast ${was} nur ${w.toFixed(2)}`);
      if (!Object.values(f).every((x) => HEX6.test(x))) F(id, "Farben unbrauchbar");
    }
  }
  if (b.typ === "muster") { if (!(b.k > 10) || !b.m || !/"[AB]"/.test(b.m)) F(id, "Tapete braucht k und m mit Farbe A/B"); else svgPruefen(id, b.m); }
  if (b.typ === "himmel") { farben(id, b.farben); if (!GANG.includes(b.gang)) F(id, `gang „${b.gang}“`); if (!(b.zeichen || []).length) F(id, "zeichen fehlen"); }
  if (b.typ === "zeiger") { farben(id, b.farben, 2, HEX); svgPruefen(id, k.zeigerSvg(b, true)); }
  if (b.typ === "effekt") { farben(id, b.farben); if (!(b.zeichen || []).length) F(id, "zeichen fehlen"); }
  if (b.typ === "fell") {
    farben(id, b.farben, 2, HEX);
    if (b.alt) { if (!k.css.includes(`.fell-${id.slice(3)}`)) F(id, "alt, aber nicht im CSS"); }
    else if (b.muster && !k.FELL_MUSTER[b.muster]) F(id, `Fellmuster „${b.muster}“`);
    if (b.muster && !b.mf) F(id, "mf (Musterfarbe) fehlt");
    svgPruefen(id, k.mochiBild({ fell: b }));
  }
  if (b.typ === "hut" || b.typ === "hals") {
    if (b.svg) svgPruefen(id, b.svg);
    else if (!b.alt || !k.hutZeichnung(b)) F(id, "Zeichnung fehlt");
  }
  if (b.typ === "begleiter" || (b.typ === "freund" && !["fr-frosti", "fr-glitzerhuf"].includes(id))) {
    tierPruefen(id, b.tier);
    if (b.ton && !new RegExp(`(^|\\s)${b.ton}: \\(ac`, "m").test(klangTon)) F(id, `ton „${b.ton}“ gibt es nicht`);
    if (!Array.isArray(b.sagt) || b.sagt.length < 3) F(id, "sagt braucht mindestens drei Sätze");
  }
  if (b.typ === "spruch" && !(Array.isArray(b.sprueche) && b.sprueche.length >= 8)) F(id, "braucht mindestens acht Sprüche");
  if (b.typ === "klick") {
    if (!b.klang) { if (!k.klickHandarbeit.has(id.slice(3))) F(id, "Klang fehlt"); }
    else for (const t of b.klang) if (!["s", "t", "q", "z", "r"].includes(t[0]) || t.slice(1).some((x) => typeof x !== "number") || t[1] < 30 || (t[3] || 0) + (t[4] || 0.1) > 1.2) F(id, `Klang ${JSON.stringify(t)}`);
  }
  if (b.typ === "melodie") {
    if (!k.KW_WELLEN[b.welle] || !(b.tempo >= 120 && b.tempo <= 480)) F(id, "tempo oder welle");
    for (const teil of (b.noten || "").split("|")) {
      const n = k.notenLesen(teil);
      const dauer = n.reduce((a, x) => a + x.l, 0) * 60 / b.tempo;
      if (n.some((x) => x.n != null && (x.n < 43 || x.n > 100)) || (teil.trim().split(/\s+/).some((w) => !/^(-|[A-H][#b]?\d)(:\d*\.?\d+)?$/.test(w)))) F(id, `Noten „${teil.trim()}“`);
      if (dauer > 5) F(id, `Abschnitt zu lang (${dauer.toFixed(1)} s): ${teil.trim()}`);
    }
  }
  if (b.typ === "glitzer" && !(b.wert > 0)) F(id, "wert fehlt");
}
// Alles, was es schon gab, muss mit gleichem Grad bleiben – sonst verlöre jemand etwas
for (const m of k.lies("supabase-update-32.sql").matchAll(/^  \('([a-z]+-[a-z0-9]+)', '([a-z]+)', '([a-z]+)', \d+\)/gm)) {
  const b = k.BELOHNUNG_NACH_ID.get(m[1]);
  if (!b) F(m[1], `fehlt (gab es schon, ${m[2]}, ${m[3]})`); else if (b.typ !== m[2] || b.s !== m[3]) F(m[1], `war ${m[2]}/${m[3]}, ist jetzt ${b.typ}/${b.s}`);
}
// Boxen und Alben
for (const x of k.BOXEN) {
  if (x.typen) for (const [i, arten] of x.typen.entries()) for (const s of Object.keys(x.chancen)) if (!k.BELOHNUNGEN.some((b) => b.s === s && arten.includes(b.typ))) F(x.id, `Wochentag ${i + 1}: nichts im Grad ${s}`);
  if ((x.regel === "tag") !== (!!x.typen && x.typen.length === 7 && x.tage.length === 7)) F(x.id, "Regel „tag“ braucht typen und tage für sieben Tage");
  const summe = Object.values(x.chancen).reduce((a, c) => a + c, 0);
  if (Math.abs(summe - 100) > 0.35) F(x.id, `Chancen ergeben ${summe}`);
  for (const s of Object.keys(x.chancen)) { if (!grade.has(s)) F(x.id, `Grad „${s}“`); if (!k.BELOHNUNGEN.some((b) => b.s === s)) F(x.id, `kein Stück im Grad ${s}`); }
}
for (const a of k.ALBEN) {
  const s = k.BELOHNUNGEN.filter((b) => b.thema === a.id);
  if (!s.length) F(a.id, "Album ist leer");
  if (!a.grad) for (const g of ["gewoehnlich", "ungewoehnlich", "selten", "episch", "legendaer", "mythisch"]) if (!s.some((b) => b.s === g)) F(a.id, `Album ohne ${g}`);
}
for (const s of k.SELTENHEITEN) if (!k.BELOHNUNGEN.some((b) => b.s === s.id)) F(s.id, "kein Stück mit diesem Grad");
// Flüchtige: es muss jederzeit genug unterwegs sein
let wenig = [Infinity, 0];
for (let t = Date.UTC(2026, 0, 1), e = t + 366 * 864e5; t < e; t += 36e5) { const n = k.BELOHNUNGEN.filter((b) => b.zeit && k.istUnterwegs(b.zeit, t)).length; if (n < wenig[0]) wenig = [n, t]; }
if (wenig[0] < 4) fehler.push(`Nur ${wenig[0]} Flüchtige unterwegs am ${new Date(wenig[1]).toISOString()}`);
// Rezepte
const paare = new Set();
for (const [a, b, e] of rezepte) {
  for (const z of [a, b]) { const x = k.BELOHNUNG_NACH_ID.get(z); if (!x || x.typ !== "sticker") F(e, `Zutat ${z} ist kein Sticker`); else if (["unikat", "kanzlei", "wander"].includes(x.s)) F(e, `Zutat ${z} bekommt nicht jede*r`); }
  const x = k.BELOHNUNG_NACH_ID.get(e); if (!x || x.s !== "gebraut") F(e, "Rezept ergibt nichts Gebrautes");
  const p = [a, b].sort().join("+"); if (a === b || paare.has(p)) F(e, `Rezept ${p} doppelt`); paare.add(p);
}
for (const b of k.BELOHNUNGEN) if (b.s === "gebraut" && !rezepte.some((r) => r[2] === b.id)) F(b.id, "ohne Rezept");

// ---------- Übersicht ----------
const zaehl = (f) => { const o = {}; for (const b of k.BELOHNUNGEN) { const s = f(b); o[s] = (o[s] || 0) + 1; } return o; };
console.log(`${k.BELOHNUNGEN.length} Stücke in ${k.ALBEN.length} Alben, ${k.BOXEN.length} Boxen, ${rezepte.length} Rezepte; mindestens ${wenig[0]} Flüchtige unterwegs`);
console.log("Grade:", JSON.stringify(zaehl((b) => b.s)));
console.log("Arten:", JSON.stringify(zaehl((b) => b.typ)));
if (hinweise.length) console.log(`Hinweise (${hinweise.length}): ${hinweise.slice(0, 12).join("; ")}${hinweise.length > 12 ? " …" : ""}`);
if (fehler.length) { console.error(`\n${fehler.length} Fehler:\n  ${fehler.join("\n  ")}`); process.exit(1); }
console.log("Prüfung: alles in Ordnung");
if (nurPruefen) process.exit(0);

// ---------- SQL schreiben ----------
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const zeilen = k.BELOHNUNGEN.map((b) => `(${[q(b.id), q(b.typ), q(b.s), b.wert || 0, q(b.thema), b.teile || 1, b.zeit ? q(JSON.stringify(b.zeit)) : "null", ...(b.aufgabe ? [q(b.aufgabe)] : [])].join(", ")})`);
const [orden, stuecke] = [zeilen.filter((_, i) => k.BELOHNUNGEN[i].aufgabe), zeilen.filter((_, i) => !k.BELOHNUNGEN[i].aufgabe)];
const boxen = k.BOXEN.map((x) => `  (${q(x.id)}, ${x.preis}, ${q(JSON.stringify(x.chancen))}, ${x.schiller}, ${q(x.regel || "")}, ${x.typen ? `${q(JSON.stringify(x.typen))}::jsonb` : "null"})`);
const kanzlei = k.BELOHNUNGEN.filter((b) => b.s === "kanzlei").map((b, i) => `(${q(b.id)}, ${i + 1}, ${b.teile})`);
const umbrechen = (liste, breite = 150) => { const out = []; let z = ""; for (const x of liste) { if (z && (z + x).length > breite) { out.push(z); z = ""; } z += (z ? ", " : "") + x; } if (z) out.push(z); return out.map((x) => `  ${x}`).join(",\n"); };
const b64 = Buffer.from(JSON.stringify(rezepte.map(([a, b, e]) => [...[a, b].sort(), e]))).toString("base64").replace(/(.{140})/g, "$1\n    ");
const sql = `
-- ${k.BELOHNUNGEN.length} Stücke: Kennung, Art, Grad, Glitzer-Wert, Album, Teile (Scherben bzw. Ziel), Zeitfenster, bei Orden die Aufgabe
with stuecke (id, typ, s, wert, thema, teile, zeit) as (values
${umbrechen(stuecke)}
), orden (id, typ, s, wert, thema, teile, zeit, aufgabe) as (values
${umbrechen(orden)}
), neu as (
  select *, '' as aufgabe from stuecke union all select * from orden
), weg as (
  delete from public.kawaii_belohnungen x where not exists (select 1 from neu n where n.id = x.id)
)
insert into public.kawaii_belohnungen (id, typ, s, wert, thema, teile, zeit, aufgabe)
  select id, typ, s, wert, thema, teile, zeit::jsonb, aufgabe from neu
on conflict (id) do update set typ = excluded.typ, s = excluded.s, wert = excluded.wert, thema = excluded.thema, teile = excluded.teile, zeit = excluded.zeit, aufgabe = excluded.aufgabe;

-- Boxen: Kennung, Preis (Tauschkiste: Doppelte), Chancen je Grad in Prozent, Chance auf „schillernd“, eigene Regel, Arten je Wochentag
insert into public.kawaii_boxen (id, preis, chancen, schiller, regel, typen) values
${boxen.join(",\n")}
on conflict (id) do update set preis = excluded.preis, chancen = excluded.chancen, schiller = excluded.schiller, regel = excluded.regel, typen = excluded.typen;
delete from public.kawaii_boxen where id not in (${k.BOXEN.map((x) => q(x.id)).join(", ")});

-- Kanzleischätze: Kennung, Reihenfolge, Ziel (der gemeinsame Fortschritt bleibt beim erneuten Ausführen erhalten)
insert into public.kawaii_kanzleischatz (id, sort, ziel) values
${umbrechen(kanzlei)}
on conflict (id) do update set sort = excluded.sort, ziel = excluded.ziel;
delete from public.kawaii_kanzleischatz where id not in (select id from public.kawaii_belohnungen where s = 'kanzlei');

-- Rezepte für Nigels Teekessel (kodiert, damit man sich beim Lesen nichts verdirbt)
delete from public.kawaii_rezepte;
insert into public.kawaii_rezepte (a, b, ergebnis)
  select x->>0, x->>1, x->>2 from jsonb_array_elements(convert_from(decode('
    ${b64}', 'base64'), 'UTF8')::jsonb) x;
`;
const datei = path.join(WURZEL, ZIEL);
const alt = readFileSync(datei, "utf8");
const neu = alt.replace(/(-- >>> KATALOG[^\n]*\n)[\s\S]*?(-- <<< KATALOG)/, (_, a, z) => `${a}${sql}${z}`);
if (!/-- >>> KATALOG[\s\S]*-- <<< KATALOG/.test(alt)) { console.error(`In ${ZIEL} fehlen die Zeilen „>>> KATALOG“ und „<<< KATALOG“.`); process.exit(1); }
if (neu !== alt) { writeFileSync(datei, neu); console.log(`${ZIEL} aktualisiert (${Math.round(neu.length / 1024)} KB)`); } else console.log(`${ZIEL} war schon aktuell`);
