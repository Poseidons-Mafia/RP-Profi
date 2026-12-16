// =============================================================
//  Wiwang Law – Oberfläche „Klassisches Design“ (Windows-Stil)
//  Gilt für den Kanzlei-Bereich und die Anmeldung (Klasse .win auf <html>),
//  nicht für das Mandantenportal und das Portal der StA.
//    - Menüleiste: Datei · Akte · Gehe zu · Ansicht · ? (F10)
//    - Symbolleiste: Navigationsleiste, Zurück/Vor, Aktualisieren, Neue Akte,
//      Akten-Schnellwahl (und bei offener Akte: Bearbeiten, Drucken)
//    - Navigationsleiste links: gruppierter Baum aller Bereiche ohne Doppelungen
//    - Statusleiste unten: Charakter, Kollegen online, aktueller Ort, Verbindung
//    - Kontextmenü (rechte Maustaste) auf Zeilen: die Aktionen der Zeile
// =============================================================

// ---------- Farbige Symbole (16–24px, im Stil einer Windows-Anwendung) ----------
const WIN_SYMBOL = {
  neu: '<path d="M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z" fill="#4caf50" stroke="#2e7d32" stroke-linejoin="round"/>',
  ordner: '<path d="M2.5 6a1 1 0 0 1 1-1h5.2l2 2h9.8a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1z" fill="#f4c542" stroke="#b8860b"/><path d="M2.5 10h19" stroke="#e0a800"/>',
  akte: '<path d="M2.5 6a1 1 0 0 1 1-1h5.2l2 2h9.8a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1z" fill="#f4c542" stroke="#b8860b"/><path d="M6 9.5h12v7H6z" fill="#fff" stroke="#9aa3ad"/><path d="M8 12h8M8 14.5h5" stroke="#5b8bd0"/>',
  drucken: '<path d="M7 3.5h10v5H7z" fill="#fff" stroke="#7b8590"/><rect x="3" y="8.5" width="18" height="8" rx="1.5" fill="#a9b2bc" stroke="#5f6a75"/><path d="M7 13.5h10v7H7z" fill="#fff" stroke="#7b8590"/><path d="M9 16h6M9 18h4" stroke="#7b8590"/><circle cx="18" cy="11" r=".9" fill="#4caf50"/>',
  loeschen: '<path d="M5.5 7.5l2-2 4.5 4.5 4.5-4.5 2 2-4.5 4.5 4.5 4.5-2 2-4.5-4.5-4.5 4.5-2-2 4.5-4.5z" fill="#e53935" stroke="#a31515" stroke-linejoin="round"/>',
  aktualisieren: '<path d="M19 12a7 7 0 0 1-12.3 4.6M5 12a7 7 0 0 1 12.3-4.6" fill="none" stroke="#1e88e5" stroke-width="2.4" stroke-linecap="round"/><path d="M18.6 3.6v4.6H14zM5.4 20.4v-4.6H10z" fill="#1e88e5" stroke="#1565c0" stroke-linejoin="round"/>',
  suchen: '<circle cx="7.5" cy="14.5" r="4.5" fill="#cfe4fb" stroke="#37414b" stroke-width="1.6"/><circle cx="16.5" cy="14.5" r="4.5" fill="#cfe4fb" stroke="#37414b" stroke-width="1.6"/><path d="M5 10l2-5.5h3l1 5M19 10l-2-5.5h-3l-1 5M10.5 12.5h3" fill="#37414b" stroke="#37414b" stroke-linejoin="round"/>',
  zurueck: '<path d="M2.5 12l8-7.5v4.5h11v6h-11v4.5z" fill="#4a9be8" stroke="#1f62b3" stroke-linejoin="round"/>',
  vor: '<path d="M21.5 12l-8-7.5v4.5h-11v6h11v4.5z" fill="#4a9be8" stroke="#1f62b3" stroke-linejoin="round"/>',
  bearbeiten: '<path d="M4 20l1-4.5L15.5 5l3.5 3.5L8.5 19z" fill="#ffca28" stroke="#b28704" stroke-linejoin="round"/><path d="M15.5 5l1.8-1.8a1.2 1.2 0 0 1 1.7 0l1.8 1.8a1.2 1.2 0 0 1 0 1.7L19 8.5" fill="#ef9a9a" stroke="#b71c1c" stroke-linejoin="round"/><path d="M4 20l1-4.5 3.5 3.5z" fill="#5d4037"/>',
  kalender: '<rect x="3" y="4.5" width="18" height="16" rx="1.5" fill="#fff" stroke="#7b8590"/><path d="M3 6a1.5 1.5 0 0 1 1.5-1.5h15A1.5 1.5 0 0 1 21 6v3H3z" fill="#e53935" stroke="#a31515"/><path d="M7 3v3M17 3v3" stroke="#37414b" stroke-width="1.6" stroke-linecap="round"/><path d="M6.5 12h2M11 12h2M15.5 12h2M6.5 15h2M11 15h2M15.5 15h2M6.5 18h2M11 18h2" stroke="#5b8bd0" stroke-width="1.6"/>',
  uhr: '<circle cx="12" cy="12" r="8.5" fill="#fff" stroke="#1f62b3" stroke-width="1.6"/><path d="M12 7v5.5l3.5 2" fill="none" stroke="#37414b" stroke-width="1.6" stroke-linecap="round"/>',
  person: '<circle cx="12" cy="8" r="4" fill="#f2c79a" stroke="#a0714f"/><path d="M4 20.5a8 8 0 0 1 16 0z" fill="#3a7bd5" stroke="#1f4f99" stroke-linejoin="round"/>',
  personen: '<circle cx="15.5" cy="8" r="3.2" fill="#f2c79a" stroke="#a0714f"/><path d="M10 19a5.5 5.5 0 0 1 11 0z" fill="#66a35a" stroke="#3b6b33" stroke-linejoin="round"/><circle cx="9" cy="9" r="3.6" fill="#f2c79a" stroke="#a0714f"/><path d="M2.5 20.5a6.5 6.5 0 0 1 13 0z" fill="#3a7bd5" stroke="#1f4f99" stroke-linejoin="round"/>',
  personPlus: '<circle cx="9.5" cy="8" r="3.8" fill="#f2c79a" stroke="#a0714f"/><path d="M2.5 20.5a7 7 0 0 1 14 0z" fill="#3a7bd5" stroke="#1f4f99" stroke-linejoin="round"/><path d="M16.5 9h2.5V6.5h2V9h2.5v2H21v2.5h-2V11h-2.5z" fill="#4caf50" stroke="#2e7d32" stroke-width=".8" stroke-linejoin="round"/>',
  dokument: '<path d="M5.5 2.5h9l4 4v15h-13z" fill="#fff" stroke="#7b8590" stroke-linejoin="round"/><path d="M14.5 2.5v4h4" fill="#dfe6ee" stroke="#7b8590" stroke-linejoin="round"/><path d="M8 10.5h8M8 13.5h8M8 16.5h5" stroke="#5b8bd0" stroke-width="1.4"/>',
  rechnung: '<path d="M5.5 2.5h13v19l-2.2-1.5-2.1 1.5-2.2-1.5-2.2 1.5-2.1-1.5-2.2 1.5z" fill="#fff" stroke="#7b8590" stroke-linejoin="round"/><path d="M8 7h8M8 10h8M8 13h5" stroke="#5b8bd0" stroke-width="1.4"/><circle cx="15.5" cy="16" r="2.4" fill="#4caf50" stroke="#2e7d32"/>',
  gesetze: '<path d="M4.5 4a1.5 1.5 0 0 1 1.5-1.5h13v16H6a1.5 1.5 0 0 0-1.5 1.5z" fill="#2f5fa8" stroke="#1b3d73" stroke-linejoin="round"/><path d="M4.5 20A1.5 1.5 0 0 0 6 21.5h13v-3H6A1.5 1.5 0 0 0 4.5 20z" fill="#fff" stroke="#1b3d73" stroke-linejoin="round"/><path d="M9 7h6" stroke="#f4c542" stroke-width="1.6"/>',
  waage: '<path d="M12 3.5v16M7.5 20.5h9" stroke="#8d6e00" stroke-width="1.8" stroke-linecap="round"/><path d="M4 7h16" stroke="#8d6e00" stroke-width="1.8" stroke-linecap="round"/><path d="M6 7.5l-3 6.5h6zM18 7.5l-3 6.5h6z" fill="#ffd54f" stroke="#8d6e00" stroke-linejoin="round"/>',
  finanzen: '<rect x="2.5" y="6" width="19" height="12" rx="1.2" fill="#81c784" stroke="#2e7d32"/><circle cx="12" cy="12" r="3" fill="#c8e6c9" stroke="#2e7d32"/><path d="M5 8.5v.01M19 15.5v.01" stroke="#2e7d32" stroke-width="2" stroke-linecap="round"/>',
  team: '<rect x="2.5" y="4.5" width="19" height="15" rx="1.5" fill="#e3eaf5" stroke="#5f7393"/><circle cx="8.5" cy="10.5" r="2.4" fill="#f2c79a" stroke="#a0714f"/><path d="M5 17a3.5 3.5 0 0 1 7 0z" fill="#3a7bd5" stroke="#1f4f99" stroke-linejoin="round"/><path d="M14 10h4.5M14 13h4.5M14 16h3" stroke="#5f7393" stroke-width="1.4"/>',
  schluessel: '<circle cx="8" cy="12" r="4.5" fill="#ffd54f" stroke="#8d6e00"/><circle cx="7" cy="12" r="1.4" fill="#fff" stroke="#8d6e00"/><path d="M12.3 11h9v2.5h-2v2h-2v-2h-5z" fill="#ffd54f" stroke="#8d6e00" stroke-linejoin="round"/>',
  uebersicht: '<rect x="3" y="3" width="8.2" height="8.2" fill="#1e88e5" stroke="#0d5aa7"/><rect x="12.8" y="3" width="8.2" height="8.2" fill="#43a047" stroke="#2e7d32"/><rect x="3" y="12.8" width="8.2" height="8.2" fill="#fbc02d" stroke="#b28704"/><rect x="12.8" y="12.8" width="8.2" height="8.2" fill="#e53935" stroke="#a31515"/>',
  glocke: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" fill="#ffd54f" stroke="#8d6e00" stroke-linejoin="round"/><path d="M10 20.5a2 2 0 0 0 4 0" fill="none" stroke="#8d6e00" stroke-width="1.6"/>',
  haken: '<path d="M3.5 12.5l2.5-2.5 4 4 8-8 2.5 2.5L10 19z" fill="#4caf50" stroke="#2e7d32" stroke-linejoin="round"/>',
  leitfaden: '<path d="M3 5.5c3-1.5 6-1.5 9 .5v15c-3-2-6-2-9-.5z" fill="#fff" stroke="#7b8590" stroke-linejoin="round"/><path d="M21 5.5c-3-1.5-6-1.5-9 .5v15c3-2 6-2 9-.5z" fill="#e3f0ff" stroke="#7b8590" stroke-linejoin="round"/><path d="M5.5 9h4M5.5 12h4M14.5 9h4M14.5 12h4" stroke="#5b8bd0" stroke-width="1.2"/>',
  info: '<circle cx="12" cy="12" r="9" fill="#1e88e5" stroke="#0d5aa7"/><path d="M12 10.5v6M12 7.2v.1" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
  tastatur: '<rect x="2" y="6" width="20" height="12" rx="1.5" fill="#eceff1" stroke="#5f6a75"/><path d="M5 9.5h1.5M8.5 9.5H10M12 9.5h1.5M15.5 9.5H17M5 12.5h1.5M17.5 12.5H19M8 15h8" stroke="#37414b" stroke-width="1.6" stroke-linecap="round"/>',
  abmelden: '<path d="M4 3.5h9v17H4z" fill="#a1887f" stroke="#5d4037" stroke-linejoin="round"/><circle cx="11" cy="12" r=".9" fill="#ffd54f"/><path d="M14 12h7.5M18.5 8.5 22 12l-3.5 3.5" fill="none" stroke="#e53935" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  wechseln: '<path d="M7 4v14M3.5 8 7 4.5 10.5 8M17 20V6M13.5 16l3.5 3.5 3.5-3.5" fill="none" stroke="#1e88e5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="#1e88e5" stroke-width="2" stroke-linecap="round"/>',
  wand: '<rect x="2.5" y="4" width="19" height="15" rx="1" fill="#c69c6d" stroke="#7a5230"/><rect x="5" y="6.5" width="5" height="4" fill="#fff" stroke="#9aa3ad"/><rect x="13" y="9" width="5" height="5" fill="#fff8c4" stroke="#b8a24a"/><path d="M7.5 10.5l8 3" stroke="#e53935" stroke-width="1.2"/>',
  saal: '<path d="M3 9.5 12 4l9 5.5z" fill="#cfd8dc" stroke="#546e7a" stroke-linejoin="round"/><path d="M5.5 10v8M9.5 10v8M14.5 10v8M18.5 10v8" stroke="#546e7a" stroke-width="1.8"/><path d="M3 20h18" stroke="#546e7a" stroke-width="2"/>',
  stern: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="#ffca28" stroke="#b28704" stroke-linejoin="round"/>',
  ansicht: '<rect x="2.5" y="4" width="19" height="16" rx="1" fill="#fff" stroke="#5f6a75"/><path d="M2.5 7.5h19" stroke="#5f6a75"/><rect x="2.5" y="4" width="19" height="3.5" fill="#1e88e5"/><path d="M8 7.5V20" stroke="#5f6a75"/>',
  seitenleiste: '<rect x="2.5" y="4" width="19" height="16" rx="1" fill="#fff" stroke="#5f6a75"/><rect x="2.5" y="4" width="6.5" height="16" rx="1" fill="#cfe4fb" stroke="#1f62b3"/><path d="M4.5 8h2.5M4.5 11h2.5M4.5 14h2.5" stroke="#1f62b3" stroke-width="1.3" stroke-linecap="round"/>',
  aufgabe: '<rect x="4" y="3.5" width="16" height="17" rx="1.5" fill="#fff" stroke="#7b8590"/><path d="M7 8.5l1.5 1.5 3-3M7 14.5l1.5 1.5 3-3" fill="none" stroke="#4caf50" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.5 9h4M13.5 15h4" stroke="#5b8bd0" stroke-width="1.4"/>',
  haft: '<rect x="5" y="10.5" width="14" height="10" rx="1.5" fill="#ffd54f" stroke="#8d6e00"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="#5f6a75" stroke-width="2"/>',
  filter: '<path d="M3 4.5h18l-7 8v6l-4 2v-8z" fill="#4a9be8" stroke="#1f62b3" stroke-linejoin="round"/>',
  portal: '<rect x="2.5" y="4" width="19" height="14" rx="1.5" fill="#e3f0ff" stroke="#1f62b3"/><path d="M8 21h8M12 18v3" stroke="#5f6a75" stroke-width="1.6"/><circle cx="12" cy="10" r="2.5" fill="#f2c79a" stroke="#a0714f"/><path d="M8 15.5a4 4 0 0 1 8 0z" fill="#3a7bd5"/>',
  sta: '<path d="M3 9.5 12 4l9 5.5z" fill="#ef9a9a" stroke="#a31515" stroke-linejoin="round"/><path d="M5.5 10v8M9.5 10v8M14.5 10v8M18.5 10v8" stroke="#a31515" stroke-width="1.8"/><path d="M3 20h18" stroke="#a31515" stroke-width="2"/>',
  dreieck: '<path d="M5 7h14l-7 10z" fill="#4a7cc0" stroke="#2c5a99" stroke-linejoin="round"/>',
};
// Bereich → Symbol
const WIN_BEREICH_SYMBOL = {
  uebersicht: "uebersicht", akten: "akte", mandanten: "personen", kalender: "kalender", gesetze: "gesetze",
  gesetzbuch: "waage", nigel: "nigel", finanzen: "finanzen", team: "team", zugaenge: "schluessel", leitfaden: "leitfaden",
};
// Bereich → einheitlicher, kurzer Name (deckt sich mit den Seitentiteln)
const WIN_MODUL = {
  uebersicht: "Heute", akten: "Akten", mandanten: "Mandanten", kalender: "Kalender",
  gesetze: "Gesetze", gesetzbuch: "Strafkatalog", nigel: "Nigel", finanzen: "Finanzen",
  team: "Personal", zugaenge: "Zugänge",
};

