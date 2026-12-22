// =============================================================
//  Wiwang Law – Kawaii-Spielereien ✧ (Gestaltung in css/11-kawaii-spiele.css)
//
//  • Freunde laufen ab und zu unten durchs Bild: Küken Piepi, Katze Tofu,
//    Familie Quak, Schnecki (bringt eine Akte!) und Wolke Flausch oben.
//    Anklicken: sie bleiben stehen, sagen etwas und es gibt einen Sticker.
//  • Glücksherzen steigen manchmal auf – wer eins fängt, sammelt es.
//  • Geheimwörter in der Suche (/): kawaii, mochi, freunde, liebe, schnee,
//    party, möhre, nigel, regenbogen. Und der Code ↑↑↓↓←→←→ B A.
//  • Logo 7× schnell anklicken, Maus wild schütteln, schnell tippen …
//  • Konfetti, wenn etwas angelegt wird; Münzregen bei „bezahlt“.
//  • Jede Meldung bekommt ein anderes Kaomoji.
//  • Stickeralbum unter Einstellungen → Darstellung.
//  Freunde und Glücksherzen lassen sich dort abschalten („Überraschungen“).
// =============================================================

const KAWAII_STICKER_KEY = "wiwang-kawaii-sticker";
const KAWAII_GLUECK_KEY = "wiwang-kawaii-glueck";
const KAWAII_UEBERRASCHUNG_KEY = "wiwang-kawaii-ueberraschungen";

