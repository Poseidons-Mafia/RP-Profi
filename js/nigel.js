// =============================================================
//  Wiwang Law – Nigels Arbeitsbereich (#/nigel, #/nigel/<chat>)
//
//  Für komplexe juristische Arbeit mit Nigel. Das iFruit-Handy bleibt
//  das schnelle Nachschlage-Werkzeug; hier ist Platz für alles andere:
//    links   – gespeicherte Chats (Suche, angeheftet, nach Datum)
//    Mitte   – Chat mit Arbeitsmodus (Rechtsfrage, Gutachten, Schriftsatz,
//              Fallanalyse, Organisatorisch), Live-Arbeitsschritten und Aktionen je Antwort
//              (im Modus „Organisatorisch“ erledigt Nigel selbst Akteneinträge,
//              Termine, Aufgaben, Pinnwand-Beiträge und Discord-Nachrichten)
//    rechts  – Arbeitsfläche: Kontext (mehrere Akten, angeheftete
//              Paragraphen, Notizen), Entwurf (bearbeiten, von Nigel
//              überarbeiten lassen, drucken), Quellen, Vorlagen, Einstellungen
//  Die Seite ist "dauerhaft" (siehe render() in app.js): Sie wird beim
//  Betreten einmal aufgebaut und danach nur in Teilen erneuert, damit
//  Eingaben, Entwurf und Scrollpositionen erhalten bleiben.
//  Daten: ki_chats, ki_nachrichten, ki_profil, ki_vorlagen (Update 9).
// =============================================================

const NW_MODI = [
  { key: "frage", label: "Rechtsfrage", text: "Schnelle, präzise Antwort mit Paragraphen – wie auf dem Handy." },
  { key: "gutachten", label: "Gutachten", text: "Tatbestände im Gutachtenstil prüfen, mit Strafrahmen und Ergebnis." },
  { key: "schriftsatz", label: "Schriftsatz", text: "Anträge, Stellungnahmen, Schreiben – landen direkt im Entwurf." },
  { key: "strategie", label: "Fallanalyse", text: "Stärken, Risiken, Beweislage, Strategie und nächste Schritte." },
  { key: "orga", label: "Organisatorisch", text: "Nigel erledigt Büroarbeit: in Akten notieren, Termine und Aufgaben anlegen, Pinnwand, Discord-Nachrichten." },
];
const NW_MODUS_NAME = { frage: "Rechtsfrage", gutachten: "Gutachten", schriftsatz: "Schriftsatz", strategie: "Fallanalyse", ueberarbeiten: "Überarbeitung", orga: "Organisatorisch" };
const NW_MAX = { frage: 4000, gutachten: 14000, schriftsatz: 14000, strategie: 30000, ueberarbeiten: 16000, orga: 3000 };
// Modi, die die Kanzlei an- und abschalten kann („orga“ hat einen eigenen Schalter, damit er auch bei gespeicherten Vorgaben an ist)
const NW_MODI_SCHALTBAR = ["gutachten", "schriftsatz", "strategie"];

const NW_STANDARD = { laenge: "normal", gruendlichkeit: "", wortlaut: true, modus: "frage", senden: "enter", perspektive: "verteidigung" };

const NW_VORLAGEN_STANDARD = [
  { titel: "Rechtslage der Akte", modus: "frage", akte: true, text: "Wie ist die Rechtslage in dieser Akte? Welche Paragraphen sind einschlägig, und welche rechtlichen Einwände gibt es?" },
  { titel: "Alle Vorwürfe prüfen", modus: "gutachten", akte: true, text: "Prüfe alle Tatvorwürfe dieser Akte im Gutachtenstil am Wortlaut der Paragraphen und berechne den drohenden Strafrahmen." },
  { titel: "Verteidigungsstrategie", modus: "strategie", akte: true, text: "Entwickle eine Verteidigungsstrategie für diese Akte." },
  { titel: "Antrag auf Haftprüfung", modus: "schriftsatz", akte: true, text: "Entwirf einen Antrag auf Haftprüfung für den Mandanten dieser Akte." },
  { titel: "Einstellung beantragen", modus: "schriftsatz", akte: true, text: "Entwirf einen Antrag auf Einstellung des Verfahrens mit rechtlicher Begründung." },
  { titel: "Vernehmung vorbereiten", modus: "strategie", akte: true, text: "Bereite den Mandanten auf seine Vernehmung vor: Rechte, Risiken, was er sagen sollte und was besser nicht." },
  { titel: "Paragraphen zum Sachverhalt", modus: "frage", text: "Welche Paragraphen passen auf folgenden Sachverhalt?\n" },
  { titel: "Paragraph erklären", modus: "frage", text: "Erkläre mir " },
  { titel: "Jemandem Bescheid geben", modus: "orga", text: "Gib bitte [Name] auf Discord Bescheid, dass " },
  { titel: "Termin eintragen", modus: "orga", text: "Trag mir bitte einen Termin ein: " },
  { titel: "In der Akte notieren", modus: "orga", akte: true, text: "Notiere bitte in dieser Akte: " },
  { titel: "Was steht an?", modus: "orga", text: "Was steht diese Woche bei mir an?" },
  { titel: "An die Pinnwand", modus: "orga", text: "Häng bitte an die Pinnwand: " },
];

const NW_UEBERARBEITEN = ["Formeller formulieren", "Kürzen und straffen", "Rechtliche Begründung stärken", "Platzhalter aus der Akte füllen", "Rechtschreibung und Stil prüfen"];

const NW_ICON = {
  neu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6l-1 6 4 4H6l4-4zM12 14v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  stift: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  laden: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  muell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  panel: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M14 4v16" stroke="currentColor" stroke-width="1.8"/></svg>',
  liste: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  zurueck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  zu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  nochmal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  entwurf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  aufgabe: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m8 12 3 3 5-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  stopp: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
  mehr: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg>',
  pfeil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  zahnrad: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.6-2-3.4-2.4 1a7.7 7.7 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.5A7.7 7.7 0 0 0 7 6.5l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 3l-2 1.6 2 3.4 2.4-1a7.7 7.7 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.7 7.7 0 0 0 2.6-1.5l2.4 1 2-3.4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
};

// Breiten (müssen zu den @media-Regeln für .nw in style.css und css/05-views.css passen):
// bis 900 px eine Spalte (Chats, Chat oder Arbeitsfläche), bis 1279 px Chat-Liste und
// Arbeitsfläche als Schublade über dem Chat, ab 1280 px alles nebeneinander.
const NW_HANDY = 900;
const NW_BREIT = 1280;
const nwHandy = () => window.innerWidth <= NW_HANDY;
const nwSchublade = () => window.innerWidth > NW_HANDY && window.innerWidth < NW_BREIT;
const nwTouch = () => window.matchMedia("(pointer: coarse)").matches;

ui.nigel = {
  userId: null, geladen: false, laedt: false, fehlt: false, fehler: "",
  chats: [], nachrichten: {}, laedtNachrichten: {},
  neu: null, angezeigt: undefined,
  q: "", paraQ: "", tab: "kontext", ansicht: "chat", panel: window.innerWidth >= NW_BREIT,
  entwurfAnsicht: "bearbeiten", entwurfVorher: {}, mitEntwurf: {}, gdoc: {},
  laeuft: {}, profil: { ...NW_STANDARD }, vorlagen: [], nutzungAlle: null,
};
// Crazy-Modus: Nigels Bild überall auf der Website tauschen (siehe body.nigel-crazy in style.css)
function nigelCrazyAnwenden() {
  document.body.classList.toggle("nigel-crazy", ui.nigel.profil.crazy === true);
}
const nwFormat = new Map();   // formatiertes Markdown je Nachricht
const nwGesetzt = new WeakMap();

const nwEl = (name) => document.querySelector(`#main [data-nw="${name}"]`);
const nwFeld = (id) => document.getElementById(id);

// Nur geänderte Bereiche neu schreiben
function nwSetzen(el, inhalt) {
  if (!el) return false;
  const h = String(inhalt);
  if (nwGesetzt.get(el) === h) return false;
  el.innerHTML = h;
  nwGesetzt.set(el, h);
  return true;
}

// ---------- Kanzlei-Vorgaben (Personal → Kanzlei & Daten bzw. hier unter Einstellungen) ----------
function nwVorgaben() {
  const v = (state.settings && state.settings.nigel) || {};
  const alle = NW_MODI_SCHALTBAR;
  return {
    anweisungen: typeof v.anweisungen === "string" ? v.anweisungen : "",
    modi: [...(Array.isArray(v.modi) ? alle.filter((m) => v.modi.includes(m)) : alle), ...(v.orga !== false ? ["orga"] : [])],
    discord: v.discord !== false,
    discord_kanal: (typeof v.discord_kanal === "string" && v.discord_kanal.trim()) || "kanzlei-chat",
    reasoning_max: ["low", "medium", "high"].includes(v.reasoning_max) ? v.reasoning_max : "high",
    akten_werkzeuge: v.akten_werkzeuge !== false,
    kosten_max: Math.max(0, Number(v.kosten_max) || 0),
  };
}
const nwDollar = kiDollar;
// Kosten einer Antwort oben an der Nachricht: Prozent des Monatsbudgets und/oder Dollar (siehe kiAnzeige)
function nwKostenBadge(m) {
  if (m.kosten === null || m.kosten === undefined) return "";
  const budget = ((ui.assistent.info || {}).budget || {}).budget || 0;
  const modus = kiAnzeige("antwort");
  if (modus !== "dollar" && !(budget > 0) && !darf("ki_verwalten")) return "";
  return html`<span class="nw-kosten" title="${modus === "dollar" ? "Kosten dieser Anfrage" : "Verbrauch dieser Anfrage (Anteil am Monatsbudget)"}">${kiBetragText(Number(m.kosten), budget, modus)}</span>`;
}
const nwModusErlaubt = (m) => m === "frage" || nwVorgaben().modi.includes(m === "ueberarbeiten" ? "schriftsatz" : m);
const nwAnrede = () => meineAnrede(); // aus „Mein Profil“ (pro Charakter)

// ---------- Laden ----------
async function nwLaden() {
  const n = ui.nigel;
  if (n.laedt) return;
  n.laedt = true;
  n.fehler = "";
  try {
    const [chats, profil, vorlagen] = await Promise.all([
      db.from("ki_chats").select("*").order("updated_at", { ascending: false }).limit(1000),
      db.from("ki_profil").select("einstellungen").eq("user_id", state.me.id).maybeSingle(),
      db.from("ki_vorlagen").select("*").order("sortierung").order("titel"),
    ]);
    for (const r of [chats, profil, vorlagen]) if (r.error) throw r.error;
    n.chats = chats.data;
    n.profil = { ...NW_STANDARD, ...((profil.data && profil.data.einstellungen) || {}) };
    n.vorlagen = vorlagen.data;
    n.geladen = true;
    nigelCrazyAnwenden();
    n.fehlt = false;
  } catch (e) {
    console.error(e);
    if (isMissingSchema(e)) n.fehlt = true;
    else n.fehler = errorText(e);
  } finally {
    n.laedt = false;
  }
  nwInfoLaden();
  scheduleRender();
}

// Verbrauch und Budget im laufenden Monat (gleiche Anzeige wie auf dem Handy)
async function nwInfoLaden() {
  try {
    const { data, error } = await db.rpc("ki_budget_status");
    if (error) return;
    ui.assistent.info = { ...(ui.assistent.info || {}), budget: kiBudgetStand(data) };
    scheduleRender();
  } catch (e) {
    console.warn(e);
  }
}

async function nwNachrichtenLaden(chatId) {
  const n = ui.nigel;
  if (n.nachrichten[chatId] || n.laedtNachrichten[chatId]) return;
  n.laedtNachrichten[chatId] = true;
  const { data, error } = await db.from("ki_nachrichten").select("*").eq("chat_id", chatId).order("created_at").limit(2000);
  n.laedtNachrichten[chatId] = false;
  if (error) { toast(errorText(error), "error"); return; }
  n.nachrichten[chatId] = data;
  scheduleRender();
}

// ---------- Chats ----------
function nwNeuerChat(werte = {}) {
  return { id: null, titel: "Neue Aufgabe", modus: nwModusErlaubt(ui.nigel.profil.modus) ? ui.nigel.profil.modus : "frage", akte_ids: [], paragraph_ids: [], notiz: "", entwurf: "", angeheftet: false, ...werte };
}

function nwAktiverChat(route = parseRoute()) {
  const n = ui.nigel;
  if (!route.id) return n.neu || (n.neu = nwNeuerChat());
  return n.chats.find((c) => c.id === route.id) || null;
}

const nwSchluessel = (chat) => (chat && chat.id) || "neu";
const nwVerlauf = (chat) => (chat && chat.id ? ui.nigel.nachrichten[chat.id] || [] : []);

function nwChatTitel(text) {
  const t = String(text || "").replace(/[#*>`_]/g, "").replace(/\s+/g, " ").trim();
  return truncate(t || "Neue Aufgabe", 70);
}

// Chat speichern; ein neuer (noch ungespeicherter) Chat wird dabei angelegt
const nwAnlegen = new WeakMap(); // laufendes Anlegen je neuem Chat (verhindert doppelte Chats)
async function nwSpeichern(chat, felder = {}) {
  Object.assign(chat, felder);
  // Wird der Chat gerade angelegt (z. B. Notiz speichert, während die erste Frage rausgeht)?
  // Dann darauf warten und danach nur ändern – sonst entstünden zwei Chats.
  if (!chat.id && nwAnlegen.has(chat)) {
    await nwAnlegen.get(chat);
    Object.assign(chat, felder);
  }
  if (chat.id) {
    const { data, error } = await db.from("ki_chats").update(felder).eq("id", chat.id).select().single();
    if (error) throw error;
    Object.assign(chat, { updated_at: data.updated_at });
    return chat;
  }
  // Promise.resolve: Eine Supabase-Abfrage wird bei jedem „await“ neu abgeschickt – als echtes
  // Promise läuft sie genau einmal, auch wenn mehrere Aufrufe darauf warten.
  const anlegen = Promise.resolve(db.from("ki_chats").insert({
    titel: chat.titel, modus: chat.modus, akte_ids: chat.akte_ids, paragraph_ids: chat.paragraph_ids,
    notiz: chat.notiz, entwurf: chat.entwurf, angeheftet: chat.angeheftet,
  }).select().single());
  nwAnlegen.set(chat, anlegen);
  let ergebnis;
  try { ergebnis = await anlegen; } finally { nwAnlegen.delete(chat); }
  const { data, error } = ergebnis;
  if (error) throw error;
  // Nur die Kennung übernehmen: Was inzwischen getippt wurde (Notiz, Entwurf), bleibt erhalten
  Object.assign(chat, { id: data.id, user_id: data.user_id, created_at: data.created_at, updated_at: data.updated_at });
  ui.nigel.chats.unshift(chat);
  ui.nigel.nachrichten[chat.id] = ui.nigel.nachrichten[chat.id] || [];
  if (ui.nigel.neu === chat) ui.nigel.neu = null;
  for (const merker of [ui.nigel.mitEntwurf, ui.nigel.entwurfVorher]) {
    if (merker.neu !== undefined) { merker[chat.id] = merker.neu; delete merker.neu; }
  }
  // Adresse ohne Seitenwechsel anpassen (kein hashchange → nichts wird neu aufgebaut)
  if (parseRoute().page === "nigel" && !parseRoute().id) {
    history.replaceState(null, "", "#/nigel/" + chat.id);
    ui.nigel.angezeigt = chat.id;
  }
  return chat;
}

async function nwSpeichernLeise(chat, felder) {
  try { await nwSpeichern(chat, felder); } catch (e) { console.error(e); toast(errorText(e), "error"); }
  scheduleRender();
}

// Entwurf und Notizen beim Tippen verzögert speichern (Timer je Chat-Objekt, nicht String-Key)
const nwTimer = new WeakMap();
function nwTimerLoeschen(chat) {
  const map = nwTimer.get(chat);
  if (!map) return;
  for (const t of Object.values(map)) clearTimeout(t);
  nwTimer.delete(chat);
}
function nwSpaeter(chat, feld, wert) {
  chat[feld] = wert;
  let map = nwTimer.get(chat);
  if (!map) { map = {}; nwTimer.set(chat, map); }
  clearTimeout(map[feld]);
  map[feld] = setTimeout(() => {
    delete map[feld];
    if (chat._geloescht) return;
    const aktuell = chat[feld];
    if (!chat.id && !String(aktuell || "").trim()) return;
    nwSpeichernLeise(chat, { [feld]: aktuell });
  }, 900);
}

// =============================================================
//  Anfrage an Nigel (Stream: Arbeitsschritte live, dann die Antwort)
// =============================================================
async function nwSenden(text, { modus } = {}) {
  const chat = nwAktiverChat();
  text = String(text || "").trim();
  if (!chat || !text) return;
  if (ui.nigel.laeuft[nwSchluessel(chat)]) return toast("Nigel arbeitet in diesem Chat noch.", "error");
  modus = modus || chat.modus || "frage";
  if (!nwModusErlaubt(modus)) return toast(`Der Modus „${NW_MODUS_NAME[modus]}“ ist in der Kanzlei nicht freigegeben.`, "error");

  const feld = nwFeld("nw-text");
  if (feld && feld.value.trim() === text) { feld.value = ""; nwTextHoehe(); }
  try {
    if (!chat.id) await nwSpeichern(chat, { titel: nwChatTitel(text) });
    else if (chat.titel === "Neue Aufgabe") nwSpeichernLeise(chat, { titel: nwChatTitel(text) });
    const { data, error } = await db.from("ki_nachrichten").insert({ chat_id: chat.id, rolle: "nutzer", text, modus }).select().single();
    if (error) throw error;
    (ui.nigel.nachrichten[chat.id] = ui.nigel.nachrichten[chat.id] || []).push(data);
  } catch (e) {
    console.error(e);
    toast(errorText(e), "error");
    if (feld && !feld.value) { feld.value = text; nwTextHoehe(); }
    return;
  }
  nwAnfrage(chat, modus, text);
}

async function nwAnfrage(chat, modus, frageText) {
  const n = ui.nigel;
  const lauf = { schritte: [], aktionen: [], start: Date.now(), runde: 0, schreibt: false, modus, abbruch: new AbortController() };
  n.laeuft[chat.id] = lauf;
  nwAmEnde = true;
  scheduleRender();

  const verlauf = n.nachrichten[chat.id] || [];
  const mitEntwurf = modus === "ueberarbeiten" || nwMitEntwurf(chat);
  const body = {
    stream: true, modus,
    nachrichten: verlauf.map((m) => ({ rolle: m.rolle, text: m.text })),
    akte_ids: chat.akte_ids.filter((id) => byId("akten", id)),
    paragraph_ids: chat.paragraph_ids,
    notiz: chat.notiz || "",
    entwurf: mitEntwurf ? chat.entwurf || "" : "",
    entwurf_mitsenden: mitEntwurf,
    zeitzone: (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return ""; } })(),
  };

  let ergebnis = null;
  try {
    ergebnis = await nwStream(body, lauf);
    const zeile = {
      chat_id: chat.id, rolle: "ki", text: ergebnis.antwort, modus,
      quellen: { paragraphen: ergebnis.nachgeschlagen || [], akten: ergebnis.akten || [], ...(ergebnis.modell ? { modell: ergebnis.modell } : {}), ...(ergebnis.aktionen && ergebnis.aktionen.length ? { aktionen: ergebnis.aktionen } : {}) },
      schritte: ergebnis.schritte || [], vorschlag: !!ergebnis.vorschlag, gekuerzt: !!ergebnis.gekuerzt,
    };
    let { data, error } = await db.from("ki_nachrichten").insert({ ...zeile, kosten: ergebnis.kosten ?? null }).select().single();
    if (error && isMissingSchema(error)) ({ data, error } = await db.from("ki_nachrichten").insert(zeile).select().single()); // ohne Update 10
    if (error) throw error;
    (n.nachrichten[chat.id] = n.nachrichten[chat.id] || []).push(data);
    nwSpeichernLeise(chat, { modus: chat.modus }); // nach oben in der Liste
    nwNachAktionen(ergebnis.aktionen);
    ui.assistent.info = { ...(ui.assistent.info || {}), budget: kiBudgetStand(ergebnis.budget) || (ui.assistent.info || {}).budget || null, modell: ergebnis.modell };
    let alsGoogleDoc = false;
    if (ergebnis.vorschlag && NW_GDOC_MODI.includes(modus) && gdocBereit() && nwGdocAn(chat)) {
      // Haken „Als Google Doc“: Entwurf als Google Doc anlegen statt ins Entwurf-Feld
      try {
        await nwGdocAnlegen(chat, data);
        alsGoogleDoc = true;
        toast("Entwurf als Google Doc angelegt – der Link steht in Nigels Antwort.");
      } catch (e) {
        console.error(e);
        toast(`Google Doc konnte nicht angelegt werden (${e.message}). Der Entwurf steht stattdessen hier im Arbeitsbereich.`, "error");
      }
    }
    if (!alsGoogleDoc && ergebnis.vorschlag && modus === "schriftsatz" && !String(chat.entwurf || "").trim()) {
      // Erster Schriftsatz landet direkt im (leeren) Entwurf
      const entwurfTeil = nwTeile(ergebnis.antwort).find((t) => t.entwurf);
      if (entwurfTeil && entwurfTeil.md) nwEntwurfSetzen(chat, entwurfTeil.md, "Schriftsatz in den Entwurf übernommen");
    }
    if (document.hidden && "Notification" in window && Notification.permission === "granted") {
      try { new Notification("Nigel ist fertig", { body: chat.titel, icon: "assets/nigel.svg" }); } catch {}
    }
  } catch (e) {
    const abgebrochen = e.name === "AbortError";
    if (!abgebrochen) console.error(e);
    if (lauf.aktionen.length) nwNachAktionen(lauf.aktionen);
    // Frage zurücknehmen und ins Eingabefeld legen, sofern noch keine Orga-Aktionen gelaufen sind
    const liste = n.nachrichten[chat.id] || [];
    const letzte = liste[liste.length - 1];
    if (!ergebnis && !lauf.aktionen.length && frageText && letzte && letzte.rolle === "nutzer" && letzte.text === frageText) {
      liste.pop();
      db.from("ki_nachrichten").delete().eq("id", letzte.id).then(() => {}, () => {});
      const feld = nwFeld("nw-text");
      if (feld && !feld.value && nwAktiverChat() === chat) { feld.value = frageText; nwTextHoehe(); }
    }
    toast(abgebrochen ? "Abgebrochen." : /Failed to fetch|NetworkError|Load failed/i.test(e.message) ? "Verzeihung – Nigel ist gerade nicht erreichbar." : e.message, abgebrochen ? "ok" : "error");
  } finally {
    delete n.laeuft[chat.id];
    scheduleRender();
  }
}