function winSymbol(name, groesse = 16) {
  if (name === "nigel") return new SafeHtml(`<img class="win-sym" src="assets/nigel.svg" alt="" width="${groesse}" height="${groesse}">`);
  return new SafeHtml(`<svg class="win-sym" viewBox="0 0 24 24" width="${groesse}" height="${groesse}" aria-hidden="true">${WIN_SYMBOL[name] || WIN_SYMBOL.dokument}</svg>`);
}

const WIN_DESKTOP = window.matchMedia("(min-width: 768px)");
const winAn = () => document.documentElement.classList.contains("win");

// Kanzlei-Bereich und Anmeldung: Windows-Oberfläche (hell oder dunkel). Portale: bisheriges Design.
function winBereich(an) {
  // Nur im „Klassischen Design“ – wer das „Moderne Design“ gewählt hat, bleibt bei der Registratur
  document.documentElement.classList.toggle("win", !!an && !(typeof designModern === "function" && designModern()));
  if (typeof themeFuerBereich === "function") themeFuerBereich();
}

// ---------- Gespeicherte Einstellungen (nur im Browser) ----------
const WIN_KEY = "wiwang-win";
const winEinst = (() => {
  try { return { psl: true, baum: {}, ...JSON.parse(localStorage.getItem(WIN_KEY) || "{}") }; } catch { return { psl: true, baum: {} }; }
})();
function winMerken() { try { localStorage.setItem(WIN_KEY, JSON.stringify(winEinst)); } catch {} }

