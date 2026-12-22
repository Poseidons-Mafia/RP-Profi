// =============================================================
//  Wiwang Law – Steuerung
//  Anmeldung, Seiten (über die Adresse #/akten/…), Neuzeichnen,
//  Klick-Aktionen und Tastenkürzel.
// =============================================================

// Zustand der Oberfläche (Filter, Entwürfe, …) – nur im Browser
const ui = {
  akten: { q: "", status: "aktiv", typ: "", sort: "aktiv", meine: false },
  pinnwand: { archiv: false, alle: false },
  mandanten: { q: "", phase: "", sort: "", merkmale: [] },
  kalender: { modus: "agenda", monat: ymd(new Date()).slice(0, 7), vergangene: false, meine: false },
  rechnungen: { status: "Offen", q: "" },
  gesetze: { q: "", kategorie: "", auswahl: {}, schwer: false },
  globalQ: "",
  drafts: {},
  historie: {},     // Änderungsprotokoll je Akte (nachgeladen)
  adminUsers: null, // Login-Infos für den Admin
};

// Klick-, Änderungs-, Eingabe- und Formular-Aktionen (von den Seiten befüllt)
const ACTIONS = {};
const CHANGES = {};
const INPUTS = {};
const SUBMITS = {};
// Wird nach jedem Neuzeichnen aufgerufen (z. B. Glocke, Online-Anzeige)
const RENDER_HOOKS = [];

// Seiten (von den Seiten-Dateien befüllt)
const VIEWS = {};
// ---------- Wegweiser: Wo liegt was? ----------
// Jede Funktion hat genau ein Zuhause – dort, wo man sie bei der Arbeit sucht:
//  • Arbeit (täglich):      Heute, Akten, Mandanten, Kalender
//  • Recht (nachschlagen):  Gesetze (mit Leitfaden), Strafkatalog, Nigel
//  • Kanzlei (führen):      Finanzen, Team (Mitglieder, Ränge, Konten), Portale (Mandantenportal, Staatsanwaltschaft)
//  • unten:                 Einstellungen (persönlich und für die Kanzlei) und das Ich-Menü (Charakter, Profil, Abmelden)
// Auf großen Bildschirmen und Tablets als Lackschiene links, auf dem Handy als Lackleiste unten
// (die Punkte aus TABBAR, in der Mitte „Neu“) plus „Mehr“-Kachelmenü.
// taste = zweite Taste nach „G“ (G A → Akten …); unten = steht in der Schiene unten statt in einer Gruppe
// zeigen = Funktion: Menüpunkt nur, wenn sie true liefert (z. B. Glücksboxen nur im Kawaii-Modus; die Suche findet sie immer)
const NAV = [
  { page: "uebersicht", label: "Heute", href: "#/", gruppe: "Arbeit", taste: "h", worte: "start übersicht dashboard mein tag" },
  { page: "akten", label: "Akten", href: "#/akten", gruppe: "Arbeit", taste: "a", worte: "fälle verzeichnis aktenliste" },
  { page: "mandanten", label: "Mandanten", href: "#/mandanten", gruppe: "Arbeit", taste: "m", worte: "kartei kunden klienten crm" },
  { page: "kalender", label: "Kalender", href: "#/kalender", gruppe: "Arbeit", taste: "k", worte: "termine aufgaben fristen wiedervorlage woche monat" },
  { page: "gesetze", label: "Gesetze", href: "#/gesetze", gruppe: "Recht", taste: "g", worte: "gesetzbücher paragraphen stgb stpo bgb verfassung leitfaden" },
  { page: "gesetzbuch", label: "Strafkatalog", href: "#/gesetzbuch", gruppe: "Recht", taste: "s", worte: "strafrechner delikte bußgeld haft geldstrafe strafmaß" },
  { page: "nigel", label: "Nigel", href: "#/nigel", gruppe: "Recht", taste: "n", worte: "ki butler arbeitsbereich assistent chat gutachten schriftsatz" },
  { page: "finanzen", label: "Finanzen", href: "#/finanzen", gruppe: "Kanzlei", taste: "f", worte: "rechnungen buchhaltung geld" },
  { page: "team", label: "Team", href: "#/team", gruppe: "Kanzlei", taste: "t", worte: "personal mitglieder kollegen mitarbeiter personalakte" },
  { page: "portale", label: "Portale", href: "#/portale", gruppe: "Kanzlei", taste: "p", worte: "zugänge mandantenportal staatsanwaltschaft sta anliegen anfragen" },
  { page: "einstellungen", label: "Einstellungen", href: "#/einstellungen", gruppe: "Konto", taste: "e", unten: true, worte: "optionen konfiguration profil darstellung" },
];