// Anfrage als Stream lesen (Server-Sent Events); gibt das Ergebnis zurück
async function nwStream(body, lauf) {
  const config = window.WIWANG_CONFIG || {};
  const { data } = await db.auth.getSession();
  const token = data && data.session && data.session.access_token;
  if (!token) throw new Error("Anmeldung abgelaufen. Bitte neu anmelden.");
  const res = await fetch(`${config.supabaseUrl.replace(/\/$/, "")}/functions/v1/ki-assistent`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, apikey: config.supabaseKey, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: lauf.abbruch.signal,
  });
  const typ = res.headers.get("Content-Type") || "";
  if (!res.ok || !typ.includes("text/event-stream")) {
    const j = await res.json().catch(() => ({}));
    if (res.ok && j.antwort) return j;
    throw new Error(j.fehler || j.message || `Fehler ${res.status}`);
  }
  const leser = res.body.getReader();
  const dec = new TextDecoder();
  let puffer = "";
  const verarbeiten = (block) => {
    const zeile = block.split("\n").filter((z) => z.startsWith("data:")).map((z) => z.slice(5).trim()).join("");
    if (!zeile) return null;
    let e;
    try { e = JSON.parse(zeile); } catch { return null; }
    if (e.typ === "schritt") lauf.schritte.push(e);
    else if (e.typ === "aktion" && e.aktion) lauf.aktionen.push(e.aktion);
    else if (e.typ === "runde") { lauf.runde = e.runde; lauf.schreibt = !!e.schreibt; }
    else if (e.typ === "fertig") return e;
    else if (e.typ === "fehler") throw new Error(e.text);
    nwLaufendZeichnen();
    return null;
  };
  try {
    for (;;) {
      const { value, done } = await leser.read();
      if (done) {
        puffer += dec.decode().replace(/\r\n/g, "\n");
        if (puffer.trim()) {
          const erg = verarbeiten(puffer);
          if (erg) return erg;
        }
        break;
      }
      puffer += dec.decode(value, { stream: true }).replace(/\r\n/g, "\n");
      let i;
      while ((i = puffer.indexOf("\n\n")) >= 0) {
        const block = puffer.slice(0, i);
        puffer = puffer.slice(i + 2);
        const erg = verarbeiten(block);
        if (erg) return erg;
      }
    }
  } finally {
    try { await leser.cancel(); } catch {}
    try { leser.releaseLock(); } catch {}
  }
  throw new Error("Die Verbindung zu Nigel wurde unterbrochen. Bitte erneut versuchen.");
}

// Orga-Modus: Was Nigel angelegt hat, sofort in der Website zeigen (Live-Updates kommen zusätzlich)
function nwNachAktionen(aktionen) {
  if (!Array.isArray(aktionen) || !aktionen.length) return;
  const tabellen = { akte: ["eintraege"], termin: ["termine"], aufgabe: ["aufgaben"], pinnwand: ["pinnwand"] };
  const neu = [...new Set(aktionen.flatMap((a) => tabellen[a.typ] || []))];
  if (neu.length) neuLaden(neu).catch((e) => console.warn(e));
}

// Liste „Erledigt“ unter einer Orga-Antwort
const NW_AKTION_ZEICHEN = { akte: "A", termin: "T", aufgabe: "✓", pinnwand: "P", discord: "@" };
// neuAb: ab diesem Eintrag frisch eingetroffen (nur diese blenden sanft ein, die übrigen stehen still)
function nwAktionenHtml(aktionen, live = false, neuAb = Infinity) {
  if (!Array.isArray(aktionen) || !aktionen.length) return "";
  return html`<div class="nw-aktionen ${live ? "live" : ""}"><p class="nw-gruppe">${live ? "Bereits erledigt" : "Erledigt"}</p>
    <ul>${aktionen.map((a, i) => html`<li class="${i >= neuAb ? "neu" : ""}"><span class="nw-aktion-zeichen">${NW_AKTION_ZEICHEN[a.typ] || "•"}</span>
      ${/^#\/[\w\/-]*$/.test(a.link || "") ? html`<a href="${a.link}">${a.text}</a>` : html`<span>${a.text}</span>`}</li>`)}</ul></div>`;
}

function nwMitEntwurf(chat) {
  if (!String(chat.entwurf || "").trim()) return false;
  const k = nwSchluessel(chat);
  return ui.nigel.mitEntwurf[k] !== undefined ? ui.nigel.mitEntwurf[k] : chat.modus === "schriftsatz";
}

// ---------- Antwort in Teile zerlegen: normaler Text und Entwurfsblöcke (:::entwurf … :::) ----------
function nwTeile(text) {
  const teile = [];
  let aktuell = { entwurf: false, zeilen: [] };
  for (const zeile of String(text || "").split("\n")) {
    if (!aktuell.entwurf && /^:::entwurf\s*$/.test(zeile)) {
      teile.push(aktuell);
      aktuell = { entwurf: true, zeilen: [] };
    } else if (aktuell.entwurf && /^:::\s*$/.test(zeile)) {
      teile.push(aktuell);
      aktuell = { entwurf: false, zeilen: [] };
    } else aktuell.zeilen.push(zeile);
  }
  teile.push(aktuell);
  return teile.map((t) => ({ entwurf: t.entwurf, md: t.zeilen.join("\n").trim() })).filter((t) => t.md);
}

function nwFormatiert(key, text) {
  const k = key + "|" + text.length;
  if (!nwFormat.has(k)) {
    if (nwFormat.size > 600) nwFormat.clear();
    // Checklisten ("- [ ] …") als Kästchen, nicht als Platzhalter – ohne zusätzlichen Aufzählungspunkt
    const md = text.replace(/^(\s*[-*]\s+)\[ \]\s+/gm, "$1☐ ").replace(/^(\s*[-*]\s+)\[x\]\s+/gim, "$1☑ ");
    nwFormat.set(k, nwPlatzhalter(kiFormat(md)).replace(/<li>(\s*<p>)?\s*([☐☑])/g, '<li class="nw-todo">$1$2'));
  }
  return nwFormat.get(k);
}

// [Platzhalter] gelb markieren (nur im Text, nicht in Tags)
function nwPlatzhalter(htmlText) {
  return htmlText.replace(/(>[^<]*)/g, (teil) => teil.replace(/\[([^\]\n<>]{0,79}[^\]\n<>\s][^\]\n<>]{0,79})\]/g, '<mark class="nw-platzhalter">[$1]</mark>'));
}

// Checklisten-Punkte ("- [ ] …") einer Antwort
function nwCheckliste(text) {
  return String(text || "").split("\n").map((z) => z.match(/^\s*[-*]\s+\[ \]\s+(.+)$/)).filter(Boolean)
    .map((m) => m[1].replace(/\*\*/g, "").trim()).filter(Boolean).slice(0, 30);
}

// Paragraph aus "§ 12 StGB" finden
function nwParagraphAusZitat(zitat) {
  const q = norm(zitat);
  const buch = [...state.gesetzbuecher].sort((a, b) => b.kuerzel.length - a.kuerzel.length).find((b) => q.endsWith(" " + norm(b.kuerzel)));
  if (!buch) return null;
  const nr = paragraphNorm(q.slice(0, q.length - norm(buch.kuerzel).length));
  return state.paragraphen.find((x) => x.gesetzbuch_id === buch.id && paragraphNorm(x.nummer) === nr) || null;
}

const nwBuch = (p) => byId("gesetzbuecher", p.gesetzbuch_id) || {};
const nwZitat = (p) => `${p.nummer} ${nwBuch(p).kuerzel || ""}`.trim();

// =============================================================
//  Seite
// =============================================================
VIEWS.nigel = () => nigelNurAnsehen() ? nwVorschauGeruest() : html`
  <div class="nw" data-nw="wurzel">
    <aside class="nw-liste" aria-label="Chats mit Nigel">
      <div class="nw-liste-kopf">
        <div class="nw-marke"><img src="assets/nigel.svg" alt=""><div><strong>Nigel</strong><span>Arbeitsbereich</span></div></div>
        <button type="button" class="btn primary full" data-action="nw-neu">${new SafeHtml(NW_ICON.neu)} Neue Aufgabe</button>
        <div class="search"><input type="search" id="nw-suche" data-input="nw-suche" data-search placeholder="Chats durchsuchen … ( / )" autocomplete="off"></div>
      </div>
      <div class="nw-liste-inhalt" data-nw="liste"></div>
      <div class="nw-liste-fuss" data-nw="nutzung"></div>
    </aside>

    <button type="button" class="nw-drawer-hintergrund" data-action="nw-drawer-zu" aria-label="Seitenleiste schließen" tabindex="-1"></button>
    <section class="nw-haupt">
      <header class="nw-kopf" data-nw="kopf"></header>
      <div class="nw-verlauf" data-nw="scroll">
        <div class="nw-verlauf-innen">
          <div data-nw="verlauf"></div>
          <div data-nw="laufend"></div>
        </div>
      </div>
      <form class="nw-eingabe" data-submit="nw-senden">
        <div class="nw-eingabe-feld">
          <textarea id="nw-text" name="text" rows="2" data-input="nw-text" placeholder="Ihr Auftrag an Nigel …" aria-label="Auftrag an Nigel"></textarea>
          <div class="nw-eingabe-fuss">
            <div class="nw-eingabe-leiste" data-nw="leiste"></div>
            <button type="submit" class="nw-senden" data-nw-senden aria-label="Senden" title="Senden">${new SafeHtml(KI_ICON.senden)}</button>
          </div>
        </div>
        <p class="nw-eingabe-hinweis" data-nw="hinweis"></p>
      </form>
    </section>

    <aside class="nw-panel" aria-label="Arbeitsfläche">
      <div class="nw-panel-kopf">
        <div class="nw-tabs" role="tablist" aria-label="Arbeitsfläche" data-nw="tabs"></div>
        <button type="button" class="nw-icon nw-panel-zu" data-action="nw-panel-zu" aria-label="Arbeitsfläche schließen" title="Schließen">${new SafeHtml(NW_ICON.zu)}</button>
      </div>
      <div class="nw-panel-inhalt" data-nw="panel-scroll">
        <div class="nw-tab" data-tab="kontext" role="tabpanel">
          <div data-nw="k-akten"></div>
          <section class="nw-block">
            <h3>Angeheftete Paragraphen</h3>
            <div data-nw="k-paras"></div>
            <input type="search" id="nw-para-suche" data-input="nw-para-suche" placeholder="z. B. „§ 223 StGB“ oder „Diebstahl“" aria-label="Paragraph zum Anheften suchen" autocomplete="off">
            <div data-nw="k-treffer"></div>
          </section>
          <section class="nw-block">
            <h3>Notizen zum Sachverhalt</h3>
            <textarea id="nw-notiz" data-input="nw-notiz" rows="6" placeholder="Was Nigel zusätzlich wissen soll: Aussagen, Ablauf, Absprachen, Fragen …"></textarea>
            <p class="nw-hilfe">Wird bei jeder Frage in diesem Chat mitgeschickt und automatisch gespeichert.</p>
          </section>
          <div data-nw="k-info"></div>
        </div>

        <div class="nw-tab" data-tab="entwurf" role="tabpanel">
          <div data-nw="e-kopf"></div>
          <textarea id="nw-entwurf" class="nw-entwurf-feld" data-input="nw-entwurf" spellcheck="true" aria-label="Entwurf" placeholder="Hier entsteht Ihr Schriftsatz. Schreiben Sie selbst, übernehmen Sie eine Antwort von Nigel („In Entwurf“) oder lassen Sie ihn im Modus „Schriftsatz“ einen Entwurf erstellen. Markdown wird unterstützt."></textarea>
          <div class="nw-entwurf-vorschau ki-md" data-nw="e-vorschau"></div>
          <div data-nw="e-hinweis"></div>
          <form class="nw-block nw-ueberarbeiten" data-submit="nw-ueberarbeiten">
            <h3>Von Nigel überarbeiten lassen</h3>
            <div class="nw-chips" data-nw="e-chips"></div>
            <div class="nw-zeile">
              <input type="text" id="nw-anweisung" name="anweisung" placeholder="Eigene Anweisung, z. B. „Absatz 2 schärfer“" aria-label="Eigene Anweisung zum Überarbeiten" autocomplete="off">
              <button type="submit" class="btn gold">Überarbeiten</button>
            </div>
          </form>
        </div>

        <div class="nw-tab" data-tab="quellen" data-nw="quellen" role="tabpanel"></div>
        <div class="nw-tab" data-tab="vorlagen" data-nw="vorlagen" role="tabpanel"></div>
        <div class="nw-tab" data-tab="einstellungen" data-nw="einstellungen" role="tabpanel"></div>
      </div>
    </aside>
  </div>`;
VIEWS.nigel.dauerhaft = true;