// =============================================================
//  Menüleiste (5 klare, überschneidungsfreie Menüs)
// =============================================================
// Einträge: { titel, symbol, kbd, los, href, aus (deaktiviert), recht, haken } · "-" = Trennlinie
function winAkteImBild() {
  const r = parseRoute();
  if ((r.page === "akten" || r.page === "wand" || r.page === "gerichtssaal") && r.id) return byId("akten", r.id) || null;
  return null;
}
const winAktion = (name, daten = {}) => () => { if (ACTIONS[name]) ACTIONS[name](daten, null, null); };

function winMenues() {
  const a = winAkteImBild();
  const ak = (name, extra = {}) => (a ? winAktion(name, { id: a.id, akte: a.id, ...extra }) : null);
  // Gehe zu: Bereiche nach den drei App-Gruppen (Arbeit · Recht · Kanzlei) mit Trennlinien
  const gehePunkte = [];
  let gruppe = null;
  for (const n of NAV) {
    if (!erlaubt(SEITEN_RECHTE[n.page])) continue;
    if (gruppe && n.gruppe !== gruppe) gehePunkte.push("-");
    gruppe = n.gruppe;
    gehePunkte.push({ titel: WIN_MODUL[n.page] || n.label, symbol: WIN_BEREICH_SYMBOL[n.page], href: n.href });
  }
  return [
    { key: "datei", titel: "Datei", punkte: [
      { titel: "Neue Akte", symbol: "neu", kbd: "N", los: winAktion("akte-neu"), recht: AKTIONS_RECHTE["akte-neu"] },
      { titel: "Akte aus Material …", symbol: "nigel", los: winAktion("akte-aus-material"), recht: AKTIONS_RECHTE["akte-aus-material"], recht2: "ki_assistent" },
      { titel: "Neuer Mandant", symbol: "personPlus", los: winAktion("mandant-neu"), recht: AKTIONS_RECHTE["mandant-neu"] },
      { titel: "Neuer Termin", symbol: "kalender", los: () => ACTIONS["termin-neu"]({ akte: a ? a.id : undefined }), recht: AKTIONS_RECHTE["termin-neu"] },
      { titel: "Neue Aufgabe", symbol: "aufgabe", los: winAktion("aufgabe-neu"), recht: AKTIONS_RECHTE["aufgabe-neu"] },
      { titel: "Neue Rechnung", symbol: "rechnung", los: () => ACTIONS["rechnung-neu"]({ akte: a ? a.id : undefined, mandant: a && a.mandant_id ? a.mandant_id : undefined }), recht: AKTIONS_RECHTE["rechnung-neu"] },
      "-",
      { titel: "Charakter wechseln …", symbol: "wechseln", los: winAktion("charakter-menue") },
      { titel: "Mein Profil", symbol: "person", los: winAktion("profil-bearbeiten") },
      "-",
      { titel: "Abmelden", symbol: "abmelden", los: winAktion("logout") },
    ] },
    { key: "akte", titel: "Akte", punkte: a ? [
      { titel: `${a.number} · ${a.title}`, kopf: true },
      { titel: "Akte bearbeiten", symbol: "bearbeiten", los: ak("akte-bearbeiten"), recht: AKTIONS_RECHTE["akte-bearbeiten"] },
      { titel: "Beteiligten hinzufügen", symbol: "personPlus", los: ak("beteiligter-neu"), recht: AKTIONS_RECHTE["beteiligter-neu"] },
      { titel: "Beweismittel hinzufügen", symbol: "dokument", los: ak("beweis-neu"), recht: AKTIONS_RECHTE["beweis-neu"] },
      { titel: "Wiedervorlage anlegen", symbol: "uhr", los: ak("wiedervorlage"), recht: AKTIONS_RECHTE.wiedervorlage },
      "-",
      { titel: "Dokument erzeugen …", symbol: "dokument", los: ak("dokument-waehlen") },
      { titel: "Aktenblatt drucken", symbol: "drucken", los: ak("aktenblatt") },
      { titel: "Mit Nigel bearbeiten", symbol: "nigel", kbd: "K", los: ak("ki-oeffnen"), recht: "ki_assistent" },
      { titel: "Checklisten-Vorlage starten", symbol: "aufgabe", los: ak("ablauf-starten"), recht: AKTIONS_RECHTE["ablauf-starten"] },
      { titel: "Material nachtragen …", symbol: "nigel", los: ak("material-nachtragen"), recht: AKTIONS_RECHTE["material-nachtragen"], recht2: "ki_assistent" },
      typeof wandAktiv === "function" && wandAktiv() ? { titel: "Ermittlungswand öffnen", symbol: "wand", los: ak("wand-oeffnen") } : null,
      typeof saalAktiv === "function" && saalAktiv() ? { titel: "Gerichtssaal-Modus", symbol: "saal", los: ak("saal-starten") } : null,
      { titel: "Link kopieren", symbol: "link", los: ak("akte-link") },
      "-",
      ...OPTIONEN.status.map((st) => ({ titel: `Status: ${st}`, haken: a.status === st, los: ak("akte-status-setzen", { status: st }), recht: AKTIONS_RECHTE["akte-status-setzen"] })),
      "-",
      { titel: "Akte löschen", symbol: "loeschen", los: ak("akte-loeschen"), recht: AKTIONS_RECHTE["akte-loeschen"], gefahr: true },
    ] : [
      { titel: "Keine Akte geöffnet", kopf: true },
      { titel: "Akte suchen / öffnen …", symbol: "ordner", kbd: "Strg+K", los: () => cmdOeffnen() },
      { titel: "Zum Aktenverzeichnis", symbol: "akte", href: "#/akten", recht: SEITEN_RECHTE.akten },
    ] },
    { key: "gehe", titel: "Gehe zu", punkte: [
      { titel: "Zurück", symbol: "zurueck", kbd: "Alt+←", los: () => history.back() },
      { titel: "Vorwärts", symbol: "vor", kbd: "Alt+→", los: () => history.forward() },
      { titel: "Suchen …", symbol: "suchen", kbd: "Strg+K", los: () => cmdOeffnen() },
      "-",
      ...gehePunkte,
    ] },
    { key: "ansicht", titel: "Ansicht", punkte: [
      { titel: "Navigationsleiste", haken: winEinst.psl, los: () => winPslUmschalten() },
      { titel: "Aktualisieren", symbol: "aktualisieren", kbd: "F5", los: () => winAktualisieren() },
      "-",
      { titel: "Dunkles Design", haken: themeAktuell() === "dark", los: () => ACTIONS["theme-umschalten"]() },
      { titel: "Zum Modernen Design wechseln", symbol: "ansicht", los: () => ACTIONS["design-wechseln"]() },
    ] },
    { key: "hilfe", titel: "?", punkte: [
      { titel: "Tastenkürzel", symbol: "tastatur", kbd: "?", los: () => tastenkuerzelZeigen() },
      { titel: "Leitfaden „Abhandlung einer Straftat“", symbol: "leitfaden", href: "leitfaden/straftat.html?v=102" },
      "-",
      { titel: "Über Wiwang Law …", symbol: "info", los: () => winUeber() },
    ] },
  ];
}