// Reiter der Bereiche – eine Quelle für die Reiterleiste der Seite, die Brotkrumen und die Suche („Gehe zu“).
// id "" = erster Reiter (Adresse ohne Zusatz). recht/zeigen: wer den Reiter sieht. worte: Suchbegriffe.
const BEREICH_REITER = {
  uebersicht: [
    { id: "", label: "Mein Tag", worte: "braucht dich pinnwand team heute tagesablauf notruf" },
    { id: "kanzlei", label: "Kanzlei & Statistik", kurz: "Kanzlei", worte: "statistik aktivitäten protokoll erfolgsquote umsatz" },
  ],
  team: [
    { id: "", label: "Mitglieder", worte: "personal personalakte mitarbeiter kollegen einstellen urlaub" },
    { id: "raenge", label: "Ränge & Rechte", kurz: "Ränge", worte: "berechtigungen rang rechte matrix" },
    { id: "konten", label: "Konten", recht: "admin", worte: "discord charaktere freigabe registrierung accounts admin sperren" },
  ],
  portale: [
    { id: "", label: "Übersicht", worte: "zugänge fremdzugänge gesperrt alle zugänge" },
    { id: "mandanten", label: "Mandantenportal", kurz: "Mandanten", recht: "mandanten_lesen", worte: "anliegen notruf rückruf bewertungen portal-anträge zugang mandant" },
    { id: "sta", label: "Staatsanwaltschaft", kurz: "StA", recht: ["sta_lesen", "personal_schreiben"], zeigen: () => typeof staBereit !== "function" || staBereit(),
      worte: "sta anfragen handlungsbedarf freigegebene akten zugang passwort" },
  ],
  einstellungen: [
    { id: "", label: "Persönlich", worte: "profil anrede anzeigename darstellung hell dunkel design tastenkürzel charakter" },
    { id: "kanzlei", label: "Kanzlei", worte: "kanzleidaten währung haft-einheit zahlungsziel rechnungstext funktionen gerichtssaal ermittlungswand sicherung export" },
    { id: "ablaeufe", label: "Abläufe", worte: "checklisten vorlagen strafverteidigung haftprüfung" },
    { id: "nigel", label: "Nigel", recht: "ki_verwalten", worte: "ki budget kosten deckel vorgaben hausregeln modi discord kanzlei-vorlagen" },
  ],
};
// Sichtbare Reiter eines Bereichs (nach Rechten)
function bereichReiter(page) {
  return (BEREICH_REITER[page] || []).filter((r) => erlaubt(r.recht) && (!r.zeigen || r.zeigen()));
}
// Aktiver Reiter zur Adresse – unbekannte oder nicht erlaubte Reiter fallen auf den ersten zurück
function aktiverReiter(page, id) {
  const liste = bereichReiter(page);
  return liste.find((r) => r.id === (id || "")) || liste[0] || null;
}
// Reiterleiste eines Bereichs (Heute, Team, Portale, Einstellungen): echte Links, Browser-Zurück funktioniert
function reiterLeiste(page, aktiv, { zahlen = {}, titel = {} } = {}) {
  const liste = bereichReiter(page);
  if (liste.length < 2) return "";
  const basis = page === "uebersicht" ? "#/heute" : `#/${page}`;
  const nav = NAV.find((n) => n.page === page);
  return html`<nav class="seg-tabs gross bereich-reiter" aria-label="${nav ? nav.label : "Bereiche"}">
    ${liste.map((r) => {
      const an = aktiv && r.id === aktiv.id;
      const href = r.id ? `${basis}/${r.id}` : page === "uebersicht" ? "#/" : basis;
      return html`<a class="seg-tab ${an ? "active" : ""}" href="${href}"${an ? html` aria-current="page"` : ""}>
        ${r.kurz ? html`<span class="tab-lang">${r.label}</span><span class="tab-kurz">${r.kurz}</span>` : r.label}${zahlen[r.id] ? html`<span class="seg-n" title="${titel[r.id] || "wartet auf eine Handlung – steht auch unter „Zu erledigen“"}">${zahlen[r.id]}</span>` : ""}</a>`;
    })}
  </nav>`;
}
// Handy: diese Bereiche (sofern erlaubt) stehen direkt in der unteren Leiste – zwei links, zwei rechts vom „Neu“-Knopf
const TABBAR = ["uebersicht", "akten", "kalender", "mandanten"];
const TABBAR_PLAETZE = 3;
const NAV_ICON_PFADE = {
  uebersicht: "M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z",
  akten: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  mandanten: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5",
  kalender: "M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10h16M8 2.5v3M16 2.5v3",
  sta: "M3 9.5 12 4l9 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20.5h18",
  zugaenge: "M14.5 14a5 5 0 1 0-4.6-3L3 17.9V21h3.1v-2h2v-2h2l1.6-1.6A5 5 0 0 0 14.5 14zM16 8h.01",
  portale: "M5 21V4.5A1.5 1.5 0 0 1 6.5 3h8A1.5 1.5 0 0 1 16 4.5V21M3 21h18M12.5 12.5h.01M16 6h2.5A1.5 1.5 0 0 1 20 7.5V21",
  einstellungen: "M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4",
  gesetze: "M5 4.5A1.5 1.5 0 0 1 6.5 3H19v14H6.5A1.5 1.5 0 0 0 5 18.5zM5 18.5A1.5 1.5 0 0 0 6.5 20H19M9 7h6",
  gesetzbuch: "M12 4v16M8 20h8M4 7h16M6 7l-3 7h6zM18 7l-3 7h6z",
  nigel: "M4 5h16v11H9l-5 4zM9 10.5h.01M12 10.5h.01M15 10.5h.01",
  finanzen: "M3 7a2 2 0 0 1 2-2h13v4M3 7v10a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zM16 14h1.5",
  team: "M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5.5 16.5a3.5 3.5 0 0 1 7 0M15 9h3M15 13h3",
  mehr: "M5 5h4v4H5zM15 5h4v4h-4zM5 15h4v4H5zM15 15h4v4h-4z",
  profil: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21a7.5 7.5 0 0 1 15 0",
  leitfaden: "M5 4.5A1.5 1.5 0 0 1 6.5 3H19v14H6.5A1.5 1.5 0 0 0 5 18.5zM5 18.5A1.5 1.5 0 0 0 6.5 20H19",
  rechnung: "M6 3h9l4 4v14H6zM15 3v4h4M9 11h7M9 15h7M9 19h4",
  dokument: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4",
  hilfe: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  wechseln: "M4 8h14l-3-3M20 16H6l3 3",
  einklappen: "M14 6l-6 6 6 6M19 5v14",
  ausklappen: "M10 6l6 6-6 6M5 5v14",
  abmelden: "M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10",
  plus: "M12 5v14M5 12h14",
};
function navIcon(name) {
  return new SafeHtml(`<svg class="nav-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${NAV_ICON_PFADE[name] || ""}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
}

// ---------- Rechte für Seiten und Aktionen ----------
// Was hier fehlt, darf jedes Mitglied. Die Datenbank prüft zusätzlich selbst.
// Eine Liste heißt: eines der Rechte genügt (Finanzen: Rechnungen oder Buchhaltung lesen).
const SEITEN_RECHTE = {
  akten: "akten_lesen", mandanten: "mandanten_lesen", kalender: "termine_lesen",
  finanzen: ["rechnungen_lesen", "buchhaltung_lesen"], gesetzbuch: "gesetzbuch_lesen", gesetze: "gesetzbuch_lesen",
  nigel: "ki_sehen", // nur „Sehen“: Arbeitsbereich als zensierte Vorschau (js/nigel.js)
  wand: "akten_lesen",         // Ermittlungswand einer Akte (js/wand.js) – Vollbild ohne Menüpunkt
  gerichtssaal: "akten_lesen", // Gerichtssaal-Modus einer Akte (js/gerichtssaal.js) – Vollbild ohne Menüpunkt
  // Portale (js/portale.js): Mandantenportal und Staatsanwaltschaft – jeder Reiter prüft sein eigenes Recht
  portale: ["mandanten_lesen", "sta_lesen", "personal_schreiben", "admin"],
  // Team und Einstellungen sieht jedes Mitglied (Reiter wie Konten oder Nigel prüfen ihr eigenes Recht)
};
const AKTIONS_RECHTE = {
  "akte-neu": "akten_schreiben", "aufgabe-neu": "termine_schreiben", "akte-bearbeiten": "akten_schreiben", "akte-status-setzen": "akten_schreiben",
  "akte-aus-material": "akten_schreiben", "material-nachtragen": "akten_schreiben", // dazu Nigel verwenden (prüft die Edge Function)
  "sv-bearbeiten": "akten_schreiben", "sv-speichern": "akten_schreiben", "sv-abbrechen": "akten_schreiben", "akte-abschluss": "akten_schreiben",
  "haft-ende": "akten_schreiben", "vorwurf-hinzufuegen": "akten_schreiben", "vorwurf-anzahl": "akten_schreiben",
  "vorwurf-entfernen": "akten_schreiben", "eintrag-bearbeiten": "akten_schreiben", "eintrag-loeschen": "akten_schreiben",
  "beteiligter-neu": "akten_schreiben", "beteiligter-bearbeiten": "akten_schreiben", "beweis-neu": "akten_schreiben",
  "beweis-bearbeiten": "akten_schreiben", "auswahl-in-akte": "akten_schreiben", "akte-loeschen": "akten_loeschen",
  "mandant-neu": "mandanten_schreiben", "mandant-bearbeiten": "mandanten_schreiben",
  "termin-neu": "termine_schreiben", "termin-bearbeiten": "termine_schreiben", "aufgabe-bearbeiten": "termine_schreiben",
  "rechnung-neu": "rechnungen_schreiben", "rechnung-bearbeiten": "rechnungen_schreiben", "rechnung-bezahlt": "rechnungen_schreiben",
  "gebuehr-neu": "einstellungen_schreiben", "gebuehr-bearbeiten": "einstellungen_schreiben", "gesetz-neu": "gesetzbuch_schreiben",
  "gesetz-bearbeiten": "gesetzbuch_schreiben", "gesetze-import": "gesetzbuch_schreiben",
  "gesetzbuch-neu": "gesetzbuch_schreiben", "gesetzbuch-bearbeiten": "gesetzbuch_schreiben", "paragraph-neu": "gesetzbuch_schreiben",
  "paragraph-bearbeiten": "gesetzbuch_schreiben", "paragraphen-import": "gesetzbuch_schreiben", "gb-ki": "ki_assistent",
  "ki-nutzung-neu": "ki_verwalten", "ki-budget-verteilen": "ki_verwalten",
  "buchung-neu": "buchhaltung_schreiben", "buchung-storno": "buchhaltung_schreiben",
  "konto-neu": "buchhaltung_schreiben", "konto-bearbeiten": "buchhaltung_schreiben",
  "nutzer-neu": "personal_schreiben", "nutzer-passwort": "personal_schreiben", "nutzer-sperren": "personal_schreiben",
  "personalakte-bearbeiten": "personal_schreiben", "vermerk-neu": "personal_schreiben", "vermerk-loeschen": "personal_schreiben",
  "uebergabe": ["akten_schreiben", "termine_schreiben"],
  "anliegen-status": ["akten_schreiben", "mandanten_schreiben"], "anliegen-antworten": ["akten_schreiben", "mandanten_schreiben"],
  "einstellungen-bearbeiten": "einstellungen_schreiben",
  "ki-oeffnen": "ki_assistent", "ki-klappen": "ki_sehen", "ki-neu": "ki_assistent", "ki-vorlage": "ki_assistent", "ki-akte-setzen": "ki_assistent",
  "ki-in-verlauf": "akten_schreiben", "ki-arbeitsbereich": "ki_assistent", "nw-mit-akte": "ki_assistent", "plaedoyer-nigel": "ki_assistent",
  "ki-ansehen": "ki_sehen", "nw-neu": "ki_assistent", "nw-vom-handy": "ki_assistent",
  "nw-in-akte": "akten_schreiben", "nw-entwurf-in-akte": "akten_schreiben", "nw-aufgaben": "termine_schreiben",
  "nw-vorgaben": "ki_verwalten",
  "rang-neu": "admin", "rang-bearbeiten": "admin", "rang-sort": "admin", "nutzer-loeschen": "admin",
  "ablauf-starten": "termine_schreiben", "wiedervorlage": "termine_schreiben",
  "ablauf-neu": "einstellungen_schreiben", "ablauf-bearbeiten": "einstellungen_schreiben",
  "konten-laden": "admin", "konto-freigeben": "admin", "konto-ablehnen": "admin", "konto-person": "admin", "konto-charakter": "admin",
  "zugang-freigeben": "mandanten_schreiben", "zugang-aktion": "mandanten_schreiben", "zugang-verknuepfen": "mandanten_schreiben",
  "mitmandant-neu": "akten_schreiben", "mitmandant-entfernen": "akten_schreiben", "eintrag-fuer-mandant": "akten_schreiben",
  // Portal der Staatsanwaltschaft (js/sta-verwaltung.js) – die Aktionen im Portal der StA selbst heißen „stap-…“
  "sta-freigeben": "sta_schreiben", "sta-titel": "sta_schreiben", "sta-freigabe-ende": "sta_schreiben", "sta-erledigt": "sta_schreiben",
  "sta-unterlage-neu": "sta_schreiben", "sta-unterlage-frist": "sta_schreiben", "sta-unterlage-aktion": "sta_schreiben",
  "sta-unterlage-uebernehmen": "sta_schreiben", "sta-vorschlag-neu": "sta_schreiben", "sta-vorschlag-antwort": "sta_schreiben",
  "sta-anfrage-status": "sta_schreiben", "sta-anfrage-antworten": "sta_schreiben", "sta-anfrage-termin": "termine_schreiben",
  "sta-zugang-neu": "personal_schreiben", "sta-zugang-aktion": "personal_schreiben",
  // Gerichtssaal-Modus (js/gerichtssaal.js); Nigel im Saal braucht zusätzlich „Akten bearbeiten“ (prüft die Datenbank)
  "saal-starten": "akten_lesen", "saal-phase": "akten_schreiben", "saal-beenden": "akten_schreiben", "saal-hinweis": "akten_schreiben",
  "saal-frage-notieren": "akten_schreiben", "saal-notiz-bearbeiten": "akten_schreiben", "saal-notiz-loeschen": "akten_schreiben",
  "saal-nigel-jetzt": "ki_assistent", "saal-nigel-stopp": "ki_assistent", "saal-plaedoyer": "ki_assistent",
  // Ermittlungswand (js/wand.js): Lesen genügt zum Ansehen; Nigel braucht zusätzlich „Akten bearbeiten“ (prüft die Edge Function)
  "wand-oeffnen": "akten_lesen", "wand-pinnen": "akten_schreiben", "wand-alles": "akten_schreiben", "wand-zettel": "akten_schreiben",
  "wand-entfernen": "akten_schreiben", "wand-faden-art": "akten_schreiben", "wand-faden-annehmen": "akten_schreiben",
  "wand-faden-modus": "akten_schreiben", "wand-faden-von": "akten_schreiben", "wand-karte-behalten": "akten_schreiben",
  "wand-stempel-weg": "akten_schreiben", "wand-farbe": "akten_schreiben", "wand-alle-annehmen": "akten_schreiben",
  "wand-nigel": "ki_assistent", "wand-nigel-stopp": "ki_assistent",
};
const AENDERUNGS_RECHTE = {
  "akte-status": "akten_schreiben", "ki-akte": "ki_assistent", "termin-erledigt": "termine_schreiben", "aufgabe-erledigt": "termine_schreiben", "rang-recht": "admin",
  "rang-ki-budget": "ki_verwalten", "ki-budget-offset": "ki_verwalten", "ki-deckel": "ki_verwalten",
  "saal-auto": "akten_schreiben", "saal-max": "akten_schreiben", "gerichtssaal-schalter": "einstellungen_schreiben", "wand-schalter": "einstellungen_schreiben",
  "wand-faden-text": "akten_schreiben", "wand-zettel-text": "akten_schreiben",
};
const FORMULAR_RECHTE = { eintrag: "akten_schreiben", "aufgabe-schnell": "termine_schreiben", "ki-frage": "ki_assistent", "sta-nachricht": "sta_schreiben",
  "saal-notiz": "akten_schreiben", "saal-frage": "ki_assistent", "wand-nigel": "ki_assistent" };

function erlaubt(recht) {
  if (Array.isArray(recht)) return recht.some(erlaubt);
  // Portal der StA: das abgespeckte Nigel-Handy (die Edge Function prüft den Zugang selbst)
  if ((recht === "ki_assistent" || recht === "ki_sehen") && typeof kiStaModus === "function" && kiStaModus()) return true;
  return !recht || (recht === "admin" ? state.isAdmin : darf(recht));
}

function keinRecht() {
  toast("Dafür fehlt dir die Berechtigung (Rang).", "error");
}

// Knöpfe, Häkchen und Formulare ohne passendes Recht entfernen bzw. sperren
function rechteAnwenden(root = document) {
  root.querySelectorAll("[data-action]").forEach((el) => {
    if (erlaubt(AKTIONS_RECHTE[el.dataset.action])) return;
    if (el.classList.contains("day-cell")) el.removeAttribute("data-action");
    else el.remove();
  });
  root.querySelectorAll("[data-change]").forEach((el) => {
    if (!erlaubt(AENDERUNGS_RECHTE[el.dataset.change])) el.disabled = true;
  });
  root.querySelectorAll("form[data-submit]").forEach((el) => {
    if (!erlaubt(FORMULAR_RECHTE[el.dataset.submit])) el.remove();
  });
}

// ---------- Routing ----------
// Frühere Adressen, die jetzt woanders liegen (alte Links, Lesezeichen, Benachrichtigungen aus der Datenbank):
// Pinnwand und „Team heute“ stehen auf „Heute“, Rechnungen und Buchhaltung unter Finanzen,
// die frühere Seite „Zugänge“ ist aufgeteilt auf Portale (Mandantenportal, Staatsanwaltschaft) und Team → Konten,
// Anliegen und Bewertungen aus dem Mandantenportal stehen unter Portale → Mandantenportal.
const ALTE_SEITEN = {
  pinnwand: () => ({ ziel: "", anker: "pinnwand" }),
  "team-heute": () => ({ ziel: "", anker: "team-heute" }),
  rechnungen: () => ({ ziel: "finanzen/rechnungen" }),
  buchhaltung: (id) => ({ ziel: `finanzen/${id || "bilanz"}` }),
  zugaenge: (id) => ({ ziel: { kanzlei: "team/konten", mandanten: "portale/mandanten", sta: "portale/sta" }[id] || "portale" }),
  sta: () => ({ ziel: "portale/sta" }),
  mandanten: (id) => (id === "portal" ? { ziel: "portale/mandanten" } : null),
  // „Personal“ heißt jetzt „Team“; Kanzlei-Einstellungen und Nigel-Budget stehen unter Einstellungen
  personal: (id) => ({ ziel: { einstellungen: "einstellungen/kanzlei", nigel: "einstellungen/nigel" }[id] || (id ? `team/${id}` : "team") }),
};
// Kurze Adressen: #/heute/… = Übersicht, #/strafkatalog = Strafkatalog
const SEITEN_ALIAS = { heute: "uebersicht", strafkatalog: "gesetzbuch" };
function parseRoute() {
  let parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(safeDecode);
  // Nur im Aktensystem – das Mandantenportal hat eigene Adressen (u. a. #/rechnungen)
  const imSystem = state.loaded && !document.body.classList.contains("im-portal");
  const alt = imSystem && ALTE_SEITEN[parts[0]];
  const umleitung = alt && alt(parts[1]);
  if (umleitung) {
    const { ziel, anker } = umleitung;
    history.replaceState(null, "", "#/" + ziel); // löst kein hashchange aus
    if (anker) ui.anker = anker;
    parts = ziel.split("/").filter(Boolean);
  }
  if (imSystem && SEITEN_ALIAS[parts[0]]) parts[0] = SEITEN_ALIAS[parts[0]];
  return { page: parts[0] || "uebersicht", id: parts[1] || null, sub: parts[2] || null };
}

function go(path) {
  const target = "#/" + path;
  if (location.hash === target) render();
  else location.hash = target;
}

window.addEventListener("hashchange", () => {
  closeDialogs();
  if (!$("nav-sheet").hidden) navSheet(false);
  render();
  window.scrollTo(0, 0);
});

// ---------- Neuzeichnen ----------
let renderQueued = false;
function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => {
    renderQueued = false;
    render();
  });
}

function render() {
  if (!state.loaded) return;
  const main = $("main");
  const route = parseRoute();

  // Fokus, Cursor und Scrollpositionen merken (z. B. beim Tippen in der Suche)
  const active = document.activeElement;
  const focus = active && active.id && main.contains(active)
    ? { id: active.id, start: active.selectionStart, end: active.selectionEnd } : null;
  const scrolls = {};
  main.querySelectorAll("[data-scroll]").forEach((el) => (scrolls[el.dataset.scroll] = el.scrollTop));
  // Auf-/zugeklappte Abschnitte merken – nur, wenn dieselbe Seite neu gezeichnet wird (z. B. Live-Update)
  let klapp = null;
  try { if (main.dataset.klappHash === location.hash) klapp = new Map(klappAbschnitte(main).map(([k, d]) => [k, d.open])); } catch {}

  const view = !erlaubt(SEITEN_RECHTE[route.page])
    ? () => html`<div class="page"><div class="card empty-state"><h2>Kein Zugriff</h2><p>Dein Rang erlaubt es nicht, diesen Bereich zu sehen.</p><a class="btn" href="#/">Zu „Heute“</a></div></div>`
    : VIEWS[route.page] || VIEWS.uebersicht;
  // Dauerhafte Seiten (view.dauerhaft, z. B. Nigels Arbeitsbereich) werden nur beim Betreten
  // aufgebaut und danach von view.aktualisieren() in Teilen erneuert – Eingaben bleiben erhalten.
  const behalten = view.dauerhaft && main.dataset.view === route.page && main.firstElementChild;
  try {
    if (!behalten) main.innerHTML = String(view(route));
    main.dataset.view = view.dauerhaft ? route.page : "";
    if (view.aktualisieren) view.aktualisieren(route);
  } catch (e) {
    console.error(e);
    main.dataset.view = "";
    main.innerHTML = String(html`<div class="page"><div class="empty-state">
      <h2>Hier ist etwas schiefgelaufen</h2><p>${e.message}</p><a class="btn" href="#/">Zu „Heute“</a></div></div>`);
  }

  try {
    if (klapp && klapp.size) {
      for (const [k, d] of klappAbschnitte(main)) if (klapp.has(k) && d.open !== klapp.get(k)) d.open = klapp.get(k);
    }
    main.dataset.klappHash = location.hash;
  } catch {}
  main.querySelectorAll("[data-scroll]").forEach((el) => {
    if (scrolls[el.dataset.scroll] !== undefined) el.scrollTop = scrolls[el.dataset.scroll];
  });
  if (focus) {
    const el = document.getElementById(focus.id);
    if (el) {
      el.focus({ preventScroll: true });
      try { if (focus.start !== null && focus.start !== undefined) el.setSelectionRange(focus.start, focus.end); } catch {}
    }
  }
  renderNav(route);
  $("main").querySelectorAll(".tabs, .seg-tabs").forEach(aktivInsBild);
  // Sprungmarke (z. B. #/pinnwand → Pinnwand auf der Übersicht) erst nach dem Hochscrollen anfahren
  if (ui.anker) {
    const anker = ui.anker;
    ui.anker = null;
    requestAnimationFrame(() => { const el = document.getElementById(anker); if (el) el.scrollIntoView({ block: "start" }); });
  }
  document.querySelectorAll(".topbar [data-action]").forEach((el) => { el.hidden = !erlaubt(AKTIONS_RECHTE[el.dataset.action]); });
  rechteAnwenden(main);
  if (typeof kiAktualisieren === "function") kiAktualisieren();
  document.title = `${seitenTitel(route)} – Wiwang Law`;
  liveHervorheben();
  for (const hook of RENDER_HOOKS) {
    try { hook(route); } catch (e) { console.error(e); }
  }
}

// <details> auf der Seite mit einem Schlüssel, der ein Neuzeichnen übersteht:
// Klasse + Zeile, in der er steht (data-live) + laufende Nummer innerhalb dieser Gruppe
function klappAbschnitte(main) {
  const zaehler = new Map();
  return [...main.querySelectorAll("details")].map((d) => {
    const zeile = d.closest("[data-live]");
    const basis = `${d.className}|${zeile ? zeile.dataset.live : ""}`;
    const n = zaehler.get(basis) || 0;
    zaehler.set(basis, n + 1);
    return [`${basis}|${n}`, d];
  });
}

// Titel im Browser-Tab und im Verlauf: in einer Akte bzw. bei einem Mandanten deren Name statt nur „Akten“
function seitenTitel(route) {
  if (route.page === "akten" && route.id) {
    const a = byId("akten", route.id);
    if (a) return [a.number, a.title].filter(Boolean).join(" · ");
  }
  if (route.page === "mandanten" && route.id) {
    const m = byId("mandanten", route.id);
    if (m && m.name) return m.name;
  }
  if (route.page === "team" && route.id && profileOf(route.id)) return personName(route.id);
  const n = NAV.find((x) => x.page === route.page) || NAV[0];
  // Reiter dazu (z. B. „Ränge & Rechte · Team“), damit Verlauf und Tabs unterscheidbar sind
  const r = BEREICH_REITER[n.page] && route.id ? aktiverReiter(n.page, route.id) : null;
  return r && r.id ? `${r.label} · ${n.label}` : n.label;
}

function navAktiv(n, route) {
  return route.page === n.page || (n.page === "uebersicht" && !VIEWS[route.page]);
}

// Tooltip im Menü: Name und Tastenkürzel (G, dann Buchstabe)
const navTitel = (n) => (n.taste ? `${n.label} (G, dann ${n.taste.toUpperCase()})` : n.label);

function renderNav(route) {
  // Zahl am Bereich = nur „neu für dich“ seit dem letzten Besuch des Bereichs (js/stand.js) – verschwindet beim Öffnen.
  // Was auf eine Handlung wartet (Fristen, Anträge, StA …), steht unter „Zu erledigen“ und auf „Heute“.
  const badges = typeof neuZahlen === "function" ? neuZahlen(route) : {};
  const badge = (n) => (badges[n.page]
    ? html`<span class="nav-badge neu" title="${neuTitel(badges[n.page])}" aria-label="${badges[n.page]} neu">${badges[n.page]}</span>` : "");
  const sichtbar = NAV.filter((n) => erlaubt(SEITEN_RECHTE[n.page]) && VIEWS[n.page] && (!n.zeigen || n.zeigen()));
  const oben = sichtbar.filter((n) => !n.unten);
  const unten = sichtbar.filter((n) => n.unten);
  const gruppen = [...new Set(oben.map((n) => n.gruppe))].map((g) => ({ name: g, items: oben.filter((n) => n.gruppe === g) }));
  const link = (n, kurz = false) => html`<a href="${n.href}" title="${navTitel(n)}" class="nav-item ${navAktiv(n, route) ? "active" : ""}"${navAktiv(n, route) ? html` aria-current="page"` : ""}>
      ${navIcon(n.page)}<span class="nav-label">${kurz && n.kurz ? n.kurz : n.label}</span>${badge(n)}</a>`;

  // Lackschiene (Desktop & Tablet): Marke, Bereiche nach Gruppen; unten Einstellungen und Charakter (Ich-Menü)
  $("nav").innerHTML = String(html`
    <a class="schiene-marke" href="#/" title="${state.settings.kanzlei || "Wiwang Law"} – Heute" aria-label="${state.settings.kanzlei || "Wiwang Law"} – zu Heute"><img src="assets/icon.png?v=104" alt="" width="46" height="46"></a>
    <div class="sb-gruppen">
      ${gruppen.map((g) => html`
      <div class="nav-group" role="group" aria-label="${g.name}">
        <span class="nav-titel">${g.name}</span>
        ${g.items.map((n) => link(n, true))}
      </div>`)}
    </div>
    <div class="sb-fuss">
      ${unten.map((n) => link(n, true))}
      <div class="sb-kopf">${charakterSwitcher()}</div>
    </div>`);

  // Handy: die wichtigsten Bereiche unten, in der Mitte „Neu“, alles andere im „Mehr“-Menü
  // (immer da: dort stehen auch Charakter, Einstellungen und Abmelden)
  const direkt = [...TABBAR.map((p) => oben.find((n) => n.page === p)).filter(Boolean),
    ...oben.filter((n) => !TABBAR.includes(n.page))].slice(0, TABBAR_PLAETZE);
  const rest = sichtbar.filter((n) => !direkt.includes(n));
  const restAktiv = rest.some((n) => navAktiv(n, route)) || document.body.classList.contains("nav-sheet-offen");
  const restBadges = rest.reduce((t, n) => t + (badges[n.page] || 0), 0);
  const neu = schnellNeuPunkte().length
    ? html`<button type="button" class="nav-item neu-knopf" data-action="schnell-neu" aria-haspopup="dialog" title="Neu anlegen">
        <span class="neu-kreis">${navIcon("plus")}</span><span class="nav-label">Neu</span></button>` : "";
  const links = direkt.map((n) => link(n, true));
  $("tabbar").innerHTML = String(html`${links.slice(0, 2)}${neu}${links.slice(2)}
    ${html`<button type="button" class="nav-item ${restAktiv ? "active" : ""}" data-action="nav-sheet" aria-haspopup="dialog" aria-expanded="${document.body.classList.contains("nav-sheet-offen")}">
      ${navIcon("mehr")}<span class="nav-label">Mehr</span>${restBadges ? html`<span class="nav-badge neu" title="${neuTitel(restBadges)}" aria-label="${restBadges} neu">${restBadges}</span>` : ""}</button>`}`);

  // Bottom Sheet „Mehr“ (nur Handy): Charakter, übrige Bereiche nach Gruppen, dann Konto & Darstellung
  const kachel = (n) => html`<a href="${n.href}" class="nav-kachel ${navAktiv(n, route) ? "active" : ""}">
        ${navIcon(n.page)}<span class="nav-label">${n.label}</span>${badge(n)}</a>`;
  const restGruppen = gruppen.map((g) => ({ ...g, items: g.items.filter((n) => rest.includes(n)) })).filter((g) => g.items.length);
  $("nav-sheet-inhalt").innerHTML = String(html`
    <div class="sheet-charakter">${charakterSwitcher({ imSheet: true })}</div>
    ${restGruppen.map((g) => html`
      <h3 class="nav-sheet-titel">${g.name}</h3>
      <div class="nav-kacheln">${g.items.map(kachel)}</div>`)}
    <h3 class="nav-sheet-titel">Konto & Darstellung</h3>
    <div class="sheet-liste">
      <a class="sheet-zeile" href="#/einstellungen">${navIcon("einstellungen")}<span>Einstellungen</span></a>
      <button type="button" class="sheet-zeile" data-action="nav-profil">${navIcon("profil")}<span>Mein Profil</span></button>
      <button type="button" class="sheet-zeile" data-action="theme-umschalten">${themeIcon()}<span class="theme-label">Design umschalten</span></button>
      ${typeof kawaiiZeile === "function" ? kawaiiZeile("sheet-zeile") : ""}
      <a class="sheet-zeile" href="leitfaden/straftat.html?v=104">${navIcon("leitfaden")}<span>Leitfaden „Abhandlung einer Straftat“</span></a>
      <button type="button" class="sheet-zeile danger" data-action="logout">${navIcon("abmelden")}<span>Abmelden</span></button>
    </div>`);

  kopfKontext(route);
}

// ---------- Handy: „Neu“-Knopf in der Mitte der unteren Leiste ----------
function schnellNeuPunkte() {
  return [
    { action: "akte-neu", titel: "Neue Akte", sub: "Leere Akte mit Aktenzeichen", icon: "akten" },
    { action: "akte-aus-material", titel: "Akte aus Material", sub: "Ticket oder Polizeiakte einfügen – Nigel baut die Akte", icon: "nigel", zusatz: "ki_assistent" },
    { action: "termin-neu", titel: "Termin", sub: "Verhandlung, Frist, Gespräch …", icon: "kalender" },
    { action: "aufgabe-neu", titel: "Aufgabe", sub: "Für dich oder jemanden im Team", icon: "dokument", recht: "termine_schreiben" },
    { action: "mandant-neu", titel: "Mandant", sub: "In die Mandantenkartei", icon: "mandanten" },
    { action: "rechnung-neu", titel: "Rechnung", sub: "Im Briefkopf der Kanzlei", icon: "rechnung" },
  ].filter((p) => ACTIONS[p.action] && erlaubt(p.recht || AKTIONS_RECHTE[p.action]) && (!p.zusatz || erlaubt(p.zusatz)));
}
ACTIONS["schnell-neu"] = () => {
  const punkte = schnellNeuPunkte();
  const dlg = openDialog({
    title: "Neu anlegen",
    body: html`<div class="schnell-neu">${punkte.map((p) => html`
      <button type="button" class="schnell-neu-punkt" data-neu="${p.action}">${navIcon(p.icon)}
        <span><strong>${p.titel}</strong><small>${p.sub}</small></span></button>`)}</div>`,
  });
  dlg.querySelectorAll("[data-neu]").forEach((b) => b.addEventListener("click", () => {
    dlg.close();
    ACTIONS[b.dataset.neu]({});
  }));
};
ACTIONS["aufgabe-neu"] = (d = {}) => openForm({
  title: "Neue Aufgabe",
  fields: aufgabeFields().filter((f) => f.name !== "erledigt"),
  values: { zustaendig: state.me.id, ...(d.akte ? { akte_id: d.akte } : {}) },
  submitLabel: "Aufgabe anlegen",
  onSubmit: async (v) => { await insertRow("aufgaben", v); toast("Aufgabe angelegt"); },
});
// ---------- Handy: Kachelmenü „Mehr“ ----------
function navSheet(offen) {
  const sheet = $("nav-sheet");
  if (offen === undefined) offen = sheet.hidden;
  sheet.hidden = !offen;
  document.body.classList.toggle("nav-sheet-offen", offen);
  // „Mehr“-Knopf markieren (Aktensystem bzw. Mandantenportal)
  if (document.body.dataset.portal === "sta") { if (typeof stapNavRender === "function") stapNavRender(); }
  else if (document.body.classList.contains("im-portal")) { if (typeof portalNavRender === "function") portalNavRender(); }
  else if (state.loaded) renderNav(parseRoute());
  if (offen) { const erstes = sheet.querySelector(".nav-kachel"); if (erstes) erstes.focus({ preventScroll: true }); }
}
Object.assign(ACTIONS, {
  "nav-sheet": () => navSheet(),
  "nav-sheet-zu": () => navSheet(false),
  "nav-profil": () => { navSheet(false); ACTIONS["profil-bearbeiten"]({}); },
});
// Link im Menü angetippt (auch die aktuelle Seite) → Menü schließen
$("nav-sheet").addEventListener("click", (e) => { if (e.target.closest("a[href], .nav-kachel")) navSheet(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("nav-sheet").hidden) navSheet(false); });
// Wird das Fenster breiter (iPad drehen), gibt es kein „Mehr“ mehr
window.matchMedia("(min-width: 768px)").addEventListener("change", (m) => { if (m.matches) navSheet(false); });

// Reiter (Akte, Buchhaltung, Personal) werden neu gezeichnet – aktiven Reiter sichtbar halten
function aktivInsBild(leiste) {
  const aktiv = leiste.querySelector("a.active");
  if (!aktiv || leiste.scrollWidth <= leiste.clientWidth) return;
  const start = aktiv.offsetLeft - leiste.firstElementChild.offsetLeft;
  if (start < leiste.scrollLeft + 32 || start + aktiv.offsetWidth > leiste.scrollLeft + leiste.clientWidth - 32) {
    leiste.scrollLeft = start - (leiste.clientWidth - aktiv.offsetWidth) / 2; // mittig
  }
}

// ---------- Bildschirme ----------
// Portal: variant "mandant" (Mandantenportal) oder "sta" (Portal der Staatsanwaltschaft)
function showScreen(name, variant = "mandant") {
  for (const s of ["setup", "login", "loading", "update", "konto"]) $(`${s}-screen`).hidden = s !== name;
  const inApp = name === "app";
  const imPortal = name === "portal";
  $("main").hidden = !inApp;
  $("nav").hidden = !inApp;
  $("tabbar").hidden = !inApp && !imPortal; // Handy: untere Leiste auch im Mandantenportal
  navSheet(false);
  $("topbar-actions").hidden = !inApp;
  $("cmd-btn").hidden = !inApp;
  $("kopf-kontext").hidden = !inApp;
  $("portal").hidden = !imPortal;
  $("portal-nav").hidden = !imPortal;
  $("portal-actions").hidden = !imPortal;
  const skip = document.querySelector(".skip-link");
  if (skip) skip.setAttribute("href", imPortal ? "#portal" : "#main");
  document.body.classList.toggle("auf-buehne", name === "login" || name === "konto");
  if (typeof themeFarbeSetzen === "function") themeFarbeSetzen();
  document.body.classList.toggle("in-app", inApp);
  document.body.classList.toggle("im-portal", imPortal);
  if (imPortal) document.body.setAttribute("data-portal", variant); else document.body.removeAttribute("data-portal");
  const sta = imPortal && variant === "sta";
  $("portal-nav").setAttribute("aria-label", sta ? "Portal der Staatsanwaltschaft" : "Mandantenportal");
  $("brand-sub").textContent = sta ? "Portal der Staatsanwaltschaft" : imPortal ? "Mandantenportal" : "Aktensystem";
  // StA: gemeinsamer Zugang ohne Charaktere – kein „Meine Daten“, Absender ist immer „Staatsanwaltschaft“
  document.querySelectorAll("#portal-actions .portal-wechseln, #portal-name").forEach((el) => { el.hidden = sta; });
}

// ---------- Anmeldung ----------
// Reiter der Anmelde-Mappe: Kanzlei (Discord oder E-Mail) · Mandant (Discord) · Staatsanwaltschaft (E-Mail)
const LOGIN_REITER_KEY = "wiwang-login-reiter";
function loginReiter(reiter, { fokus = false } = {}) {
  if (!["kanzlei", "mandant", "sta"].includes(reiter)) reiter = "kanzlei";
  const form = $("login-form");
  form.dataset.reiter = reiter;
  form.querySelectorAll(".mappe-reiter [role=tab]").forEach((b) => {
    const an = b.dataset.reiter === reiter;
    b.setAttribute("aria-selected", an ? "true" : "false");
    b.tabIndex = an ? 0 : -1;
    if (an && fokus) b.focus();
  });
  form.querySelector('input[name="email"]').placeholder = reiter === "sta" ? "staatsanwaltschaft@…" : "";
  $("login-error").hidden = true;
  try { localStorage.setItem(LOGIN_REITER_KEY, reiter); } catch {}
}
ACTIONS["login-reiter"] = (d) => loginReiter(d.reiter);
// Pfeiltasten wechseln zwischen den Reitern (Tab-Muster)
$("login-form").querySelector(".mappe-reiter").addEventListener("keydown", (e) => {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
  const liste = ["kanzlei", "mandant", "sta"];
  const i = liste.indexOf($("login-form").dataset.reiter);
  const n = e.key === "Home" ? 0 : e.key === "End" ? 2 : (i + (e.key === "ArrowRight" ? 1 : 2)) % 3;
  e.preventDefault();
  loginReiter(liste[n], { fokus: true });
});
try { loginReiter(localStorage.getItem(LOGIN_REITER_KEY) || "kanzlei"); } catch { loginReiter("kanzlei"); }

$("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const { email, password } = Object.fromEntries(new FormData(e.target));
  const errorEl = $("login-error");
  const button = e.target.querySelector('button[type="submit"]');
  errorEl.hidden = true;
  button.disabled = true;
  try {
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) {
      errorEl.textContent = /fetch|network/i.test(error.message) ? "Keine Verbindung zur Datenbank."
        : /banned/i.test(error.message) ? "Dieser Zugang ist gesperrt. Bitte wende dich an die Kanzlei."
        : "Anmeldung fehlgeschlagen. E-Mail oder Passwort falsch?";
      errorEl.hidden = false;
    }
  } catch (err) {
    console.error(err);
    errorEl.textContent = "Keine Verbindung zur Datenbank.";
    errorEl.hidden = false;
  } finally {
    button.disabled = false;
  }
});

let sessionLauf = 0;
async function onSession(session) {
  // Beim Charakter-Wechsel lädt die Seite gleich neu – Zwischenstände ignorieren
  if (ui.charakterWechsel) return;
  const lauf = ++sessionLauf;
  if (!session) {
    stopLive();
    if (typeof portalStoppen === "function") portalStoppen();
    if (typeof portal !== "undefined") { portal.aktiv = false; portal.daten = null; portal.hinweise = []; portal.entwurf = {}; }
    if (typeof staStoppen === "function") staStoppen();
    if (typeof erledigenSchliessen === "function") erledigenSchliessen();
    if (typeof saalNigelAbbrechen === "function") saalNigelAbbrechen();
    if (typeof resetDataState === "function") resetDataState();
    state.session = null;
    state.me = null;
    state.loaded = false;
    state.isAdmin = false;
    state.konto = null;
    ui.adminUsers = null;
    ui.portalZugaenge = null;
    ui.staZugaenge = null;
    ui.konten = null;
    ui.historie = {};
    ui.drafts = {};
    ui.kontoFrisch = false;
    if (ui.assistent) {
      if (ui.assistent.abbruch) { try { ui.assistent.abbruch.abort(); } catch {} ui.assistent.abbruch = null; }
      ui.assistent.verlauf = [];
      ui.assistent.laedt = false;
    }
    if (ui.nigel) {
      for (const l of Object.values(ui.nigel.laeuft || {})) { try { l.abbruch && l.abbruch.abort(); } catch {} }
      ui.nigel.laeuft = {};
      ui.nigel.userId = null;
      ui.nigel.profil = {};
      document.body.classList.remove("nigel-crazy");
    }
    closeDialogs();
    showScreen("login");
    return;
  }
  state.session = session;
  state.me = { id: session.user.id, email: session.user.email || "" };
  showScreen("loading");
  $("loading-text").textContent = "Anmeldung wird geprüft …";

  // Discord-Person (ohne aktiven Charakter)? Dann Registrierung bzw. Charakter-Auswahl.
  let konto;
  try {
    konto = await kontoPruefen(session);
  } catch (e) {
    if (lauf !== sessionLauf) return;
    console.error(e);
    $("loading-text").textContent = "Die Anmeldung konnte nicht geprüft werden: " + errorText(e);
    return;
  }
  if (lauf !== sessionLauf) return;
  state.konto = konto;
  // Mandanten-Charakter: nur das Mandantenportal
  if (konto && konto.art === "mandant") {
    portalStarten();
    return;
  }
  // Zugang der Staatsanwaltschaft: nur das Portal der StA
  if (konto && konto.art === "sta") {
    staPortalStarten(konto);
    return;
  }
  if (konto && ["person", "neu", "unbekannt"].includes(konto.art)) {
    if (konto.art === "person" && await automatischWechseln(konto)) return;
    if (lauf !== sessionLauf) return;
    kontoBildschirm();
    return;
  }

  $("loading-text").textContent = "Akten werden geladen …";
  try {
    // Daten und Admin-Status gleichzeitig abfragen (spart eine Runde zur Datenbank)
    const [, { data: admin, error: adminErr }] = await Promise.all([loadAll(), db.rpc("is_admin")]);
    if (lauf !== sessionLauf) return;
    if (adminErr) throw adminErr;
    state.isAdmin = admin === true;
  } catch (e) {
    if (lauf !== sessionLauf) return;
    console.error(e);
    if (isMissingSchema(e)) {
      showScreen("update");
    } else {
      $("loading-text").textContent = "Die Daten konnten nicht geladen werden: " + errorText(e);
    }
    return;
  }
  state.rechteSig = RECHTE.map((r) => (darf(r.key) ? 1 : 0)).join("");
  // Profile legt nur noch die Datenbank an (Mitglied einstellen bzw. Charakter freigeben)
  if (!profileOf(state.me.id) && !state.isAdmin) {
    state.loaded = false;
    state.konto = { art: "unbekannt" };
    kontoBildschirm();
    return;
  }
  startLive();
  showScreen("app");
  render();
  if (typeof zugaengeLaden === "function") zugaengeLaden();
}

// ---------- Globale Aktionen ----------
Object.assign(ACTIONS, {
  logout: () => db.auth.signOut(),
  reload: () => location.reload(),
});

// ---------- Ereignisse an die Aktionen verteilen ----------
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el || el.disabled) return;
  // Links innerhalb einer anklickbaren Zeile funktionieren ganz normal
  const link = e.target.closest("a[href]");
  if (link && link !== el && el.contains(link)) return;
  const fn = ACTIONS[el.dataset.action];
  if (fn && !erlaubt(AKTIONS_RECHTE[el.dataset.action])) { e.preventDefault(); return keinRecht(); }
  if (!fn) return;
  e.preventDefault();
  fn(el.dataset, el, e);
});

document.addEventListener("change", (e) => {
  const el = e.target.closest("[data-change]");
  if (!el || !CHANGES[el.dataset.change]) return;
  if (!erlaubt(AENDERUNGS_RECHTE[el.dataset.change])) return keinRecht();
  CHANGES[el.dataset.change](el, e);
});

document.addEventListener("input", (e) => {
  const el = e.target.closest("[data-input]");
  if (el && INPUTS[el.dataset.input]) INPUTS[el.dataset.input](el, e);
});

document.addEventListener("submit", (e) => {
  const form = e.target.closest("form[data-submit]");
  if (!form) return;
  e.preventDefault();
  if (!erlaubt(FORMULAR_RECHTE[form.dataset.submit])) return keinRecht();
  if (SUBMITS[form.dataset.submit]) SUBMITS[form.dataset.submit](form, e);
});

// ---------- Tastenkürzel ----------
document.addEventListener("keydown", (e) => {
  if (!state.loaded || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest("input, textarea, select, [contenteditable]") || document.querySelector("dialog[open]")) return;
  if (e.key === "/") {
    // Suchfeld der Seite (Akten, Mandanten, Gesetze …) – gibt es keins, die Such- & Befehlsleiste
    e.preventDefault();
    const search = document.querySelector("#main [data-search]");
    if (search && search.offsetParent !== null) { search.focus(); search.select(); }
    else if (typeof cmdOeffnen === "function") cmdOeffnen();
  } else if (e.key === "n" || e.key === "N") {
    e.preventDefault();
    if (erlaubt(AKTIONS_RECHTE["akte-neu"])) ACTIONS["akte-neu"]({});
  } else if (e.key === "?") {
    // Übersicht aller Tastenkürzel (js/shell.js)
    e.preventDefault();
    if (typeof tastenkuerzelZeigen === "function") tastenkuerzelZeigen();
  }
});

// Nach dem Drucken den Druckbereich leeren
window.addEventListener("afterprint", () => { $("print-area").innerHTML = ""; });

// ---------- Start ----------
function start() {
  const config = window.WIWANG_CONFIG || {};
  if (!config.supabaseUrl || !config.supabaseKey || !window.supabase) {
    showScreen("setup");
    return;
  }
  // PKCE: Discord leitet mit ?code=… zurück (stört die #/-Adressen nicht)
  db = window.supabase.createClient(config.supabaseUrl, config.supabaseKey, { auth: { flowType: "pkce" } });
  anmeldeFehlerAusAdresse();
  let currentUserId;
  db.auth.onAuthStateChange((event, session) => {
    const userId = (session && session.user && session.user.id) || null;
    if (userId === currentUserId) {
      if (session) state.session = session;
      return; // nichts Neues (z. B. Token erneuert)
    }
    currentUserId = userId;
    // Supabase empfiehlt, hier keine Abfragen direkt zu starten
    setTimeout(() => onSession(session), 0);
  });
}

document.addEventListener("DOMContentLoaded", start);