// Wird bei jedem Neuzeichnen aufgerufen (nur geänderte Teile werden erneuert)
VIEWS.nigel.aktualisieren = (route) => {
  const n = ui.nigel;
  let wurzel = nwEl("wurzel");
  if (!wurzel) return;
  // Recht geändert (Sehen ↔ Verwenden): Seite neu aufbauen
  const vorschau = nigelNurAnsehen();
  if ((wurzel.dataset.vorschau === "1") !== vorschau) {
    $("main").innerHTML = String(VIEWS.nigel(route));
    wurzel = nwEl("wurzel");
    n.angezeigt = undefined;
  }
  if (vorschau) return nwVorschauZeichnen(wurzel);
  if (n.userId !== state.me.id) {
    Object.assign(n, { userId: state.me.id, geladen: false, fehlt: false, chats: [], nachrichten: {}, neu: null, angezeigt: undefined, laeuft: {} });
  }
  if (!n.geladen && !n.laedt && !n.fehlt && !n.fehler) nwLaden();
  nwHoheNeu();

  if (n.fehlt || n.fehler || !n.geladen) {
    wurzel.classList.add("nw-hinweis-modus");
    nwSetzen(nwEl("verlauf"), n.fehlt ? html`
      <div class="card nw-hinweis">
        <h2>Datenbank-Update 9 nötig</h2>
        <p>Für Nigels Arbeitsbereich (gespeicherte Chats, Entwürfe, Vorlagen) muss der Admin einmal
        <code>supabase-update-9.sql</code> im Supabase SQL Editor ausführen und die Edge Function <code>ki-assistent</code> neu bereitstellen.</p>
        <p class="muted">Bis dahin steht Nigel wie gewohnt auf dem iFruit-Handy zur Verfügung.</p>
      </div>` : n.fehler ? html`<div class="card nw-hinweis"><h2>Konnte nicht laden</h2><p>${n.fehler}</p>
        <button class="btn" data-action="nw-erneut">Erneut versuchen</button></div>`
      : html`<div class="nw-laden"><span class="spinner"></span> Nigel legt die Unterlagen bereit …</div>`);
    return;
  }
  wurzel.classList.remove("nw-hinweis-modus");

  const chat = nwAktiverChat(route);
  if (!chat) {
    if (route.id) { toast("Dieser Chat existiert nicht mehr.", "error"); go("nigel"); }
    return;
  }
  if (chat.id) nwNachrichtenLaden(chat.id);
  // Akten, die es nicht mehr gibt (oder ohne Leserecht), im Kontext ignorieren
  const neuerChat = n.angezeigt !== nwSchluessel(chat);
  if (neuerChat) {
    n.angezeigt = nwSchluessel(chat);
    nwFeld("nw-notiz").value = chat.notiz || "";
    nwFeld("nw-entwurf").value = chat.entwurf || "";
    nwFeld("nw-para-suche").value = n.paraQ = "";
    nwAmEnde = true;
    if (window.innerWidth < NW_BREIT) n.ansicht = "chat"; // Handy: Chat zeigen; Tablet/Laptop: Chat-Liste (Schublade) schließen
  }

  wurzel.dataset.ansicht = n.ansicht;
  wurzel.classList.toggle("panel-auf", n.panel);
  wurzel.classList.toggle("modus-orga", chat.modus === "orga");
  document.body.classList.add("nw-seite");

  nwListeZeichnen(chat);
  nwKopfZeichnen(chat);
  nwVerlaufZeichnen(chat, neuerChat);
  nwLaufendZeichnen();
  nwLeisteZeichnen(chat);
  nwPanelZeichnen(chat);
  // Eingabefeld fokussieren – nicht auf Touch-Geräten (dort ginge sonst die Bildschirmtastatur auf)
  if (neuerChat && route.id && !nwHandy() && !nwTouch()) setTimeout(() => nwFeld("nw-text") && nwFeld("nw-text").focus({ preventScroll: true }), 30);
};

// =============================================================
//  Vorschau für „Nigel sehen“ (ohne „Nigel verwenden“)
//  Man sieht, was Nigel alles könnte: Modi, Beispiele, die Reiter der
//  Arbeitsfläche. Die Inhalte sind reine Platzhalter (keine echten Daten)
//  und bleiben unter Milchglas mit „Vertraulich“-Stempel. Es wird nichts
//  geladen und nichts gespeichert; Dollar-Beträge erscheinen nie.
// =============================================================
const NW_SCHLOSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10.5" rx="2.6" fill="currentColor"/><path d="M7.8 10.5V7.6a4.2 4.2 0 0 1 8.4 0v2.9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

const NW_VORSCHAU_BEISPIEL = {
  frage: {
    frage: "Welche Paragraphen kommen in Betracht, wenn jemand ein fremdes Fahrzeug ohne Erlaubnis kurz benutzt und danach stehen lässt?",
    antwort: "Sehr wohl. Zunächst kommt die unbefugte Benutzung eines Fahrzeugs in Betracht. Der Tatbestand setzt voraus, dass … Abzugrenzen ist dies vom Diebstahl, bei dem es auf die Zueignungsabsicht ankommt … Im Ergebnis spricht vieles für …",
    schritte: ["Gesetzbücher durchsucht", "Paragraphen nachgeschlagen", "Strafkatalog geprüft"],
  },
  gutachten: {
    frage: "Prüfe alle Tatvorwürfe dieser Akte im Gutachtenstil am Wortlaut der Paragraphen und berechne den drohenden Strafrahmen.",
    antwort: "I. Strafbarkeit wegen … Der Mandant könnte sich strafbar gemacht haben, indem er … 1. Objektiver Tatbestand … 2. Subjektiver Tatbestand … 3. Rechtswidrigkeit und Schuld … II. Strafrahmen … III. Ergebnis …",
    schritte: ["Akte gelesen", "Paragraphen nachgeschlagen", "Strafrahmen berechnet"],
  },
  schriftsatz: {
    frage: "Entwirf einen Antrag auf Haftprüfung für den Mandanten dieser Akte.",
    antwort: "An das zuständige Gericht – Antrag auf Haftprüfung – In der Sache … beantrage ich namens und in Vollmacht meines Mandanten, die Haftfortdauer zu überprüfen. Begründung: … Ein dringender Tatverdacht besteht nicht, weil …",
    schritte: ["Akte gelesen", "Paragraphen nachgeschlagen", "Entwurf erstellt"],
  },
  strategie: {
    frage: "Entwickle eine Verteidigungsstrategie für diese Akte.",
    antwort: "Stärken: … Risiken: … Beweislage: Die Aussage des Zeugen … ist widersprüchlich … Strategie: … Nächste Schritte: – [ ] Akteneinsicht beantragen – [ ] Zeugen befragen – [ ] …",
    schritte: ["Akte gelesen", "Beweise geprüft", "Paragraphen nachgeschlagen"],
  },
  orga: {
    frage: "Gib bitte Mr. Miller Bescheid, dass ich mich um zehn Minuten verspäte, und trag mir für morgen 15 Uhr ein Mandantengespräch ein.",
    antwort: "Consider it done. Ich habe Mr. Miller auf Discord benachrichtigt und den Termin für morgen eingetragen. – Discord #kanzlei-chat … – Termin „Mandantengespräch“ am … um 15:00 …",
    schritte: ["Discord-Nachricht gesendet", "Termin angelegt"],
  },
};

const NW_VORSCHAU_KANN = [
  ["§", "Beantwortet Rechtsfragen und schlägt dafür selbst in Gesetzen und Strafkatalog nach"],
  ["?", "Weiß über alle Inhalte der Website Bescheid: Mandanten, Kalender, Rechnungen, Buchhaltung, Pinnwand, Personal – und wie man sie bedient"],
  ["G", "Prüft die Tatvorwürfe einer Akte im Gutachtenstil, mit Strafrahmen"],
  ["S", "Entwirft Schriftsätze und überarbeitet sie auf Anweisung"],
  ["F", "Analysiert Fälle: Stärken, Risiken, Beweislage, nächste Schritte"],
  ["O", "Erledigt Büroarbeit: Akteneinträge, Termine, Aufgaben, Pinnwand und Discord-Nachrichten an Kollegen"],
  ["A", "Arbeitet mit mehreren Akten, Paragraphen und Notizen als Kontext"],
  ["✓", "Übernimmt Antworten in die Akte oder legt daraus Aufgaben an"],
  ["★", "Speichert Chats – zum Fortsetzen, Anheften und Exportieren"],
  ["K", "Steht auf dem iFruit-Handy zum schnellen Nachschlagen bereit"],
];

// Milchglas mit Stempel über Platzhalter-Inhalt
function nwZensiert(inhalt, { titel, text, klein = false, stempel = "Vertraulich" } = {}) {
  return html`<div class="nw-zensiert ${klein ? "klein" : ""}">
    <div class="nw-zensiert-inhalt" aria-hidden="true" inert>${inhalt}</div>
    <div class="nw-siegel">
      <div class="nw-siegel-karte">
        ${klein ? "" : html`<span class="nw-stempel" aria-hidden="true">${stempel}</span>`}
        <span class="nw-siegel-schloss">${new SafeHtml(NW_SCHLOSS)}</span>
        <strong>${titel}</strong>
        ${text ? html`<p>${text}</p>` : ""}
        <span class="nw-siegel-recht">Nicht freigeschaltet</span>
      </div>
    </div>
  </div>`;
}

function nwVorschauGeruest() {
  return html`
  <div class="nw nw-vorschau" data-nw="wurzel" data-vorschau="1">
    <aside class="nw-liste" aria-label="Chats mit Nigel (gesperrt)">
      <div class="nw-liste-kopf">
        <div class="nw-marke"><img src="assets/nigel.svg" alt=""><div><strong>Nigel</strong><span>Nur ansehen</span></div></div>
        <button type="button" class="btn primary full nw-gesperrt-knopf" disabled title="Dafür fehlt die Berechtigung „Nigel verwenden“">${new SafeHtml(NW_SCHLOSS)} Neue Aufgabe</button>
        <div class="search"><input type="search" placeholder="Chats durchsuchen …" disabled aria-label="Chats durchsuchen (gesperrt)"></div>
      </div>
      <div class="nw-liste-inhalt" data-nw="liste"></div>
      <div class="nw-liste-fuss" data-nw="nutzung"></div>
    </aside>

    <button type="button" class="nw-drawer-hintergrund" data-action="nw-drawer-zu" aria-label="Seitenleiste schließen" tabindex="-1"></button>
    <section class="nw-haupt">
      <header class="nw-kopf" data-nw="kopf"></header>
      <div class="nw-verlauf" data-nw="scroll">
        <div class="nw-verlauf-innen"><div data-nw="verlauf"></div></div>
      </div>
      <div class="nw-eingabe nw-eingabe-gesperrt">
        <div class="nw-eingabe-feld">
          <span class="nw-gesperrt-schloss">${new SafeHtml(NW_SCHLOSS)}</span>
          <span class="nw-gesperrt-text"><strong>Nur ansehen.</strong> Für Aufträge an Nigel fehlt die Berechtigung „Nigel verwenden“.</span>
          <button type="button" class="nw-senden" disabled aria-label="Senden (gesperrt)">${new SafeHtml(KI_ICON.senden)}</button>
        </div>
      </div>
    </section>

    <aside class="nw-panel" aria-label="Arbeitsfläche (zensiert)">
      <div class="nw-panel-kopf">
        <div class="nw-tabs" role="tablist" aria-label="Arbeitsfläche" data-nw="tabs"></div>
        <button type="button" class="nw-icon nw-panel-zu" data-action="nw-panel-zu" aria-label="Arbeitsfläche schließen" title="Schließen">${new SafeHtml(NW_ICON.zu)}</button>
      </div>
      <div class="nw-panel-inhalt" data-nw="panel-scroll"><div data-nw="v-panel" role="tabpanel"></div></div>
    </aside>
  </div>`;
}

function nwVorschauZeichnen(wurzel) {
  const n = ui.nigel;
  if (!NW_VORSCHAU_BEISPIEL[n.vorschauModus]) n.vorschauModus = "gutachten";
  wurzel.dataset.ansicht = n.ansicht;
  wurzel.classList.toggle("panel-auf", n.panel);
  document.body.classList.add("nw-seite");
  nwHoheNeu();
  const modus = n.vorschauModus;
  const rang = rangName(myProfile());

  // Links: Chats (Platzhalter unter Milchglas)
  const demoChat = (t, m, wann, pin) => html`<div class="nw-chat-item">
    <span class="t">${pin ? html`<span class="nw-pin">${new SafeHtml(NW_ICON.pin)}</span>` : ""}${t}</span>
    <span class="m"><span class="nw-modus-punkt m-${m}"></span>${NW_MODUS_NAME[m]} · A-0000 · ${wann}</span></div>`;
  nwSetzen(nwEl("liste"), nwZensiert(html`
    <p class="nw-gruppe">Angeheftet</p>
    ${demoChat("Verteidigung Musterakte", "strategie", "vor 2 Std.", true)}
    <p class="nw-gruppe">Heute</p>
    ${demoChat("Gutachten zu den Vorwürfen", "gutachten", "vor 20 Min.")}
    ${demoChat("Antrag auf Haftprüfung", "schriftsatz", "vor 1 Std.")}
    <p class="nw-gruppe">Letzte 7 Tage</p>
    ${demoChat("Welche Paragraphen passen?", "frage", "gestern")}
    ${demoChat("Einstellung beantragen", "schriftsatz", "vor 3 Tagen")}
    ${demoChat("Vernehmung vorbereiten", "strategie", "vor 5 Tagen")}`,
    { klein: true, titel: "Gespeicherte Chats", text: "Aufträge an Nigel werden hier gespeichert." }));

  // Fuß: statt Budget nur der Hinweis auf das fehlende Recht (keine Beträge)
  nwSetzen(nwEl("nutzung"), html`<div class="nw-vorschau-recht">
    <span class="nw-vorschau-recht-zeile"><span class="ok">✓</span> Nigel sehen</span>
    <span class="nw-vorschau-recht-zeile"><span class="nein">✕</span> Nigel verwenden</span>
    ${rang ? html`<small>Ihr Rang: ${rang}</small>` : ""}
  </div>`);

  // Kopf (die Modi stehen als Karten in der Mitte – dort wechselt auch das Beispiel)
  nwSetzen(nwEl("kopf"), html`
    <div class="nw-kopf-zeile">
      <button type="button" class="nw-icon nw-nur-mobil" data-action="nw-ansicht" data-ansicht="liste" title="Chats" aria-label="Chats">${new SafeHtml(NW_ICON.liste)}</button>
      <div class="nw-titel">
        <h1>Nigels Arbeitsbereich</h1>
        <span class="nw-titel-meta"><span class="nw-vorschau-marke">${new SafeHtml(NW_SCHLOSS)} Nur ansehen</span> Überblick</span>
      </div>
      <div class="nw-kopf-aktionen">
        <button type="button" class="nw-icon nw-panel-knopf ${n.panel ? "an" : ""}" data-action="nw-panel" title="Arbeitsfläche ein-/ausblenden" aria-label="Arbeitsfläche" aria-pressed="${String(!!n.panel)}">${new SafeHtml(NW_ICON.panel)}</button>
      </div>
    </div>`);

  // Mitte: Begrüßung, Modi, Beispiel (Antwort zensiert), was alles ginge
  const b = NW_VORSCHAU_BEISPIEL[modus];
  const anrede = nwAnrede();
  nwSetzen(nwEl("verlauf"), html`<div class="nw-start nw-vorschau-start">
    <img class="nw-start-bild" src="assets/nigel.svg" alt="Nigel">
    <h2 class="nw-gruss">${kiTagesgruss()}${anrede ? `, ${anrede}` : ""}.</h2>
    <p class="muted">Ich bedaure${anrede ? `, ${anrede}` : ""} – Ihr Rang gestattet mir, Ihnen meinen Arbeitsbereich zu zeigen, nicht aber, für Sie tätig zu werden.
      Einen Blick hinein dürfen Sie selbstverständlich werfen.</p>
    <div class="nw-modus-karten">
      ${NW_MODI.map((m) => html`<button type="button" class="nw-modus-karte m-${m.key} ${modus === m.key ? "aktiv" : ""}" data-action="nw-v-modus" data-modus="${m.key}">
        <strong>${m.label}</strong><span>${m.text}</span></button>`)}
    </div>
    <div class="nw-vorschau-beispiel" data-modus="${modus}">
      <p class="nw-gruppe">Beispiel: ${NW_MODUS_NAME[modus]}</p>
      <div class="nw-msg ich"><div class="nw-bubble">${b.frage}</div>
        <div class="nw-msg-fuss">${modus !== "frage" ? html`<span class="nw-modus-badge m-${modus}">${NW_MODUS_NAME[modus]}</span>` : ""}<time>Beispiel</time></div></div>
      <article class="nw-msg ki">
        <img class="nw-msg-avatar" src="assets/nigel.svg" alt="">
        <div class="nw-msg-inhalt">
          <div class="nw-msg-meta"><strong>Nigel</strong><span class="nw-modus-badge m-${modus}">${NW_MODUS_NAME[modus]}</span><time>Beispiel</time></div>
          <ol class="nw-schritte-live">${b.schritte.map((t) => html`<li><span class="nw-schritt-zeichen">✓</span><span class="nw-schritt-text"><strong>${t}</strong></span></li>`)}</ol>
          ${nwZensiert(html`<div class="ki-md nw-text">${modus === "schriftsatz"
            ? html`<div class="nw-dokument"><div class="nw-dokument-kopf"><span>${new SafeHtml(NW_ICON.entwurf)} Entwurf</span></div><div class="ki-md nw-dokument-text"><p>${b.antwort}</p><p>${b.antwort}</p></div></div>`
            : html`<p>${b.antwort}</p><p>${b.antwort}</p>`}</div>`,
            { titel: "Antwort ausgeblendet", text: "Antworten sind beim Recht „Nigel sehen“ ausgeblendet." })}
        </div>
      </article>
    </div>
    <div class="nw-vorschau-kann">
      <p class="nw-gruppe">Was Nigel kann</p>
      <ul>${NW_VORSCHAU_KANN.map(([z, t]) => html`<li><span class="nw-vorschau-zeichen">${z}</span>${t}</li>`)}</ul>
    </div>
  </div>`);

  // Rechts: Reiter wie im echten Arbeitsbereich – anklickbar, Inhalt zensiert
  nwSetzen(nwEl("tabs"), nwTabsHtml(n.tab, (k) => html`<span class="nw-tab-schloss">${new SafeHtml(NW_SCHLOSS)}</span>`));
  nwSetzen(nwEl("v-panel"), nwVorschauPanel(n.tab));
}