const winPunktErlaubt = (p) => p && (p === "-" || ((!p.recht || erlaubt(p.recht)) && (!p.recht2 || erlaubt(p.recht2))));

function winMenueleisteZeichnen() {
  const el = $("win-menue");
  if (!el) return;
  if (!el.dataset.fertig) {
    el.dataset.fertig = "1";
    el.innerHTML = String(html`
      <img class="win-app-symbol" src="assets/icon.png?v=102" alt="" width="16" height="16">
      <div class="win-menue-titel" role="menubar" aria-label="Menüleiste">
        ${winMenues().map((m) => html`<button type="button" role="menuitem" class="win-menue-knopf" data-win-menue="${m.key}" aria-haspopup="menu" aria-expanded="false">${m.titel}</button>`)}
      </div>
      <span class="win-menue-rechts"><span class="win-kanzlei"></span></span>`);
  }
  const k = el.querySelector(".win-kanzlei");
  if (k) k.textContent = state.settings.kanzlei || "Wiwang Law";
  const akteKnopf = el.querySelector('[data-win-menue="akte"]');
  if (akteKnopf) akteKnopf.classList.toggle("hat-akte", !!winAkteImBild());
}

// Ein einziges Aufklappmenü (Popover) für alle Menüs
const winMenuePop = document.createElement("div");
winMenuePop.id = "win-menue-pop";
winMenuePop.className = "win-pop";
winMenuePop.setAttribute("role", "menu");
if (POPOVER_API) winMenuePop.popover = "auto"; else winMenuePop.hidden = true;
document.body.append(winMenuePop);
let winMenueOffen = null;     // key des offenen Menüs
let winMenueFns = [];         // Aktionen der Einträge
function winPopZeigen(pop) { if (POPOVER_API) { if (!pop.matches(":popover-open")) pop.showPopover(); } else pop.hidden = false; }
function winPopZu(pop) { if (POPOVER_API) { if (pop.matches(":popover-open")) pop.hidePopover(); } else pop.hidden = true; }

function winPunkteHtml(punkte) {
  winMenueFns = [];
  const liste = punkte.filter(winPunktErlaubt).filter((p, i, l) => p !== "-" || (i > 0 && l[i - 1] !== "-" && i < l.length - 1));
  return html`${liste.map((p) => {
    if (p === "-") return html`<hr>`;
    if (p.kopf) return html`<div class="win-pop-kopf">${p.titel}</div>`;
    const i = winMenueFns.push(p) - 1;
    const inhalt = html`<span class="win-pop-sym">${p.haken ? html`<span class="win-haken">✓</span>` : p.symbol ? winSymbol(p.symbol) : ""}</span>
      <span class="win-pop-text">${p.titel}</span>${p.kbd ? html`<span class="win-pop-kbd">${p.kbd}</span>` : ""}`;
    const aus = p.aus || (!p.href && !p.los);
    return p.href && !aus
      ? html`<a role="menuitem" class="win-pop-punkt ${p.fett ? "fett" : ""}" href="${p.href}" data-win-punkt="${i}">${inhalt}</a>`
      : html`<button type="button" role="menuitem${p.haken !== undefined ? "checkbox" : ""}" class="win-pop-punkt ${p.gefahr ? "gefahr" : ""}" data-win-punkt="${i}" ${aus ? "disabled" : ""}
          ${p.haken !== undefined ? html`aria-checked="${p.haken ? "true" : "false"}"` : ""}>${inhalt}</button>`;
  })}`;
}

function winMenueOeffnen(key, knopf, { fokus = false } = {}) {
  const m = winMenues().find((x) => x.key === key);
  if (!m || !knopf) return;
  winMenuePop.innerHTML = String(winPunkteHtml(m.punkte));
  winMenueOffen = key;
  document.querySelectorAll("[data-win-menue]").forEach((b) => {
    const an = b === knopf;
    b.classList.toggle("offen", an);
    b.setAttribute("aria-expanded", an ? "true" : "false");
  });
  winPopZeigen(winMenuePop);
  const r = knopf.getBoundingClientRect();
  winMenuePop.style.left = `${Math.round(Math.max(4, Math.min(r.left, innerWidth - winMenuePop.offsetWidth - 4)))}px`;
  winMenuePop.style.top = `${Math.round(r.bottom)}px`;
  if (fokus) { const erstes = winMenuePop.querySelector(".win-pop-punkt:not(:disabled)"); if (erstes) erstes.focus(); }
}
function winMenueSchliessen() {
  winPopZu(winMenuePop);
}
winMenuePop.addEventListener("toggle", (e) => {
  if (e.newState === "open") return;
  winMenueOffen = null;
  document.querySelectorAll("[data-win-menue]").forEach((b) => { b.classList.remove("offen"); b.setAttribute("aria-expanded", "false"); });
});

