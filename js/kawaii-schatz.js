// =============================================================
//  Wiwang Law – Schatzkammer ✦ (Glitzer, Belohnungen, Ausrüstung)
//  Seite: js/boxen.js · Gestaltung: css/12-boxen.css, css/13-kawaii-designs.css
//
//  Reiner Zeitvertreib ohne echtes Geld: Glitzer (✦) gibt es fürs Benutzen
//  der Website (Tagesbonus, Glücksherzen, Sticker, Mochi, Seitenwechsel,
//  Anlegen …) und in den Spielen. Damit öffnet man Überraschungsboxen.
//  Spielstand liegt nur in der Datenbank (kawaii_schatz). Seit Update 32 rechnet
//  ausschließlich der Server: Boxen, Rad, Automat, Bonus, Verdienen, Ausrüsten
//  sind Datenbankfunktionen (würfeln, prüfen, begrenzen). Der Browser zeigt nur an.
//  Aufladungen der Verwaltung (Recht „glitzer_schreiben“) wirken sofort.
//
//  Belohnungen in sechs Seltenheiten: Sticker, Klick-Klänge, Designs,
//  Mochi-Fell, Mochi-Hüte, Glitzer-Effekte, Freunde, Titel und Glitzer.
//  Doppelte gibt es als Glitzer zurück. Nach 40 Boxen ohne Legendär ist
//  die nächste mindestens Legendär (Glücksgarantie).
// =============================================================


const SELTENHEITEN = [
  { id: "gewoehnlich", name: "Gewöhnlich", farbe: "#a39cb0", rueck: 10 },
  { id: "ungewoehnlich", name: "Ungewöhnlich", farbe: "#2fb784", rueck: 25 },
  { id: "selten", name: "Selten", farbe: "#3d86ff", rueck: 60 },
  { id: "episch", name: "Episch", farbe: "#9b51ff", rueck: 150 },
  { id: "legendaer", name: "Legendär", farbe: "#f5a400", rueck: 500 },
  { id: "mythisch", name: "Mythisch", farbe: "#ff3d9a", rueck: 2000 },
];
const SELTEN_RANG = Object.fromEntries(SELTENHEITEN.map((s, i) => [s.id, i]));
const seltenheit = (id) => SELTENHEITEN.find((s) => s.id === id) || SELTENHEITEN[0];

const BOXEN = [
  { id: "holz", name: "Holzkiste", preis: 100, text: "Klein, aber fein. Für zwischendurch.",
    chancen: { gewoehnlich: 62, ungewoehnlich: 26, selten: 9, episch: 2.5, legendaer: 0.45, mythisch: 0.05 } },
  { id: "bonbon", name: "Bonbon-Box", preis: 250, text: "Süß verpackt, mehr Seltenes drin.",
    chancen: { gewoehnlich: 35, ungewoehnlich: 35, selten: 20, episch: 7.5, legendaer: 2.2, mythisch: 0.3 } },
  { id: "sterne", name: "Sternenkiste", preis: 600, text: "Garantiert mindestens Selten.",
    chancen: { selten: 60, episch: 30, legendaer: 8.5, mythisch: 1.5 } },
  { id: "mythos", name: "Mythos-Truhe", preis: 1500, text: "Garantiert mindestens Episch. Funkelt verdächtig.",
    chancen: { episch: 70, legendaer: 25, mythisch: 5 } },
];

const SCHATZ_TYPEN = {
  design: { name: "Designs", einzeln: "Design", ausruestbar: true },
  fell: { name: "Mochi-Fell", einzeln: "Mochi-Fell", ausruestbar: true },
  hut: { name: "Mochi-Hüte", einzeln: "Mochi-Hut", ausruestbar: true },
  effekt: { name: "Glitzer-Effekte", einzeln: "Glitzer-Effekt", ausruestbar: true },
  klick: { name: "Klick-Klänge", einzeln: "Klick-Klang", ausruestbar: true },
  titel: { name: "Titel", einzeln: "Titel", ausruestbar: true },
  freund: { name: "Freunde", einzeln: "Freund", ausruestbar: false },
  sticker: { name: "Box-Sticker", einzeln: "Sticker", ausruestbar: false },
  glitzer: { name: "Glitzer", einzeln: "Glitzer", ausruestbar: false },
};