function nwVorschauPanel(tab) {
  const p = NW_STANDARD;
  const segment = (optionen, aktiv) => html`<div class="nw-segment breit">${optionen.map(([w, l]) => html`<button type="button" class="${w === aktiv ? "aktiv" : ""}">${l}</button>`)}</div>`;
  const demoAkte = (nr, titel, status, vorwuerfe) => html`<div class="nw-akte-karte">
    <div class="nw-akte-kopf"><span class="ki-badge">${nr}</span><span class="ki-status">${status}</span></div>
    <strong>${titel}</strong><span class="nw-akte-meta">Mustermandant · ${vorwuerfe}</span>
    <span class="nw-akte-vorwuerfe"><span>§ 00 Muster</span><span>§ 00 Beispiel</span></span></div>`;
  const inhalt = {
    kontext: [html`
      <section class="nw-block"><h3>Akten <span class="nw-zahl-leise">2/5</span></h3>
        <div class="nw-akten">${demoAkte("A-0000", "Musterakte", "In Bearbeitung", "3 Vorwürfe")}${demoAkte("A-0001", "Beispielakte", "Neu", "1 Vorwurf")}</div></section>
      <section class="nw-block"><h3>Angeheftete Paragraphen</h3>
        <div class="nw-treffer"><a><span class="nw-para-nr">§ 00 MG</span><span class="nw-para-titel">Musterparagraph</span></a><a><span class="nw-para-nr">§ 01 MG</span><span class="nw-para-titel">Beispielparagraph</span></a></div></section>
      <section class="nw-block"><h3>Notizen zum Sachverhalt</h3>
        <p class="nw-vorschau-text">Der Mandant gibt an, zur Tatzeit … Zeuge X widerspricht … Absprache mit …</p></section>`,
      "Kontext", "Akten, Paragraphen und Notizen, die Nigel bei jeder Frage berücksichtigt."],
    entwurf: [html`
      <section class="nw-block"><h3>Entwurf</h3>
        <div class="nw-vorschau-dokument"><p><strong>Antrag auf Haftprüfung</strong></p><p>Sehr geehrte Damen und Herren,</p>
          <p>in der Sache … beantrage ich namens und in Vollmacht meines Mandanten …</p><p>Begründung: … … …</p><p>Mit vorzüglicher Hochachtung</p></div></section>
      <section class="nw-block"><h3>Von Nigel überarbeiten lassen</h3>
        <div class="nw-chips">${NW_UEBERARBEITEN.map((t) => html`<span class="ki-chip">${t}</span>`)}</div></section>`,
      "Entwurf", "Schriftsätze – selbst geschrieben oder von Nigel entworfen und überarbeitet."],
    quellen: [html`
      <section class="nw-block"><h3>Nachgeschlagene Paragraphen <span class="nw-zahl-leise">3</span></h3>
        <div class="nw-paras">${["§ 00 MG", "§ 01 MG", "§ 02 BG"].map((q) => html`<div class="nw-para leer"><span class="nw-para-nr">${q}</span><span class="nw-para-titel">Wortlaut des Paragraphen …</span></div>`)}</div></section>
      <section class="nw-block"><h3>Gelesene Akten</h3>
        <div class="nw-treffer"><a><span class="nw-para-nr">A-0000</span><span class="nw-para-titel">Musterakte</span></a></div></section>`,
      "Quellen", "Die Paragraphen, die Nigel nachgeschlagen hat, mit Wortlaut."],
    vorlagen: [html`
      <section class="nw-block"><h3>Standard</h3>
        <div class="nw-vorlagen">${NW_VORLAGEN_STANDARD.slice(0, 5).map((v) => html`<div class="nw-vorlage"><div class="nw-vorlage-haupt">
          <span class="nw-modus-badge m-${v.modus}">${NW_MODUS_NAME[v.modus]}</span><strong>${v.titel}</strong><span>${truncate(v.text, 80)}</span></div></div>`)}</div></section>`,
      "Vorlagen", "Häufige Aufträge – eigene und die der Kanzlei."],
    einstellungen: [html`
      <section class="nw-block">
        <h3>Antwortlänge</h3>${segment([["knapp", "Knapp"], ["normal", "Normal"], ["ausfuehrlich", "Ausführlich"]], p.laenge)}
        <h3>Gründlichkeit</h3>${segment([["", "Standard"], ["low", "Schnell"], ["medium", "Gründlich"], ["high", "Sehr gründlich"]], p.gruendlichkeit)}
        <label class="check nw-check"><input type="checkbox" checked disabled> Wortlaut der Paragraphen zitieren</label>
        <h3>Standardmodus für neue Aufgaben</h3>${segment(NW_MODI.map((m) => [m.key, m.label]), p.modus)}
        <h3>Senden mit</h3>${segment([["enter", "Enter"], ["strg", "Strg + Enter"]], p.senden)}
      </section>`,
      "Einstellungen", "Antwortlänge und Gründlichkeit."],
  }[tab] || [html``, "Gesperrt", ""];
  return html`<div class="nw-vorschau-tab" data-tab="${tab}">${nwZensiert(inhalt[0], { titel: inhalt[1], text: inhalt[2], stempel: tab === "einstellungen" ? "Gesperrt" : "Vertraulich" })}</div>`;
}

// Seite füllt den Bildschirm unter Kopfzeile und Navigation.
// Gemessen wird der echte sichtbare Bereich (visualViewport): Auf iPhone/iPad wechselt die
// Safari-Leiste und die Bildschirmtastatur verkleinert nur den sichtbaren, nicht den Layout-Bereich –
// mit festen CSS-Höhen (vh/dvh) wurden dadurch Eingabefeld und Kopf abgeschnitten.
let nwHoeheTimer = 0;
function nwHoehe() {
  const w = nwEl("wurzel");
  if (!w || !$("main") || $("main").hidden) return;
  const vv = window.visualViewport;
  const sicht = Math.round(vv ? vv.height : window.innerHeight);
  const kopfLage = w.getBoundingClientRect().top + window.scrollY; // Abstand zum Seitenanfang
  const tab = $("tabbar");
  const tastatur = vv && window.innerHeight - vv.height > 120;
  const unten = tab && !tab.hidden && getComputedStyle(tab).display !== "none" && !tastatur ? tab.offsetHeight : 0;
  w.style.setProperty("--nw-oben", kopfLage + "px");
  w.style.height = Math.max(320, sicht - kopfLage - unten) + "px";
  w.style.minHeight = "0";
}
function nwHoheNeu() {
  if (parseRoute().page !== "nigel") return;
  if (document.body.classList.contains("nw-seite") && window.scrollY) window.scrollTo(0, 0); // iOS schiebt die Seite sonst nach oben weg
  nwHoehe();
  clearTimeout(nwHoeheTimer);
  nwHoeheTimer = setTimeout(nwHoehe, 350); // nach Schriftart-/Leistenwechsel nochmals messen
}
window.addEventListener("resize", nwHoheNeu);
window.addEventListener("orientationchange", nwHoheNeu);
if (window.visualViewport) window.visualViewport.addEventListener("resize", nwHoheNeu);
RENDER_HOOKS.push((route) => { if (route.page !== "nigel") document.body.classList.remove("nw-seite"); });

// ---------- Linke Spalte: Chats ----------
function nwListeZeichnen(aktiv) {
  const n = ui.nigel;
  const liste = [...n.chats].sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at))).filter((c) => matches(n.q, c.titel, c.akte_ids.map((id) => (byId("akten", id) || {}).number), NW_MODUS_NAME[c.modus]));
  const heute = startOfDay();
  const woche = addDays(heute, -7);
  const gruppen = [
    ["Angeheftet", liste.filter((c) => c.angeheftet)],
    ["Heute", liste.filter((c) => !c.angeheftet && new Date(c.updated_at) >= heute)],
    ["Letzte 7 Tage", liste.filter((c) => !c.angeheftet && new Date(c.updated_at) < heute && new Date(c.updated_at) >= woche)],
    ["Älter", liste.filter((c) => !c.angeheftet && new Date(c.updated_at) < woche)],
  ].filter(([, l]) => l.length);
  const handy = ui.assistent.verlauf.length;
  nwSetzen(nwEl("liste"), html`
    ${handy ? html`<button type="button" class="nw-handy" data-action="nw-vom-handy">
      <span class="nw-handy-icon">${new SafeHtml(KI_ICON.ifruit)}</span>
      <span><strong>Handy-Chat übernehmen</strong><small>${anzahl(handy, "Nachricht", "Nachrichten")} vom iFruit</small></span></button>` : ""}
    ${!aktiv.id ? html`<a class="nw-chat-item active" href="#/nigel" aria-current="page"><span class="t"><span class="t-text">Neue Aufgabe</span></span>
      <span class="m"><span class="nw-modus-punkt m-${aktiv.modus}"></span><span class="m-text">noch nicht gespeichert</span></span></a>` : ""}
    ${gruppen.map(([titel, l]) => html`
      <p class="nw-gruppe">${titel}</p>
      ${l.map((c) => {
        const akte = c.akte_ids.map((id) => byId("akten", id)).find(Boolean);
        const aktivChat = c.id === aktiv.id;
        return html`<a class="nw-chat-item ${aktivChat ? "active" : ""} ${n.laeuft[c.id] ? "laeuft" : ""}" href="#/nigel/${c.id}" ${aktivChat ? html`aria-current="page"` : ""}
            title="${c.titel} – zuletzt ${fmt.datumZeit(c.updated_at)}">
          <span class="t">${c.angeheftet ? html`<span class="nw-pin" aria-label="angeheftet">${new SafeHtml(NW_ICON.pin)}</span>` : ""}<span class="t-text">${c.titel}</span>
            ${n.laeuft[c.id] ? html`<span class="nw-laeuft-punkt" aria-label="Nigel arbeitet"></span>` : html`<time class="nw-chat-zeit">${nwKurzZeit(c.updated_at)}</time>`}</span>
          <span class="m"><span class="nw-modus-punkt m-${c.modus}"></span><span class="m-text">${NW_MODUS_NAME[c.modus] || ""}${akte ? ` · ${akte.number}` : ""}</span></span>
        </a>`;
      })}`)}
    ${!liste.length && n.q ? html`<p class="nw-leer-hinweis">Keine Chats zu „${n.q}“.</p>` : ""}
    ${!n.chats.length && !n.q ? html`<p class="nw-leer-hinweis">Ihre Chats mit Nigel erscheinen hier – gespeichert und jederzeit fortsetzbar.</p>` : ""}`);

  nwSetzen(nwEl("nutzung"), kiBudgetHtml((ui.assistent.info || {}).budget, kiAnzeige("kontingent")));
}

// Kurze Zeitangabe für die Chat-Liste: „jetzt“, „14 Min.“, „09:32“, „gestern“, „Mo.“, „16.11.“
function nwKurzZeit(wert) {
  const d = new Date(wert);
  if (isNaN(d)) return "";
  const min = Math.floor((Date.now() - d) / 60000);
  if (min < 1) return "jetzt";
  if (min < 60) return `${min} Min.`;
  if (sameDay(d, new Date())) return fmt.zeit(d);
  if (sameDay(d, addDays(new Date(), -1))) return "gestern";
  if (min < 6 * 24 * 60) return d.toLocaleDateString("de-DE", { weekday: "short" });
  return d.toLocaleDateString("de-DE", d.getFullYear() === new Date().getFullYear() ? { day: "2-digit", month: "2-digit" } : { day: "2-digit", month: "2-digit", year: "2-digit" });
}

// ---------- Kopf: Titel, Modus, Aktionen ----------
function nwKopfZeichnen(chat) {
  const n = ui.nigel;
  const akten = chat.akte_ids.map((id) => byId("akten", id)).filter(Boolean);
  const teile = [
    akten.length ? anzahl(akten.length, "Akte", "Akten") : "ohne Akte",
    chat.paragraph_ids.length ? anzahl(chat.paragraph_ids.length, "Paragraph", "Paragraphen") : "",
    String(chat.entwurf || "").trim() ? "Entwurf" : "",
    String(chat.notiz || "").trim() ? "Notizen" : "",
  ].filter(Boolean);
  // Seltene Aktionen (umbenennen, anheften, exportieren, löschen) im Menü „⋯“ – der Titel behält so Platz
  const punkt = (action, icon, label, extra = "") => html`<button type="button" role="menuitem" class="menue-punkt ${extra}" data-action="${action}">${new SafeHtml(icon)}<span>${label}</span></button>`;
  nwSetzen(nwEl("kopf"), html`
    <div class="nw-kopf-zeile">
      <button type="button" class="nw-icon nw-nur-mobil" data-action="nw-ansicht" data-ansicht="liste" title="Chats" aria-label="Chats">${new SafeHtml(NW_ICON.liste)}</button>
      <div class="nw-titel">
        <h1>${chat.angeheftet ? html`<span class="nw-pin" title="Angeheftet">${new SafeHtml(NW_ICON.pin)}</span>` : ""}<span>${chat.titel}</span></h1>
        <span class="nw-titel-meta">${teile.join(" · ")}</span>
      </div>
      <div class="nw-kopf-aktionen">
        ${chat.id ? html`<details class="mehr nw-mehr">
          <summary class="nw-icon" aria-label="Weitere Aktionen" title="Weitere Aktionen">${new SafeHtml(NW_ICON.mehr)}</summary>
          <div class="mehr-menue" role="menu">
            ${punkt("nw-umbenennen", NW_ICON.stift, "Umbenennen")}
            ${punkt("nw-anheften", NW_ICON.pin, chat.angeheftet ? "Nicht mehr anheften" : "Oben anheften")}
            ${punkt("nw-export", NW_ICON.laden, "Als Markdown herunterladen")}
            <hr>
            ${punkt("nw-loeschen", NW_ICON.muell, "Chat löschen", "danger")}
          </div>
        </details>` : ""}
        <button type="button" class="nw-icon nw-panel-knopf ${n.panel ? "an" : ""}" data-action="nw-panel" title="Arbeitsfläche ein-/ausblenden" aria-label="Arbeitsfläche" aria-pressed="${String(!!n.panel)}">${new SafeHtml(NW_ICON.panel)}</button>
      </div>
    </div>`);
}

// ---------- Mitte: Nachrichten ----------
let nwAmEnde = true;

function nwVerlaufZeichnen(chat, neuerChat) {
  const scroll = nwEl("scroll");
  const vorher = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 60;
  const verlauf = nwVerlauf(chat);
  const laedt = chat.id && !ui.nigel.nachrichten[chat.id];
  const letzteKi = [...verlauf].reverse().find((m) => m.rolle === "ki");
  const geaendert = nwSetzen(nwEl("verlauf"), laedt
    ? html`<div class="nw-laden"><span class="spinner"></span> Chat wird geladen …</div>`
    : verlauf.length ? html`${verlauf.map((m, i) => nwNachricht(chat, m, i, m === letzteKi && i === verlauf.length - 1))}`
    : nwStart(chat));
  if (!verlauf.length && !laedt) { if (neuerChat) scroll.scrollTop = 0; } // Startbildschirm von oben
  else if (neuerChat || ((geaendert || ui.nigel.laeuft[chat.id]) && (vorher || nwAmEnde))) scroll.scrollTop = scroll.scrollHeight;
  nwAmEnde = false;
}

function nwStart(chat) {
  const n = ui.nigel;
  const anrede = nwAnrede();
  const akte = chat.akte_ids.map((id) => byId("akten", id)).find(Boolean);
  const vorlagen = nwAlleVorlagen().filter((v) => nwModusErlaubt(v.modus) && (!v.akte || akte));
  const passend = [...vorlagen.filter((v) => v.modus === chat.modus), ...vorlagen.filter((v) => v.modus !== chat.modus)].slice(0, 6);
  return html`<div class="nw-start">
    <img class="nw-start-bild" src="assets/nigel.svg" alt="Nigel">
    <h2 class="nw-gruss">${kiTagesgruss()}${anrede ? `, ${anrede}` : ""}.</h2>
    <p class="muted">Woran arbeiten wir heute? Wählen Sie die Art der Aufgabe und ergänzen Sie rechts den Kontext – Akten, Paragraphen, Notizen.</p>
    <div class="nw-modus-karten">
      ${NW_MODI.map((m) => html`<button type="button" class="nw-modus-karte m-${m.key} ${chat.modus === m.key ? "aktiv" : ""}" data-action="nw-modus" data-modus="${m.key}" ${nwModusErlaubt(m.key) ? "" : "disabled"}>
        <strong>${m.label}</strong><span>${nwModusErlaubt(m.key) ? m.text : "In der Kanzlei nicht freigegeben."}</span></button>`)}
    </div>
    ${akte ? "" : html`<p class="nw-start-tipp">Tipp: Unter <button type="button" class="link-btn" data-action="nw-tab" data-tab="kontext">Kontext</button> eine oder mehrere Akten wählen – Nigel kennt dann Sachverhalt, Vorwürfe, Beteiligte, Beweise und Verlauf.</p>`}
    ${passend.length ? html`<div class="nw-start-vorlagen">
      <p class="nw-gruppe">Vorlagen</p>
      <div class="nw-chips">${passend.map((v) => html`<button type="button" class="ki-chip m-${v.modus}" data-action="nw-vorlage" data-key="${v.key}">${v.titel}</button>`)}</div>
    </div>` : ""}
  </div>`;
}