document.addEventListener("click", (e) => {
  const knopf = e.target.closest("[data-win-menue]");
  if (knopf) {
    e.preventDefault();
    if (winMenueOffen === knopf.dataset.winMenue) winMenueSchliessen();
    else winMenueOeffnen(knopf.dataset.winMenue, knopf);
    return;
  }
  const punkt = e.target.closest("[data-win-punkt]");
  if (punkt && (punkt.closest("#win-menue-pop") || punkt.closest("#win-kontext"))) {
    const fns = punkt.closest("#win-kontext") ? winKontextFns : winMenueFns;
    const p = fns[Number(punkt.dataset.winPunkt)];
    winPopZu(punkt.closest(".win-pop"));
    if (!p || p.href) return; // Links laufen normal
    e.preventDefault();
    if (p.recht && !erlaubt(p.recht)) return keinRecht();
    try { p.los(); } catch (err) { console.error(err); }
  }
});
// Klassisches Verhalten: Ist ein Menü offen, öffnet Überfahren eines anderen Titels dieses Menü
document.addEventListener("pointerover", (e) => {
  if (!winMenueOffen) return;
  const knopf = e.target.closest && e.target.closest("[data-win-menue]");
  if (knopf && knopf.dataset.winMenue !== winMenueOffen) winMenueOeffnen(knopf.dataset.winMenue, knopf);
});
// Tastatur: Pfeiltasten im Menü, ← → wechseln zwischen den Menüs
winMenuePop.addEventListener("keydown", (e) => {
  const punkte = [...winMenuePop.querySelectorAll(".win-pop-punkt:not(:disabled)")];
  const i = punkte.indexOf(document.activeElement);
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const n = punkte.length ? (i + (e.key === "ArrowDown" ? 1 : -1) + punkte.length) % punkte.length : -1;
    if (n >= 0) punkte[n].focus();
  } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    const knoepfe = [...document.querySelectorAll("[data-win-menue]")];
    const j = knoepfe.findIndex((b) => b.dataset.winMenue === winMenueOffen);
    const ziel = knoepfe[(j + (e.key === "ArrowRight" ? 1 : -1) + knoepfe.length) % knoepfe.length];
    if (ziel) winMenueOeffnen(ziel.dataset.winMenue, ziel, { fokus: true });
  }
});
document.addEventListener("keydown", (e) => {
  if (!winAn() || !state.loaded) return;
  if (e.key === "F10" && !e.shiftKey) {
    e.preventDefault();
    const erster = document.querySelector("[data-win-menue]");
    if (erster) winMenueOeffnen(erster.dataset.winMenue, erster, { fokus: true });
  } else if (e.key === "F5" && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    winAktualisieren();
  } else if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight") && !e.target.closest("input, textarea, select, [contenteditable]")) {
    e.preventDefault();
    if (e.key === "ArrowLeft") history.back(); else history.forward();
  }
});
window.addEventListener("resize", () => { winMenueSchliessen(); winPopZu(winKontext); });

// ---------- Kleine Helfer für Menüpunkte ----------
async function winAktualisieren() {
  if (!state.loaded) return;
  const knopf = document.querySelector('[data-win-werkzeug="aktualisieren"]');
  if (knopf) knopf.classList.add("dreht");
  try { await loadAll(); scheduleRender(); toast("Daten aktualisiert"); }
  catch (e) { console.error(e); toast(errorText(e), "error"); }
  finally { if (knopf) knopf.classList.remove("dreht"); }
}
function winUeber() {
  const version = (document.querySelector('meta[name="app-version"]') || {}).content || "";
  openDialog({
    title: "Über Wiwang Law",
    body: html`<div class="win-ueber">
      <img src="assets/icon.png?v=102" alt="" width="64" height="64">
      <div>
        <p><strong>${state.settings.kanzlei || "Wiwang Law"} – Aktensystem</strong></p>
        <p>Version ${version}</p>
        <p class="muted">Akten, Mandanten, Termine, Finanzen und Personal der Kanzlei an einem Ort.</p>
      </div>
    </div>`,
  });
}

// =============================================================
//  Symbolleiste (schlank, ohne doppelte Suche oder Navigationsknöpfe)
// =============================================================
function winWerkzeugeZeichnen() {
  const el = $("win-werkzeuge");
  if (!el) return;
  const knopf = (key, symbol, titel, { text = "", action = "", extra = "" } = {}) =>
    html`<button type="button" class="win-wz ${text ? "mit-text" : ""}" data-win-werkzeug="${key}" ${action ? html`data-action="${action}"` : ""} title="${titel}" aria-label="${titel}" ${new SafeHtml(extra)}>${winSymbol(symbol, 20)}${text ? html`<span>${text}</span>` : ""}</button>`;
  if (!el.dataset.fertig) {
    el.dataset.fertig = "1";
    el.innerHTML = String(html`
      <div class="win-wz-gruppe">
        ${knopf("psl", "seitenleiste", "Navigationsleiste ein-/ausblenden", { extra: 'aria-pressed="true"' })}
        ${knopf("zurueck", "zurueck", "Zurück (Alt+←)")}
        ${knopf("vor", "vor", "Vorwärts (Alt+→)")}
        ${knopf("aktualisieren", "aktualisieren", "Aktualisieren (F5)")}
      </div>
      <div class="win-wz-gruppe">
        ${knopf("neu", "neu", "Neue Akte anlegen (N)", { text: "Neue Akte", action: "akte-neu" })}
      </div>
      <div class="win-wz-gruppe win-aktenwahl-gruppe">
        <label class="win-aktenwahl"><span class="sr-only">Akte schnell öffnen</span>
          <select id="win-aktenwahl" title="Akte schnell öffnen"></select></label>
      </div>
      <div class="win-wz-gruppe win-wz-akte" id="win-wz-akte" hidden>
        ${knopf("bearbeiten", "bearbeiten", "Akte bearbeiten", { text: "Bearbeiten" })}
        ${knopf("drucken", "drucken", "Aktenblatt drucken", { text: "Drucken" })}
      </div>`);
    $("win-aktenwahl").addEventListener("change", (e) => {
      const id = e.target.value;
      if (id) location.hash = `#/akten/${id}`;
    });
  }
  const pslBtn = el.querySelector('[data-win-werkzeug="psl"]');
  if (pslBtn) {
    pslBtn.classList.toggle("aktiv", !!winEinst.psl);
    pslBtn.setAttribute("aria-pressed", winEinst.psl ? "true" : "false");
  }
  // Akten-Schnellwahl aktualisieren (ohne offene Auswahlliste zu stören)
  const a = winAkteImBild();
  const sel = $("win-aktenwahl");
  if (sel && document.activeElement !== sel) {
    const darfLesen = darf("akten_lesen");
    const liste = darfLesen ? [...state.akten].filter((x) => x.status !== "Geschlossen")
      .sort((x, y) => zuletztAktiv(y) - zuletztAktiv(x)).slice(0, 25) : [];
    if (a && !liste.includes(a)) liste.unshift(a);
    sel.innerHTML = String(html`<option value="">${a ? "— Akte wechseln —" : "— Akte schnell öffnen —"}</option>
      ${liste.map((x) => html`<option value="${x.id}" ${a && x.id === a.id ? "selected" : ""}>${x.number} – ${x.title}</option>`)}`);
    if (!a) sel.value = "";
    sel.closest(".win-aktenwahl-gruppe").hidden = !darfLesen;
  }
  // Akten-Werkzeuge nur sichtbar, wenn eine Akte geöffnet ist
  const akteGruppe = $("win-wz-akte");
  if (akteGruppe) akteGruppe.hidden = !a;
  const bearbBtn = el.querySelector('[data-win-werkzeug="bearbeiten"]');
  if (bearbBtn) bearbBtn.hidden = !a || !darf("akten_schreiben");
  const neuBtn = el.querySelector('[data-win-werkzeug="neu"]');
  if (neuBtn) {
    const erlaubtNeu = erlaubt(AKTIONS_RECHTE["akte-neu"]);
    neuBtn.hidden = !erlaubtNeu;
    neuBtn.closest(".win-wz-gruppe").hidden = !erlaubtNeu;
  }
}