// farben: Vorschau [Akzent, Zweitfarbe]; zeichen/farben bei Effekten; wert bei Glitzer
const BELOHNUNGEN = [
  // ---- Gewöhnlich ----
  { id: "g-50", typ: "glitzer", s: "gewoehnlich", name: "Handvoll Glitzer", emoji: "✦", wert: 50 },
  { id: "st-erdbeere", typ: "sticker", s: "gewoehnlich", name: "Erdbeere", emoji: "🍓" },
  { id: "st-dango", typ: "sticker", s: "gewoehnlich", name: "Dango", emoji: "🍡" },
  { id: "st-cupcake", typ: "sticker", s: "gewoehnlich", name: "Cupcake", emoji: "🧁" },
  { id: "st-bonbon", typ: "sticker", s: "gewoehnlich", name: "Bonbon", emoji: "🍬" },
  { id: "st-teddy", typ: "sticker", s: "gewoehnlich", name: "Teddy", emoji: "🧸" },
  { id: "st-onigiri", typ: "sticker", s: "gewoehnlich", name: "Onigiri", emoji: "🍙" },
  { id: "st-tee", typ: "sticker", s: "gewoehnlich", name: "Teekanne", emoji: "🫖" },
  { id: "st-klammer", typ: "sticker", s: "gewoehnlich", name: "Büroklammer-chan", emoji: "📎" },
  { id: "kl-blubb", typ: "klick", s: "gewoehnlich", name: "Blubberblasen", emoji: "🫧" },
  { id: "ti-glueckskeks", typ: "titel", s: "gewoehnlich", name: "Glückskeks", emoji: "🥠" },
  // ---- Ungewöhnlich ----
  { id: "g-120", typ: "glitzer", s: "ungewoehnlich", name: "Glitzerbeutel", emoji: "👛", wert: 120 },
  { id: "st-panda", typ: "sticker", s: "ungewoehnlich", name: "Panda", emoji: "🐼" },
  { id: "st-fuchs", typ: "sticker", s: "ungewoehnlich", name: "Fuchs", emoji: "🦊" },
  { id: "st-frosch", typ: "sticker", s: "ungewoehnlich", name: "Frosch", emoji: "🐸" },
  { id: "st-ballon", typ: "sticker", s: "ungewoehnlich", name: "Ballon", emoji: "🎈" },
  { id: "st-paragraph", typ: "sticker", s: "ungewoehnlich", name: "§-chan", emoji: "📜" },
  { id: "st-hammer", typ: "sticker", s: "ungewoehnlich", name: "Richterhammer", emoji: "🔨" },
  { id: "kl-gloeckchen", typ: "klick", s: "ungewoehnlich", name: "Glöckchen", emoji: "🔔" },
  { id: "kl-xylophon", typ: "klick", s: "ungewoehnlich", name: "Xylophon", emoji: "🎶" },
  { id: "ef-herzen", typ: "effekt", s: "ungewoehnlich", name: "Herzchenregen", emoji: "💕", zeichen: ["♥", "♡", "💕"], farben: ["#ff6fb0", "#ff8cc6", "#ffb3d1"] },
  { id: "fe-schoko", typ: "fell", s: "ungewoehnlich", name: "Schoko-Mochi", emoji: "🍫", farben: ["#e8c4a8", "#c79a7a"] },
  { id: "ti-hasenfreund", typ: "titel", s: "ungewoehnlich", name: "Hasenfreund*in", emoji: "🐰" },
  // ---- Selten ----
  { id: "g-300", typ: "glitzer", s: "selten", name: "Glitzerschatz", emoji: "💰", wert: 300 },
  { id: "st-wal", typ: "sticker", s: "selten", name: "Wal", emoji: "🐳" },
  { id: "st-planet", typ: "sticker", s: "selten", name: "Planet", emoji: "🪐" },
  { id: "st-richterin", typ: "sticker", s: "selten", name: "Richter-Mochi", emoji: "🧑‍⚖️" },
  { id: "kl-gummiente", typ: "klick", s: "selten", name: "Gummiente", emoji: "🐤" },
  { id: "kl-retro", typ: "klick", s: "selten", name: "Retro-Piep", emoji: "👾" },
  { id: "ef-blasen", typ: "effekt", s: "selten", name: "Seifenblasen", emoji: "🫧", zeichen: ["○", "◦", "°", "○"], farben: ["#7cc4ff", "#a8e6ff", "#c3a6ff"] },
  { id: "ef-schnee", typ: "effekt", s: "selten", name: "Schneegestöber", emoji: "❄️", zeichen: ["❄", "❅", "❆"], farben: ["#9cc7ff", "#bfe3ff", "#c4aeff"] },
  { id: "de-minze", typ: "design", s: "selten", name: "Bonbon Minze", emoji: "🌿", farben: ["#5fd3b0", "#7cc4ff"] },
  { id: "de-pfirsich", typ: "design", s: "selten", name: "Pfirsich", emoji: "🍑", farben: ["#ffb38a", "#ff8fa3"] },
  { id: "de-lavendel", typ: "design", s: "selten", name: "Lavendelwolke", emoji: "💜", farben: ["#c3a6ff", "#9fb4ff"] },
  { id: "hu-brille", typ: "hut", s: "selten", name: "Streber-Brille", emoji: "🤓" },
  { id: "hu-bluemchen", typ: "hut", s: "selten", name: "Blümchen", emoji: "🌼" },
  { id: "fe-minze", typ: "fell", s: "selten", name: "Minz-Mochi", emoji: "🍃", farben: ["#d4f5ea", "#8fd9bf"] },
  { id: "fe-lavendel", typ: "fell", s: "selten", name: "Lavendel-Mochi", emoji: "🪻", farben: ["#e8dcff", "#b69cff"] },
  { id: "fr-frosti", typ: "freund", s: "selten", name: "Frosti der Pinguin", emoji: "🐧" },
  { id: "ti-boxfan", typ: "titel", s: "selten", name: "Box-Fan", emoji: "📦" },
  // ---- Episch ----
  { id: "g-700", typ: "glitzer", s: "episch", name: "Glitzertruhe", emoji: "💎", wert: 700 },
  { id: "st-drache", typ: "sticker", s: "episch", name: "Drache", emoji: "🐉" },
  { id: "st-kristall", typ: "sticker", s: "episch", name: "Kristallkugel", emoji: "🔮" },
  { id: "kl-laser", typ: "klick", s: "episch", name: "Laser pew pew", emoji: "🔫" },
  { id: "kl-harfe", typ: "klick", s: "episch", name: "Engelsharfe", emoji: "🪽" },
  { id: "ef-blueten", typ: "effekt", s: "episch", name: "Kirschblüten", emoji: "🌸", zeichen: ["✿", "❀", "🌸"], farben: ["#ffb3d1", "#ff8cc6", "#fff0f6"] },
  { id: "ef-feuerwerk", typ: "effekt", s: "episch", name: "Feuerwerk", emoji: "🎆", zeichen: ["✷", "✸", "✺", "✹", "✦"], farben: ["#ff3d9a", "#ffd36b", "#7ee0c3", "#6ec6ff", "#b69cff"], extra: 6 },
  { id: "de-ozean", typ: "design", s: "episch", name: "Ozean", emoji: "🌊", farben: ["#5ec8f2", "#7be0d6"] },
  { id: "de-matcha", typ: "design", s: "episch", name: "Matcha Latte", emoji: "🍵", farben: ["#a8d672", "#e6d27a"] },
  { id: "de-erdbeermilch", typ: "design", s: "episch", name: "Erdbeermilch", emoji: "🍓", farben: ["#ff9ab5", "#ffd0a8"] },
  { id: "de-vaporwave", typ: "design", s: "episch", name: "Vaporwave", emoji: "🌴", farben: ["#ff71ce", "#01cdfe"] },
  { id: "hu-zauberhut", typ: "hut", s: "episch", name: "Zauberhut", emoji: "🧙" },
  { id: "hu-kopfhoerer", typ: "hut", s: "episch", name: "Kopfhörer", emoji: "🎧" },
  { id: "fe-mondstein", typ: "fell", s: "episch", name: "Mondstein-Mochi", emoji: "🌙", farben: ["#d9d6e8", "#9d98b8"] },
  { id: "fe-geist", typ: "fell", s: "episch", name: "Geister-Mochi", emoji: "👻", farben: ["#f4f0ff", "#c4aeff"] },
  { id: "ti-profi", typ: "titel", s: "episch", name: "Kawaii-Profi", emoji: "🎀" },
  // ---- Legendär ----
  { id: "g-2000", typ: "glitzer", s: "legendaer", name: "Glitzerberg", emoji: "🏔️", wert: 2000 },
  { id: "st-krone", typ: "sticker", s: "legendaer", name: "Krone", emoji: "👑" },
  { id: "st-pokal", typ: "sticker", s: "legendaer", name: "Pokal", emoji: "🏆" },
  { id: "kl-orchester", typ: "klick", s: "legendaer", name: "Orchester", emoji: "🎻" },
  { id: "ef-muenzen", typ: "effekt", s: "legendaer", name: "Goldregen", emoji: "🪙", zeichen: ["🪙", "✦", "★"], farben: ["#ffd36b", "#ffb703", "#fff3b0"], extra: 3 },
  { id: "de-gold", typ: "design", s: "legendaer", name: "Goldrausch", emoji: "🥇", farben: ["#ffd36b", "#ffb37a"] },
  { id: "de-galaxie", typ: "design", s: "legendaer", name: "Galaxie", emoji: "🌌", farben: ["#b79cff", "#6ee7ff"] },
  { id: "de-gameboy", typ: "design", s: "legendaer", name: "8-Bit", emoji: "🎮", farben: ["#9bbc0f", "#306230"] },
  { id: "hu-krone", typ: "hut", s: "legendaer", name: "Krone", emoji: "👑" },
  { id: "hu-zylinder", typ: "hut", s: "legendaer", name: "Nigels Zylinder", emoji: "🎩" },
  { id: "fe-gold", typ: "fell", s: "legendaer", name: "Gold-Mochi", emoji: "✨", farben: ["#ffe7a0", "#e0b000"] },
  { id: "ti-baron", typ: "titel", s: "legendaer", name: "Box-Baron*in", emoji: "🎩" },
  // ---- Mythisch ----
  { id: "g-10000", typ: "glitzer", s: "mythisch", name: "Glitzer-Jackpot", emoji: "🌠", wert: 10000 },
  { id: "de-regenbogen", typ: "design", s: "mythisch", name: "Regenbogen", emoji: "🌈", farben: ["#ff6fb0", "#6ec6ff"] },
  { id: "hu-heiligenschein", typ: "hut", s: "mythisch", name: "Heiligenschein", emoji: "😇" },
  { id: "fe-regenbogen", typ: "fell", s: "mythisch", name: "Regenbogen-Mochi", emoji: "🦄", farben: ["#ff9ad5", "#9cc7ff"] },
  { id: "ef-regenbogen", typ: "effekt", s: "mythisch", name: "Regenbogenspur", emoji: "🌈", zeichen: ["★", "♥", "✦", "●"], farben: ["#ff3d6e", "#ff9f43", "#ffd93d", "#3ddc97", "#3d9dff", "#a35cff"], extra: 4 },
  { id: "fr-glitzerhuf", typ: "freund", s: "mythisch", name: "Einhorn Glitzerhuf", emoji: "🦄" },
  { id: "ti-legende", typ: "titel", s: "mythisch", name: "Legende von Wiwang", emoji: "🌟" },
];
const belohnung = (id) => BELOHNUNGEN.find((b) => b.id === id) || null;

