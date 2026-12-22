// =============================================================
//  Wiwang Law – Mochi, das Kawaii-Maskottchen ₍ᐢ•ﻌ•ᐢ₎
//  (Gestaltung in css/10-kawaii.css und css/11-kawaii-spiele.css)
//
//  • Klick: lieber Spruch, Hüpfer, Herzchen. 5× schnell: Karussell,
//    10× schnell: schwindelig. Doppelklick: Möhrchen füttern.
//  • Mit der Maus über Mochi streicheln: wird rot und schnurrt.
//  • Die Augen folgen der Maus. Mochi blinzelt, niest, gähnt, schaut sich um.
//  • Nach 3 Minuten ohne Bewegung schläft Mochi ein (zzz) und freut sich,
//    wenn man zurückkommt. Nachts ist Mochi müde.
//  • Mützen nach Jahreszeit: Weihnachtsmütze, Partyhut, Hexenhut,
//    Blumenkranz, Sonnenbrille.
//  • Reagiert auf Meldungen (freut sich / weint), Seitenwechsel,
//    „Nigel ist fertig“, Kopieren, Ganz-unten-Ankommen.
//  • Freundschaft wächst mit jedem Klicken, Streicheln, Füttern.
// =============================================================

const MOCHI_SPRUECHE = [
  "Du schaffst das! (ง •̀_•́)ง",
  "Kaffeepause? ☕ (っ˘ω˘ς )",
  "Gut gemacht! ✧٩(ˊωˋ*)و✧",
  "Die Akten haben dich lieb ♡",
  "Einspruch? Abgelehnt – du bist zu süß! (◕‿◕✿)",
  "Fristen im Blick behalten! ⏰ (•̀ᴗ•́)و",
  "Hihi, das kitzelt! (≧▽≦)",
  "Trink was! 💧 (｡•̀ᴗ-)✧",
  "Du bist großartig ✨",
  "Mochi glaubt an dich! ₍ᐢ•ﻌ•ᐢ₎",
  "Pause machen ist auch Arbeit (´｡• ω •｡`)",
  "Ein Paragraph am Tag … ✿",
  "Gerechtigkeit, aber in süß ♡",
  "Nigel hat mir ein Schleifchen geschenkt 🎀",
  "Wusstest du? Ich bin zu 100 % aus Flausch gemacht ☁️",
  "Ich hab heute schon drei Möhrchen gegessen 🥕🥕🥕",
  "Doppelklick mich – ich hab Hunger! (｡•́︿•̀｡)",
  "Streichel mich mal mit der Maus ♡",
  "Hast du schon Piepi gesehen? Der läuft hier manchmal vorbei 🐤",
  "Psst … manchmal fliegen hier Glücksherzen vorbei 💛",
  "Ich bin die offizielle Kanzlei-Häsin! Na gut, inoffiziell ₍ᐢ. .ᐢ₎",
  "Hoppel hoppel ✿",
  "Heute ist ein guter Tag für Gerechtigkeit ⚖️♡",
  "Ich halte die Akten warm (っ´ω`c)",
  "Du machst das super, ehrlich! (๑•̀ㅂ•́)و✧",
  "Weißt du, was süß ist? Du! (*/ω＼*)",
  "Mein Lieblingsparagraph? Der mit den Möhrchen 🥕",
  "Tief durchatmen … und weiter geht's ✧",
  "Ich hab Tofu gestern einen Keks geklaut. Psst! 🍪",
  "Nicht vergessen: Lächeln ist kostenlos ♡",
  "Mochi-Tipp: Mit / findest du alles ✿",
  "Ich bin bereit für den nächsten Fall! ٩(◕‿◕)۶",
];
const MOCHI_NACHT = [
  "Es ist schon spät … 🌙 Nicht zu lange, ja?",
  "*gähn* Ich bin so müüüde (´-ω-`)",
  "Die Sterne sind schon da ✦ Du auch noch?",
  "Nachtschicht? Ich bleib bei dir 🌙♡",
];
const MOCHI_SEITEN = {
  uebersicht: ["Was steht heute an? ✧", "Guten Start in den Tag! ☀️"],
  akten: ["So viele Akten! 📁✧", "Akten, Akten, Akten ♡", "Welcher Fall ist heute dran? 🔍"],
  mandanten: ["Mandanten sind auch nur Menschen mit Problemen ♡", "Alle gut versorgt? ✿"],
  kalender: ["Termine, Termine! ⏰", "Hoffentlich kein Termin zur Möhrchenzeit 🥕"],
  gesetze: ["Paragraphen sind Wörter mit Hut 🎩", "So viel Wissen! (⊙_⊙)"],
  gesetzbuch: ["Hoffentlich steht Möhrchenklau nicht drin … 🥕💦", "Strafkatalog? Ich war's nicht! (｡•́︿•̀｡)"],
  finanzen: ["Ka-ching! 💰", "Geld zählen macht hungrig 🥕"],
  team: ["Was für ein tolles Team ♡", "Alle sind so fleißig! ✧"],
  portale: ["Hallo da draußen! 👋♡"],
  einstellungen: ["Hier kannst du mich ausschalten … aber das machst du doch nicht, oder? 🥺", "Schau mal ins Stickeralbum ✿"],
  wand: ["Ich bin Detektivin! 🔍🐰"],
};