// Werkzeuge ohne eigenes data-action
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-win-werkzeug]");
  if (!b || b.disabled || b.dataset.action) return;
  const a = winAkteImBild();
  switch (b.dataset.winWerkzeug) {
    case "psl": winPslUmschalten(); break;
    case "aktualisieren": winAktualisieren(); break;
    case "zurueck": history.back(); break;
    case "vor": history.forward(); break;
    case "bearbeiten":
      if (a && erlaubt(AKTIONS_RECHTE["akte-bearbeiten"]) && ACTIONS["akte-bearbeiten"]) ACTIONS["akte-bearbeiten"]({ id: a.id });
      break;
    case "drucken":
      if (a && ACTIONS.aktenblatt) ACTIONS.aktenblatt({ id: a.id });
      break;
  }
});

// =============================================================
//  Navigationsleiste: ein klarer, gruppierter Baum (ohne doppelte Modul-Leiste)
// =============================================================
// Knoten: { id, titel, symbol, href | los, aktiv, zahl, zahlRot, gruppe, modul, kinder }
function winBaum(route) {
  const sichtbar = NAV.filter((n) => erlaubt(SEITEN_RECHTE[n.page]));
  const badges = typeof neuZahlen === "function" ? neuZahlen(route) : {};
  const hier = (page, id = null) => route.page === page && (id === null || route.id === id);

  // Nur echte, nicht redundante Direktziele als Unterknoten (keine doppelten Filter-Chips, Reiter oder Neu-Knöpfe)
  const kinder = {
    uebersicht: () => [
      { id: "heute-pinnwand", titel: "Pinnwand", symbol: "dokument", href: "#/pinnwand" },
      { id: "heute-team", titel: "Team heute", symbol: "personen", href: "#/team-heute" },
    ],
    akten: () => {
      const a = route.page === "akten" && route.id ? byId("akten", route.id) : null;
      const haftZahl = state.akten.filter((x) => aktePasstStatus(x, "haft")).length;
      const zuletzt = [...state.akten].filter((x) => x.status !== "Geschlossen")
        .sort((x, y) => zuletztAktiv(y) - zuletztAktiv(x)).slice(0, 6);
      if (a && !zuletzt.includes(a)) zuletzt.unshift(a);
      return [
        ...(haftZahl ? [{
          id: "akten-haft", titel: "In Haft", symbol: "haft", zahl: haftZahl, zahlRot: true,
          los: () => { ui.akten.status = "haft"; ui.akten.meine = false; go("akten"); },
          aktiv: hier("akten") && !route.id && ui.akten.status === "haft",
        }] : []),
        ...zuletzt.map((x) => ({
          id: `akte-${x.id}`,
          titel: `${x.number} · ${mandantName(x) || x.title}`,
          suchtext: `${x.number} ${x.title || ""} ${mandantName(x) || ""}`,
          symbol: x.in_haft ? "haft" : "akte",
          href: `#/akten/${x.id}`,
          aktiv: hier("akten", x.id),
        })),
      ];
    },
    mandanten: () => [
      { id: "mandanten-portal", titel: "Mandantenportal", symbol: "portal", href: "#/mandanten/portal", aktiv: hier("mandanten", "portal") },
    ],
    gesetze: () => [...state.gesetzbuecher]
      .sort((x, y) => (x.sortierung ?? 100) - (y.sortierung ?? 100))
      .map((b) => ({
        id: `buch-${b.id}`, titel: `${b.kuerzel} – ${b.titel}`, symbol: "gesetze",
        href: `#/gesetze/${b.id}`, aktiv: hier("gesetze", b.id),
      })),
    finanzen: () => {
      const tabs = typeof finanzTabs === "function" ? finanzTabs() : [];
      return tabs.map((t) => ({
        id: `fin-${t.key}`, titel: t.label,
        symbol: t.gruppe === "Rechnungen" ? "rechnung" : "finanzen",
        href: `#/finanzen/${t.key}`,
        aktiv: hier("finanzen") && (route.id === t.key || (!route.id && t === tabs[0])),
      }));
    },
    team: () => [
      { id: "team-ich", titel: "Meine Personalakte", symbol: "person", href: `#/team/${state.me.id}`, aktiv: hier("team", state.me.id) },
      ...[["mitglieder", "Mitglieder"], ["raenge", "Ränge & Berechtigungen"], ["einstellungen", "Kanzlei & Daten"], ...(darf("ki_verwalten") ? [["nigel", "Nigel"]] : [])]
        .map(([k, l]) => ({
          id: `team-${k}`, titel: l, symbol: k === "mitglieder" ? "personen" : k === "nigel" ? "nigel" : "team",
          los: () => ACTIONS["personal-tab"]({ tab: k }),
          aktiv: hier("team") && !route.id && ui.personal && ui.personal.tab === k,
        })),
    ],
    zugaenge: () => (typeof zugaengeReiter === "function" ? zugaengeReiter() : [])
      .map((t) => ({
        id: `zug-${t.key || "start"}`, titel: t.label,
        symbol: { mandanten: "portal", sta: "sta", kanzlei: "schluessel" }[t.key] || "schluessel",
        href: `#/zugaenge${t.key ? "/" + t.key : ""}`,
        aktiv: hier("zugaenge") && (route.id || "") === t.key,
      })),
  };

  return sichtbar.map((n) => {
    let k = [];
    try { k = kinder[n.page] ? kinder[n.page]() : []; } catch (e) { console.warn(e); }
    const kindAktiv = (l) => l.some((x) => x.aktiv || kindAktiv(x.kinder || []));
    return {
      id: n.page,
      gruppe: n.gruppe,
      titel: WIN_MODUL[n.page] || n.label,
      symbol: WIN_BEREICH_SYMBOL[n.page],
      href: n.href,
      zahl: badges[n.page] || 0,
      zahlRot: !!badges[n.page],
      zahlTitel: badges[n.page] && typeof neuTitel === "function" ? neuTitel(badges[n.page]) : "",
      kinder: k,
      modul: true,
      aktiv: navAktiv(n, route) && !kindAktiv(k),
    };
  });
}