const KAWAII_STICKER = [
  { id: "hallo", emoji: "🐰", name: "Hallo Mochi", text: "Mochi angeklickt", tipp: "Sag mal Hallo zu der Häsin unten links." },
  { id: "kuscheln", emoji: "🤗", name: "Kuscheltier", text: "Mochi gestreichelt", tipp: "Mochi mag es, wenn man mit der Maus drüberstreicht …" },
  { id: "nomnom", emoji: "🥕", name: "Nom nom", text: "Mochi gefüttert", tipp: "Mochi hat Hunger. Vielleicht hilft ein Doppelklick?" },
  { id: "pssst", emoji: "💤", name: "Pssst!", text: "Mochi beim Schlafen geweckt", tipp: "Lass die Maus mal 3 Minuten in Ruhe – und dann?" },
  { id: "karussell", emoji: "🎠", name: "Karussell", text: "Mochi 5× schnell angeklickt", tipp: "Klick, klick, klick, klick, klick!" },
  { id: "schwindelig", emoji: "💫", name: "Schwindelig", text: "Alles dreht sich", tipp: "Zu viel geklickt oder zu wild geschüttelt …" },
  { id: "bff", emoji: "💞", name: "Beste Freunde", text: "Freundschaft Stufe 3 mit Mochi", tipp: "Spiel ganz viel mit Mochi." },
  { id: "hohoho", emoji: "🎅", name: "Ho ho ho", text: "Mochi mit Weihnachtsmütze", tipp: "Nur im Dezember zu haben." },
  { id: "nachteule", emoji: "🦉", name: "Nachteule", text: "Spät abends im Kawaii-Modus", tipp: "Wer ist nach 23 Uhr noch wach?" },
  { id: "piepi", emoji: "🐤", name: "Piep!", text: "Piepi getroffen", tipp: "Ein kleines Küken hüpft manchmal vorbei." },
  { id: "tofu", emoji: "🐱", name: "Miau", text: "Tofu getroffen", tipp: "Eine Katze schleicht ab und zu durchs Bild." },
  { id: "enten", emoji: "🦆", name: "Entenparade", text: "Familie Quak getroffen", tipp: "Quak, quak, quak – im Gänsemarsch." },
  { id: "schnecki", emoji: "🐌", name: "Eilsache", text: "Schnecki mit der Akte getroffen", tipp: "Eine sehr langsame Zustellung …" },
  { id: "flausch", emoji: "☁️", name: "Wolke 7", text: "Flausch getroffen", tipp: "Schau mal nach oben!" },
  { id: "glueck", emoji: "💛", name: "Glückspilz", text: "Ein Glücksherz gefangen", tipp: "Goldene Herzen steigen manchmal auf." },
  { id: "herzjaeger", emoji: "🏹", name: "Herzensjäger", text: "10 Glücksherzen gefangen", tipp: "Fang zehn goldene Herzen." },
  { id: "herzkoenig", emoji: "👑", name: "Herzkönigtum", text: "25 Glücksherzen gefangen", tipp: "Fang fünfundzwanzig goldene Herzen." },
  { id: "zauberwort", emoji: "✨", name: "Zauberwort", text: "„kawaii“ in die Suche getippt", tipp: "Es gibt ein Zauberwort für die Suche …" },
  { id: "gerufen", emoji: "📣", name: "Gerufen", text: "„mochi“ in die Suche getippt", tipp: "Ruf jemanden über die Suche." },
  { id: "parade", emoji: "🎪", name: "Parade", text: "„freunde“ in die Suche getippt", tipp: "Wie ruft man alle Freunde auf einmal?" },
  { id: "geheimcode", emoji: "🎮", name: "Geheimcode", text: "↑↑↓↓←→←→ B A", tipp: "Ein uralter Code mit Pfeiltasten …" },
  { id: "logo", emoji: "🌀", name: "Logo-Wirbel", text: "Logo 7× schnell angeklickt", tipp: "Das Logo ist kitzelig." },
  { id: "konfetti", emoji: "🎉", name: "Konfetti", text: "Etwas Neues angelegt", tipp: "Leg etwas Neues an." },
  { id: "kaching", emoji: "🪙", name: "Ka-Ching", text: "Rechnung als bezahlt markiert", tipp: "Wenn Geld reinkommt …" },
  { id: "flink", emoji: "⌨️", name: "Flinke Finger", text: "Richtig schnell getippt", tipp: "Tipp mal so schnell du kannst." },
  { id: "erstebox", emoji: "🎁", name: "Auspacken!", text: "Die erste Glücksbox geöffnet", tipp: "Schau mal in die Glücksboxen." },
  { id: "boxsammler", emoji: "🗃️", name: "Kistenstapler", text: "50 Glücksboxen geöffnet", tipp: "Öffne 50 Glücksboxen." },
  { id: "mythfund", emoji: "🌈", name: "Mythischer Fund", text: "Etwas Mythisches gezogen", tipp: "Das Seltenste vom Seltenen …" },
  { id: "jackpot", emoji: "🎰", name: "Jackpot!", text: "Den Jackpot geknackt", tipp: "", alt: true },
  { id: "glueckstag", emoji: "📅", name: "Treue Seele", text: "7 Tage Tagesbonus am Stück", tipp: "Hol dir eine Woche lang jeden Tag den Tagesbonus." },
  { id: "steckbrief", emoji: "🚨", name: "Auf frischer Tat", text: "Etwas Flüchtiges erwischt", tipp: "Manche Stücke sind nur zu bestimmten Zeiten unterwegs …" },
  { id: "scherben", emoji: "🏺", name: "Puzzle fertig", text: "Ein Relikt zusammengesetzt", tipp: "Aus vielen Scherben wird ein Ganzes." },
  { id: "autsch", emoji: "🤕", name: "Autsch", text: "Schmerzensgeld kassiert", tipp: "Trag etwas Verfluchtes – und hol dir am nächsten Tag den Tagesbonus." },
  { id: "schluepf", emoji: "🐣", name: "Schlüpf!", text: "Ein Begleiter ist geschlüpft", tipp: "Ein Ei braucht Gesellschaft – und viele Boxen." },
  { id: "teestunde", emoji: "🫖", name: "Teestunde", text: "Das erste Rezept gebraut", tipp: "Nigel wartet am Teekessel auf zwei Zutaten." },
  { id: "teemeister", emoji: "🍵", name: "Meisterbrau", text: "10 Rezepte gebraut", tipp: "Finde zehn Rezepte für Nigels Teekessel." },
  { id: "teamgeist", emoji: "🤝", name: "Teamgeist", text: "Einen Baustein zum Kanzleischatz beigesteuert", tipp: "Manche Schätze hebt man nur gemeinsam." },
  { id: "einzelstueck", emoji: "💎", name: "Einzelstück", text: "Ein Unikat gefunden", tipp: "Das gibt es nur ein einziges Mal." },
  { id: "funkel", emoji: "🪩", name: "Es schillert!", text: "Ein schillerndes Stück gefunden", tipp: "Manches glänzt anders als der Rest …" },
  { id: "geduld", emoji: "⏳", name: "Engelsgeduld", text: "Eine Zeitkapsel 14 Tage liegen gelassen", tipp: "Vergrab etwas – und lass es ganz lange liegen." },
  { id: "qualwahl", emoji: "🤔", name: "Qual der Wahl", text: "Aus drei Funden einen ausgesucht", tipp: "Drei Funde, eine Entscheidung." },
  { id: "verwandelt", emoji: "🎭", name: "Simsalabim", text: "Etwas Wandelbares gefunden", tipp: "Manche Funde sehen morgen schon wieder anders aus …" },
  { id: "pokalheld", emoji: "🏅", name: "Pokalverdächtig", text: "Einen Wanderpokal nach Hause geholt", tipp: "Hol dir einen Wanderpokal, notfalls bei anderen." },
  { id: "wichtel", emoji: "🎄", name: "Wichtel", text: "Etwas verschenkt", tipp: "Manches ist zu schön zum Behalten. Verschenk es!" },
  { id: "ordentlich", emoji: "🎖️", name: "Ordentlich", text: "Den ersten Orden verliehen bekommen", tipp: "Nigel verleiht Orden für geschaffte Aufgaben." },
  { id: "tauschrausch", emoji: "♻️", name: "Tauschrausch", text: "Doppelte gegen Neues getauscht", tipp: "Wohin mit den ganzen Doppelten?" },
  { id: "albumvoll", emoji: "📔", name: "Bis zum letzten Bild", text: "Ein ganzes Album vollgemacht", tipp: "Mach ein Album komplett voll." },
  { id: "sammler", emoji: "🏆", name: "Sammelfieber", text: "20 Sticker gesammelt", tipp: "Sammle 20 Sticker." },
];
// Sticker mit „alt“ gibt es nicht mehr zu holen – sichtbar nur noch für alle, die sie schon haben
const kawaiiStickerSichtbar = (hat) => KAWAII_STICKER.filter((s) => !s.alt || hat.includes(s.id));