const MOCHI_SVG = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <g class="kw-ohr links"><ellipse cx="40" cy="34" rx="12" ry="27" fill="#fff" stroke="#f2b3d1" stroke-width="3"/><ellipse cx="40" cy="36" rx="5.5" ry="18" fill="#ffc6df"/></g>
  <g class="kw-ohr rechts"><ellipse cx="80" cy="34" rx="12" ry="27" fill="#fff" stroke="#f2b3d1" stroke-width="3"/><ellipse cx="80" cy="36" rx="5.5" ry="18" fill="#ffc6df"/></g>
  <g class="kw-koerper">
    <ellipse cx="60" cy="82" rx="46" ry="36" fill="#fff" stroke="#f2b3d1" stroke-width="3"/>
    <g class="kw-wangen"><ellipse cx="34" cy="90" rx="7.5" ry="4.2" fill="#ffb3d1"/><ellipse cx="86" cy="90" rx="7.5" ry="4.2" fill="#ffb3d1"/></g>
    <g class="kw-augen kw-augen-offen"><g class="kw-pupillen"><ellipse cx="45" cy="78" rx="5" ry="6.5" fill="#4a2a44"/><circle cx="46.8" cy="75.6" r="1.9" fill="#fff"/><ellipse cx="75" cy="78" rx="5" ry="6.5" fill="#4a2a44"/><circle cx="76.8" cy="75.6" r="1.9" fill="#fff"/></g></g>
    <g class="kw-augen-froh" fill="none" stroke="#4a2a44" stroke-width="2.8" stroke-linecap="round"><path d="M39 80q6-7 12 0"/><path d="M69 80q6-7 12 0"/></g>
    <g class="kw-augen-zu" fill="none" stroke="#4a2a44" stroke-width="2.6" stroke-linecap="round"><path d="M39 78q6 5 12 0"/><path d="M69 78q6 5 12 0"/></g>
    <g class="kw-augen-wirr" fill="none" stroke="#4a2a44" stroke-width="2" stroke-linecap="round"><path d="M39.5 78a5.5 5.5 0 1 0 11 0a3.8 3.8 0 1 0-7.6 0a2 2 0 1 0 4 0"/><path d="M69.5 78a5.5 5.5 0 1 0 11 0a3.8 3.8 0 1 0-7.6 0a2 2 0 1 0 4 0"/></g>
    <g class="kw-augen-kneif" fill="none" stroke="#4a2a44" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M40 73l8 5-8 5"/><path d="M80 73l-8 5 8 5"/></g>
    <path class="kw-traene" d="M40 85c0 0-4 5-4 7.5a4 4 0 0 0 8 0C44 90 40 85 40 85z" fill="#9cc7ff" stroke="#fff" stroke-width="1"/>
    <path class="kw-mund-normal" d="M54 88q3 4 6 0q3 4 6 0" fill="none" stroke="#4a2a44" stroke-width="2.4" stroke-linecap="round"/>
    <g class="kw-mund-offen"><ellipse cx="60" cy="91" rx="4.4" ry="5.2" fill="#4a2a44"/><ellipse cx="60" cy="94" rx="2.6" ry="1.8" fill="#ff8cc6"/></g>
    <path class="kw-mund-traurig" d="M54 93q6-5 12 0" fill="none" stroke="#4a2a44" stroke-width="2.4" stroke-linecap="round"/>
    <g class="kw-schleife"><path d="M92 52c-5-6-13-6-12 0 1 5 8 6 12 0zm0 0c5-6 13-6 12 0-1 5-8 6-12 0z" fill="#ff6fb0" stroke="#fff" stroke-width="1.6"/><circle cx="92" cy="52" r="3" fill="#ff8cc6" stroke="#fff" stroke-width="1.4"/></g>
    <g class="kw-karotte"><path d="M64 94l17-8-3 11z" fill="#ff9f43" stroke="#e07b1a" stroke-width="1.2" stroke-linejoin="round"/><path d="M70 92l2 2M74 90l2 2" stroke="#e07b1a" stroke-width="1"/><path d="M80 87l6-5M80 87l7 0M80 87l5 4" stroke="#5cbf6a" stroke-width="2.4" stroke-linecap="round"/></g>
  </g>
  <g class="kw-acc kw-acc-weihnachten"><path d="M38 50Q44 22 68 15Q86 11 94 26Q82 22 77 31L82 50Z" fill="#ff5c7a" stroke="#fff" stroke-width="1.5"/><rect x="34" y="45" width="52" height="11" rx="5.5" fill="#fff" stroke="#f2b3d1" stroke-width="2"/><circle cx="95" cy="27" r="6.5" fill="#fff" stroke="#f2b3d1" stroke-width="2"/></g>
  <g class="kw-acc kw-acc-party"><path d="M50 50L62 8L74 50Z" fill="#9cc7ff" stroke="#fff" stroke-width="1.5"/><path d="M56 30l12 6M53 41l17 7M59 19l7 4" stroke="#ff8cc6" stroke-width="3" stroke-linecap="round"/><circle cx="62" cy="8" r="4.5" fill="#ffd36b" stroke="#fff" stroke-width="1.5"/></g>
  <g class="kw-acc kw-acc-halloween"><ellipse cx="60" cy="49" rx="32" ry="6" fill="#6d45d9" stroke="#fff" stroke-width="1.5"/><path d="M46 48L68 6Q70 4 70 8L76 48Z" fill="#7b5cf0" stroke="#fff" stroke-width="1.5"/><rect x="47" y="40" width="28" height="5" fill="#ff8cc6"/><path d="M65 22l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#ffd36b"/></g>
  <g class="kw-acc kw-acc-fruehling"><circle cx="36" cy="54" r="5" fill="#ffc6df"/><circle cx="36" cy="54" r="2" fill="#ffd36b"/><circle cx="48" cy="48" r="5.5" fill="#fff" stroke="#f2b3d1"/><circle cx="48" cy="48" r="2.2" fill="#ffd36b"/><circle cx="60" cy="46" r="6" fill="#c9a7ff"/><circle cx="60" cy="46" r="2.4" fill="#fff"/><circle cx="72" cy="48" r="5.5" fill="#ffc6df"/><circle cx="72" cy="48" r="2.2" fill="#ffd36b"/><circle cx="84" cy="54" r="5" fill="#b6e7a0"/><circle cx="84" cy="54" r="2" fill="#fff"/></g>
  <g class="kw-acc kw-acc-sommer"><rect x="35" y="71" width="19" height="13" rx="5" fill="#4a2a44"/><rect x="66" y="71" width="19" height="13" rx="5" fill="#4a2a44"/><path d="M54 76h12" stroke="#4a2a44" stroke-width="2.4"/><path d="M39 74l5 0M70 74l5 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>
  <g class="kw-hut kw-hut-brille"><circle cx="45" cy="78" r="9" fill="rgba(255,255,255,.3)" stroke="#4a2a44" stroke-width="2.6"/><circle cx="75" cy="78" r="9" fill="rgba(255,255,255,.3)" stroke="#4a2a44" stroke-width="2.6"/><path d="M54 77q6-4 12 0M36 76l-8-3M84 76l8-3" fill="none" stroke="#4a2a44" stroke-width="2.4" stroke-linecap="round"/></g>
  <g class="kw-hut kw-hut-bluemchen"><g fill="#fff" stroke="#ffd36b" stroke-width="1.5"><circle cx="86" cy="42" r="6"/><circle cx="96" cy="48" r="6"/><circle cx="93" cy="59" r="6"/><circle cx="80" cy="59" r="6"/><circle cx="77" cy="48" r="6"/></g><circle cx="86" cy="51" r="5.5" fill="#ffd36b"/></g>
  <g class="kw-hut kw-hut-zauberhut"><ellipse cx="60" cy="49" rx="32" ry="6.5" fill="#4c6ef5" stroke="#fff" stroke-width="1.5"/><path d="M44 48Q56 30 62 4Q70 26 78 48Z" fill="#5c7cfa" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M58 22l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5zM68 36l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" fill="#ffd36b"/><path d="M52 40a4 4 0 1 0 4-5 3 3 0 1 1-4 5z" fill="#ffe680"/></g>
  <g class="kw-hut kw-hut-kopfhoerer"><path d="M18 82Q18 40 60 40Q102 40 102 82" fill="none" stroke="#ff8cc6" stroke-width="7" stroke-linecap="round"/><rect x="8" y="70" width="17" height="26" rx="8" fill="#b69cff" stroke="#fff" stroke-width="2"/><rect x="95" y="70" width="17" height="26" rx="8" fill="#b69cff" stroke="#fff" stroke-width="2"/><path d="M16 78v10M104 78v10" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>
  <g class="kw-hut kw-hut-krone"><path d="M38 51L42 26L52 38L60 20L68 38L78 26L82 51Z" fill="#ffd36b" stroke="#e0a800" stroke-width="2" stroke-linejoin="round"/><rect x="38" y="46" width="44" height="7" rx="2" fill="#ffc53d" stroke="#e0a800" stroke-width="1.5"/><circle cx="60" cy="40" r="3.2" fill="#ff5c7a"/><circle cx="48" cy="44" r="2.4" fill="#5ec8f2"/><circle cx="72" cy="44" r="2.4" fill="#7ee0c3"/><circle cx="42" cy="26" r="2.4" fill="#fff3b0"/><circle cx="60" cy="20" r="2.6" fill="#fff3b0"/><circle cx="78" cy="26" r="2.4" fill="#fff3b0"/></g>
  <g class="kw-hut kw-hut-zylinder"><rect x="44" y="14" width="32" height="34" rx="3" fill="#34302b" stroke="#1c1917" stroke-width="1.5"/><rect x="44" y="38" width="32" height="6" fill="#ff6fb0"/><rect x="34" y="45" width="52" height="7" rx="3.5" fill="#2a2622"/><circle cx="75" cy="78" r="9" fill="rgba(255,255,255,.25)" stroke="#d4a61c" stroke-width="2.4"/><path d="M83 82q6 10 1 22" fill="none" stroke="#d4a61c" stroke-width="1.6"/></g>
  <g class="kw-hut kw-hut-heiligenschein"><ellipse cx="60" cy="10" rx="24" ry="6.5" fill="none" stroke="#ffe066" stroke-width="4.5"/><ellipse cx="60" cy="10" rx="24" ry="6.5" fill="none" stroke="#fff" stroke-width="1.2" opacity=".8"/></g>
  <g class="kw-zzz" fill="#b69cff" font-weight="800" font-family="sans-serif"><text x="94" y="46" font-size="12">z</text><text x="103" y="34" font-size="16">Z</text><text x="112" y="20" font-size="20">Z</text></g>
  <g class="kw-sterne" fill="#ffd36b" stroke="#fff" stroke-width="1"><path d="M38 40l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M84 36l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M61 28l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/></g>