let winBaumFns = new Map();
function winBaumKnotenHtml(knoten, route, filter) {
  const passt = (k) => !filter || (k.suchtext || k.titel || "").toLowerCase().includes(filter) || (k.kinder || []).some(passt);
  return knoten.filter((k) => winPunktErlaubt(k) && passt(k)).map((k) => {
    const kinder = (k.kinder || []).filter(winPunktErlaubt);
    const hatKinder = kinder.length > 0;
    const gemerkt = winEinst.baum[k.id];
    const imModul = k.modul && route.page === k.id;
    const offen = hatKinder && (filter ? true : gemerkt !== undefined ? gemerkt : imModul);
    winBaumFns.set(k.id, k);
    const inhalt = html`${winSymbol(k.symbol)}<span class="baum-titel">${k.titel}</span>${k.zahl ? html`<span class="baum-zahl ${k.zahlRot ? "rot" : ""}"${k.zahlTitel ? html` title="${k.zahlTitel}"` : ""}>${k.zahl}</span>` : ""}`;
    return html`<li role="treeitem" class="baum-knoten ${k.modul ? "baum-modul" : ""} ${hatKinder ? "hat-kinder" : ""}" ${hatKinder ? html`aria-expanded="${offen ? "true" : "false"}"` : ""} aria-selected="${k.aktiv ? "true" : "false"}">
      <div class="baum-zeile ${k.aktiv ? "aktiv" : ""}">
        ${hatKinder ? html`<button type="button" class="baum-schalter" data-baum-schalter="${k.id}" aria-label="${offen ? "Zuklappen" : "Aufklappen"}" tabindex="-1"></button>`
          : html`<span class="baum-schalter leer" aria-hidden="true"></span>`}
        ${k.href ? html`<a class="baum-eintrag" href="${k.href}" data-baum="${k.id}" title="${k.titel}"${k.aktiv ? html` aria-current="page"` : ""}>${inhalt}</a>`
          : html`<button type="button" class="baum-eintrag" data-baum="${k.id}" title="${k.titel}">${inhalt}</button>`}
      </div>
      ${hatKinder && offen ? html`<ul role="group">${winBaumKnotenHtml(kinder, route, filter)}</ul>` : ""}
    </li>`;
  });
}

function winNavZeichnen(route) {
  const nav = $("nav");
  if (!nav) return;
  if (!nav.querySelector(".psl")) {
    nav.innerHTML = String(html`
      <div class="psl">
        <div class="psl-kopf">
          <span>Navigation</span>
          <button type="button" class="psl-zu" data-action="psl-umschalten" title="Navigationsleiste ausblenden" aria-label="Navigationsleiste ausblenden">×</button>
        </div>
        <div class="psl-filter">
          <input type="search" id="psl-filter" placeholder="Bereich oder Akte filtern …" aria-label="Navigation filtern" autocomplete="off" spellcheck="false">
        </div>
        <div class="psl-baum-rahmen" data-scroll="psl-baum" id="psl-baum-wrap"></div>
        <div class="psl-fuss">
          <a class="psl-fuss-link" href="leitfaden/straftat.html?v=102" title="Leitfaden „Abhandlung einer Straftat“">${winSymbol("leitfaden")}<span>Leitfaden „Straftat“</span></a>
        </div>
      </div>`);
    const inp = $("psl-filter");
    inp.addEventListener("input", debounce(() => winNavZeichnen(parseRoute()), 80));
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && inp.value) {
        e.preventDefault();
        inp.value = "";
        winNavZeichnen(parseRoute());
      } else if (e.key === "Enter") {
        const erstes = nav.querySelector(".psl-baum-rahmen .baum-eintrag");
        if (erstes) { e.preventDefault(); erstes.click(); }
      }
    });
  }
  const filter = ($("psl-filter").value || "").trim().toLowerCase();
  winBaumFns = new Map();
  const wrap = $("psl-baum-wrap");
  const scroll = wrap.scrollTop;
  const alle = winBaum(route);
  const gruppen = [...new Set(alle.map((k) => k.gruppe))];
  const bloecke = gruppen.map((g) => {
    const items = winBaumKnotenHtml(alle.filter((k) => k.gruppe === g), route, filter);
    return items.length ? html`<div class="psl-gruppe" role="group" aria-label="${g}">
      <div class="psl-gruppe-titel">${g}</div>
      <ul class="baum" role="tree" aria-label="${g}">${items}</ul>
    </div>` : "";
  }).filter(Boolean);
  wrap.innerHTML = String(bloecke.length ? html`${bloecke}` : html`<p class="baum-leer">Keine Einträge für „${filter}“.</p>`);
  wrap.scrollTop = scroll;
}

// Baum: auf-/zuklappen, Einträge ausführen
document.addEventListener("click", (e) => {
  const schalter = e.target.closest("[data-baum-schalter]");
  if (schalter) {
    e.preventDefault();
    const li = schalter.closest(".baum-knoten");
    winEinst.baum[schalter.dataset.baumSchalter] = li.getAttribute("aria-expanded") !== "true";
    winMerken();
    winNavZeichnen(parseRoute());
    return;
  }
  const eintrag = e.target.closest("[data-baum]");
  if (eintrag) {
    const k = winBaumFns.get(eintrag.dataset.baum);
    if (!k) return;
    if (k.href) {
      if (location.hash === k.href) { e.preventDefault(); render(); }
      return;
    }
    e.preventDefault();
    if (k.recht && !erlaubt(k.recht)) return keinRecht();
    if (k.los) k.los();
  }
});
// Doppelklick auf einen Knoten mit Kindern klappt ihn um (wie im Windows-Explorer)
document.addEventListener("dblclick", (e) => {
  const eintrag = e.target.closest(".baum-knoten.hat-kinder > .baum-zeile [data-baum]");
  if (!eintrag) return;
  const s = eintrag.parentElement.querySelector("[data-baum-schalter]");
  if (s) s.click();
});

function winPslUmschalten() {
  winEinst.psl = !winEinst.psl;
  winMerken();
  document.documentElement.classList.toggle("psl-aus", !winEinst.psl);
  const pslBtn = document.querySelector('[data-win-werkzeug="psl"]');
  if (pslBtn) {
    pslBtn.classList.toggle("aktiv", !!winEinst.psl);
    pslBtn.setAttribute("aria-pressed", winEinst.psl ? "true" : "false");
  }
}
ACTIONS["psl-umschalten"] = () => winPslUmschalten();
document.documentElement.classList.toggle("psl-aus", !winEinst.psl);

// =============================================================
//  Statusleiste (kompakt: Charakter, Online-Kollegen, Ort, Verbindung)
// =============================================================
function winOrtText(route) {
  const n = NAV.find((x) => navAktiv(x, route));
  const basis = n ? WIN_MODUL[n.page] || n.label : "";
  let detail = "";
  if (route.id) {
    if (route.page === "akten" || route.page === "wand" || route.page === "gerichtssaal") {
      const a = byId("akten", route.id);
      if (a) detail = a.title ? `${a.number} · ${a.title}` : a.number;
    } else if (route.page === "mandanten") {
      const m = byId("mandanten", route.id);
      detail = m ? m.name : route.id === "portal" ? "Mandantenportal" : "";
    } else if (route.page === "gesetze") {
      const b = byId("gesetzbuecher", route.id);
      detail = b ? `${b.kuerzel} – ${b.titel}` : "";
    } else if (route.page === "team") {
      const p = profileOf(route.id);
      detail = p ? personName(route.id) : "";
    } else if (route.page === "finanzen") {
      detail = { rechnungen: "Rechnungen", bilanz: "Bilanz", guv: "GuV", grundbuch: "Grundbuch", hauptbuch: "Hauptbuch", konten: "Konten", gebuehren: "Gebühren" }[route.id] || "";
    } else if (route.page === "zugaenge") {
      detail = { mandanten: "Mandanten", sta: "Staatsanwaltschaft", kanzlei: "Kanzlei-Konten" }[route.id] || "";
    }
  }
  return [basis, detail].filter(Boolean).join(" › ");
}