const TAGESBONUS = [50, 80, 120, 160, 220, 300, 500];

// ---------- Spielstand: kommt vom Server (Update 32) ----------
// Der Browser rechnet nichts mehr selbst: Jede Änderung (Box, Rad, Automat,
// Bonus, Verdienen, Ausrüsten) ist ein Aufruf einer Datenbankfunktion, die würfelt,
// prüft und den neuen Stand zurückgibt. Hier liegt nur die Anzeige-Kopie.
const SCHATZ_LEER = () => ({ glitzer: 0, besitz: {}, aus: {}, gutscheine: {}, stats: {}, mitleid: 0, willkommen: true, sticker: [],
  bonus_offen: false, bonus_serie: 0, bonus_naechster: 1, rad_gratis: false, passiv_heute: 0 });
let schatzCache = SCHATZ_LEER();
let schatzNutzer = null;
let schatzDbBereit = false;
const schatzIch = () => (typeof state === "object" && state.me && state.me.id) || "";
function schatz() {
  if (schatzNutzer !== schatzIch()) { schatzNutzer = schatzIch(); schatzCache = SCHATZ_LEER(); schatzDbBereit = false; }
  return schatzCache;
}
function schatzUebernehmen(z) {
  if (!z || typeof z !== "object") return;
  schatzCache = Object.assign(SCHATZ_LEER(), z);
  for (const k of ["besitz", "aus", "gutscheine", "stats"]) if (!schatzCache[k] || typeof schatzCache[k] !== "object" || Array.isArray(schatzCache[k])) schatzCache[k] = {};
  schatzAnzeige();
  schatzAnwenden();
}
// Datenbankfunktion aufrufen; der neue Stand wird übernommen. Fehler kommen als Error.
async function schatzRpc(name, args = {}) {
  if (typeof db === "undefined" || !db || !schatzIch()) throw new Error("Nicht angemeldet.");
  const { data, error } = await db.rpc(name, args);
  if (error) throw new Error(error.message || "Fehler bei den Glücksboxen.");
  if (data && data.zustand) schatzUebernehmen(data.zustand);
  else if (data && "glitzer" in data) schatzUebernehmen(data);
  return data;
}
async function schatzLaden() {
  const id = schatzIch();
  if (!id) return;
  try {
    await schatzRpc("kawaii_zustand");
    if (schatzIch() !== id) return;
    schatzDbBereit = true;
    // Einmalige, vom Server freigegebene Wiederherstellung der Sammlung aus dem alten Browser-Spielstand
    if (schatz().import_erlaubt) {
      let alt = null;
      try { alt = JSON.parse(localStorage.getItem(`wiwang-kawaii-schatz:${id}`) || localStorage.getItem("wiwang-kawaii-schatz") || "null"); } catch {}
      if (alt && alt.besitz && Object.keys(alt.besitz).length) {
        const d = await schatzRpc("kawaii_import", { p_besitz: alt.besitz, p_aus: alt.aus || {} });
        toast(`Deine Sammlung wurde wiederhergestellt (${d.anzahl} Gegenstände) ✦`);
      }
    }
    await schatzAbholen();
    if (typeof parseRoute === "function" && parseRoute().page === "boxen" && typeof render === "function") render();
  } catch (e) { console.warn("Glücksboxen:", e.message); }
}