</svg>`;

const MOCHI_STIMMUNGEN = ["froh", "traurig", "schlaeft", "wirr", "isst", "niest", "staunt", "gaehnt", "kneift"];
const MOCHI_FREUNDSCHAFT_KEY = "wiwang-mochi-freundschaft";

let mochiEl = null;
let mochiTimer = null;
let mochiStimmungTimer = null;
let mochiGrund = "";              // Grundstimmung: "" oder "schlaeft"
const mochiZustand = { klicks: [], streicheln: 0, streichelStart: 0, streichelPause: 0, aktiv: Date.now(), schlafSeit: 0, unten: "" };

function mochiJahreszeit(d = new Date()) {
  const m = d.getMonth() + 1;
  const t = d.getDate();
  if ((m === 12 && t === 31) || (m === 1 && t === 1)) return "party";
  if (m === 12 && t <= 26) return "weihnachten";
  if (m === 10) return "halloween";
  if (m >= 3 && m <= 5) return "fruehling";
  if (m >= 6 && m <= 8) return "sommer";
  if (d.getDay() === 5 && d.getHours() >= 14) return "party";
  return "";
}
function mochiNacht(d = new Date()) { const h = d.getHours(); return h >= 22 || h < 6; }
function mochiTageBisWeihnachten(d = new Date()) {
  const heute = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((new Date(d.getFullYear(), 11, 24) - heute) / 864e5);
}
function mochiSichtbar() {
  if (!mochiEl || !kawaiiAn() || document.hidden) return false;
  const r = mochiEl.getBoundingClientRect();
  return r.width > 0 && getComputedStyle(mochiEl).display !== "none";
}

function mochi() {
  if (mochiEl) return mochiEl;
  mochiEl = document.createElement("button");
  mochiEl.type = "button";
  mochiEl.className = "kw-mochi";
  mochiEl.setAttribute("aria-label", "Mochi, das Kawaii-Maskottchen – klicken für einen lieben Spruch, Doppelklick zum Füttern");
  mochiEl.innerHTML = MOCHI_SVG + `<span class="kw-sprechblase" aria-live="polite"></span>`;
  mochiAccessoire();
  mochiEl.addEventListener("click", mochiKlick);
  mochiEl.addEventListener("dblclick", mochiFuettern);
  mochiEl.addEventListener("pointermove", mochiStreicheln);
  mochiEl.addEventListener("animationend", (e) => {
    if (e.animationName === "kw-mochi-hopser") mochiEl.classList.remove("huepft");
    if (e.animationName === "kw-mochi-karussell") mochiEl.classList.remove("dreht");
  });
  document.body.append(mochiEl);
  return mochiEl;
}

const MOCHI_HUETE = ["brille", "bluemchen", "zauberhut", "kopfhoerer", "krone", "zylinder", "heiligenschein"];
const MOCHI_FELLE = ["schoko", "minze", "lavendel", "mondstein", "geist", "gold", "regenbogen"];
function mochiAccessoire() {
  if (!mochiEl) return;
  // Hut und Fell aus den Glücksboxen (js/kawaii-schatz.js); ohne Hut gilt die Jahreszeit
  const an = (typ) => (typeof schatzAusgeruestet === "function" ? schatzAusgeruestet(typ) : "");
  const hut = an("hut").replace(/^hu-/, "");
  const fell = an("fell").replace(/^fe-/, "");
  const acc = hut ? "" : mochiJahreszeit();
  for (const k of ["weihnachten", "party", "halloween", "fruehling", "sommer"]) mochiEl.classList.toggle("acc-" + k, acc === k);
  for (const k of MOCHI_HUETE) mochiEl.classList.toggle("hut-" + k, hut === k);
  for (const k of MOCHI_FELLE) mochiEl.classList.toggle("fell-" + k, fell === k);
  if (typeof garderobeAnlegen === "function" && typeof schatzSchillert === "function") {
    garderobeAnlegen(mochiEl, { fell: belohnung(an("fell")), hut: belohnung(an("hut")), hals: belohnung(an("hals")) });
    mochiEl.classList.toggle("schillert", ["fell", "hut", "hals"].some((t) => schatzSchillert(an(t))));
    mochiEl.classList.toggle("laune-schillert", schatzSchillert(an("spruch")));
  }
}

function mochiSagt(text, dauer = 3400) {
  if (!kawaiiAn()) return;
  const el = mochi();
  el.querySelector(".kw-sprechblase").textContent = text;
  el.classList.add("spricht");
  clearTimeout(mochiTimer);
  mochiTimer = setTimeout(() => el.classList.remove("spricht"), dauer);
}

function mochiStimmung(name, ms = 1800) {
  const el = mochi();
  for (const s of MOCHI_STIMMUNGEN) el.classList.remove("stimmung-" + s);
  if (name) el.classList.add("stimmung-" + name);
  clearTimeout(mochiStimmungTimer);
  if (ms) mochiStimmungTimer = setTimeout(() => mochiStimmung(mochiGrund, 0), ms);
}

function mochiHuepf() {
  if (!mochiEl || !kawaiiBewegung()) return;
  mochiEl.classList.remove("huepft");
  void mochiEl.offsetWidth;
  mochiEl.classList.add("huepft");
}
function mochiHerzen(anzahl = 10, zeichen = ["♥", "♡", "✦"]) {
  if (!mochiEl) return;
  const r = mochiEl.getBoundingClientRect();
  kawaiiFunken(r.left + r.width / 2, r.top + 20, { anzahl, zeichen, weite: 70, oben: 40 });
}
function mochiSticker(id) { if (typeof kawaiiSticker === "function") kawaiiSticker(id); }

// Freundschaft: alle 15 Punkte eine Stufe mehr
function mochiFreundschaft(punkte = 1) {
  let wert = 0;
  try { wert = Number(localStorage.getItem(MOCHI_FREUNDSCHAFT_KEY)) || 0; } catch {}
  const vorher = Math.floor(wert / 15);
  wert += punkte;
  try { localStorage.setItem(MOCHI_FREUNDSCHAFT_KEY, String(wert)); } catch {}
  const stufe = Math.floor(wert / 15);
  if (stufe > vorher) {
    setTimeout(() => {
      mochiSagt(`Freundschaft Stufe ${stufe}! ${"♡".repeat(Math.min(stufe, 8))}`, 4200);
      mochiStimmung("froh", 2500);
      mochiHerzen(18, ["♥", "♡", "💕"]);
      kawaiiTon("sticker");
      if (stufe >= 3) mochiSticker("bff");
    }, 600);
  }
  return wert;
}
function mochiFreundschaftsStufe() {
  try { return Math.floor((Number(localStorage.getItem(MOCHI_FREUNDSCHAFT_KEY)) || 0) / 15); } catch { return 0; }
}

function mochiSpruch() {
  // Laune aus den Glücksboxen (js/kawaii-garderobe.js): meistens spricht dann sie
  const laune = typeof mochiLaune === "function" ? mochiLaune() : null;
  if (laune && Math.random() < 0.75) return kwAus(laune.sprueche);
  const extra = [];
  if (mochiNacht()) extra.push(...MOCHI_NACHT);
  const jz = mochiJahreszeit();
  if (jz === "weihnachten") {
    const tage = mochiTageBisWeihnachten();
    extra.push(tage > 0 ? `Noch ${tage} ${tage === 1 ? "Tag" : "Tage"} bis Weihnachten! 🎄` : "Frohe Weihnachten! 🎄🎁", "Ho ho ho! Gefällt dir meine Mütze? 🎅", "Ich wünsch mir Möhrchen zu Weihnachten 🥕🎁");
  }
  if (jz === "halloween") extra.push("Buh! Hab ich dich erschreckt? 👻", "Süßes oder Möhrchen! 🎃");
  if (jz === "fruehling") extra.push("Riechst du den Frühling? 🌸", "Mein Blumenkranz ist neu! ✿");
  if (jz === "sommer") extra.push("Sonnenbrille: an. Coolness: 100 % 😎", "Eis wäre jetzt toll 🍦");
  if (jz === "party") extra.push("Party! 🎉 Fast Wochenende!", "Ich hab mich schick gemacht! 🥳");
  const stufe = mochiFreundschaftsStufe();
  if (stufe >= 2) extra.push(`Wir sind schon Freunde Stufe ${stufe}! ♡`);
  const pool = Math.random() < 0.45 && extra.length ? extra : MOCHI_SPRUECHE;
  return kwAus(pool);
}

// ---------- Klicken, Füttern, Streicheln ----------
function mochiKlick() {
  const z = mochiZustand;
  const jetzt = Date.now();
  if (mochiGrund === "schlaeft") { mochiAufwachen(true); return; }
  z.klicks = z.klicks.filter((t) => jetzt - t < 2500);
  z.klicks.push(jetzt);
  mochiSticker("hallo");
  if (mochiJahreszeit() === "weihnachten") mochiSticker("hohoho");
  mochiFreundschaft(1);
  if (z.klicks.length === 10) {
    mochiStimmung("wirr", 2800);
    mochiSagt("Hör auf, mir wird schwindelig! @_@");
    kawaiiTon("wirr");
    mochiSticker("schwindelig");
    return;
  }
  if (z.klicks.length === 5) {
    if (kawaiiBewegung()) { mochiEl.classList.remove("dreht"); void mochiEl.offsetWidth; mochiEl.classList.add("dreht"); }
    mochiStimmung("froh", 1400);
    mochiSagt("Wiiiiie! ✧ Nochmal!");
    kawaiiTon("zauber");
    mochiSticker("karussell");
    return;
  }
  if (z.klicks.length > 5) { mochiHuepf(); kawaiiTon("pop"); return; }
  mochiSagt(mochiSpruch());
  mochiStimmung(kwAus(["froh", "froh", "staunt", "kneift", ""]), 1500);
  mochiHuepf();
  if (kawaiiBewegung()) mochiHerzen();
  kawaiiTon(kwAus(["quietschen", "kichern", "huepfer", "hallo"]));
}

let mochiIsst = false;
function mochiFuettern(e) {
  if (e) e.preventDefault();
  if (mochiIsst) return;
  if (mochiGrund === "schlaeft") mochiAufwachen(false);
  mochiIsst = true;
  mochiStimmung("isst", 2600);
  mochiSagt("Nom nom nom … 🥕", 2600);
  kawaiiTon("nomnom");
  setTimeout(() => kawaiiTon("nomnom"), 900);
  setTimeout(() => {
    mochiIsst = false;
    mochiSagt(kwAus(["Danke! Lecker ♡", "Möhrchen! Mein Lieblingsessen 🥕♡", "Mehr! Mehr! (๑˃ᴗ˂)ﻭ", "*rülps* … Oh, Verzeihung! (〃▽〃)"]));
    mochiStimmung("froh", 1800);
    mochiHuepf();
    mochiHerzen(12, ["♥", "🥕", "♡"]);
    mochiSticker("nomnom");
    mochiFreundschaft(3);
    if (typeof kawaiiGlitzer === "function") kawaiiGlitzer("fuettern");
  }, 2600);
}

function mochiStreicheln(e) {
  const z = mochiZustand;
  const jetzt = Date.now();
  if (jetzt < z.streichelPause || mochiIsst) return;
  if (jetzt - z.streichelStart > 3000) { z.streichelStart = jetzt; z.streicheln = 0; }
  z.streicheln += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
  if (z.streicheln < 600) return;
  z.streicheln = 0;
  z.streichelPause = jetzt + 4500;
  if (mochiGrund === "schlaeft") mochiAufwachen(false);
  mochiEl.classList.add("rot");
  setTimeout(() => mochiEl && mochiEl.classList.remove("rot"), 3200);
  mochiStimmung("froh", 3000);
  mochiSagt(kwAus(["Hihi, mehr! ♡", "Prrrr … ♡", "Das ist schöööön (*´▽`*)", "Kuschelzeit! (っ˘ω˘ς)", "Hinter den Ohren bitte! ♡"]));
  kawaiiTon("schnurren");
  if (kawaiiBewegung()) mochiHerzen(14, ["♥", "♡", "💕"]);
  mochiSticker("kuscheln");
  mochiFreundschaft(2);
  if (typeof kawaiiGlitzer === "function") kawaiiGlitzer("streicheln");
}