function kawaiiStickerListe() {
  try { const l = JSON.parse(localStorage.getItem(KAWAII_STICKER_KEY) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; }
}
function kawaiiGlueckZahl() { try { return Number(localStorage.getItem(KAWAII_GLUECK_KEY)) || 0; } catch { return 0; } }
function kawaiiUeberraschungenAn() { try { return localStorage.getItem(KAWAII_UEBERRASCHUNG_KEY) !== "aus"; } catch { return true; } }

let kwStickerEl = null;
let kwStickerTimer = null;
function kawaiiSticker(id) {
  if (!kawaiiAn()) return false;
  const s = KAWAII_STICKER.find((x) => x.id === id);
  const liste = kawaiiStickerListe();
  if (!s || liste.includes(id)) return false;
  liste.push(id);
  try { localStorage.setItem(KAWAII_STICKER_KEY, JSON.stringify(liste)); } catch {}
  // Hinweiskarte oben
  if (!kwStickerEl) {
    kwStickerEl = document.createElement("a");
    kwStickerEl.className = "kw-sticker-neu";
    kwStickerEl.href = "#/einstellungen";
    document.body.append(kwStickerEl);
  }
  kwStickerEl.innerHTML = `<span class="kw-sticker-bild"></span><span><small>Neuer Sticker! (${liste.length}/${kawaiiStickerSichtbar(liste).length})</small><strong></strong></span>`;
  kwStickerEl.querySelector(".kw-sticker-bild").textContent = s.emoji;
  kwStickerEl.querySelector("strong").textContent = s.name;
  kwStickerEl.title = s.text;
  kwStickerEl.classList.remove("zeigt");
  void kwStickerEl.offsetWidth;
  kwStickerEl.classList.add("zeigt");
  clearTimeout(kwStickerTimer);
  kwStickerTimer = setTimeout(() => kwStickerEl.classList.remove("zeigt"), 3600);
  setTimeout(() => {
    kawaiiTon("sticker");
    const r = kwStickerEl.getBoundingClientRect();
    kawaiiFunken(r.left + 30, r.top + r.height / 2, { anzahl: 12, weite: 70 });
  }, 120);
  if (typeof kawaiiGlitzer === "function") setTimeout(() => kawaiiGlitzer("sticker", id), 400);
  if (liste.length >= 20) setTimeout(() => kawaiiSticker("sammler"), 4000);
  if (typeof parseRoute === "function" && parseRoute().page === "einstellungen" && typeof render === "function") setTimeout(render, 50);
  return true;
}

// ---------- Konfetti, Regen, Riesenherz ----------
function kawaiiKonfetti(anzahl = 60, { zeichen = null, groesse = [14, 26] } = {}) {
  if (!kawaiiBewegung()) return;
  const farben = ["#ff8cc6", "#b69cff", "#7ee0c3", "#ffd36b", "#9cc7ff", "#ff6fb0"];
  for (let i = 0; i < anzahl; i++) {
    const k = document.createElement("span");
    k.className = "kw-konfetti" + (zeichen ? " text" : "");
    k.setAttribute("aria-hidden", "true");
    if (zeichen) { k.textContent = kwAus(zeichen); k.style.setProperty("--s", Math.round(kwZufall(groesse[0], groesse[1])) + "px"); }
    k.style.setProperty("--x", kwZufall(0, 100).toFixed(1) + "vw");
    k.style.setProperty("--dx", kwZufall(-90, 90).toFixed(0) + "px");
    k.style.setProperty("--r", kwZufall(-900, 900).toFixed(0) + "deg");
    k.style.setProperty("--t", kwZufall(2.4, 4.4).toFixed(2) + "s");
    k.style.setProperty("--c", kwAus(farben));
    k.style.animationDelay = kwZufall(0, 0.8).toFixed(2) + "s";
    document.body.append(k);
    k.addEventListener("animationend", () => k.remove(), { once: true });
  }
}
function kawaiiRiesenherz() {
  if (!kawaiiBewegung()) return;
  const h = document.createElement("span");
  h.className = "kw-riesenherz";
  h.setAttribute("aria-hidden", "true");
  h.textContent = "♥";
  document.body.append(h);
  h.addEventListener("animationend", () => h.remove(), { once: true });
}
function kawaiiParty(sekunden = 10) {
  const htmlEl = document.documentElement;
  htmlEl.classList.add("kw-party");
  clearTimeout(kawaiiParty.timer);
  kawaiiParty.timer = setTimeout(() => htmlEl.classList.remove("kw-party"), sekunden * 1000);
}

// ---------- Freunde ----------
const KAWAII_FREUNDE = {
  piepi: {
    name: "Piepi", breite: 54, dauer: 15, gang: "huepfen", ton: "piep", sticker: "piepi",
    sprueche: ["Piep! ♡", "Piep piep piep! 🐤", "Hab ich dich erschreckt? Piep!", "Ich such Körnchen! 🌾"],
    svg: `<svg viewBox="0 0 60 58" aria-hidden="true"><g class="kw-f-koerper"><circle cx="30" cy="32" r="19" fill="#ffe27a" stroke="#f0c040" stroke-width="2"/><path d="M27 14q3-7 6 0M31 14q4-6 7-1" fill="none" stroke="#f0c040" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="23" cy="37" rx="8" ry="5" fill="#ffd34d" transform="rotate(-20 23 37)"/><circle cx="37" cy="28" r="2.8" fill="#4a2a44"/><circle cx="38" cy="27" r="1" fill="#fff"/><path d="M45 30l8 2.5-8 3z" fill="#ff9f43"/><ellipse cx="40" cy="35.5" rx="3.6" ry="2" fill="#ffb3d1"/></g><g class="kw-f-beine" stroke="#ff9f43" stroke-width="2.6" stroke-linecap="round"><path class="b1" d="M26 50v6"/><path class="b2" d="M34 50v6"/></g></svg>`,
  },
  tofu: {
    name: "Tofu", breite: 92, dauer: 20, gang: "laufen", ton: "miau", sticker: "tofu",
    sprueche: ["Miau~ ♡", "Mrrrp? 🐱", "Ich war's nicht mit dem Keks! 🍪", "Streichel mich! … Nein, doch nicht. Doch!"],
    svg: `<svg viewBox="0 0 96 64" aria-hidden="true"><path class="kw-f-schwanz" d="M22 40q-16-4-12-24" fill="none" stroke="#e9dccf" stroke-width="6" stroke-linecap="round"/><g class="kw-f-beine" fill="#fff6ec" stroke="#e9dccf" stroke-width="1.5"><rect class="b1" x="26" y="44" width="7" height="15" rx="3.5"/><rect class="b2" x="36" y="44" width="7" height="15" rx="3.5"/><rect class="b2" x="54" y="44" width="7" height="15" rx="3.5"/><rect class="b1" x="64" y="44" width="7" height="15" rx="3.5"/></g><ellipse cx="48" cy="40" rx="28" ry="14" fill="#fff6ec" stroke="#e9dccf" stroke-width="2"/><path d="M32 33q4-4 8 0M44 31q4-4 8 0" fill="none" stroke="#f2c9a0" stroke-width="3" stroke-linecap="round"/><g class="kw-f-kopf"><path d="M64 20l2-14 10 9zM88 20l-2-14-10 9z" fill="#fff6ec" stroke="#e9dccf" stroke-width="2" stroke-linejoin="round"/><path d="M66.5 16l1-6 4.5 4.5zM85.5 16l-1-6-4.5 4.5z" fill="#ffc6df"/><circle cx="76" cy="27" r="14" fill="#fff6ec" stroke="#e9dccf" stroke-width="2"/><path d="M69 26q2.5-3 5 0M78 26q2.5-3 5 0" fill="none" stroke="#4a2a44" stroke-width="2" stroke-linecap="round"/><path d="M75 30h2l-1 1.5z" fill="#ff8cc6"/><path d="M73 33q1.5 2 3 0q1.5 2 3 0" fill="none" stroke="#4a2a44" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="68" cy="31" rx="3" ry="1.8" fill="#ffb3d1"/><ellipse cx="84" cy="31" rx="3" ry="1.8" fill="#ffb3d1"/><path d="M61 29h-8M61 32l-7 2M91 29h8M91 32l7 2" stroke="#d9c3b0" stroke-width="1.2" stroke-linecap="round"/></g></svg>`,
  },
  enten: {
    name: "Familie Quak", breite: 128, dauer: 22, gang: "watscheln", ton: "quak", sticker: "enten",
    sprueche: ["Quak quak quak! 🦆", "Alle Kinder hinter mir! Quak!", "Wir gehen zum Teich ♡", "Quak? Quak!"],
    svg: `<svg viewBox="0 0 132 58" aria-hidden="true"><g class="kw-f-ente" style="--v:0s"><ellipse cx="100" cy="40" rx="20" ry="13" fill="#fff" stroke="#e3d6ea" stroke-width="2"/><path d="M90 38q8 6 16 0" fill="none" stroke="#e3d6ea" stroke-width="2" stroke-linecap="round"/><circle cx="116" cy="24" r="9.5" fill="#fff" stroke="#e3d6ea" stroke-width="2"/><path d="M123.5 24l9 2-9 3.2z" fill="#ff9f43"/><circle cx="118" cy="22" r="1.9" fill="#4a2a44"/><ellipse cx="113" cy="27.5" rx="2.6" ry="1.5" fill="#ffb3d1"/><path d="M96 52v4M104 52v4" stroke="#ff9f43" stroke-width="2.4" stroke-linecap="round"/><path d="M108 16q6-6 10 0" fill="#ff8cc6"/></g><g class="kw-f-ente" style="--v:.2s"><ellipse cx="56" cy="46" rx="11" ry="8" fill="#ffe27a" stroke="#f0c040" stroke-width="1.6"/><circle cx="65" cy="36" r="6.2" fill="#ffe27a" stroke="#f0c040" stroke-width="1.6"/><path d="M70 36l6 1.5-6 2.2z" fill="#ff9f43"/><circle cx="66.5" cy="35" r="1.4" fill="#4a2a44"/><path d="M54 53v3M59 53v3" stroke="#ff9f43" stroke-width="2" stroke-linecap="round"/></g><g class="kw-f-ente" style="--v:.4s"><ellipse cx="20" cy="46" rx="11" ry="8" fill="#ffe27a" stroke="#f0c040" stroke-width="1.6"/><circle cx="29" cy="36" r="6.2" fill="#ffe27a" stroke="#f0c040" stroke-width="1.6"/><path d="M34 36l6 1.5-6 2.2z" fill="#ff9f43"/><circle cx="30.5" cy="35" r="1.4" fill="#4a2a44"/><path d="M18 53v3M23 53v3" stroke="#ff9f43" stroke-width="2" stroke-linecap="round"/></g></svg>`,
  },
  schnecki: {
    name: "Schnecki", breite: 88, dauer: 70, gang: "kriechen", ton: "schnecke", sticker: "schnecki",
    sprueche: ["Eilsache! Ich beeil mich ja schon … 🐌", "Akte wird zugestellt! Ankunft: bald.", "Fristwahrend? Ähm … ✿", "Langsam, aber gründlich ♡"],
    svg: `<svg viewBox="0 0 92 60" aria-hidden="true"><path d="M6 55Q6 47 18 47L66 47Q76 47 78 37L80 27Q82 22 84 27L85 47Q85 55 74 55Z" fill="#c8f0b8" stroke="#8fd17a" stroke-width="2" stroke-linejoin="round"/><path d="M80 27L75 12M84 27L89 13" stroke="#8fd17a" stroke-width="2.2" stroke-linecap="round"/><circle cx="75" cy="11" r="3.4" fill="#4a2a44"/><circle cx="89" cy="12" r="3.4" fill="#4a2a44"/><circle cx="76" cy="10" r="1.1" fill="#fff"/><circle cx="90" cy="11" r="1.1" fill="#fff"/><path d="M79 38q3 3 6 0" fill="none" stroke="#4a2a44" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="78" cy="42" rx="2.4" ry="1.4" fill="#ffb3d1"/><circle cx="40" cy="33" r="17" fill="#ffc6df" stroke="#f29cc4" stroke-width="2"/><path d="M40 33m0-3a3 3 0 1 1-3 3a6.5 6.5 0 1 1 6.5 6.5a11 11 0 1 1-11-11" fill="none" stroke="#f29cc4" stroke-width="2" stroke-linecap="round"/><g class="kw-f-akte"><rect x="28" y="6" width="9" height="4" rx="1" fill="#e0b85a"/><rect x="28" y="9" width="24" height="15" rx="2" fill="#ffd98a" stroke="#e0b85a" stroke-width="1.5"/><text x="36" y="21" font-size="10" font-weight="800" fill="#8a5d00" font-family="serif">§</text></g></svg>`,
  },
  frosti: {
    name: "Frosti", breite: 58, dauer: 18, gang: "watscheln", ton: "quak", gesperrt: "fr-frosti",
    sprueche: ["Brrr, ist das kalt hier! 🐧", "Ich rutsch gleich los! ❄️", "Hast du Fisch? 🐟", "Watschel, watschel ♡"],
    svg: `<svg viewBox="0 0 60 66" aria-hidden="true"><g class="kw-f-ente"><ellipse cx="30" cy="38" rx="20" ry="24" fill="#3b3f58" stroke="#2a2d40" stroke-width="2"/><ellipse cx="30" cy="42" rx="13" ry="18" fill="#fff"/><circle cx="24" cy="26" r="3" fill="#2a2d40"/><circle cx="36" cy="26" r="3" fill="#2a2d40"/><circle cx="25" cy="25" r="1" fill="#fff"/><circle cx="37" cy="25" r="1" fill="#fff"/><path d="M27 31l3 4 3-4z" fill="#ff9f43"/><ellipse cx="20" cy="33" rx="3" ry="1.8" fill="#ffb3d1"/><ellipse cx="40" cy="33" rx="3" ry="1.8" fill="#ffb3d1"/><path d="M10 38q-6 8-2 14M50 38q6 8 2 14" fill="none" stroke="#3b3f58" stroke-width="5" stroke-linecap="round"/><path d="M14 16q16-12 32 0" fill="none" stroke="#ff8cc6" stroke-width="5" stroke-linecap="round"/><path d="M22 61l-4 4M38 61l4 4" stroke="#ff9f43" stroke-width="4" stroke-linecap="round"/></g></svg>`,
  },
  glitzerhuf: {
    name: "Glitzerhuf", breite: 104, dauer: 16, gang: "huepfen", ton: "magie", gesperrt: "fr-glitzerhuf", funkeln: true,
    sprueche: ["Ich bin ein echtes Einhorn! 🦄✨", "Regenbogen gefällig? 🌈", "Glitzer für alle! ✦✦✦", "Du hast mich gefunden ♡"],
    svg: `<svg viewBox="0 0 108 76" aria-hidden="true"><path d="M18 34q-14 2-12 20 6-6 10-4" fill="none" stroke="url(#kwRegen)" stroke-width="7" stroke-linecap="round"/><defs><linearGradient id="kwRegen" x1="0" x2="1"><stop offset="0" stop-color="#ff6fb0"/><stop offset=".33" stop-color="#ffd36b"/><stop offset=".66" stop-color="#7ee0c3"/><stop offset="1" stop-color="#9cc7ff"/></linearGradient></defs><g fill="#fff" stroke="#e3d6ea" stroke-width="1.5"><rect x="26" y="46" width="8" height="22" rx="4"/><rect x="38" y="46" width="8" height="22" rx="4"/><rect x="58" y="46" width="8" height="22" rx="4"/><rect x="70" y="46" width="8" height="22" rx="4"/></g><path d="M26 66h8M38 66h8M58 66h8M70 66h8" stroke="#c4aeff" stroke-width="4"/><ellipse cx="52" cy="42" rx="32" ry="16" fill="#fff" stroke="#e3d6ea" stroke-width="2"/><path d="M76 34L82 14Q92 10 96 20L98 34Q96 42 86 42Z" fill="#fff" stroke="#e3d6ea" stroke-width="2" stroke-linejoin="round"/><path d="M88 13L94 -4L95 14Z" fill="#ffd36b" stroke="#e0a800" stroke-width="1.2"/><path d="M80 14q-8 8-4 20M84 13q-6 10-2 18" fill="none" stroke="url(#kwRegen)" stroke-width="5" stroke-linecap="round"/><circle cx="90" cy="24" r="2.4" fill="#4a2a44"/><circle cx="91" cy="23" r=".8" fill="#fff"/><ellipse cx="92" cy="30" rx="3" ry="1.8" fill="#ffb3d1"/></svg>`,
  },
  flausch: {
    name: "Flausch", breite: 110, dauer: 32, gang: "schweben", ton: "wolke", sticker: "flausch", oben: true,
    sprueche: ["Flausch-Alarm! ☁️", "Ich regne nur Herzchen ♡", "Wolke 7 meldet sich! ✧", "Huiii, hier oben ist's schön!"],
    svg: `<svg viewBox="0 0 112 66" aria-hidden="true"><path d="M26 56a16 16 0 0 1 1-32a22 22 0 0 1 41-7a18 18 0 0 1 30 15a14 14 0 0 1-4 24z" fill="#fff" stroke="#d9caff" stroke-width="2.5" stroke-linejoin="round"/><path d="M44 38q3.5-4 7 0M62 38q3.5-4 7 0" fill="none" stroke="#4a2a44" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="41" cy="44" rx="4" ry="2.4" fill="#ffc6df"/><ellipse cx="72" cy="44" rx="4" ry="2.4" fill="#ffc6df"/><path d="M53 44q3.5 3.5 7 0" fill="none" stroke="#4a2a44" stroke-width="2" stroke-linecap="round"/></svg>`,
  },
};

function kawaiiFreund(id, { rueckwaerts = Math.random() < 0.5 } = {}) {
  if (!kawaiiBewegung()) return null;
  const f = KAWAII_FREUNDE[id];
  if (!f) return null;
  const el = document.createElement("div");
  el.className = `kw-freund kw-freund-${id} gang-${f.gang}${rueckwaerts ? " rueckwaerts" : ""}${f.oben ? " oben" : ""}`;
  el.style.setProperty("--dauer", f.dauer + "s");
  el.style.setProperty("--breite", f.breite + "px");
  el.innerHTML = `<button type="button" class="kw-freund-knopf">${f.svg}<span class="kw-sprechblase" aria-live="polite"></span></button>`;
  const knopf = el.querySelector("button");
  knopf.setAttribute("aria-label", `${f.name} – anklicken`);
  let pause = 0;
  knopf.addEventListener("click", () => {
    el.classList.add("pause", "spricht");
    el.querySelector(".kw-sprechblase").textContent = `${f.name}: ${kwAus(f.sprueche)}`;
    kawaiiTon(f.ton);
    const r = knopf.getBoundingClientRect();
    kawaiiFunken(r.left + r.width / 2, r.top + 10, { anzahl: 12, weite: 60, oben: 30 });
    if (id === "flausch") kawaiiKonfetti(26, { zeichen: ["♥", "♡", "💧", "✦"], groesse: [12, 20] });
    if (f.funkeln) kawaiiKonfetti(40, { zeichen: ["★", "♥", "✦", "🌈"], groesse: [14, 24] });
    if (f.sticker) kawaiiSticker(f.sticker);
    if (typeof kawaiiGlitzer === "function") kawaiiGlitzer(f.gesperrt ? "freund_selten" : "freund", "", { x: r.left + r.width / 2, y: r.top });
    clearTimeout(pause);
    pause = setTimeout(() => el.classList.remove("pause", "spricht"), 2800);
  });
  el.addEventListener("animationend", (e) => { if (e.target === el) el.remove(); });
  document.body.append(el);
  // Das Einhorn hinterlässt eine Glitzerspur – alle schillernden Freunde auch
  if (f.funkeln || (f.gesperrt && typeof schatzSchillert === "function" && schatzSchillert(f.gesperrt))) {
    const spur = setInterval(() => {
      if (!el.isConnected) return clearInterval(spur);
      if (el.classList.contains("pause")) return;
      const r = knopf.getBoundingClientRect();
      kawaiiFunken(r.left + (el.classList.contains("rueckwaerts") ? r.width - 10 : 10), r.top + r.height * 0.5, { anzahl: 3, zeichen: ["✦", "★", "♥"], farben: ["#ff6fb0", "#ffd36b", "#7ee0c3", "#9cc7ff"], weite: 20, oben: -6 });
    }, 220);
  }
  return el;
}
// Freunde, die man schon hat (alle mit „gesperrt“ gibt es nur aus Glücksboxen)
function kawaiiFreundeVerfuegbar() {
  return Object.keys(KAWAII_FREUNDE).filter((id) => !KAWAII_FREUNDE[id].gesperrt || (typeof schatzBesitzt === "function" && schatzBesitzt(KAWAII_FREUNDE[id].gesperrt)));
}
function kawaiiParade() {
  kawaiiFreundeVerfuegbar().forEach((id, i) => setTimeout(() => kawaiiFreund(id, { rueckwaerts: false }), i * 1400));
}

// ---------- Glücksherzen ----------
function kawaiiGlueck() {
  if (!kawaiiBewegung()) return;
  const el = document.createElement("button");
  el.type = "button";
  el.className = "kw-glueck";
  el.setAttribute("aria-label", "Glücksherz – fang mich!");
  el.style.setProperty("--x", kwZufall(12, 82).toFixed(1) + "vw");
  el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${KAWAII_HERZ}" fill="#ffd36b" stroke="#fff" stroke-width="1.6"/><path d="M8.5 9.5a2.3 2.3 0 0 1 2.4-1.6" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  el.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    const r = el.getBoundingClientRect();
    el.remove();
    const n = kawaiiGlueckZahl() + 1;
    try { localStorage.setItem(KAWAII_GLUECK_KEY, String(n)); } catch {}
    kawaiiTon("fangen");
    if (typeof kawaiiGlitzer === "function") kawaiiGlitzer("herz", "", { x: r.left + r.width / 2, y: r.top });
    kawaiiFunken(r.left + r.width / 2, r.top + r.height / 2, { anzahl: 16, zeichen: ["♥", "✦", "★", "✧"], farben: ["#ffd36b", "#ffb703", "#fff3b0", "#ff8cc6"], weite: 80 });
    if (typeof mochiSagt === "function") mochiSagt(n === 1 ? "Du hast ein Glücksherz gefangen! 💛" : `Glücksherz Nr. ${n}! ✧`, 2800);
    if (typeof mochiStimmung === "function") mochiStimmung("froh", 1600);
    kawaiiSticker("glueck");
    if (n >= 10) kawaiiSticker("herzjaeger");
    if (n >= 25) kawaiiSticker("herzkoenig");
  });
  el.addEventListener("animationend", (e) => { if (e.target === el) el.remove(); });
  document.body.append(el);
}