// Benachrichtigungen über Aufladungen der Verwaltung (gutgeschrieben hat schon der Server)
let schatzHoltAb = false;
async function schatzAbholen() {
  if (!schatzDbBereit || schatzHoltAb || typeof db === "undefined" || !db || !schatzIch()) return;
  schatzHoltAb = true;
  try {
    const { data, error } = await db.rpc("kawaii_abholen");
    if (error || !Array.isArray(data) || !data.length) return;
    await schatzRpc("kawaii_zustand");
    const summe = data.reduce((a, b) => a + (Number(b.betrag) || 0), 0);
    const von = [...new Set(data.map((b) => (b.von ? personName(b.von, "der Verwaltung") : "der Verwaltung")))].join(", ");
    const gruende = [...new Set(data.map((b) => b.grund).filter(Boolean))].join(", ");
    if (summe >= 0) {
      toast(`Du hast ${glitzerText(summe)} ✦ Glitzer bekommen – von ${von}${gruende ? ` („${gruende}“)` : ""}! 🎁`, "ok", { dauer: 7000 });
      if (typeof kawaiiTon === "function") kawaiiTon("enthuell_legendaer", { trotzdem: typeof kawaiiToeneAn === "function" && kawaiiToeneAn() });
      if (typeof bxKonfetti === "function") { bxKonfetti(70); bxKonfetti(20, ["🪙", "✦"]); }
      if (typeof mochiSagt === "function" && kawaiiAn()) mochiSagt(`Glitzer-Geschenk! +${glitzerText(summe)} ✦ (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧`, 4200);
    } else {
      toast(`${glitzerText(-summe)} ✦ Glitzer wurden abgezogen – von ${von}${gruende ? ` („${gruende}“)` : ""}.`, "error", { dauer: 7000 });
    }
    if (typeof parseRoute === "function" && parseRoute().page === "boxen" && typeof render === "function") render();
  } finally { schatzHoltAb = false; }
}