function nwNachricht(chat, m, i, letzte) {
  const zeit = fmt.datumZeit(m.created_at);
  if (m.rolle === "nutzer") {
    return html`<div class="nw-msg ich">
      <div class="nw-bubble">${multiline(m.text)}</div>
      <div class="nw-msg-fuss">
        ${m.modus && m.modus !== "frage" ? html`<span class="nw-modus-badge m-${m.modus}">${NW_MODUS_NAME[m.modus]}</span>` : ""}
        <time>${zeit}</time>
        <button type="button" data-action="nw-bearbeiten" data-i="${i}" title="Frage ändern und neu stellen">${new SafeHtml(NW_ICON.stift)}Ändern</button>
      </div>
    </div>`;
  }
  const teile = nwTeile(m.text);
  const quellen = (m.quellen && m.quellen.paragraphen) || [];
  const akten = (m.quellen && m.quellen.akten) || [];
  const schritte = Array.isArray(m.schritte) ? m.schritte : [];
  const checkliste = nwCheckliste(m.text);
  const hatEntwurf = teile.some((t) => t.entwurf);
  const modell = m.quellen && m.quellen.modell;
  const kosten = nwKostenBadge(m);
  return html`<article class="nw-msg ki">
    <img class="nw-msg-avatar" src="assets/nigel.svg" alt="">
    <div class="nw-msg-inhalt">
      <div class="nw-msg-meta"><strong>Nigel</strong>
        ${m.modus ? html`<span class="nw-modus-badge m-${m.modus}">${NW_MODUS_NAME[m.modus] || m.modus}</span>` : ""}
        <time datetime="${m.created_at}">${zeit}</time>
        ${m.gekuerzt ? html`<span class="badge" title="Die Antwort hat das Längenlimit erreicht">gekürzt</span>` : ""}
      </div>
      ${schritte.length ? html`<details class="nw-schritte"><summary>${anzahl(schritte.length, "Arbeitsschritt", "Arbeitsschritte")}${quellen.length ? ` · ${anzahl(quellen.length, "Paragraph", "Paragraphen")}` : ""}${akten.length ? ` · ${anzahl(akten.length, "Akte", "Akten")}` : ""}</summary>
        <ol>${schritte.map((s) => nwSchrittZeile(s))}</ol></details>` : ""}
      <div class="nw-antwort">
        ${teile.map((t, j) => t.entwurf ? html`
          <div class="nw-dokument">
            <div class="nw-dokument-kopf"><span>${new SafeHtml(NW_ICON.entwurf)} ${m.vorschlag && m.modus === "ueberarbeiten" ? "Überarbeiteter Entwurf" : "Entwurf"}</span>
              <span class="nw-zeile">${nwGdocKnopf(m, j)}
              <button type="button" class="btn small gold" data-action="nw-in-entwurf" data-id="${m.id}" data-teil="${j}">${m.modus === "ueberarbeiten" ? "Als Entwurf übernehmen" : "In Entwurf"}</button></span></div>
            <div class="ki-md nw-dokument-text">${new SafeHtml(nwFormatiert(m.id + "/" + j, t.md))}</div>
          </div>` : html`<div class="ki-md nw-text">${new SafeHtml(nwFormatiert(m.id + "/" + j, t.md))}</div>`)}
      </div>
      ${nwAktionenHtml(m.quellen && m.quellen.aktionen)}
      ${quellen.length || akten.length ? html`<div class="ki-quellen"><span>Nachgeschlagen:</span>
        ${quellen.map((q) => html`<button type="button" class="ki-quelle" data-action="nw-quelle" data-q="${q}">${q}</button>`)}
        ${akten.map((a) => html`<a class="ki-quelle nw-akte-quelle" href="#/akten/${a.id}">${a.number}</a>`)}</div>` : ""}
      <div class="nw-msg-fusszeile">
        <div class="nw-msg-aktionen">
          <button type="button" data-action="nw-kopieren" data-id="${m.id}">${new SafeHtml(KI_ICON.kopieren)}Kopieren</button>
          ${hatEntwurf || m.modus === "orga" ? "" : html`<button type="button" data-action="nw-in-entwurf" data-id="${m.id}">${new SafeHtml(NW_ICON.entwurf)}In Entwurf</button>`}
          <button type="button" data-action="nw-in-akte" data-id="${m.id}">${new SafeHtml(KI_ICON.akte)}In Akte</button>
          ${checkliste.length ? html`<button type="button" data-action="nw-aufgaben" data-id="${m.id}">${new SafeHtml(NW_ICON.aufgabe)}${anzahl(checkliste.length, "Aufgabe", "Aufgaben")} anlegen</button>` : ""}
          ${letzte && !ui.nigel.laeuft[chat.id] ? html`<button type="button" data-action="nw-nochmal" title="Antwort neu erzeugen">${new SafeHtml(NW_ICON.nochmal)}Neu</button>` : ""}
        </div>
        ${modell || kosten ? html`<div class="nw-msg-info">
          ${modell ? html`<span class="nw-modell" title="Antwort erstellt mit diesem KI-Modell">${modell}</span>` : ""}${kosten}</div>` : ""}
      </div>
    </div>
  </article>`;
}

const NW_WERKZEUG = {
  gesetze_finden: ["GB", "Gesetzbücher"], paragraphen_finden: ["§", "Paragraphen"], akten_suchen: ["A", "Akten durchsucht"], akte_lesen: ["A", "Akte gelesen"],
  akte_eintrag: ["A", "In Akte notiert"], termin_anlegen: ["T", "Termin angelegt"], aufgabe_anlegen: ["✓", "Aufgabe angelegt"],
  pinnwand_beitrag: ["P", "Pinnwand"], termine_ansehen: ["T", "Kalender angesehen"], discord_nachricht: ["@", "Discord"],
  mandanten_suchen: ["M", "Mandanten"], kalender_ansehen: ["T", "Kalender angesehen"], rechnungen_suchen: ["R", "Rechnungen"],
  gebuehren_ansehen: ["R", "Gebührenkatalog"], buchhaltung_ansehen: ["B", "Buchhaltung"], pinnwand_lesen: ["P", "Pinnwand gelesen"],
  ablaeufe_lesen: ["✓", "Abläufe"], team_ansehen: ["P", "Personal"], personalakte_lesen: ["P", "Personalakte"],
  portal_ansehen: ["M", "Mandantenportal"], protokoll_lesen: ["H", "Änderungsprotokoll"], leitfaden_lesen: ["L", "Leitfaden"], website_hilfe: ["?", "Anleitung"],
};
function nwSchrittZeile(s, neu = false) {
  const [zeichen, name] = NW_WERKZEUG[s.werkzeug] || ["•", s.werkzeug];
  return html`<li class="${neu ? "neu" : ""}"><span class="nw-schritt-zeichen">${zeichen}</span><span class="nw-schritt-text"><strong>${name}</strong> ${s.text || ""}</span>
    ${s.treffer !== undefined ? html`<span class="nw-schritt-treffer ${s.treffer ? "" : "null"}">${s.treffer ? anzahl(s.treffer, "Treffer", "Treffer") : "nichts gefunden"}</span>` : ""}</li>`;
}

// Laufende Anfrage: Arbeitsschritte live, mit Zeit und Abbrechen.
// Die Uhr läuft für sich (eigenes Textfeld) – der Block wird nur neu gezeichnet, wenn ein Schritt
// dazukommt oder der Status wechselt, und nur die neuen Schritte blenden ein. Vorher wurde er jede
// Sekunde neu aufgebaut, dadurch flackerten alle Schritte und „Bereits erledigt“ ständig weg.
function nwLaufendZeichnen() {
  const el = nwEl("laufend");
  if (!el) return;
  const chat = nwAktiverChat();
  const lauf = chat && chat.id ? ui.nigel.laeuft[chat.id] : null;
  const scroll = nwEl("scroll");
  const amEnde = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 80;
  if (!lauf) { nwSetzen(el, ""); return; }
  const sek = Math.floor((Date.now() - lauf.start) / 1000);
  const status = lauf.schreibt || (lauf.runde > 1 && !lauf.schritte.length) ? "schreibt die Antwort"
    : lauf.schritte.length ? (lauf.modus === "orga" ? "erledigt den Auftrag" : "schlägt nach") : lauf.runde ? "denkt nach" : "nimmt den Auftrag entgegen";
  // Gezeigt = so viele Schritte/Aktionen standen schon da (alles danach ist neu und blendet ein)
  const gezeigt = lauf.gezeigt && lauf.gezeigt.el === el ? lauf.gezeigt : { el, schritte: 0, aktionen: 0 };
  const geaendert = nwSetzen(el, html`<article class="nw-msg ki nw-laeuft" aria-busy="true">
    <img class="nw-msg-avatar" src="assets/nigel.svg" alt="">
    <div class="nw-msg-inhalt">
      <div class="nw-msg-meta"><strong>Nigel</strong><span class="nw-modus-badge m-${lauf.modus}">${NW_MODUS_NAME[lauf.modus]}</span>
        <span class="nw-status" role="status">${status} …</span><span class="nw-uhr" data-nw-uhr></span></div>
      ${lauf.schritte.length ? html`<ol class="nw-schritte-live">${lauf.schritte.map((s, i) => nwSchrittZeile(s, i >= gezeigt.schritte))}</ol>` : ""}
      ${nwAktionenHtml(lauf.aktionen, true, gezeigt.aktionen)}
      <div class="nw-laeuft-fuss">
        <div class="ki-tippt" aria-hidden="true"><span></span><span></span><span></span></div>
        <button type="button" class="nw-abbrechen" data-action="nw-abbrechen">${new SafeHtml(NW_ICON.stopp)} Abbrechen</button>
      </div>
    </div>
  </article>`);
  lauf.gezeigt = { el, schritte: lauf.schritte.length, aktionen: lauf.aktionen.length };
  const uhr = el.querySelector("[data-nw-uhr]");
  if (uhr) uhr.textContent = `${Math.floor(sek / 60)}:${pad2(sek % 60)}`;
  if (geaendert && amEnde) scroll.scrollTop = scroll.scrollHeight;
}
setInterval(() => {
  if (Object.keys(ui.nigel.laeuft).length && parseRoute().page === "nigel" && !document.hidden) nwLaufendZeichnen();
}, 1000);

// Leiste im Eingabefeld: Arbeitsmodus (Menü mit Beschreibung), Akten im Kontext, Entwurf mitsenden
function nwLeisteZeichnen(chat) {
  const akten = chat.akte_ids.map((id) => byId("akten", id)).filter(Boolean);
  const hatEntwurf = !!String(chat.entwurf || "").trim();
  const aktiv = NW_MODI.find((m) => m.key === chat.modus) || NW_MODI[0];
  nwSetzen(nwEl("leiste"), html`
    <details class="mehr nw-modus-wahl">
      <summary class="nw-modus-knopf m-${aktiv.key}" title="Arbeitsmodus wählen" aria-label="Arbeitsmodus: ${aktiv.label} – ändern">
        <span class="nw-modus-punkt m-${aktiv.key}"></span><span>${aktiv.label}</span>${new SafeHtml(NW_ICON.pfeil)}</summary>
      <div class="mehr-menue nw-modus-menue" role="menu" aria-label="Arbeitsmodus">
        ${NW_MODI.map((m) => {
          const erlaubt = nwModusErlaubt(m.key);
          const gewaehlt = chat.modus === m.key;
          return html`<button type="button" role="menuitemradio" aria-checked="${String(gewaehlt)}" class="menue-punkt m-${m.key} ${gewaehlt ? "aktiv" : ""}"
            data-action="nw-modus" data-modus="${m.key}" ${erlaubt ? "" : "disabled"}>
            <span class="nw-modus-punkt m-${m.key}"></span>
            <span class="nw-modus-menue-text"><strong>${m.label}</strong><small>${erlaubt ? m.text : "In der Kanzlei nicht freigegeben."}</small></span>
            ${gewaehlt ? html`<span class="menue-haken" aria-hidden="true">✓</span>` : ""}</button>`;
        })}
      </div>
    </details>
    ${akten.map((a) => html`<span class="nw-kontext-chip" title="${a.number} · ${a.title}">${new SafeHtml(KI_ICON.akte)}<span>${a.number}</span><button type="button" data-action="nw-akte-weg" data-id="${a.id}" aria-label="Akte ${a.number} entfernen" title="Aus dem Kontext entfernen">×</button></span>`)}
    <button type="button" class="nw-kontext-plus" data-action="nw-tab" data-tab="kontext" title="Akten, Paragraphen und Notizen für Nigel">${akten.length ? "+ Kontext" : "+ Akte / Kontext"}</button>
    ${hatEntwurf ? html`<label class="nw-schalter" title="Den aktuellen Entwurf bei der nächsten Frage mitschicken"><input type="checkbox" data-change="nw-mit-entwurf" ${nwMitEntwurf(chat) ? "checked" : ""}> Entwurf mitsenden</label>` : ""}
    ${NW_GDOC_MODI.includes(chat.modus) && gdocBereit() ? html`<label class="nw-schalter nw-gdoc-schalter" title="Haken gesetzt: Nigels Entwurf wird als Google Doc angelegt (Link in der Antwort) statt im Entwurf-Feld"><input type="checkbox" data-change="nw-gdoc" ${nwGdocAn(chat) ? "checked" : ""}> ${new SafeHtml(GDOC_ICON)} Als Google Doc</label>` : ""}`);
  nwSetzen(nwEl("hinweis"), chat.modus === "orga"
    ? html`<span class="nw-aktionsmodus">⚡ Aktionsmodus</span> Nigel legt Einträge, Termine und Aufgaben selbst an und schreibt auf Discord – mit Ihren Rechten.`
    : "");
  const senden = document.querySelector("#main [data-nw-senden]");
  if (senden) senden.disabled = !!(chat.id && ui.nigel.laeuft[chat.id]);
  const feld = nwFeld("nw-text");
  if (feld) {
    const ph = { frage: "Ihre Frage an Nigel … (Recht oder Website)", gutachten: "Was soll Nigel begutachten? (z. B. „alle Vorwürfe der Akte“)", schriftsatz: "Welchen Schriftsatz soll Nigel entwerfen?", strategie: "Welchen Fall soll Nigel analysieren?", orga: "Was soll Nigel erledigen? (z. B. „Gib [Name] auf Discord Bescheid, dass ich mich zehn Minuten verspäte“)" }[chat.modus];
    if (feld.placeholder !== ph) feld.placeholder = ph;
  }
}

function nwTextHoehe() {
  const feld = nwFeld("nw-text");
  if (!feld) return;
  feld.style.height = "auto";
  feld.style.height = Math.min(feld.scrollHeight + 2, Math.round(window.innerHeight * 0.4)) + "px";
}

// =============================================================
//  Rechte Spalte: Arbeitsfläche
// =============================================================
const NW_TABS = [["kontext", "Kontext"], ["entwurf", "Entwurf"], ["quellen", "Quellen"], ["vorlagen", "Vorlagen"], ["einstellungen", "Einstellungen"]];

// Reiterleiste der Arbeitsfläche. „Einstellungen“ steht als Zahnrad ganz rechts –
// so passen alle Reiter auch in die schmale Spalte, ohne abgeschnitten zu werden.
function nwTabsHtml(aktiv, zusatz = () => "") {
  return html`${NW_TABS.map(([k, label]) => {
    const symbol = k === "einstellungen";
    return html`<button type="button" role="tab" id="nw-reiter-${k}" aria-selected="${String(aktiv === k)}"
      class="nw-reiter ${aktiv === k ? "aktiv" : ""} ${symbol ? "nw-reiter-symbol" : ""}" data-action="nw-tab" data-tab="${k}"
      ${symbol ? html`title="${label}" aria-label="${label}"` : ""}>${symbol ? new SafeHtml(NW_ICON.zahnrad) : label}${zusatz(k)}</button>`;
  })}`;
}

function nwPanelZeichnen(chat) {
  const n = ui.nigel;
  const zaehler = {
    kontext: chat.akte_ids.filter((id) => byId("akten", id)).length + chat.paragraph_ids.length,
    quellen: nwQuellen(chat).paragraphen.length,
  };
  const hatEntwurf = !!String(chat.entwurf || "").trim();
  nwSetzen(nwEl("tabs"), nwTabsHtml(n.tab, (k) => k === "entwurf"
    ? (hatEntwurf ? html`<span class="nw-punkt" title="Entwurf vorhanden"></span>` : "")
    : zaehler[k] ? html`<span class="nw-zahl">${zaehler[k]}</span>` : ""));
  document.querySelectorAll("#main .nw-tab").forEach((el) => { el.hidden = el.dataset.tab !== n.tab; });
  if (n.tab === "kontext") nwKontextZeichnen(chat);
  if (n.tab === "entwurf") nwEntwurfZeichnen(chat);
  if (n.tab === "quellen") nwQuellenZeichnen(chat);
  if (n.tab === "vorlagen") nwVorlagenZeichnen(chat);
  if (n.tab === "einstellungen") nwEinstellungenZeichnen();
}