// ---------- Schlafen und Aufwachen ----------
function mochiSchlafen() {
  if (mochiGrund === "schlaeft") return;
  mochiGrund = "schlaeft";
  mochiZustand.schlafSeit = Date.now();
  mochiStimmung("schlaeft", 0);
  mochi().classList.add("schlaeft");
}
function mochiAufwachen(geweckt) {
  if (mochiGrund !== "schlaeft") return;
  const lange = Date.now() - mochiZustand.schlafSeit > 30000;
  mochiGrund = "";
  mochiEl.classList.remove("schlaeft");
  if (geweckt) {
    mochiStimmung("staunt", 1400);
    mochiSagt(kwAus(["Hm? Ich hab nur kurz die Augen ausgeruht … (´-ω-`)", "Wa- was? Ich war wach! Ganz bestimmt! (⊙_⊙)", "*gähn* Guten Morgen … ☀️"]));
    kawaiiTon("gaehnen");
    mochiSticker("pssst");
  } else {
    mochiStimmung("froh", 1800);
    if (lange) { mochiSagt(kwAus(["Oh! Du bist wieder da! ♡", "Willkommen zurück! Ich hab dich vermisst (っ´▽`)っ♡"])); mochiHuepf(); kawaiiTon("hallo"); }
  }
}