const glitzerText = (n) => Number(n || 0).toLocaleString("de-DE");
function schatzBesitzt(id) { return !!schatz().besitz[id]; }
function schatzAusgeruestet(typ) { return schatz().aus[typ] || ""; }

// ---------- Nebenbei verdienen: der Server entscheidet, wie viel es gibt ----------
// art: seite, herz, streicheln, fuettern, freund, freund_selten, nigel, angelegt, bezahlt, sticker (detail = Sticker-ID)
async function kawaiiGlitzer(art, detail = "", { x, y } = {}) {
  if (!schatzDbBereit || !kawaiiAn()) return 0;
  try {
    const data = await schatzRpc("kawaii_verdienen", { p_art: art, p_detail: detail || "" });
    const n = (data && data.betrag) || 0;
    if (n > 0) schatzPlus(`+${glitzerText(n)} ✦`, x, y);
    return n;
  } catch (e) { console.warn("Glitzer:", e.message); return 0; }
}

// Schwebendes „+15 ✦“
function schatzPlus(text, x, y) {
  if (typeof animationenAn === "function" && !animationenAn()) return;
  const pille = document.getElementById("kw-glitzer");
  if (x == null) {
    const ziel = pille && pille.getClientRects().length ? pille : (typeof mochiEl !== "undefined" && mochiEl && mochiEl.getClientRects().length ? mochiEl : null);
    if (ziel) { const r = ziel.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + (ziel === pille ? r.height + 8 : 10); }
    else { x = innerWidth / 2; y = innerHeight - 90; }
  }
  const el = document.createElement("span");
  el.className = "bx-plus";
  el.setAttribute("aria-hidden", "true");
  el.textContent = text;
  el.style.left = x + "px";
  el.style.top = y + "px";
  document.body.append(el);
  el.addEventListener("animationend", () => el.remove(), { once: true });
  if (pille) { pille.classList.remove("hops"); void pille.offsetWidth; pille.classList.add("hops"); }
}