// ---------- Kontext ----------
function nwKontextZeichnen(chat) {
  const akten = chat.akte_ids.map((id) => byId("akten", id)).filter(Boolean);
  const auswahl = kiOffeneAkten().filter((a) => !chat.akte_ids.includes(a.id));
  nwSetzen(nwEl("k-akten"), html`<section class="nw-block">
    <h3>Akten <span class="nw-zahl-leise">${akten.length}/5</span></h3>
    ${akten.length ? html`<div class="nw-akten">${akten.map((a) => {
      const v = a.vorwuerfe || [];
      return html`<div class="nw-akte-karte">
        <div class="nw-akte-kopf"><span class="ki-badge">${a.number}</span>
          <span class="ki-status s-${norm(a.status || "").replace(/\s+/g, "-")}">${a.status || "–"}</span>
          <button type="button" class="nw-x" data-action="nw-akte-weg" data-id="${a.id}" aria-label="Entfernen" title="Aus dem Kontext entfernen">×</button></div>
        <strong>${a.title}</strong>
        <span class="nw-akte-meta">${mandantName(a)}${a.in_haft ? " · in Haft" : ""}${v.length ? ` · ${anzahl(v.length, "Vorwurf", "Vorwürfe")}` : ""}</span>
        ${v.length ? html`<span class="nw-akte-vorwuerfe">${v.slice(0, 4).map((x) => html`<span>${x.paragraph || "§"}${x.titel ? ` ${truncate(x.titel, 24)}` : ""}</span>`)}${v.length > 4 ? html`<span>+${v.length - 4}</span>` : ""}</span>` : ""}
        <a class="nw-akte-link" href="#/akten/${a.id}">Akte öffnen →</a>
      </div>`;
    })}</div>` : html`<p class="nw-hilfe">Noch keine Akte. Mit Akte kennt Nigel Sachverhalt, Tatvorwürfe, Beteiligte, Beweise und Verlauf.</p>`}
    ${akten.length < 5 ? html`<select data-change="nw-akte-hinzu" aria-label="Akte hinzufügen">
      <option value="">+ Akte hinzufügen …</option>
      ${auswahl.map((a) => html`<option value="${a.id}">${a.number} · ${truncate(a.title, 46)}${a.status === "Geschlossen" ? " (geschl.)" : ""}</option>`)}
    </select>` : ""}
  </section>`);

  const paras = chat.paragraph_ids.map((id) => byId("paragraphen", id)).filter(Boolean);
  nwSetzen(nwEl("k-paras"), paras.length ? html`<div class="nw-paras">${paras.map((p) => html`
    <details class="nw-para"><summary><span class="nw-para-nr">${nwZitat(p)}</span><span class="nw-para-titel">${p.titel || ""}</span>
      <button type="button" class="nw-x" data-action="nw-para-weg" data-id="${p.id}" aria-label="Lösen" title="Nicht mehr anheften">×</button></summary>
      <div class="gb-wortlaut">${p.text}</div></details>`)}</div>`
    : html`<p class="nw-hilfe">Angeheftete Paragraphen bekommt Nigel immer im vollen Wortlaut – zusätzlich zu dem, was er selbst nachschlägt.</p>`);

  const q = ui.nigel.paraQ;
  let treffer = [];
  if (q.trim().length >= 2) {
    const zitat = nwParagraphAusZitat(q);
    treffer = zitat ? [zitat] : [];
    for (const p of state.paragraphen) {
      if (treffer.length >= 8) break;
      if (p !== zitat && matches(q, p.nummer, p.titel, nwBuch(p).kuerzel, nwBuch(p).titel, p.text.slice(0, 600))) treffer.push(p);
    }
  }
  nwSetzen(nwEl("k-treffer"), q.trim().length >= 2 ? (treffer.length ? html`<div class="nw-treffer">${treffer.map((p) => {
    const dabei = chat.paragraph_ids.includes(p.id);
    return html`<button type="button" data-action="nw-para-hinzu" data-id="${p.id}" ${dabei || chat.paragraph_ids.length >= 20 ? "disabled" : ""}>
      <span class="nw-para-nr">${nwZitat(p)}</span><span class="nw-para-titel">${p.titel || truncate(p.text, 60)}</span>${dabei ? html`<small>angeheftet</small>` : ""}</button>`;
  })}</div>` : html`<p class="nw-hilfe">Kein Paragraph gefunden.</p>`) : "");

  const v = nwVorgaben();
  nwSetzen(nwEl("k-info"), html`<section class="nw-block nw-info">
    <h3>Das schlägt Nigel selbst nach</h3>
    <ul>
      <li>Gesetzbücher und Paragraphen im Wortlaut</li>
      <li>den Strafkatalog mit Geldstrafen und Haft</li>
      ${v.akten_werkzeuge && darf("akten_lesen") ? html`<li>Akten der Kanzlei, z. B. vergleichbare frühere Fälle</li>` : ""}
    </ul>
    <p class="nw-hilfe">Nigel sieht nur, was Sie selbst lesen dürfen. Inhalte gehen dafür an den KI-Anbieter.</p>
  </section>`);
}

// ---------- Google Docs ----------
// In diesen Modi schreibt Nigel einen Entwurf; mit Haken landet er als Google Doc statt im Entwurf-Feld
const NW_GDOC_MODI = ["schriftsatz", "ueberarbeiten"];
const NW_GDOC_SPEICHER = "wiwang-nigel-google-doc";

function nwGdocAn(chat) {
  const k = nwSchluessel(chat);
  if (ui.nigel.gdoc[k] !== undefined) return ui.nigel.gdoc[k];
  try { return localStorage.getItem(NW_GDOC_SPEICHER) === "1"; } catch { return false; }
}