// ---------- Kleine Eigenheiten ----------
function mochiNiesen() {
  mochiStimmung("staunt", 0);
  setTimeout(() => {
    mochiStimmung("niest", 700);
    mochiSagt("Hatschi! ✧", 1800);
    mochiHuepf();
    kawaiiTon("niesen");
    if (kawaiiBewegung()) mochiHerzen(10, ["✦", "✧", "⋆"]);
  }, 650);
}
function mochiGaehnen() { mochiStimmung("gaehnt", 1600); kawaiiTon("gaehnen"); }
function mochiUmschauen() {
  if (!mochiEl) return;
  mochiEl.style.setProperty("--ax", kwAus(["-2.4px", "2.4px", "0px"]));
  mochiEl.style.setProperty("--ay", kwAus(["-2px", "1.5px", "0px"]));
}

(function () {
  const z = mochiZustand;

  // Augen folgen der Maus
  let raf = 0;
  let maus = null;
  function augen() {
    raf = 0;
    if (!mochiSichtbar() || !maus) return;
    const r = mochiEl.getBoundingClientRect();
    const dx = maus[0] - (r.left + r.width * 0.5);
    const dy = maus[1] - (r.top + r.height * 0.65);
    const d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 160);
    mochiEl.style.setProperty("--ax", ((dx / d) * 2.6 * k).toFixed(2) + "px");
    mochiEl.style.setProperty("--ay", ((dy / d) * 2.2 * k).toFixed(2) + "px");
  }
  function aktivitaet(e) {
    z.aktiv = Date.now();
    // Über Mochi selbst nicht aufwecken – so kann man Mochi beim Schlafen erwischen
    const ueberMochi = e && e.target instanceof Element && e.target.closest(".kw-mochi");
    if (mochiGrund === "schlaeft" && kawaiiAn() && !ueberMochi) mochiAufwachen(false);
  }
  document.addEventListener("pointermove", (e) => {
    aktivitaet(e);
    if (!kawaiiAn()) return;
    maus = [e.clientX, e.clientY];
    if (!raf) raf = requestAnimationFrame(augen);
  }, { passive: true });
  for (const art of ["keydown", "pointerdown", "wheel", "touchstart"]) document.addEventListener(art, aktivitaet, { passive: true });

  // Einschlafen nach 3 Minuten Ruhe, Jahreszeit stündlich prüfen
  setInterval(() => {
    if (!kawaiiAn() || !mochiEl) return;
    if (Date.now() - z.aktiv > 180000) mochiSchlafen();
  }, 15000);
  setInterval(mochiAccessoire, 3600000);

  // Eigenheiten zwischendurch
  function eigenheit() {
    setTimeout(eigenheit, 30000 + Math.random() * 40000);
    if (!mochiSichtbar() || mochiGrund === "schlaeft" || mochiIsst || mochiEl.classList.contains("spricht")) return;
    const r = Math.random();
    const nacht = mochiNacht();
    if (r < 0.12) mochiNiesen();
    else if (r < (nacht ? 0.45 : 0.24)) mochiGaehnen();
    else if (r < 0.5) mochiUmschauen();
    else if (r < 0.62) { mochiHuepf(); kawaiiTon("huepfer"); }
    else if (r < 0.78) mochiSagt(nacht ? kwAus(MOCHI_NACHT) : mochiSpruch(), 3000);
  }
  setTimeout(eigenheit, 40000);

  // Meldungen: freuen oder weinen
  const toasts = document.getElementById("toasts");
  if (toasts) {
    new MutationObserver((liste) => {
      if (!kawaiiAn() || !mochiEl) return;
      for (const m of liste) for (const n of m.addedNodes) {
        if (!(n instanceof HTMLElement) || !n.classList.contains("toast") || n.dataset.mochiStill) continue;
        if (mochiGrund === "schlaeft") mochiAufwachen(false);
        if (n.classList.contains("error")) {
          mochiStimmung("traurig", 3200);
          if (Math.random() < 0.4) mochiSagt(kwAus(["Oh nein … (╥﹏╥)", "Nicht schlimm, das kriegen wir hin! (っ˘̩╭╮˘̩)っ", "Kopf hoch ♡"]));
        } else {
          mochiStimmung("froh", 1600);
          mochiHuepf();
        }
      }
    }).observe(toasts, { childList: true });
  }

  // Nigel ist fertig
  document.addEventListener("nigel-fertig", () => {
    if (!kawaiiAn()) return;
    mochiStimmung("froh", 1800);
    mochiSagt(kwAus(["Nigel ist fertig! ✿", "Nigel hat geantwortet! 🎩♡", "Ding-dong, Nigel ist fertig ✧"]), 3000);
  });

  // Seitenwechsel: ab und zu ein Kommentar
  window.addEventListener("hashchange", () => {
    if (!kawaiiAn() || Math.random() > 0.28) return;
    const seite = (location.hash.replace(/^#\/?/, "").split("/")[0]) || "uebersicht";
    const liste = MOCHI_SEITEN[seite];
    if (liste) setTimeout(() => mochiSagt(kwAus(liste), 3000), 700);
  });

  // Kopieren
  document.addEventListener("copy", () => { if (kawaiiAn() && Math.random() < 0.3) mochiSagt("Kopiert! ✧", 1800); });

  // Ganz unten angekommen
  let scrollWarten = false;
  window.addEventListener("scroll", () => {
    if (scrollWarten || !kawaiiAn()) return;
    scrollWarten = true;
    setTimeout(() => {
      scrollWarten = false;
      const doc = document.documentElement;
      if (doc.scrollHeight < innerHeight * 1.6) return;
      if (innerHeight + scrollY >= doc.scrollHeight - 6 && z.unten !== location.hash) {
        z.unten = location.hash;
        if (Math.random() < 0.5) { mochiSagt(kwAus(["Ganz unten angekommen! Hier wohne ich ✿", "Endstation! Alles aussteigen 🚏", "Tiefer geht's nicht! (⊙_⊙)"]), 2600); mochiHuepf(); }
      }
    }, 250);
  }, { passive: true });

  // Nachteule: nach 23 Uhr im Kawaii-Modus
  setTimeout(() => {
    const h = new Date().getHours();
    if (kawaiiAn() && (h >= 23 || h < 5)) mochiSticker("nachteule");
  }, 8000);
})();