// Nur für die Anzeige im Band (die echten Gewinne würfelt der Server)
function schatzSeltenheitWuerfeln(chancen) {
  const summe = Object.values(chancen).reduce((a, b) => a + b, 0);
  let r = Math.random() * summe;
  for (const [s, w] of Object.entries(chancen)) { if ((r -= w) <= 0) return s; }
  return Object.keys(chancen)[0];
}
function schatzFueller(boxId) {
  const box = BOXEN.find((b) => b.id === boxId) || BOXEN[0];
  const st = schatzSeltenheitWuerfeln(box.chancen);
  const pool = BELOHNUNGEN.filter((b) => b.s === st);
  return pool[Math.floor(Math.random() * pool.length)];
}

// ---------- Ausrüsten (prüft der Server) ----------
async function schatzAusruesten(id) {
  const b = belohnung(id);
  if (!b || !SCHATZ_TYPEN[b.typ].ausruestbar || !schatzBesitzt(id)) return false;
  const neu = schatzAusgeruestet(b.typ) === id ? "" : id;
  await schatzRpc("kawaii_ausruesten", { p_typ: b.typ, p_id: neu });
  if (b.typ === "design" && neu && typeof kawaiiAn === "function" && !kawaiiAn()) kawaiiSetzen(true);
  return true;
}
async function schatzAblegen(typ) { await schatzRpc("kawaii_ausruesten", { p_typ: typ, p_id: "" }); }
function schatzAnwenden() {
  const design = schatzAusgeruestet("design").replace(/^de-/, "");
  if (design) document.documentElement.setAttribute("data-design", design);
  else document.documentElement.removeAttribute("data-design");
  try { if (design) localStorage.setItem("wiwang-kawaii-design", design); else localStorage.removeItem("wiwang-kawaii-design"); } catch {}
  if (typeof mochiAccessoire === "function") mochiAccessoire();
  if (typeof themeFarbeSetzen === "function") themeFarbeSetzen();
}
// Für js/kawaii.js (Klick-Funken und Funkelspur) und js/kawaii-toene.js (Klick-Klang)
function kawaiiEffekt() { const b = belohnung(schatzAusgeruestet("effekt")); return b && b.zeichen ? b : null; }
function kawaiiKlickKlang() { return schatzAusgeruestet("klick").replace(/^kl-/, ""); }
function schatzTitel() { const b = belohnung(schatzAusgeruestet("titel")); return b ? b.name : ""; }