const nwGdocVon = (m, j) => ((m.quellen && m.quellen.google_docs) || []).find((x) => x.teil === j && /^https:\/\/(docs|drive)\.google\.com\//.test(x.url || ""));

function nwGdocKnopf(m, j) {
  const g = nwGdocVon(m, j);
  if (g) return html`<a class="btn small gdoc-link" href="${g.url}" target="_blank" rel="noopener">${new SafeHtml(GDOC_ICON)} Google Doc öffnen</a>`;
  return gdocBereit() ? html`<button type="button" class="btn small" data-action="nw-gdoc" data-id="${m.id}" data-teil="${j}" title="Diesen Entwurf als Google Doc anlegen">${new SafeHtml(GDOC_ICON)} Als Google Doc</button>` : "";
}

// Entwurfsblock einer Antwort als Google Doc anlegen (mit Briefkopf und Unterschrift) → Link
async function nwGdocAnlegen(chat, m, teilNr) {
  const teile = nwTeile(m.text);
  const j = teilNr !== undefined ? teilNr : teile.findIndex((t) => t.entwurf);
  const teil = teile[j];
  if (!teil) throw new Error("In dieser Antwort steht kein Entwurf.");
  const akte = chat.akte_ids.map((id) => byId("akten", id)).find(Boolean);
  const anwalt = anwaltVon(akte);
  const titel = `${akte ? `${akte.number} – ` : ""}${chat.titel || "Entwurf von Nigel"}`;
  const div = document.createElement("div");
  div.innerHTML = String(html`<div class="nw-druck">${new SafeHtml(nwPlatzhalter(kiFormat(teil.md)))}</div>${unterschrift(anwalt)}`);
  const d = await gdocAnlegen({ titel, html: gdocBlatt(gdocInhalt(div), [fmt.datum(new Date()), anwalt.name]), akte: akte ? akte.id : null });
  const quellen = m.quellen && !Array.isArray(m.quellen) ? m.quellen : {};
  m.quellen = { ...quellen, google_docs: [...(quellen.google_docs || []).filter((x) => x.teil !== j), { teil: j, url: d.url, titel }] };
  const { error } = await db.from("ki_nachrichten").update({ quellen: m.quellen }).eq("id", m.id);
  if (error) console.warn(error);
  if (akte) await gdocInAkte(akte.id, titel, d.url);
  scheduleRender();
  return d.url;
}

// ---------- Entwurf ----------
function nwEntwurfZeichnen(chat) {
  const n = ui.nigel;
  const text = String(chat.entwurf || "");
  const leer = !text.trim();
  // Ein leerer Entwurf hat keine Vorschau – dann gleich das Schreibfeld zeigen
  const vorschau = n.entwurfAnsicht === "vorschau" && !leer;
  const vorher = n.entwurfVorher[nwSchluessel(chat)];
  const verlauf = nwVerlauf(chat);
  const letzte = [...verlauf].reverse().find((m) => m.rolle === "ki");
  const vorschlagTeil = letzte && letzte.vorschlag ? nwTeile(letzte.text).find((t) => t.entwurf) : null;
  const offenerVorschlag = vorschlagTeil && vorschlagTeil.md.trim() !== text.trim() && letzte.modus === "ueberarbeiten" ? letzte : null;
  const woerter = leer ? 0 : text.trim().split(/\s+/).length;
  const lauf = chat.id && n.laeuft[chat.id];
  nwSetzen(nwEl("e-kopf"), html`
    ${offenerVorschlag ? html`<div class="nw-vorschlag">
      <span><strong>Nigel hat den Entwurf überarbeitet.</strong> Vorschlag ansehen und übernehmen?</span>
      <span class="nw-zeile"><button type="button" class="btn small gold" data-action="nw-in-entwurf" data-id="${offenerVorschlag.id}">Übernehmen</button>
      <button type="button" class="btn small" data-action="nw-zur-nachricht" data-id="${offenerVorschlag.id}">Ansehen</button></span>
    </div>` : ""}
    ${lauf && lauf.modus === "ueberarbeiten" ? html`<div class="nw-vorschlag leise"><span class="spinner"></span> Nigel überarbeitet den Entwurf …</div>` : ""}
    <div class="nw-entwurf-leiste">
      <div class="nw-segment" role="group" aria-label="Ansicht">
        <button type="button" class="${vorschau ? "" : "aktiv"}" aria-pressed="${String(!vorschau)}" data-action="nw-entwurf-ansicht" data-ansicht="bearbeiten">Bearbeiten</button>
        <button type="button" class="${vorschau ? "aktiv" : ""}" aria-pressed="${String(vorschau)}" data-action="nw-entwurf-ansicht" data-ansicht="vorschau" ${leer ? html`disabled title="Noch kein Entwurf"` : ""}>Vorschau</button>
      </div>
      <span class="nw-hilfe">${anzahl(woerter, "Wort", "Wörter")}</span>
      <span class="spacer"></span>
      ${vorher !== undefined ? html`<button type="button" class="btn small ruhig" data-action="nw-entwurf-zurueck" title="Letzte Übernahme rückgängig machen">${new SafeHtml(NW_ICON.nochmal)} Rückgängig</button>` : ""}
      ${leer ? "" : html`<button type="button" class="nw-icon gefahr" data-action="nw-entwurf-leeren" title="Entwurf leeren" aria-label="Entwurf leeren">${new SafeHtml(NW_ICON.muell)}</button>`}
    </div>
    ${leer ? "" : html`<div class="nw-entwurf-export">
      <button type="button" class="btn small primary" data-action="nw-entwurf-drucken" title="Mit Briefkopf drucken oder als PDF speichern">Drucken / PDF</button>
      <button type="button" class="btn small" data-action="nw-entwurf-kopieren">Kopieren</button>
      <button type="button" class="btn small" data-action="nw-entwurf-in-akte" title="In den Verlauf einer Akte übernehmen">In Akte</button>
      <button type="button" class="btn small" data-action="nw-entwurf-laden" title="Als Markdown-Datei (.md) herunterladen">${new SafeHtml(NW_ICON.laden)} .md</button>
    </div>`}`);
  const feld = nwFeld("nw-entwurf");
  feld.hidden = vorschau;
  if (document.activeElement !== feld && feld.value !== text) feld.value = text;
  const vor = nwEl("e-vorschau");
  vor.hidden = !vorschau;
  if (vorschau) nwSetzen(vor, new SafeHtml(nwPlatzhalter(kiFormat(text))));
  // Überarbeiten erst, wenn es etwas zu überarbeiten gibt (vorher nur ein Hinweis statt ausgegrauter Knöpfe)
  const form = document.querySelector("#main .nw-ueberarbeiten");
  const darfUeberarbeiten = nwModusErlaubt("ueberarbeiten");
  if (form) form.hidden = leer || !darfUeberarbeiten;
  nwSetzen(nwEl("e-chips"), html`${NW_UEBERARBEITEN.map((t) => html`<button type="button" class="ki-chip" data-action="nw-ueberarbeiten-chip" data-text="${t}" ${lauf ? "disabled" : ""}>${t}</button>`)}`);
  const knopf = form && form.querySelector('button[type="submit"]');
  if (knopf) knopf.disabled = !!lauf;
  nwSetzen(nwEl("e-hinweis"), leer ? html`<p class="nw-hilfe nw-entwurf-tipp">Tipp: Im Modus „Schriftsatz“ landet Nigels erster Entwurf automatisch hier. Danach können Sie ihn hier von Nigel überarbeiten lassen.</p>`
    : !darfUeberarbeiten ? html`<p class="nw-hilfe">Überarbeiten durch Nigel ist in der Kanzlei nicht freigegeben (Modus „Schriftsatz“).</p>` : "");
}

function nwEntwurfSetzen(chat, text, meldung) {
  const k = nwSchluessel(chat);
  ui.nigel.entwurfVorher[k] = chat.entwurf || "";
  chat.entwurf = text;
  const feld = nwFeld("nw-entwurf");
  if (feld && nwAktiverChat() === chat) feld.value = text;
  nwSpeichernLeise(chat, { entwurf: text });
  ui.nigel.tab = "entwurf";
  if (!nwHandy()) ui.nigel.panel = true; // Arbeitsfläche zeigen, damit man den Entwurf auch sieht
  if (meldung) toast(meldung);
  scheduleRender();
}

// ---------- Quellen ----------
function nwQuellen(chat) {
  const paragraphen = [], akten = [];
  for (const m of nwVerlauf(chat)) {
    if (m.rolle !== "ki" || !m.quellen) continue;
    for (const q of m.quellen.paragraphen || []) if (!paragraphen.includes(q)) paragraphen.push(q);
    for (const a of m.quellen.akten || []) if (!akten.some((x) => x.id === a.id)) akten.push(a);
  }
  return { paragraphen, akten };
}

function nwQuellenZeichnen(chat) {
  const { paragraphen, akten } = nwQuellen(chat);
  nwSetzen(nwEl("quellen"), html`
    <section class="nw-block">
      <h3>Nachgeschlagene Paragraphen <span class="nw-zahl-leise">${paragraphen.length}</span></h3>
      ${paragraphen.length ? html`<div class="nw-paras">${paragraphen.map((q) => {
        const p = nwParagraphAusZitat(q);
        if (!p) return html`<div class="nw-para leer"><span class="nw-para-nr">${q}</span></div>`;
        const dabei = chat.paragraph_ids.includes(p.id);
        return html`<details class="nw-para"><summary><span class="nw-para-nr">${q}</span><span class="nw-para-titel">${p.titel || ""}</span></summary>
          <div class="gb-wortlaut">${p.text}</div>
          <div class="nw-zeile">
            <button type="button" class="btn small" data-action="nw-para-hinzu" data-id="${p.id}" ${dabei ? "disabled" : ""}>${dabei ? "Angeheftet" : "Anheften"}</button>
            <a class="btn small" href="#/gesetze/${p.gesetzbuch_id}/${p.id}">In Gesetzen öffnen</a>
            <button type="button" class="btn small" data-action="nw-zitat-einfuegen" data-q="${q}">In Frage einfügen</button>
          </div></details>`;
      })}</div>` : html`<p class="nw-hilfe">Sobald Nigel Paragraphen nachschlägt, stehen sie hier – mit Wortlaut, zum Anheften.</p>`}
    </section>
    ${akten.length ? html`<section class="nw-block"><h3>Gelesene Akten</h3>
      <div class="nw-treffer">${akten.map((a) => html`<a href="#/akten/${a.id}"><span class="nw-para-nr">${a.number}</span><span class="nw-para-titel">${a.title || ""}</span></a>`)}</div></section>` : ""}`);
}

// ---------- Vorlagen ----------
function nwAlleVorlagen() {
  return [
    ...NW_VORLAGEN_STANDARD.map((v, i) => ({ ...v, key: "s" + i, art: "standard" })),
    ...ui.nigel.vorlagen.map((v) => ({ ...v, key: v.id, art: v.user_id ? "eigene" : "kanzlei", akte: /dieser Akte|der Akte|diese Akte/i.test(v.text) })),
  ];
}

function nwVorlagenZeichnen(chat) {
  const alle = nwAlleVorlagen();
  const kanzleiDarf = darf("ki_verwalten");
  const gruppe = (titel, art, liste, knopf) => html`<section class="nw-block">
    <div class="nw-block-kopf"><h3>${titel}</h3>${knopf || ""}</div>
    ${liste.length ? html`<div class="nw-vorlagen">${liste.map((v) => html`
      <div class="nw-vorlage ${nwModusErlaubt(v.modus) ? "" : "gesperrt"}">
        <button type="button" class="nw-vorlage-haupt" data-action="nw-vorlage" data-key="${v.key}">
          <span class="nw-modus-badge m-${v.modus}">${NW_MODUS_NAME[v.modus] || v.modus}</span>
          <strong>${v.titel}</strong><span>${truncate(v.text, 110)}</span></button>
        ${art === "eigene" || (art === "kanzlei" && kanzleiDarf) ? html`<button type="button" class="nw-icon" data-action="nw-vorlage-bearbeiten" data-id="${v.id}" aria-label="Bearbeiten">${new SafeHtml(NW_ICON.stift)}</button>` : ""}
      </div>`)}</div>` : html`<p class="nw-hilfe">${art === "eigene" ? "Speichern Sie Aufträge, die Sie öfter brauchen." : "Noch keine."}</p>`}
  </section>`;
  nwSetzen(nwEl("vorlagen"), html`
    <p class="nw-hilfe" style="margin-top:0">Ein Klick setzt Auftrag und Modus ins Eingabefeld – vor dem Senden können Sie ihn noch anpassen.</p>
    ${gruppe("Eigene Vorlagen", "eigene", alle.filter((v) => v.art === "eigene"),
      html`<button type="button" class="btn small" data-action="nw-vorlage-neu" data-art="eigene">+ Neu</button>`)}
    ${gruppe("Vorlagen der Kanzlei", "kanzlei", alle.filter((v) => v.art === "kanzlei"),
      kanzleiDarf ? html`<button type="button" class="btn small" data-action="nw-vorlage-neu" data-art="kanzlei">+ Neu</button>` : "")}
    ${gruppe("Standard", "standard", alle.filter((v) => v.art === "standard"))}`);
}

// ---------- Einstellungen ----------
function nwEinstellungenZeichnen() {
  const p = ui.nigel.profil;
  const v = nwVorgaben();
  const auswahl = (key, optionen, aktiv = p[key]) => html`<div class="nw-segment breit" role="group">${optionen.map(([wert, label]) => {
    const an = String(aktiv) === String(wert);
    return html`<button type="button" class="${an ? "aktiv" : ""}" aria-pressed="${String(an)}" data-action="nw-einstellung" data-key="${key}" data-wert="${wert}">${label}</button>`;
  })}</div>`;
  const stufen = { low: "Schnell", medium: "Gründlich", high: "Sehr gründlich" };
  nwSetzen(nwEl("einstellungen"), html`
    <section class="nw-block">
      <h3>Sicht von Nigel</h3>
      ${auswahl("perspektive", [["verteidigung", "Verteidigung"], ["staatsanwaltschaft", "Staatsanwaltschaft"]], p.perspektive === "staatsanwaltschaft" ? "staatsanwaltschaft" : "verteidigung")}
      <p class="nw-hilfe">Verteidigung: Nigel hilft aus Sicht der Kanzlei und ihrer Mandanten. Staatsanwaltschaft: Er sagt Ihnen, was Sie als Staatsanwalt tun können, sollten und müssen. Gilt auch für das iFruit-Handy.</p>
      <h3>Crazy-Modus</h3>
      ${auswahl("crazy", [["false", "Aus"], ["true", "An"]], String(p.crazy === true))}
      <p class="nw-hilfe">Nigel ohne Butler-Benimm und ohne Themen-Beschränkung: Er redet über alles und mit jedem Ton. Seine Aufgaben (Recht und Organisatorisches) erledigt er trotzdem. Die Grundregeln des KI-Anbieters gelten weiterhin.</p>
      <h3>Antwortlänge</h3>
      ${auswahl("laenge", [["knapp", "Knapp"], ["normal", "Normal"], ["ausfuehrlich", "Ausführlich"]])}
      <h3>Gründlichkeit</h3>
      ${auswahl("gruendlichkeit", [["", "Standard"], ...["low", "medium", "high"].filter((s) => ["low", "medium", "high"].indexOf(s) <= ["low", "medium", "high"].indexOf(v.reasoning_max)).map((s) => [s, stufen[s]])])}
      <p class="nw-hilfe">Wie lange Nigel nachdenkt. Gründlicher = bessere Prüfung, aber langsamer.${v.reasoning_max !== "high" ? ` Die Kanzlei erlaubt höchstens „${stufen[v.reasoning_max]}“.` : ""}</p>
      <label class="check nw-check"><input type="checkbox" data-change="nw-einstellung-check" data-key="wortlaut" ${p.wortlaut !== false ? "checked" : ""}> Wortlaut der Paragraphen zitieren</label>
      <h3>Standardmodus für neue Aufgaben</h3>
      ${auswahl("modus", NW_MODI.filter((m) => nwModusErlaubt(m.key)).map((m) => [m.key, m.label]))}
      <h3>Senden mit</h3>
      ${auswahl("senden", [["enter", "Enter"], ["strg", "Strg + Enter"]])}
      ${darf("ki_assistent") ? html`<h3>Kosten bei Antworten</h3>
      ${auswahl("anzeige_antwort", KI_ANZEIGEN.map(([k, l]) => [k, l]), kiAnzeige("antwort"))}
      <h3>Kontingent-Anzeige</h3>
      ${auswahl("anzeige_kontingent", KI_ANZEIGEN.map(([k, l]) => [k, l]), kiAnzeige("kontingent"))}
      <p class="nw-hilfe">Prozent = Anteil an Ihrem Monatsbudget.</p>` : ""}
      <p class="nw-hilfe">Länge und Gründlichkeit gelten auch für das iFruit-Handy.</p>
    </section>
    <section class="nw-block">
      <h3>${darf("ki_verwalten") ? "KI-Budget diesen Monat" : "Kontingent diesen Monat"}</h3>
      ${kiBudgetHtml((ui.assistent.info || {}).budget, kiAnzeige("kontingent"))}
      ${darf("ki_verwalten") && v.kosten_max ? html`<p class="nw-hilfe">Eine Anfrage darf höchstens <strong>${nwDollar(v.kosten_max)}</strong> kosten. Reicht das nicht, schlägt Nigel weniger nach und antwortet kürzer.</p>` : ""}
      <p class="nw-hilfe">Abgerechnet wird, was eine Anfrage tatsächlich kostet – aufwendige Modi verbrauchen also automatisch mehr. ${darf("ki_verwalten") ? "" : "Das Kontingent legt fest, wer „Nigel verwalten“ darf; "}es gilt pro Kalendermonat (UTC).</p>
    </section>
    ${darf("ki_verwalten") ? html`<section class="nw-block">
      <h3>Für die ganze Kanzlei</h3>
      <p class="nw-hilfe">KI-Budget (Deckel, Grundwert je Rang, Budget je Mitglied) und Kanzlei-Vorgaben für Nigel stellen Sie an einem Ort ein.</p>
      <a class="btn small" href="#/team" data-action="personal-tab" data-tab="nigel">Personal → Nigel öffnen</a>
    </section>` : ""}`);
}

// Kanzlei-Vorgaben für Nigel als Karte (Personal → Nigel; nur mit „Nigel verwalten“)
function nwVorgabenKarte() {
  const v = nwVorgaben();
  const stufen = { low: "Schnell", medium: "Gründlich", high: "Sehr gründlich" };
  return html`<div class="card">
    <div class="card-head"><div><h2>Kanzlei-Vorgaben für Nigel</h2>
      <p class="muted small" style="margin:0">Gilt für alle Mitglieder – im Arbeitsbereich und auf dem iFruit-Handy.</p></div>
      <button type="button" class="btn small" data-action="nw-vorgaben">Bearbeiten</button></div>
    <dl class="facts">
      <div><dt>Max. Kosten pro Anfrage</dt><dd>${v.kosten_max ? nwDollar(v.kosten_max) : "kein Limit"}</dd></div>
      <div><dt>Höchste Gründlichkeit</dt><dd>${stufen[v.reasoning_max]}</dd></div>
      <div><dt>Freigegebene Modi</dt><dd>${["Rechtsfrage", ...NW_MODI.filter((m) => m.key !== "frage" && v.modi.includes(m.key)).map((m) => m.label)].join(", ")}</dd></div>
      <div><dt>Akten durchsuchen</dt><dd>${v.akten_werkzeuge ? "erlaubt" : "aus"}</dd></div>
      <div><dt>Discord (Organisatorisch)</dt><dd>${v.modi.includes("orga") && v.discord ? `erlaubt · #${v.discord_kanal}` : "aus"}</dd></div>
      <div><dt>Hausregeln</dt><dd>${v.anweisungen ? truncate(v.anweisungen, 140) : "keine"}</dd></div>
    </dl>
    <p class="muted small" style="margin:0">Kanzlei-Vorlagen für Nigel legen Sie im Arbeitsbereich unter <a href="#/nigel">Nigel → Vorlagen</a> an.</p>
  </div>`;
}

// =============================================================
//  Aktionen
// =============================================================
function nwNachrichtVon(id) {
  const chat = nwAktiverChat();
  return { chat, m: nwVerlauf(chat).find((x) => x.id === id) };
}

async function nwInAkte(text, titel) {
  const chat = nwAktiverChat();
  const eigene = chat.akte_ids.map((id) => byId("akten", id)).filter(Boolean);
  const speichern = (akteId) => attempt(() => insertRow("eintraege", { akte_id: akteId, art: "Intern", text: `Nigel (KI-Butler) – ${titel}:\n${text}` }), "Im Verlauf der Akte gespeichert");
  if (eigene.length === 1) return speichern(eigene[0].id);
  openForm({
    title: "In den Verlauf einer Akte",
    fields: [{ name: "akte", label: "Akte", type: "select", required: true, options: eigene.length ? eigene.map((a) => ({ value: a.id, label: akteLabel(a) })) : akteOptions() }],
    submitLabel: "Speichern",
    onSubmit: async (v) => { if (!(await speichern(v.akte))) throw new Error("Speichern fehlgeschlagen"); },
  });
}

function nwVorlageFormular(v, art) {
  const kanzlei = art === "kanzlei" || (v && !v.user_id);
  openForm({
    title: v ? "Vorlage bearbeiten" : kanzlei ? "Neue Vorlage für die Kanzlei" : "Neue eigene Vorlage",
    intro: kanzlei ? "Kanzlei-Vorlagen sehen alle Mitglieder, die Nigel nutzen dürfen." : "Eigene Vorlagen sehen nur Sie.",
    fields: [
      { name: "titel", label: "Titel", required: true },
      { name: "modus", label: "Modus", type: "select", required: true, options: NW_MODI.map((m) => ({ value: m.key, label: m.label })) },
      { name: "text", label: "Auftrag an Nigel", type: "textarea", rows: 6, required: true, help: "Bezieht sich der Auftrag auf eine Akte, schreiben Sie „dieser Akte“." },
    ],
    values: v || { modus: nwAktiverChat()?.modus || "frage", text: nwFeld("nw-text")?.value || "" },
    onSubmit: async (w) => {
      if (v) {
        const { data, error } = await db.from("ki_vorlagen").update(w).eq("id", v.id).select().single();
        if (error) throw error;
        Object.assign(v, data);
      } else {
        const { data, error } = await db.from("ki_vorlagen").insert({ ...w, user_id: kanzlei ? null : state.me.id, sortierung: 100 }).select().single();
        if (error) throw error;
        ui.nigel.vorlagen.push(data);
      }
      toast("Vorlage gespeichert");
      scheduleRender();
    },
    onDelete: v ? async () => {
      if (!confirm(`Vorlage „${v.titel}“ löschen?`)) return false;
      const { error } = await db.from("ki_vorlagen").delete().eq("id", v.id);
      if (error) throw error;
      ui.nigel.vorlagen = ui.nigel.vorlagen.filter((x) => x.id !== v.id);
      scheduleRender();
    } : undefined,
  });
}

// Chat vom iFruit-Handy in den Arbeitsbereich übernehmen
async function nwVomHandy() {
  const s = ui.assistent;
  if (!s.verlauf.length) return;
  if (ui.nigel.fehlt) return toast("Dafür fehlt noch das Datenbank-Update 9.", "error");
  try {
    const chat = { titel: nwChatTitel((s.verlauf.find((m) => m.rolle === "nutzer") || {}).text), modus: "frage", akte_ids: s.akteId ? [s.akteId] : [], paragraph_ids: [], notiz: "", entwurf: "", angeheftet: false };
    const { data, error } = await db.from("ki_chats").insert(chat).select().single();
    if (error) throw error;
    const { data: msgs, error: e2 } = await db.from("ki_nachrichten").insert(s.verlauf.map((m, i) => ({
      chat_id: data.id, rolle: m.rolle, text: m.text, modus: "frage",
      quellen: { paragraphen: m.quellen || [], akten: [] },
      created_at: new Date(new Date(m.zeit || Date.now()).getTime() + i).toISOString(),
    }))).select();
    if (e2) throw e2;
    ui.nigel.chats.unshift(data);
    ui.nigel.nachrichten[data.id] = msgs.sort((a, b) => a.created_at.localeCompare(b.created_at));
    s.verlauf = [];
    kiSpeichern();
    if (s.offen) kiSchliessen();
    toast("Handy-Chat übernommen");
    go("nigel/" + data.id);
  } catch (e) {
    console.error(e);
    toast(errorText(e), "error");
  }
}

// Zurück zum Chat: Handy zeigt wieder den Chat, auf Tablet/Laptop schließen Chat-Liste und
// Arbeitsfläche, wenn sie als Schublade über dem Chat liegen (sonst verdecken sie das Eingabefeld)
function nwSchubladeZu() {
  ui.nigel.ansicht = "chat";
  if (nwSchublade()) ui.nigel.panel = false;
  scheduleRender();
}

// Neue Aufgabe (optional mit Akte und Modus), z. B. aus einer Akte heraus
function nwNeueAufgabe(werte = {}) {
  ui.nigel.neu = nwNeuerChat(werte);
  ui.nigel.angezeigt = undefined;
  ui.nigel.ansicht = "chat";
  go("nigel");
}

Object.assign(ACTIONS, {
  "nw-erneut": () => { ui.nigel.fehler = ""; nwLaden(); },
  "nw-neu": () => nwNeueAufgabe(),
  "nw-mit-akte": (d) => nwNeueAufgabe({ akte_ids: [d.id] }),
  "nw-vom-handy": () => nwVomHandy(),
  "ki-arbeitsbereich": () => { if (ui.assistent.verlauf.length) nwVomHandy(); else { kiSchliessen(); nwNeueAufgabe({ akte_ids: ui.assistent.akteId ? [ui.assistent.akteId] : [] }); } },
  "nw-ansicht": (d) => { ui.nigel.ansicht = d.ansicht; scheduleRender(); },
  "nw-drawer-zu": () => nwSchubladeZu(),
  "nw-panel-zu": () => { ui.nigel.panel = false; ui.nigel.ansicht = "chat"; scheduleRender(); },
  "nw-v-modus": (d) => { ui.nigel.vorschauModus = d.modus; scheduleRender(); },
  "nw-panel": () => {
    if (nwHandy()) ui.nigel.ansicht = ui.nigel.ansicht === "panel" ? "chat" : "panel";
    else ui.nigel.panel = !ui.nigel.panel;
    scheduleRender();
  },
  "nw-tab": (d) => {
    ui.nigel.tab = d.tab;
    if (nwHandy()) ui.nigel.ansicht = "panel";
    else ui.nigel.panel = true;
    scheduleRender();
    if (d.tab === "kontext" && !nigelNurAnsehen() && !nwTouch()) setTimeout(() => { const s = document.querySelector('#main [data-change="nw-akte-hinzu"]'); if (s && !nwAktiverChat().akte_ids.length) s.focus(); }, 30);
  },
  "nw-modus": (d) => {
    const chat = nwAktiverChat();
    if (!chat || !nwModusErlaubt(d.modus) || chat.modus === d.modus) return;
    chat.modus = d.modus;
    if (chat.id) nwSpeichernLeise(chat, { modus: d.modus });
    scheduleRender();
    // Auf Touch-Geräten würde das Fokussieren die Bildschirmtastatur öffnen – dort nur am Desktop fokussieren
    const feld = !nwTouch() && nwFeld("nw-text");
    if (feld) feld.focus({ preventScroll: true });
  },
  "nw-umbenennen": () => {
    const chat = nwAktiverChat();
    if (!chat) return;
    openForm({ title: "Chat umbenennen", fields: [{ name: "titel", label: "Titel", required: true }], values: { titel: chat.titel },
      onSubmit: async (v) => { await nwSpeichern(chat, { titel: truncate(v.titel, 120) }); scheduleRender(); } });
  },
  "nw-anheften": () => { const chat = nwAktiverChat(); if (chat) nwSpeichernLeise(chat, { angeheftet: !chat.angeheftet }); },
  "nw-loeschen": async () => {
    const chat = nwAktiverChat();
    if (!chat || !chat.id || !confirm(`Chat „${chat.titel}“ mit allen Nachrichten und dem Entwurf löschen?`)) return;
    chat._geloescht = true;
    nwTimerLoeschen(chat);
    if (ui.nigel.laeuft[chat.id]) ui.nigel.laeuft[chat.id].abbruch.abort(); // laufende Anfrage nicht ins Leere schreiben lassen
    const { error } = await db.from("ki_chats").delete().eq("id", chat.id);
    if (error) { chat._geloescht = false; return toast(errorText(error), "error"); }
    ui.nigel.chats = ui.nigel.chats.filter((c) => c.id !== chat.id);
    delete ui.nigel.nachrichten[chat.id];
    toast("Chat gelöscht");
    nwNeueAufgabe();
  },
  "nw-export": () => {
    const chat = nwAktiverChat();
    const akten = chat.akte_ids.map((id) => byId("akten", id)).filter(Boolean);
    const teile = [`# ${chat.titel}`, `*${NW_MODUS_NAME[chat.modus]} · ${fmt.datumZeit(chat.created_at)}${akten.length ? ` · Akten: ${akten.map((a) => a.number).join(", ")}` : ""}*`];
    for (const m of nwVerlauf(chat)) {
      teile.push(`## ${m.rolle === "ki" ? "Nigel" : myName()} – ${fmt.datumZeit(m.created_at)}`, m.text.replace(/^:::entwurf\s*$/gm, "---").replace(/^:::\s*$/gm, "---"));
    }
    if (String(chat.entwurf || "").trim()) teile.push("## Entwurf", chat.entwurf);
    downloadFile(`Nigel – ${chat.titel.replace(/[\\/:*?"<>|]/g, "")}.md`, teile.join("\n\n"), "text/markdown;charset=utf-8");
  },
  "nw-abbrechen": () => {
    const chat = nwAktiverChat();
    const lauf = chat && chat.id && ui.nigel.laeuft[chat.id];
    if (lauf) lauf.abbruch.abort();
  },
  "nw-kopieren": async (d) => {
    const { m } = nwNachrichtVon(d.id);
    if (m && await copyText(m.text.replace(/^:::(entwurf)?\s*$/gm, "").trim())) toast("Kopiert");
  },
  "nw-gdoc": async (d) => {
    const { chat, m } = nwNachrichtVon(d.id);
    if (!m) return;
    const fenster = gdocFenster();
    toast("Google Doc wird angelegt …");
    try { fenster.zeigen(await nwGdocAnlegen(chat, m, Number(d.teil))); toast("Google Doc angelegt."); }
    catch (e) { fenster.schliessen(); console.error(e); toast(e.message || "Google Doc konnte nicht angelegt werden.", "error"); }
  },
  "nw-in-entwurf": (d) => {
    const { chat, m } = nwNachrichtVon(d.id);
    if (!m) return;
    const teile = nwTeile(m.text);
    const teil = d.teil !== undefined ? teile[Number(d.teil)] : teile.find((t) => t.entwurf);
    const text = teil ? teil.md : m.text;
    const bisher = String(chat.entwurf || "").trim();
    // Überarbeitungen ersetzen den Entwurf, alles andere wird angehängt
    if (!bisher || m.modus === "ueberarbeiten") nwEntwurfSetzen(chat, text, "In den Entwurf übernommen");
    else nwEntwurfSetzen(chat, bisher + "\n\n---\n\n" + text, "An den Entwurf angehängt");
  },
  "nw-zur-nachricht": (d) => {
    const el = document.querySelector(`#main [data-action="nw-kopieren"][data-id="${CSS.escape(d.id)}"]`);
    nwSchubladeZu();
    if (el) setTimeout(() => el.closest(".nw-msg").scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  },
  "nw-in-akte": (d) => {
    const { m } = nwNachrichtVon(d.id);
    if (m) nwInAkte(m.text.replace(/^:::(entwurf)?\s*$/gm, "").trim(), NW_MODUS_NAME[m.modus] || "Antwort");
  },
  "nw-aufgaben": (d) => {
    const { chat, m } = nwNachrichtVon(d.id);
    const punkte = m ? nwCheckliste(m.text) : [];
    if (!punkte.length) return;
    const akten = chat.akte_ids.map((id) => byId("akten", id)).filter(Boolean);
    openForm({
      title: "Aufgaben aus Nigels Checkliste",
      intro: "Gewählte Punkte werden als Aufgaben angelegt.",
      fields: [
        { name: "punkte", label: "Aufgaben", type: "checks", options: punkte.map((p) => ({ value: p, label: truncate(p, 120) })) },
        { name: "akte", label: "Akte", type: "select", options: akten.length ? akten.map((a) => ({ value: a.id, label: akteLabel(a) })) : akteOptions(), half: true },
        { name: "zustaendig", label: "Zuständig", type: "select", options: teamOptions, half: true },
        { name: "faellig", label: "Fällig am", type: "date", half: true },
      ],
      values: { punkte, akte: akten[0] ? akten[0].id : "", zustaendig: state.me.id },
      submitLabel: "Aufgaben anlegen",
      onSubmit: async (v) => {
        if (!v.punkte.length) throw new Error("Bitte mindestens einen Punkt wählen.");
        await insertRows("aufgaben", v.punkte.map((text) => ({ text: truncate(text, 300), akte_id: v.akte || null, zustaendig: v.zustaendig || null, faellig: v.faellig || null })));
        toast(`${anzahl(v.punkte.length, "Aufgabe", "Aufgaben")} angelegt`);
      },
    });
  },
  "nw-nochmal": async () => {
    const chat = nwAktiverChat();
    const liste = nwVerlauf(chat);
    const letzte = liste[liste.length - 1];
    if (!letzte || letzte.rolle !== "ki" || ui.nigel.laeuft[chat.id]) return;
    const frage = [...liste].reverse().find((m) => m.rolle === "nutzer");
    const { error } = await db.from("ki_nachrichten").delete().eq("id", letzte.id);
    if (error) return toast(errorText(error), "error");
    liste.pop();
    nwAnfrage(chat, letzte.modus || (frage && frage.modus) || chat.modus, null);
  },
  "nw-bearbeiten": async (d) => {
    const chat = nwAktiverChat();
    const liste = nwVerlauf(chat);
    const i = Number(d.i);
    const m = liste[i];
    if (!m || ui.nigel.laeuft[chat.id]) return;
    const danach = liste.length - i - 1;
    if (danach && !confirm(`Frage ändern? Die ${anzahl(danach, "Nachricht", "Nachrichten")} danach werden dabei entfernt.`)) return;
    const ids = liste.slice(i).map((x) => x.id);
    const { error } = await db.from("ki_nachrichten").delete().in("id", ids);
    if (error) return toast(errorText(error), "error");
    liste.splice(i);
    if (m.modus && m.modus !== "ueberarbeiten" && nwModusErlaubt(m.modus)) chat.modus = m.modus;
    const feld = nwFeld("nw-text");
    feld.value = m.text;
    nwTextHoehe();
    feld.focus();
    scheduleRender();
  },
  "nw-quelle": (d) => {
    const p = nwParagraphAusZitat(d.q);
    if (!p) return;
    ui.nigel.tab = "quellen";
    if (nwHandy()) ui.nigel.ansicht = "panel";
    else ui.nigel.panel = true;
    scheduleRender();
    setTimeout(() => {
      const el = [...document.querySelectorAll('#main [data-nw="quellen"] details')].find((x) => x.querySelector(".nw-para-nr").textContent === d.q);
      if (el) { el.open = true; el.scrollIntoView({ behavior: "smooth", block: "nearest" }); el.classList.add("markiert"); setTimeout(() => el.classList.remove("markiert"), 1600); }
    }, 40);
  },
  "nw-zitat-einfuegen": (d) => {
    const feld = nwFeld("nw-text");
    feld.value = (feld.value ? feld.value.trimEnd() + " " : "") + d.q + " ";
    nwTextHoehe();
    nwSchubladeZu(); // Eingabefeld sichtbar machen
    feld.focus();
  },
  "nw-akte-weg": (d) => {
    const chat = nwAktiverChat();
    nwSpeichernLeise(chat, { akte_ids: chat.akte_ids.filter((id) => id !== d.id) });
  },
  "nw-para-hinzu": (d) => {
    const chat = nwAktiverChat();
    if (chat.paragraph_ids.includes(d.id) || chat.paragraph_ids.length >= 20) return;
    nwSpeichernLeise(chat, { paragraph_ids: [...chat.paragraph_ids, d.id] });
  },
  "nw-para-weg": (d, el, e) => {
    if (e) e.stopPropagation();
    const chat = nwAktiverChat();
    nwSpeichernLeise(chat, { paragraph_ids: chat.paragraph_ids.filter((id) => id !== d.id) });
  },
  "nw-vorlage": (d) => {
    const v = nwAlleVorlagen().find((x) => x.key === d.key);
    if (!v) return;
    const chat = nwAktiverChat();
    if (nwModusErlaubt(v.modus) && chat.modus !== v.modus) {
      chat.modus = v.modus;
      if (chat.id) nwSpeichernLeise(chat, { modus: v.modus });
    }
    const feld = nwFeld("nw-text");
    feld.value = v.text;
    nwTextHoehe();
    nwSchubladeZu(); // Eingabefeld sichtbar machen (Handy: zurück zum Chat, Tablet: Schublade zu)
    setTimeout(() => { feld.focus(); feld.setSelectionRange(v.text.length, v.text.length); }, 20);
    if (v.akte && !chat.akte_ids.length) toast("Diese Vorlage braucht eine Akte – bitte unter Kontext wählen.");
  },
  "nw-vorlage-neu": (d) => nwVorlageFormular(null, d.art),
  "nw-vorlage-bearbeiten": (d) => { const v = ui.nigel.vorlagen.find((x) => x.id === d.id); if (v) nwVorlageFormular(v); },
  "nw-entwurf-ansicht": (d) => { ui.nigel.entwurfAnsicht = d.ansicht; scheduleRender(); },
  "nw-entwurf-zurueck": () => {
    const chat = nwAktiverChat();
    const k = nwSchluessel(chat);
    const vorher = ui.nigel.entwurfVorher[k];
    if (vorher === undefined) return;
    delete ui.nigel.entwurfVorher[k];
    chat.entwurf = vorher;
    nwFeld("nw-entwurf").value = vorher;
    nwSpeichernLeise(chat, { entwurf: vorher });
    toast("Rückgängig gemacht");
  },
  "nw-entwurf-kopieren": async () => { if (await copyText(nwAktiverChat().entwurf || "")) toast("Entwurf kopiert"); },
  "nw-entwurf-laden": () => {
    const chat = nwAktiverChat();
    downloadFile(`Entwurf – ${chat.titel.replace(/[\\/:*?"<>|]/g, "")}.md`, chat.entwurf || "", "text/markdown;charset=utf-8");
  },
  "nw-entwurf-in-akte": () => nwInAkte(nwAktiverChat().entwurf || "", "Entwurf"),
  "nw-entwurf-leeren": () => {
    const chat = nwAktiverChat();
    if (!confirm("Entwurf leeren? (Lässt sich mit „Rückgängig“ zurückholen.)")) return;
    nwEntwurfSetzen(chat, "", "Entwurf geleert");
  },
  "nw-entwurf-drucken": () => {
    const chat = nwAktiverChat();
    const akte = chat.akte_ids.map((id) => byId("akten", id)).find(Boolean);
    openDocument({
      title: `Entwurf – ${chat.titel}`,
      content: html`<div class="nw-druck">${new SafeHtml(nwPlatzhalter(kiFormat(chat.entwurf || "")))}</div>${unterschrift(anwaltVon(akte))}`,
      autor: anwaltVon(akte).name,
      verlaufAkte: akte ? akte.id : null,
      verlaufText: `Schriftsatz erstellt (mit Nigel): ${chat.titel}`,
    });
  },
  "nw-ueberarbeiten-chip": (d) => nwSenden(`Überarbeite den Entwurf: ${d.text}.`, { modus: "ueberarbeiten" }),
  "nw-einstellung": (d) => nwEinstellungSetzen(d.key, d.wert),
  "nw-vorgaben": () => {
    const v = nwVorgaben();
    openForm({
      title: "Kanzlei-Vorgaben für Nigel",
      intro: "Gilt für alle Mitglieder – im Arbeitsbereich und auf dem iFruit-Handy.",
      wide: true,
      fields: [
        { name: "modi", label: "Freigegebene Modi (Rechtsfrage ist immer frei)", type: "checks", options: NW_MODI.filter((m) => m.key !== "frage").map((m) => ({ value: m.key, label: m.label })) },
        { type: "section", label: "Kosten" },
        { name: "kosten_max", label: "Max. Kosten pro Anfrage (US-Dollar)", type: "number", half: true, placeholder: "z. B. 0,05 – leer = kein Limit",
          help: "Gilt für Handy und Arbeitsbereich. Wird es knapp, schlägt Nigel weniger nach, denkt kürzer und antwortet knapper; reicht es gar nicht, lehnt er die Anfrage ab, statt Geld auszugeben." },
        { name: "reasoning_max", label: "Höchste Gründlichkeit", type: "select", required: true, half: true,
          options: [{ value: "low", label: "Schnell" }, { value: "medium", label: "Gründlich" }, { value: "high", label: "Sehr gründlich" }],
          help: "Begrenzt die Kosten: Mitglieder können nicht gründlicher einstellen." },
        { name: "akten_werkzeuge", label: "Nigel darf Akten der Kanzlei durchsuchen (nur mit Leserecht)", type: "checkbox", half: true },
        { type: "section", label: "Organisatorisch & Discord" },
        { name: "discord", label: "Nigel darf im Modus „Organisatorisch“ Discord-Nachrichten schreiben", type: "checkbox", half: true,
          help: "Nur an aktive Mitglieder, mit Hinweis, in wessen Auftrag. Ohne verknüpftes Discord sucht Nigel die Person über den Discord-Namen aus dem Profil bzw. ihren Namen auf dem Server. Braucht das Secret DISCORD_BOT_TOKEN in Supabase." },
        { name: "discord_kanal", label: "Discord-Kanal für Nigels Nachrichten", half: true, placeholder: "kanzlei-chat",
          help: "Name (ohne #) oder ID des Textkanals. Dort erwähnt Nigel die Empfänger mit @. Darf der Bot dort nicht schreiben, schickt er eine Direktnachricht." },
        { name: "anweisungen", label: "Hausregeln für Nigel", type: "textarea", rows: 6,
          placeholder: "z. B. „Schriftsätze immer mit ‚Sehr geehrte Damen und Herren‘ beginnen.“ oder „Bei Haftsachen immer auf die Frist für die Haftprüfung hinweisen.“",
          help: "Zusätzliche Anweisungen für alle Antworten (max. 4000 Zeichen). Sie ergänzen Nigels Regeln, heben sie aber nicht auf." },
      ],
      values: { modi: v.modi, reasoning_max: v.reasoning_max, kosten_max: v.kosten_max || "", akten_werkzeuge: v.akten_werkzeuge, anweisungen: v.anweisungen,
        discord: v.discord, discord_kanal: v.discord_kanal },
      onSubmit: async (w) => {
        const kostenMax = Number(w.kosten_max) > 0 ? Math.min(100, Math.round(Number(w.kosten_max) * 10000) / 10000) : 0;
        const modi = Array.isArray(w.modi) ? w.modi : [];
        const nigel = {
          kosten_max: kostenMax, modi: modi.filter((m) => m !== "orga"), orga: modi.includes("orga"), reasoning_max: w.reasoning_max,
          akten_werkzeuge: w.akten_werkzeuge, anweisungen: String(w.anweisungen || "").slice(0, 4000),
          discord: !!w.discord, discord_kanal: String(w.discord_kanal || "").trim().replace(/^#/, "").slice(0, 100) || "kanzlei-chat",
        };
        await updateRow("einstellungen", 1, { daten: { ...((state.einstellungen[0] || {}).daten || {}), nigel } });
        toast("Vorgaben gespeichert");
      },
    });
  },
});

async function nwEinstellungSetzen(key, wert) {
  const p = ui.nigel.profil;
  if (key === "crazy") wert = wert === true || wert === "true";
  if (String(p[key]) === String(wert)) return;
  p[key] = wert;
  nigelCrazyAnwenden();
  if (key === "modus") {
    const chat = nwAktiverChat();
    if (chat && !chat.id && !nwVerlauf(chat).length) chat.modus = wert;
  }
  scheduleRender();
  const { error } = await db.from("ki_profil").upsert({ user_id: state.me.id, einstellungen: p });
  if (error) toast(errorText(error), "error");
}

Object.assign(CHANGES, {
  "nw-akte-hinzu": (el) => {
    const chat = nwAktiverChat();
    const id = el.value;
    el.value = "";
    if (!id || chat.akte_ids.includes(id) || chat.akte_ids.length >= 5) return;
    nwSpeichernLeise(chat, { akte_ids: [...chat.akte_ids, id] });
  },
  "nw-mit-entwurf": (el) => { ui.nigel.mitEntwurf[nwSchluessel(nwAktiverChat())] = el.checked; scheduleRender(); },
  "nw-gdoc": (el) => {
    ui.nigel.gdoc[nwSchluessel(nwAktiverChat())] = el.checked;
    try { localStorage.setItem(NW_GDOC_SPEICHER, el.checked ? "1" : "0"); } catch {}
    scheduleRender();
  },
  "nw-einstellung-check": (el) => nwEinstellungSetzen(el.dataset.key, el.checked),
});

Object.assign(INPUTS, {
  "nw-suche": (el) => { ui.nigel.q = el.value; nwListeZeichnen(nwAktiverChat()); },
  "nw-text": () => nwTextHoehe(),
  "nw-notiz": (el) => nwSpaeter(nwAktiverChat(), "notiz", el.value),
  "nw-entwurf": (el) => nwSpaeter(nwAktiverChat(), "entwurf", el.value),
  "nw-para-suche": (el) => { ui.nigel.paraQ = el.value; nwKontextZeichnen(nwAktiverChat()); },
});

Object.assign(SUBMITS, {
  "nw-senden": (form) => nwSenden(form.elements.text.value),
  "nw-ueberarbeiten": (form) => {
    const anweisung = form.elements.anweisung.value.trim();
    if (!anweisung) return form.elements.anweisung.focus();
    form.elements.anweisung.value = "";
    nwSenden(`Überarbeite den Entwurf: ${anweisung}`, { modus: "ueberarbeiten" });
  },
});

// Esc schließt auf Tablet/Laptop die Schublade (Chat-Liste bzw. Arbeitsfläche über dem Chat).
// Läuft vor den anderen Tasten-Handlern (capture): Ist noch ein Menü oder Dialog offen, schließt Esc zuerst das.
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || parseRoute().page !== "nigel" || !nwSchublade()) return;
  if (document.querySelector("dialog[open], details.mehr[open]")) return;
  if (ui.nigel.ansicht === "liste" || ui.nigel.panel) nwSchubladeZu();
}, true);

// Tasten im Eingabefeld: Enter bzw. Strg+Enter sendet (Einstellung)
document.addEventListener("keydown", (e) => {
  if (e.target.id === "nw-text" && e.key === "Enter" && !e.isComposing) {
    const strg = ui.nigel.profil.senden === "strg";
    if (strg ? (e.ctrlKey || e.metaKey) : !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      nwSenden(e.target.value);
    }
    return;
  }
  // Im Arbeitsbereich holt K nicht das Handy, sondern springt ins Eingabefeld
  if ((e.key === "k" || e.key === "K") && parseRoute().page === "nigel" && state.loaded && !e.ctrlKey && !e.metaKey && !e.altKey
      && !e.target.closest("input, textarea, select, [contenteditable]") && !document.querySelector("dialog[open]")) {
    const feld = nwFeld("nw-text");
    if (feld) { e.preventDefault(); feld.focus(); }
  }
});

// Desktop-Hinweis, wenn Nigel im Hintergrund fertig wird (einmal fragen, beim ersten Senden)
document.addEventListener("submit", (e) => {
  if (e.target.closest && e.target.closest('form[data-submit="nw-senden"]') && "Notification" in window && Notification.permission === "default") {
    try { Notification.requestPermission(); } catch {}
  }
}, true);