(function () {
  // Darf jetzt etwas Überraschendes passieren?
  function frei() {
    if (!kawaiiBewegung() || !kawaiiUeberraschungenAn() || document.hidden) return false;
    if (document.querySelector("dialog[open]")) return false;
    return !document.body.matches(".nw-seite, .im-saal, .im-wand, .nav-sheet-offen");
  }
  function planeFreund(ms) {
    setTimeout(() => {
      if (frei() && !document.querySelector(".kw-freund")) kawaiiFreund(kwAus(kawaiiFreundeVerfuegbar()));
      planeFreund(kwZufall(110000, 240000));
    }, ms);
  }
  function planeGlueck(ms) {
    setTimeout(() => {
      if (frei()) kawaiiGlueck();
      planeGlueck(kwZufall(150000, 300000));
    }, ms);
  }
  planeFreund(kwZufall(40000, 80000));
  planeGlueck(kwZufall(90000, 160000));

  // ---------- Meldungen: Kaomoji, Konfetti, Münzregen ----------
  const KAOMOJI_OK = ["(✿◠‿◠)", "(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧", "٩(◕‿◕)۶", "(◍•ᴗ•◍)♡", "ʕ•ᴥ•ʔ", "(=^･ω･^=)", "(*≧ω≦)", "(っ˘ω˘ς)", "ฅ(^•ﻌ•^)ฅ", "₍ᐢ•ﻌ•ᐢ₎", "(๑˃ᴗ˂)ﻭ", "♡(˃͈ દ ˂͈ ༶ )"];
  const KAOMOJI_FEHLER = ["(╥﹏╥)", "(｡•́︿•̀｡)", "(っ˘̩╭╮˘̩)っ", "(ಥ﹏ಥ)", "(＞﹏＜)", "(・_・;)"];
  const toasts = document.getElementById("toasts");
  if (toasts) {
    new MutationObserver((liste) => {
      if (!kawaiiAn()) return;
      for (const m of liste) for (const n of m.addedNodes) {
        if (!(n instanceof HTMLElement) || !n.classList.contains("toast")) continue;
        const fehler = n.classList.contains("error");
        n.dataset.kaomoji = kwAus(fehler ? KAOMOJI_FEHLER : KAOMOJI_OK);
        if (fehler) continue;
        const text = n.textContent || "";
        if (/bezahlt/i.test(text)) {
          kawaiiKonfetti(34, { zeichen: ["🪙", "💰", "✨", "🪙"], groesse: [16, 28] });
          setTimeout(() => kawaiiTon("kaching"), 150);
          kawaiiSticker("kaching");
        } else if (/angelegt|erstellt|hinzugefügt/i.test(text)) {
          kawaiiKonfetti(70);
          setTimeout(() => kawaiiTon("konfetti"), 150);
          kawaiiSticker("konfetti");
        }
      }
    }).observe(toasts, { childList: true });
  }

  // ---------- Geheimwörter in der Suche ----------
  const GEHEIM = {
    kawaii: () => { kawaiiKonfetti(60, { zeichen: ["♥", "♡", "💕", "💗", "✦"] }); kawaiiTon("regen"); kawaiiSticker("zauberwort"); },
    mochi: () => {
      if (typeof mochiSagt === "function") { mochiSagt("Du hast mich gerufen? ♡ Hier bin ich!", 3600); mochiStimmung("froh", 2400); mochiHuepf(); }
      kawaiiTon("hallo");
      kawaiiSticker("gerufen");
    },
    freunde: () => { kawaiiParade(); kawaiiTon("fanfare"); kawaiiSticker("parade"); },
    liebe: () => { kawaiiRiesenherz(); kawaiiTon("magie"); },
    schnee: () => { kawaiiKonfetti(70, { zeichen: ["❄", "❅", "❆", "✦"], groesse: [12, 24] }); kawaiiTon("regen"); },
    party: () => { kawaiiKonfetti(90); kawaiiParty(6); kawaiiTon("konfetti"); },
    "möhre": () => { kawaiiKonfetti(30, { zeichen: ["🥕"], groesse: [18, 28] }); if (typeof mochiFuettern === "function") mochiFuettern(); },
    karotte: () => GEHEIM["möhre"](),
    nigel: () => { if (typeof mochiSagt === "function") mochiSagt("Nigel? Der kocht gerade Tee ☕🎩 Sehr wohl!", 3600); kawaiiTon("glocke"); },
    regenbogen: () => { kawaiiParty(8); kawaiiTon("zauber"); },
  };
  let geheimZuletzt = "";
  document.addEventListener("input", (e) => {
    if (!kawaiiAn() || !(e.target instanceof Element) || !e.target.closest(".cmd-kopf, .cmd-dialog")) return;
    const wort = String(e.target.value || "").trim().toLowerCase();
    if (wort === geheimZuletzt) return;
    geheimZuletzt = wort;
    if (GEHEIM[wort]) GEHEIM[wort]();
  }, true);

  // ---------- ↑↑↓↓←→←→ B A ----------
  const CODE = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];
  let codePos = 0;
  window.addEventListener("keydown", (e) => {
    if (!kawaiiAn() || (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable='true']"))) { codePos = 0; return; }
    const taste = String(e.key || "").toLowerCase();
    if (taste === CODE[codePos]) {
      codePos++;
      if (codePos > 8) { e.preventDefault(); e.stopImmediatePropagation(); } // B und A lösen dann keine Tastenkürzel aus
      if (codePos === CODE.length) {
        codePos = 0;
        kawaiiParty(10);
        kawaiiKonfetti(130);
        kawaiiTon("fanfare");
        setTimeout(kawaiiParade, 600);
        if (typeof mochiSagt === "function") mochiSagt("PARTY! ヽ(⌐■_■)ノ♪♬", 5000);
        kawaiiSticker("geheimcode");
      }
    } else codePos = taste === CODE[0] ? 1 : 0;
  }, true);

  // ---------- Logo 7× schnell anklicken ----------
  let logoKlicks = [];
  document.addEventListener("click", (e) => {
    if (!kawaiiAn() || !(e.target instanceof Element)) return;
    const logo = e.target.closest(".brand, .schiene-marke, .anmelde-marke");
    if (!logo) return;
    const jetzt = Date.now();
    logoKlicks = logoKlicks.filter((t) => jetzt - t < 3000);
    logoKlicks.push(jetzt);
    if (logoKlicks.length < 7) return;
    logoKlicks = [];
    const bild = logo.querySelector("img");
    if (bild && kawaiiBewegung()) {
      bild.classList.remove("kw-wirbel");
      void bild.offsetWidth;
      bild.classList.add("kw-wirbel");
      bild.addEventListener("animationend", () => bild.classList.remove("kw-wirbel"), { once: true });
    }
    const r = logo.getBoundingClientRect();
    kawaiiFunken(r.left + 30, r.top + 24, { anzahl: 16, weite: 90 });
    kawaiiTon("zauber");
    kawaiiSticker("logo");
  }, true);

  // ---------- Maus wild schütteln ----------
  let wende = [];
  let richtung = 0;
  let letztesX = null;
  let schuettelPause = 0;
  document.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !kawaiiAn()) return;
    if (e.target instanceof Element && e.target.closest(".kw-mochi")) return; // Streicheln ist kein Schütteln
    if (letztesX === null) { letztesX = e.clientX; return; }
    const dx = e.clientX - letztesX;
    if (Math.abs(dx) < 14) return;
    letztesX = e.clientX;
    const neu = Math.sign(dx);
    const jetzt = Date.now();
    if (neu !== richtung) { richtung = neu; wende.push(jetzt); }
    wende = wende.filter((t) => jetzt - t < 1200);
    if (wende.length >= 10 && jetzt > schuettelPause) {
      wende = [];
      schuettelPause = jetzt + 8000;
      kawaiiFunken(e.clientX, e.clientY, { anzahl: 14, zeichen: ["★", "✦", "💫"], farben: ["#ffd36b", "#b69cff", "#ff8cc6"], weite: 70 });
      kawaiiTon("wirr");
      if (typeof mochiStimmung === "function") { mochiStimmung("wirr", 2800); mochiSagt("Huiii, die Welt dreht sich! @_@", 2800); }
      kawaiiSticker("schwindelig");
    }
  }, { passive: true });

  // ---------- Schnell tippen ----------
  let anschlaege = [];
  let flinkGemeldet = false;
  document.addEventListener("keydown", (e) => {
    if (flinkGemeldet || !kawaiiAn() || e.key.length !== 1 || !(e.target instanceof Element) || !e.target.matches("input, textarea, [contenteditable='true']")) return;
    const jetzt = Date.now();
    anschlaege = anschlaege.filter((t) => jetzt - t < 8000);
    anschlaege.push(jetzt);
    if (anschlaege.length >= 60) {
      flinkGemeldet = true;
      if (typeof mochiSagt === "function") mochiSagt("Wow, flinke Finger! ⌨️✨", 3000);
      kawaiiSticker("flink");
    }
  }, { passive: true });

  // ---------- Einstellungen: Überraschungen, Stickeralbum ----------
  ACTIONS["kawaii-ueberraschungen"] = (d) => {
    try { if (d.wert === "aus") localStorage.setItem(KAWAII_UEBERRASCHUNG_KEY, "aus"); else localStorage.removeItem(KAWAII_UEBERRASCHUNG_KEY); } catch {}
    if (d.wert !== "aus") setTimeout(() => kawaiiFreund("piepi", { rueckwaerts: false }), 400);
    if (typeof render === "function") render();
  };
  ACTIONS["kawaii-sticker"] = (d, el) => {
    const s = KAWAII_STICKER.find((x) => x.id === d.id);
    if (!s) return;
    if (kawaiiStickerListe().includes(s.id)) {
      el.classList.remove("wackelt");
      void el.offsetWidth;
      el.classList.add("wackelt");
      const r = el.getBoundingClientRect();
      kawaiiFunken(r.left + r.width / 2, r.top + 24, { anzahl: 8, weite: 50 });
      kawaiiTon("pop");
    } else if (typeof mochiSagt === "function") {
      mochiSagt(`Tipp: ${s.tipp}`, 4200);
      kawaiiTon("hm");
    }
  };
})();