// ---------- Tagesbonus und Willkommensgeschenk (Server) ----------
function schatzTagesbonusOffen() { return schatzDbBereit && !!schatz().bonus_offen; }
async function schatzTagesbonus() { return schatzRpc("kawaii_tagesbonus"); }
async function schatzWillkommen() { const d = await schatzRpc("kawaii_willkommen"); return !!(d && d.neu); }

// ---------- Glitzer-Anzeige in der Kopfzeile (Kawaii-Modus) ----------
function schatzAnzeige() {
  let pille = document.getElementById("kw-glitzer");
  const leiste = document.getElementById("topbar-actions");
  if (!pille && leiste) {
    pille = document.createElement("a");
    pille.id = "kw-glitzer";
    pille.className = "kw-glitzer-pille";
    pille.href = "#/boxen";
    pille.innerHTML = `<span class="kw-glitzer-zeichen" aria-hidden="true">✦</span><span class="kw-glitzer-zahl"></span>`;
    leiste.insertBefore(pille, leiste.querySelector(".kawaii-btn") || leiste.firstChild);
  }
  if (!pille) return;
  const s = schatz();
  pille.querySelector(".kw-glitzer-zahl").textContent = glitzerText(s.glitzer);
  const offen = schatzTagesbonusOffen();
  pille.classList.toggle("bonus", offen);
  pille.title = `${glitzerText(s.glitzer)} Glitzer – zu den Glücksboxen${offen ? " (Tagesbonus wartet!)" : ""}`;
  pille.setAttribute("aria-label", pille.title);
}

(function () {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schatzAnzeige); else schatzAnzeige();

  // Account gewechselt (Anmelden, Charakter wechseln): Spielstand laden und abgleichen
  let verbundenFuer = null;
  if (typeof RENDER_HOOKS !== "undefined") RENDER_HOOKS.push(() => {
    const id = schatzIch();
    if (!id || id === verbundenFuer) return;
    verbundenFuer = id;
    schatz();
    schatzAnzeige();
    schatzLaden();
  });
  setInterval(schatzAbholen, 60000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") schatzAbholen(); });

  // Nebenbei verdienen (nur im Kawaii-Modus, höchstens 400 ✦ am Tag)
  window.addEventListener("hashchange", () => kawaiiGlitzer("seite"));
  document.addEventListener("nigel-fertig", () => kawaiiGlitzer("nigel"));
  const toasts = document.getElementById("toasts");
  if (toasts) {
    new MutationObserver((liste) => {
      for (const m of liste) for (const n of m.addedNodes) {
        if (!(n instanceof HTMLElement) || !n.classList.contains("toast") || n.classList.contains("error")) continue;
        const text = n.textContent || "";
        if (/bezahlt/i.test(text)) kawaiiGlitzer("bezahlt");
        else if (/angelegt|erstellt|hinzugefügt/i.test(text)) kawaiiGlitzer("angelegt");
      }
    }).observe(toasts, { childList: true });
  }

  // Mochi erinnert einmal am Tag an den Tagesbonus
  setTimeout(() => {
    if (typeof kawaiiAn === "function" && kawaiiAn() && schatzTagesbonusOffen() && typeof mochiSagt === "function") {
      mochiSagt("Dein Tagesbonus wartet in den Glücksboxen! ✦🎁", 4200);
    }
  }, 9000);
})();