function winStatusZeichnen(route) {
  const el = $("win-status");
  if (!el || !state.me) return;
  const p = myProfile();
  const rang = (p && rangName(p)) || (state.isAdmin ? "Admin" : "Mitglied");
  const andere = typeof onlineAndere === "function" ? onlineAndere() : [];
  const live = typeof liveVerbunden !== "undefined" && liveVerbunden;
  el.innerHTML = String(html`
    <button type="button" class="win-status-feld win-status-ich" popovertarget="char-pop" aria-haspopup="menu" aria-expanded="false" title="Charakter wechseln, Design, Profil, Abmelden">
      ${winSymbol("person", 14)}<span>${myName() || "Mein Konto"}</span><span class="win-status-leise">(${rang})</span></button>
    <button type="button" class="win-status-feld" popovertarget="online-pop" aria-haspopup="true" aria-expanded="false" title="Wer gerade online ist">
      <span class="win-led ${andere.length ? "an" : ""}"></span><span>${andere.length === 1 ? "1 Kollege online" : `${andere.length} Kollegen online`}</span></button>
    <span class="win-status-feld win-status-ort">${winOrtText(route)}</span>
    <span class="win-status-feld win-status-rechts" title="${live ? "Live-Aktualisierung aktiv" : "Live-Aktualisierung getrennt"}">
      <span class="win-led ${live ? "an" : "aus"}"></span><span>${live ? "Verbunden" : "Getrennt"}</span></span>`);
}

// =============================================================
//  Kontextmenü (rechte Maustaste) auf Zeilen
//  Zeigt die Knöpfe und Links der angeklickten Zeile als Menü – so hat jede Liste
//  ein Kontextmenü wie in einer Windows-Anwendung, ohne eigene Menüs je Seite.
// =============================================================
const winKontext = document.createElement("div");
winKontext.id = "win-kontext";
winKontext.className = "win-pop";
winKontext.setAttribute("role", "menu");
if (POPOVER_API) winKontext.popover = "auto"; else winKontext.hidden = true;
document.body.append(winKontext);
let winKontextFns = [];

function winKontextBeschriftung(el) {
  const t = (el.getAttribute("aria-label") || el.getAttribute("title") || el.textContent || "").replace(/\s+/g, " ").trim();
  return t.length > 60 ? t.slice(0, 58) + " …" : t;
}
const WIN_KONTEXT_SYMBOL = [
  [/löschen|entfernen|abnehmen/i, "loeschen"], [/bearbeiten|ändern|umbenennen/i, "bearbeiten"], [/drucken/i, "drucken"],
  [/termin|frist|wiedervorlage/i, "kalender"], [/rechnung|bezahlt/i, "rechnung"], [/dokument|brief|schreiben/i, "dokument"],
  [/nigel/i, "nigel"], [/kopieren|link/i, "link"], [/person|beteilig|mandant/i, "person"], [/öffnen|ansehen|zeigen/i, "ordner"],
  [/erledigt|bestätigen|abhaken/i, "haken"], [/neu|hinzufügen|anlegen|\+/i, "neu"],
];
function winKontextSymbol(text) { const t = WIN_KONTEXT_SYMBOL.find(([re]) => re.test(text)); return t ? t[1] : null; }

document.addEventListener("contextmenu", (e) => {
  if (!winAn() || !state.loaded || !WIN_DESKTOP.matches || e.shiftKey) return;
  const t = e.target;
  if (!(t instanceof Element) || !t.closest("#main") || t.closest("input, textarea, select, [contenteditable], .wand, .saal, .nw")) return;
  if (String(window.getSelection && window.getSelection()).trim()) return; // markierter Text: normales Browsermenü (Kopieren)
  const zeile = t.closest("li, tr, [data-live], .akten-zeile, .kpi");
  if (!zeile) return;
  const punkte = [];
  const gesehen = new Set();
  const link = zeile.matches("a[href]") ? zeile : zeile.querySelector(":scope > a[href]");
  if (link && link.getAttribute("href")) {
    punkte.push({ titel: "Öffnen", symbol: "ordner", href: link.getAttribute("href"), fett: true });
    gesehen.add("öffnen");
    // Zeile einer Akte: die üblichen Akten-Befehle wie im Menü „Akte“
    const m = /^#\/akten\/([0-9a-f-]{36})$/i.exec(link.getAttribute("href"));
    const a = m && byId("akten", m[1]);
    if (a) {
      [
        { titel: "Akte bearbeiten", symbol: "bearbeiten", los: winAktion("akte-bearbeiten", { id: a.id }), recht: AKTIONS_RECHTE["akte-bearbeiten"] },
        { titel: "Dokument erzeugen", symbol: "dokument", los: winAktion("dokument-waehlen", { id: a.id }) },
        { titel: "Neuer Termin", symbol: "kalender", los: () => ACTIONS["termin-neu"]({ akte: a.id }), recht: AKTIONS_RECHTE["termin-neu"] },
        { titel: "Aktenblatt drucken", symbol: "drucken", los: winAktion("aktenblatt", { id: a.id }) },
      ].filter(winPunktErlaubt).forEach((p) => { punkte.push(p); gesehen.add(p.titel.toLowerCase()); });
    }
  }
  zeile.querySelectorAll("[data-action], a[href]").forEach((el) => {
    if (el === link || el.closest("[hidden]") || el.disabled) return;
    const eigene = el.closest("li, tr, [data-live]");
    if (eigene && eigene !== zeile && zeile.contains(eigene)) return; // Knöpfe verschachtelter Zeilen nicht
    const titel = winKontextBeschriftung(el);
    const norm = titel.toLowerCase();
    if (!titel || gesehen.has(norm) || /^[✕×✓·…⋯]$/.test(titel)) return;
    gesehen.add(norm);
    if (el.matches("a[href]") && !el.dataset.action) {
      if (/^(https?:|mailto:|tel:)/.test(el.getAttribute("href"))) return;
      punkte.push({ titel, symbol: winKontextSymbol(titel) || "ordner", href: el.getAttribute("href") });
    } else {
      punkte.push({ titel, symbol: winKontextSymbol(titel), los: () => el.click(), gefahr: el.classList.contains("danger") || /löschen/i.test(titel) });
    }
  });
  if (!punkte.length) return;
  e.preventDefault();
  winMenueSchliessen();
  // gefährliche Punkte ans Ende, durch eine Linie getrennt
  const normal = punkte.filter((p) => !p.gefahr).slice(0, 16), gefahr = punkte.filter((p) => p.gefahr);
  winKontext.innerHTML = String(winPunkteHtml([...normal, ...(gefahr.length ? ["-", ...gefahr] : [])]));
  winKontextFns = winMenueFns;
  winPopZeigen(winKontext);
  const b = winKontext.offsetWidth, h = winKontext.offsetHeight;
  winKontext.style.left = `${Math.round(Math.min(e.clientX, innerWidth - b - 4))}px`;
  winKontext.style.top = `${Math.round(e.clientY + h > innerHeight - 4 ? Math.max(4, e.clientY - h) : e.clientY)}px`;
  const erstes = winKontext.querySelector(".win-pop-punkt");
  if (erstes) erstes.focus({ preventScroll: true });
});
winKontext.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  e.preventDefault();
  const punkte = [...winKontext.querySelectorAll(".win-pop-punkt:not(:disabled)")];
  const i = punkte.indexOf(document.activeElement);
  const n = (i + (e.key === "ArrowDown" ? 1 : -1) + punkte.length) % punkte.length;
  if (punkte[n]) punkte[n].focus();
});
window.addEventListener("hashchange", () => { winMenueSchliessen(); winPopZu(winKontext); });
window.addEventListener("scroll", () => winPopZu(winKontext), { passive: true });

// =============================================================
//  Nach jedem Neuzeichnen
// =============================================================
function winNachRender(route) {
  if (!winAn() || !state.loaded) return;
  winMenueleisteZeichnen();
  winWerkzeugeZeichnen();
  winStatusZeichnen(route || parseRoute());
}
RENDER_HOOKS.push(winNachRender);