// Für Einstellungen → Darstellung
function kawaiiStickerAlbum() {
  const hat = kawaiiStickerListe();
  const ueberraschungen = kawaiiUeberraschungenAn();
  const knopf = (wert, label) => html`<button type="button" class="seg-tab ${(ueberraschungen ? "an" : "aus") === wert ? "active" : ""}" aria-pressed="${(ueberraschungen ? "an" : "aus") === wert}"
    data-action="kawaii-ueberraschungen" data-wert="${wert}">${label}</button>`;
  const sichtbar = kawaiiStickerSichtbar(hat);
  const anzahlHat = sichtbar.filter((s) => hat.includes(s.id)).length;
  return html`
    <h3 class="section-title">Überraschungen</h3>
    <div class="seg-tabs" role="group" aria-label="Überraschungen">${knopf("aus", "Aus")}${knopf("an", "An ✧")}</div>
    <p class="small muted">Ab und zu laufen Piepi, Tofu, Familie Quak, Schnecki und Flausch vorbei, und Glücksherzen steigen auf. Anklicken lohnt sich!</p>
    <h3 class="section-title">Stickeralbum <span class="kw-album-zahl">${anzahlHat}/${sichtbar.length}</span></h3>
    <div class="kw-album">${sichtbar.map((s) => {
      const da = hat.includes(s.id);
      return html`<button type="button" class="kw-sticker ${da ? "hat" : "fehlt"}" data-action="kawaii-sticker" data-id="${s.id}" title="${da ? s.text : s.tipp}">
        <span class="kw-sticker-bild">${da ? s.emoji : "?"}</span><span class="kw-sticker-name">${da ? s.name : "???"}</span></button>`;
    })}</div>
    <p class="small muted">Glücksherzen gefangen: <strong>${kawaiiGlueckZahl()}</strong> · Freundschaft mit Mochi: <strong>Stufe ${typeof mochiFreundschaftsStufe === "function" ? mochiFreundschaftsStufe() : 0}</strong>.
      Fehlende Sticker anklicken – Mochi verrät dann einen Tipp. Psst: Die Suche (/) kennt ein paar Zauberwörter …</p>`;
}
