// =============================================================
//  Wiwang Law – Discord-Server einrichten
//
//  Legt Rollen, Kategorien und Kanäle der Kanzlei an und hält sie in Ordnung.
//
//  Aufbau der Rollen:
//  - Ränge (Chairman … Sonstiges, Mandant) sind nur zum ANZEIGEN da (Farbe,
//    eigene Gruppe in der Mitgliederliste). Sie heißen genau wie die Ränge der
//    Website. Ihre eigenen Rechte fasst das Skript nicht an.
//  - Die RECHTE tragen die Zugangsrollen „Kanzlei“ und „Leitung“. Sie werden
//    automatisch vergeben: Wer einen Kanzlei-Rang hat, bekommt „Kanzlei“; wer
//    Chairman, Vice Chairman oder Partner ist, zusätzlich „Leitung“. Wer den
//    Rang verliert, verliert auch die Zugangsrolle.
//  - „Server-Admin“ für die technische Verwaltung (Administrator).
//
//  Regeln:
//  - Kanäle werden NIE gelöscht. Was nicht mehr gebraucht wird, kommt in die
//    Liste ARCHIVIEREN und wandert in die Kategorie 🗄️ ARCHIV (Kanzlei liest,
//    niemand schreibt).
//  - Kanäle und Kategorien werden am Namen ohne Emoji erkannt („willkommen“
//    findet auch „👋・willkommen“) und auf den Namen aus dem Plan umbenannt.
//  - Rechte werden nur für die eigenen Rollen (Ränge, Zugangsrollen, Mandant,
//    Bot, @everyone) gesetzt; Rechte für andere Rollen oder Personen bleiben.
//    Die Kategorien werden erst auf die Zugangsrollen umgestellt, wenn die
//    Zugangsrollen verteilt werden konnten – so sperrt sich niemand aus.
//  - Rechte, die der Bot selbst nicht hat, kann er nicht vergeben; sie werden
//    am Ende als „von Hand setzen“ gemeldet.
//  - Standard ist die Vorschau (nichts wird geändert).
//
//  Aufruf (über GitHub → Actions → "Discord-Server einrichten"):
//    DISCORD_BOT_TOKEN=… DISCORD_SERVER_ID=… node server-einrichten.mjs [--ausfuehren] [--nur-zugang]
//    --nur-zugang: nur die Zugangsrollen „Kanzlei“/„Leitung“ an die Ränge angleichen
//                  (läuft stündlich automatisch).
//
//  Der Bot braucht auf dem Server die Rechte "Rollen verwalten",
//  "Kanäle verwalten", "Server verwalten", "Kanäle ansehen", "Nachrichten senden",
//  "Nachrichtenverlauf anzeigen", dazu den "Server Members Intent" (siehe README).
// =============================================================

import { readFile } from "node:fs/promises";

const TOKEN = process.env.DISCORD_BOT_TOKEN;
const SERVER = process.env.DISCORD_SERVER_ID;
const AUSFUEHREN = process.argv.includes("--ausfuehren");
const NUR_ZUGANG = process.argv.includes("--nur-zugang");
const API = "https://discord.com/api/v10";

if (!TOKEN || !SERVER) {
  console.error("DISCORD_BOT_TOKEN und DISCORD_SERVER_ID fehlen.");
  process.exit(1);
}

// ---------- Berechtigungen ----------
const RECHTE = {
  EINLADEN: [0, "Einladungen erstellen"],
  ADMIN: [3, "Administrator"],
  REAKTIONEN: [6, "Reaktionen hinzufügen"],
  ANSEHEN: [10, "Kanäle ansehen"],
  SENDEN: [11, "Nachrichten senden"],
  NACHRICHTEN_VERWALTEN: [13, "Nachrichten verwalten"],
  LINKS: [14, "Links einbetten"],
  DATEIEN: [15, "Dateien anhängen"],
  VERLAUF: [16, "Nachrichtenverlauf anzeigen"],
  ALLE_ERWAEHNEN: [17, "@everyone erwähnen"],
  EXTERNE_EMOJIS: [18, "Externe Emojis verwenden"],
  VERBINDEN: [20, "Verbinden"],
  SPRECHEN: [21, "Sprechen"],
  STUMMSCHALTEN: [22, "Mitglieder stummschalten"],
  VERSCHIEBEN: [24, "Mitglieder verschieben"],
  SPRACHAKTIVITAET: [25, "Sprachaktivierung"],
  SPITZNAME: [26, "Spitzname ändern"],
  SPITZNAMEN_VERWALTEN: [27, "Spitznamen verwalten"],
  ROLLEN_VERWALTEN: [28, "Rollen verwalten"],
  BEFEHLE: [31, "Anwendungsbefehle verwenden"],
  EVENTS_VERWALTEN: [33, "Events verwalten"],
  THREADS_VERWALTEN: [34, "Threads verwalten"],
  THREADS_OEFFENTLICH: [35, "Öffentliche Threads erstellen"],
  THREADS_PRIVAT: [36, "Private Threads erstellen"],
  IN_THREADS_SCHREIBEN: [38, "Nachrichten in Threads senden"],
  TIMEOUT: [40, "Mitglieder im Timeout"],
  EVENTS_ERSTELLEN: [44, "Events erstellen"],
  SPRACHNACHRICHTEN: [46, "Sprachnachrichten senden"],
  UMFRAGEN: [49, "Umfragen erstellen"],
  ANHEFTEN: [51, "Nachrichten anheften"],
};
const R = Object.fromEntries(Object.entries(RECHTE).map(([k, [bit]]) => [k, 1n << BigInt(bit)]));
const oder = (...werte) => werte.flat().reduce((s, w) => s | w, 0n);
const namenVon = (wert) => Object.entries(RECHTE).filter(([k]) => wert & R[k]).map(([, [, n]]) => n).join(", ");

// Bausteine für Kanal-Rechte
const LESEN = { allow: oder(R.ANSEHEN, R.VERLAUF), deny: 0n };
const NUR_LESEN = { allow: oder(R.ANSEHEN, R.VERLAUF), deny: oder(R.SENDEN, R.IN_THREADS_SCHREIBEN, R.THREADS_OEFFENTLICH, R.THREADS_PRIVAT) };
const SCHREIBEN = { allow: oder(R.ANSEHEN, R.VERLAUF, R.SENDEN, R.IN_THREADS_SCHREIBEN), deny: 0n };
const UNSICHTBAR = { allow: 0n, deny: R.ANSEHEN };

// ---------- Plan: Rollen ----------
// Reihenfolge = Reihenfolge auf dem Server (oben → unten). Die Bot-Rolle steht darüber
// (das stellt der Server-Inhaber ein). Ränge = Tabelle public.raenge der Website;
// ändern sie sich dort, hier nachziehen.
const LEITUNG_RAENGE = ["Chairman", "Vice Chairman", "Partner"];
const KANZLEI_RAENGE = [...LEITUNG_RAENGE, "Rechtsanwalt", "Fraktionsverwaltung", "Sonstiges"];

const KANZLEI_RECHTE = oder(R.EINLADEN, R.THREADS_OEFFENTLICH, R.THREADS_PRIVAT, R.IN_THREADS_SCHREIBEN,
  R.UMFRAGEN, R.SPRACHNACHRICHTEN);
const LEITUNG_RECHTE = oder(KANZLEI_RECHTE, R.NACHRICHTEN_VERWALTEN, R.ANHEFTEN, R.THREADS_VERWALTEN, R.TIMEOUT,
  R.SPITZNAMEN_VERWALTEN, R.VERSCHIEBEN, R.STUMMSCHALTEN, R.ALLE_ERWAEHNEN, R.EVENTS_VERWALTEN, R.EVENTS_ERSTELLEN,
  R.ROLLEN_VERWALTEN);

// rechte: gesetzt → die Rolle bekommt genau diese Server-Rechte; fehlt → Rechte der Rolle bleiben unangetastet.
// automatisch: Liste von Rängen → wer einen davon trägt, bekommt die Rolle (und nur der).
const ROLLEN = [
  { name: "Server-Admin",        farbe: 0x8a8f98, sichtbar: false, rechte: R.ADMIN },
  { name: "Chairman",            farbe: 0xc9a227, sichtbar: true },
  { name: "Vice Chairman",       farbe: 0xdcb43c, sichtbar: true },
  { name: "Partner",             farbe: 0xb8860b, sichtbar: true },
  { name: "Rechtsanwalt",        farbe: 0x2e5aa8, sichtbar: true },
  { name: "Fraktionsverwaltung", farbe: 0x8a5a9e, sichtbar: true },
  { name: "Sonstiges",           farbe: 0x8a8f98, sichtbar: true },
  { name: "Leitung",             farbe: 0,        sichtbar: false, rechte: LEITUNG_RECHTE, automatisch: LEITUNG_RAENGE },
  { name: "Kanzlei",             farbe: 0,        sichtbar: false, rechte: KANZLEI_RECHTE, automatisch: KANZLEI_RAENGE },
  { name: "Mandant",             farbe: 0x4a9d6e, sichtbar: true },
];
// Frühere Rollen, die es auf der Website nicht gibt (nur löschen, wenn niemand sie trägt)
const VERALTET = ["Referendar", "Praktikant", "Sekretariat"];

// Server-Rechte für alle (@everyone): an / aus. Andere Rechte von @everyone bleiben, wie sie sind.
const JEDER_AN = oder(R.ANSEHEN, R.SENDEN, R.VERLAUF, R.REAKTIONEN, R.LINKS, R.DATEIEN, R.EXTERNE_EMOJIS,
  R.IN_THREADS_SCHREIBEN, R.BEFEHLE, R.VERBINDEN, R.SPRECHEN, R.SPRACHAKTIVITAET, R.SPITZNAME);
const JEDER_AUS = oder(R.EINLADEN, R.ALLE_ERWAEHNEN, R.THREADS_OEFFENTLICH, R.THREADS_PRIVAT);

// ---------- Plan: Kategorien und Kanäle ----------
// rechte: Ziel → { allow, deny }. Ziele: "@everyone", "Bot" oder ein Rollenname aus ROLLEN.
// Kanäle übernehmen die Rechte der Kategorie; "rechte" am Kanal ergänzt/ersetzt einzelne Ziele.
// alt: frühere Namen (ohne Emoji), unter denen es die Kategorie/den Kanal schon gibt.
// Kanalnamen: Emoji, „・“, Name. Bitte Emojis ohne Variantenzeichen (z. B. 📖 statt ⚖️) –
// Discord würde es aus Kanalnamen entfernen.
const KATEGORIEN = [
  {
    name: "📌 START", alt: ["informationen"],
    rechte: { "@everyone": NUR_LESEN, Leitung: SCHREIBEN, Bot: SCHREIBEN },
    kanaele: [
      { name: "👋・willkommen", thema: "Willkommen bei Wiwang Law – hier findest du den Einstieg." },
      { name: "📜・regeln", thema: "Die Regeln unseres Servers. Bitte stell deinen Spitznamen auf deinen RP-Charakternamen." },
      { name: "📣・ankuendigungen", thema: "Neuigkeiten der Kanzlei." },
      { name: "📖・gesetzesaenderungen", thema: "Änderungen an Gesetzen und Verordnungen.", rechte: { Kanzlei: SCHREIBEN } },
      { name: "🆕・changelog", thema: "Alle Änderungen an der Website – automatisch dokumentiert.", rechte: { Leitung: NUR_LESEN } },
    ],
  },
  {
    name: "🌐 PUBLIC", alt: ["allgemein", "community"],
    rechte: { "@everyone": SCHREIBEN },
    kanaele: [
      { name: "☕・smalltalk", thema: "Chat für alle – hier darf jeder schreiben." },
      { name: "🔊・Lounge", typ: "voice" },
    ],
  },
  {
    name: "🤝 MANDANTEN",
    rechte: { "@everyone": UNSICHTBAR, Mandant: NUR_LESEN, Kanzlei: SCHREIBEN, Bot: SCHREIBEN },
    kanaele: [
      { name: "📋・mandanten-info", thema: "Alles für Mandanten: Mandantenportal auf wiwang.de, Notruf bei Festnahme, Ablauf eines Mandats. /konto und /termine funktionieren in jedem Kanal." },
      { name: "📨・kanzlei-kontakt", alt: ["mandanten-lounge"], rechte: { Mandant: SCHREIBEN },
        thema: "Hier erreichen Mandanten die Kanzlei. Andere Mandanten lesen mit – Vertrauliches bitte über das Mandantenportal. Bei Festnahme: Notruf im Portal." },
    ],
  },
  {
    name: "🏛️ KANZLEI",
    rechte: { "@everyone": UNSICHTBAR, Kanzlei: SCHREIBEN, Bot: SCHREIBEN },
    kanaele: [
      { name: "💬・kanzlei-chat", thema: "Austausch im Team." },
      { name: "📂・aktenbesprechung", thema: "Fälle und Akten besprechen – am besten ein Thread je Akte." },
      { name: "💡・vorschlaege", thema: "Ideen und Wünsche für die Website und den Discord-Server – bitte mit [Website] oder [Discord] beginnen." },
      { name: "🔊・Besprechungsraum", typ: "voice" },
    ],
  },
  {
    // Die Fraktionsverwaltung sieht alles (die übrigen Kategorien über die Rolle „Kanzlei“),
    // liest in der Leitung mit und schreibt in ihrem eigenen Kanal.
    name: "👔 LEITUNG",
    rechte: { "@everyone": UNSICHTBAR, Leitung: SCHREIBEN, Fraktionsverwaltung: NUR_LESEN, Bot: SCHREIBEN },
    kanaele: [
      { name: "🔒・leitung", thema: "Leitung der Kanzlei – die Fraktionsverwaltung liest mit." },
      { name: "👥・personal", thema: "Personalfragen." },
      { name: "💰・finanzen", thema: "Buchhaltung und Rechnungen." },
      { name: "📑・frakv", thema: "Austausch zwischen Leitung und Fraktionsverwaltung.", rechte: { Fraktionsverwaltung: SCHREIBEN } },
    ],
  },
];

// Das Archiv steht immer ganz unten: die Kanzlei kann nachlesen, niemand schreibt.
const ARCHIV = {
  name: "🗄️ ARCHIV",
  rechte: { "@everyone": UNSICHTBAR, Kanzlei: NUR_LESEN },
};
// Kanäle, die nicht mehr gebraucht werden: kommen ins Archiv (nie löschen). [Name ohne Emoji, "text" | "voice"]
const ARCHIVIEREN = [
  ["termine-und-fristen", "text"],
  ["bot-befehle", "text"],
];
// Kategorien, die nach dem Aufräumen leer sein sollten – werden nur gelöscht, wenn wirklich kein Kanal mehr darin ist.
const LEERE_KATEGORIEN = ["website-&-bot"];

// ---------- Discord-Zugriff (mit Wartezeit bei Rate-Limit) ----------
async function discord(methode, pfad, body) {
  for (let versuch = 0; versuch < 5; versuch++) {
    const res = await fetch(API + pfad, {
      method: methode,
      headers: { Authorization: `Bot ${TOKEN}`, "Content-Type": "application/json", "X-Audit-Log-Reason": "Server-Einrichtung" },
      body: body ? JSON.stringify(body, (_, v) => (typeof v === "bigint" ? v.toString() : v)) : undefined,
      signal: AbortSignal.timeout(15000),
    });
    if (res.status === 429) {
      const warte = (await res.json().catch(() => ({}))).retry_after ?? 2;
      if (warte > 60) throw new Error(`${methode} ${pfad}: Discord-Limit, erst in ${Math.ceil(warte)} s wieder möglich`);
      await new Promise((r) => setTimeout(r, Math.ceil(warte * 1000) + 100));
      continue;
    }
    if (!res.ok) {
      const text = await res.text();
      const hinweis = res.status === 403
        ? " → Dem Bot fehlen Rechte oder seine Rolle steht zu niedrig."
        : "";
      throw new Error(`${methode} ${pfad} → ${res.status} ${text}${hinweis}`);
    }
    return res.status === 204 ? null : await res.json();
  }
  throw new Error(`${methode} ${pfad}: zu viele Rate-Limits`);
}

let fehler = 0;
const vonHand = [];
// Führt eine Änderung nur im Modus "ausfuehren" aus; Fehler werden gemeldet, das Skript läuft weiter.
async function tun(fn) {
  if (!AUSFUEHREN) return null;
  try { return await fn(); } catch (e) { fehler++; console.log(`  ! Fehlgeschlagen: ${e.message}`); return null; }
}

const gleich = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
// Name ohne Emoji: "👋・willkommen" → "willkommen", "📢 INFORMATIONEN" → "informationen"
function kern(name) {
  const s = String(name).toLowerCase().trim();
  const i = s.lastIndexOf("・");
  return (i >= 0 ? s.slice(i + 1) : s.replace(/^[^\p{L}\p{N}]+/u, "")).trim().replace(/\s+/g, "-");
}
const TEXT = [0, 5, 15]; // Text, Ankündigung, Forum
const SPRACHE = [2, 13]; // Sprache, Bühne
const passtTyp = (c, typ) => (typ === "voice" ? SPRACHE : TEXT).includes(c.type);
const zeichen = (typ) => (typ === "voice" ? "Sprachkanal " : "#");

// ---------- Ablauf ----------
console.log(AUSFUEHREN ? "AUSFÜHREN – Änderungen werden vorgenommen.\n" : "VORSCHAU – es wird nichts geändert.\n");
if (NUR_ZUGANG) console.log("Nur Zugangsrollen angleichen.\n");

const server = await discord("GET", `/guilds/${SERVER}`);
console.log(`Server: ${server.name}\n`);
let rollen = await discord("GET", `/guilds/${SERVER}/roles`);
let kanaele = await discord("GET", `/guilds/${SERVER}/channels`);
const botNutzer = await discord("GET", "/users/@me");
const botMitglied = await discord("GET", `/guilds/${SERVER}/members/${botNutzer.id}`);
const botRolle = rollen.find((r) => r.tags && r.tags.bot_id === botNutzer.id);
if (!botRolle) console.log("Hinweis: Rolle des Bots nicht gefunden – Nigel kann ggf. nicht in geschlossenen Kanälen schreiben.\n");

// Welche Rechte der Bot selbst hat – nur die kann er vergeben oder wegnehmen.
const ALLE_BITS = oder(Object.values(R));
let botRechte = BigInt(rollen.find((r) => r.id === SERVER)?.permissions ?? 0);
for (const id of botMitglied.roles) botRechte |= BigInt(rollen.find((r) => r.id === id)?.permissions ?? 0);
const STEUERBAR = (botRechte & R.ADMIN) ? ALLE_BITS : botRechte & ALLE_BITS;
const botOben = Math.max(0, ...botMitglied.roles.map((id) => rollen.find((r) => r.id === id)?.position ?? 0));

let neu = 0, geaendert = 0, vorhanden = 0, geloescht = 0, archiviert = 0;

// Rollen-IDs nach Name
const rolleId = new Map();
const rollenMerken = () => { for (const r of rollen) rolleId.set(r.name.trim().toLowerCase(), r.id); };
rollenMerken();
const idVon = (name) => rolleId.get(name.trim().toLowerCase());
const echt = (id) => id && !String(id).startsWith("(neu:");

// Setzt die steuerbaren Bits auf den Sollwert, lässt die übrigen wie sie sind.
const mischen = (ist, soll) => (ist & ~STEUERBAR) | (soll & STEUERBAR);

if (!NUR_ZUGANG) {
  // ----- Server-Logo (nur setzen, wenn der Server noch keins hat) -----
  console.log("Server-Logo:");
  if (server.icon) console.log("  = Der Server hat schon ein Logo (bleibt)");
  else {
    console.log("  + Logo setzen (assets/icon.png, wie das Symbol der Website)");
    await tun(async () => {
      const png = await readFile(new URL("../../assets/icon.png", import.meta.url));
      await discord("PATCH", `/guilds/${SERVER}`, { icon: `data:image/png;base64,${png.toString("base64")}` });
    });
  }

  // ----- Standard-Benachrichtigungen: nur bei Erwähnungen -----
  console.log("\nStandard-Benachrichtigungen:");
  if (server.default_message_notifications === 1) console.log("  = Nur Erwähnungen (bleibt)");
  else {
    console.log("  ~ Auf „Nur @Erwähnungen“ stellen");
    await tun(() => discord("PATCH", `/guilds/${SERVER}`, { default_message_notifications: 1 }));
  }

  // ----- Rollen anlegen und angleichen -----
  console.log("\nRollen:");
  for (const r of ROLLEN) {
    const soll = r.rechte ?? null;
    const bestehend = rollen.find((x) => gleich(x.name, r.name));
    if (!bestehend) {
      const start = soll === null ? 0n : soll & STEUERBAR;
      console.log(`  + ${r.name}`); neu++;
      if (soll !== null && (soll & ~STEUERBAR)) vonHand.push(`Rolle ${r.name}: ${namenVon(soll & ~STEUERBAR)}`);
      const angelegt = await tun(() => discord("POST", `/guilds/${SERVER}/roles`, {
        name: r.name, color: r.farbe, hoist: r.sichtbar, mentionable: false, permissions: start,
      }));
      rolleId.set(r.name.toLowerCase(), angelegt?.id ?? `(neu:${r.name})`);
      continue;
    }
    vorhanden++;
    const aenderung = {};
    if (bestehend.hoist !== r.sichtbar) aenderung.hoist = r.sichtbar;
    if (soll !== null) {
      const ist = BigInt(bestehend.permissions);
      const ziel = mischen(ist, soll);
      if (ziel !== ist) aenderung.permissions = ziel;
      if (soll & ~STEUERBAR & ~ist) vonHand.push(`Rolle ${r.name}: ${namenVon(soll & ~STEUERBAR & ~ist)}`);
    }
    if (!Object.keys(aenderung).length) { console.log(`  = ${r.name}`); continue; }
    const was = [aenderung.hoist !== undefined ? (r.sichtbar ? "eigene Gruppe in der Liste" : "keine eigene Gruppe") : "",
      aenderung.permissions !== undefined ? "Rechte angleichen" : ""].filter(Boolean).join(", ");
    console.log(`  ~ ${r.name} (${was})`); geaendert++;
    if (bestehend.position >= botOben) { console.log("    ! steht über dem Bot – bitte von Hand"); vonHand.push(`Rolle ${r.name}: ${was}`); continue; }
    await tun(() => discord("PATCH", `/guilds/${SERVER}/roles/${bestehend.id}`, aenderung));
  }

  // ----- @everyone -----
  {
    const jeder = rollen.find((r) => r.id === SERVER);
    const ist = BigInt(jeder.permissions);
    const ziel = (ist | (JEDER_AN & STEUERBAR)) & ~(JEDER_AUS & STEUERBAR);
    const fehlt = (JEDER_AN & ~STEUERBAR & ~ist) | (JEDER_AUS & ~STEUERBAR & ist);
    if (fehlt) vonHand.push(`@everyone: ${namenVon(fehlt)}`);
    if (ziel === ist) console.log("  = @everyone");
    else {
      const an = ziel & ~ist, aus = ist & ~ziel;
      console.log(`  ~ @everyone${an ? ` an: ${namenVon(an)}` : ""}${aus ? ` · aus: ${namenVon(aus)}` : ""}`); geaendert++;
      await tun(() => discord("PATCH", `/guilds/${SERVER}/roles/${SERVER}`, { permissions: ziel }));
    }
  }

  // ----- Veraltete Rollen entfernen (nur wenn leer) -----
  console.log("\nVeraltete Rollen (gibt es auf der Website nicht):");
  let anzahl = {};
  try { anzahl = await discord("GET", `/guilds/${SERVER}/roles/member-counts`); } catch { anzahl = null; }
  for (const name of VERALTET) {
    const r = rollen.find((x) => gleich(x.name, name));
    if (!r) { console.log(`  = ${name} (gibt es nicht)`); continue; }
    if (anzahl === null) { console.log(`  ! ${name} bleibt – Mitgliederzahl nicht abfragbar, bitte von Hand prüfen`); continue; }
    const n = anzahl[r.id] ?? 0;
    if (n > 0) { console.log(`  ! ${name} bleibt – wird von ${n} Person(en) getragen`); continue; }
    console.log(`  - ${name} (leer, wird gelöscht)`); geloescht++;
    await tun(() => discord("DELETE", `/guilds/${SERVER}/roles/${r.id}`));
  }

  // ----- Reihenfolge der Rollen wie im Plan (nur unterhalb der Bot-Rolle möglich) -----
  if (AUSFUEHREN) {
    rollen = await discord("GET", `/guilds/${SERVER}/roles`);
    rollenMerken();
    const sortiert = rollen.filter((r) => r.id !== SERVER)
      .sort((a, b) => b.position - a.position || (BigInt(a.id) < BigInt(b.id) ? -1 : 1));
    const unsere = ROLLEN.map((s) => rollen.find((r) => gleich(r.name, s.name))).filter((r) => r && r.position < botOben);
    const ids = new Set(unsere.map((r) => r.id));
    const anker = sortiert.findIndex((r) => ids.has(r.id));
    if (anker >= 0) {
      const rest = sortiert.filter((r) => !ids.has(r.id));
      const davor = sortiert.slice(0, anker).filter((r) => !ids.has(r.id)).length;
      const ziel = [...rest.slice(0, davor), ...unsere, ...rest.slice(davor)];
      const aenderungen = ziel.map((r, i) => ({ id: r.id, position: ziel.length - i }))
        .filter((z) => { const r = rollen.find((x) => x.id === z.id); return r.position !== z.position && r.position < botOben && z.position < botOben; });
      if (aenderungen.length) {
        console.log("\nReihenfolge der Rollen angleichen (Server-Admin, Ränge, Leitung, Kanzlei, Mandant).");
        await tun(() => discord("PATCH", `/guilds/${SERVER}/roles`, aenderungen));
      }
    }
  }
}

// ----- Zugangsrollen an die Ränge angleichen -----
console.log("\nZugangsrollen (automatisch nach Rang):");
let zugangOk = false;
try {
  const mitglieder = [];
  for (let nach = "0"; ;) {
    const seite = await discord("GET", `/guilds/${SERVER}/members?limit=1000&after=${nach}`);
    mitglieder.push(...seite);
    if (seite.length < 1000) break;
    nach = seite[seite.length - 1].user.id;
  }
  let aenderungen = 0;
  for (const z of ROLLEN.filter((r) => r.automatisch)) {
    const zid = idVon(z.name);
    if (!zid) { console.log(`  ! Rolle ${z.name} fehlt`); continue; }
    const raenge = z.automatisch.map(idVon).filter(Boolean);
    for (const m of mitglieder) {
      if (m.user.bot) continue;
      const soll = m.roles.some((id) => raenge.includes(id));
      const hat = m.roles.includes(zid);
      if (soll === hat) continue;
      const wer = m.nick || m.user.global_name || m.user.username;
      console.log(`  ${soll ? "+" : "-"} ${z.name} ${soll ? "für" : "weg bei"} ${wer}`); aenderungen++;
      if (echt(zid)) {
        await tun(() => discord(soll ? "PUT" : "DELETE", `/guilds/${SERVER}/members/${m.user.id}/roles/${zid}`));
      }
    }
  }
  if (!aenderungen) console.log("  = Alle Zugangsrollen stimmen");
  geaendert += aenderungen;
  zugangOk = true;
} catch (e) {
  console.log(`  ! Mitgliederliste nicht lesbar (${e.message}).`);
  console.log("    → Im Discord Developer Portal unter Bot den „Server Members Intent“ einschalten.");
  console.log("    Bis dahin bleiben die Rechte der bestehenden Kategorien unverändert, damit sich niemand aussperrt.");
  fehler++;
}

if (NUR_ZUGANG) {
  console.log(`\n${AUSFUEHREN ? "Geändert" : "Würde ändern"}: ${geaendert}`);
  process.exit(fehler ? 1 : 0);
}

// ----- Rechte eines Kanals/einer Kategorie angleichen -----
// Verwaltet werden: @everyone, Bot-Rolle und alle Rollen aus ROLLEN. Andere Einträge bleiben.
const ziele = () => {
  const m = new Map([["@everyone", SERVER]]);
  if (botRolle) m.set("Bot", botRolle.id);
  for (const r of ROLLEN) if (idVon(r.name)) m.set(r.name, idVon(r.name));
  return m;
};
function sollListe(rechte) {
  const z = ziele();
  return Object.entries(rechte).filter(([ziel]) => z.has(ziel)).map(([ziel, w]) => ({
    ziel, id: z.get(ziel), allow: w.allow & STEUERBAR, deny: w.deny & STEUERBAR,
  }));
}
async function rechteAngleichen(kanal, rechte, einrueck) {
  const soll = sollListe(rechte);
  const verwaltet = new Set([...ziele().values()]);
  const ist = kanal.permission_overwrites || [];
  const namen = new Map([...ziele()].map(([n, id]) => [id, n]));
  const gesetzt = [], entfernt = [];
  for (const s of soll) {
    if (!echt(s.id)) { gesetzt.push(s.ziel); continue; }
    const alt = ist.find((o) => o.id === s.id);
    const altAllow = BigInt(alt?.allow ?? 0), altDeny = BigInt(alt?.deny ?? 0);
    const allow = mischen(altAllow, s.allow), deny = mischen(altDeny, s.deny) & ~allow;
    if (alt && allow === altAllow && deny === altDeny) continue;
    gesetzt.push(s.ziel);
    await tun(() => discord("PUT", `/channels/${kanal.id}/permissions/${s.id}`, { type: 0, allow, deny }));
  }
  for (const o of ist) {
    if (!verwaltet.has(o.id) || soll.some((s) => s.id === o.id)) continue;
    entfernt.push(namen.get(o.id) || o.id);
    await tun(() => discord("DELETE", `/channels/${kanal.id}/permissions/${o.id}`));
  }
  if (gesetzt.length || entfernt.length) {
    console.log(`${einrueck}~ Rechte${gesetzt.length ? ` setzen: ${gesetzt.join(", ")}` : ""}${entfernt.length ? ` · entfernen: ${entfernt.join(", ")}` : ""}`);
  }
  return gesetzt.length + entfernt.length;
}
const overwritesNeu = (rechte) => sollListe(rechte).filter((s) => echt(s.id))
  .map((s) => ({ id: s.id, type: 0, allow: s.allow, deny: s.deny & ~s.allow }));

// ----- Kategorien und Kanäle -----
const plan = [...KATEGORIEN, { ...ARCHIV, kanaele: [] }];
const kategorieIds = new Map(); // Plan-Name → ID
const kanalReihenfolge = new Map(); // Kategorie-ID → [Kanal-IDs in Plan-Reihenfolge]

for (const k of plan) {
  console.log(`\n${k.name}`);
  const namen = [kern(k.name), ...(k.alt || [])];
  let kat = kanaele.find((c) => c.type === 4 && namen.includes(kern(c.name)));
  if (kat) {
    vorhanden++;
    if (kat.name !== k.name) {
      console.log(`  ~ Kategorie umbenennen: ${kat.name} → ${k.name}`); geaendert++;
      await tun(() => discord("PATCH", `/channels/${kat.id}`, { name: k.name }));
    }
    if (zugangOk) geaendert += await rechteAngleichen(kat, k.rechte, "  ");
    else console.log("  = Rechte bleiben (Zugangsrollen noch nicht verteilt)");
  } else {
    console.log("  + Kategorie"); neu++;
    kat = await tun(() => discord("POST", `/guilds/${SERVER}/channels`, { name: k.name, type: 4, permission_overwrites: overwritesNeu(k.rechte) }));
    if (kat) kanaele.push(kat);
  }
  if (kat) kategorieIds.set(k.name, kat.id);
  const reihe = [];

  for (const ch of k.kanaele) {
    const typ = ch.typ || "text";
    const chNamen = [kern(ch.name), ...(ch.alt || [])];
    const rechte = { ...k.rechte, ...(ch.rechte || {}) };
    let c = kanaele.find((x) => passtTyp(x, typ) && chNamen.includes(kern(x.name)));
    if (!c) {
      console.log(`  + ${zeichen(typ)}${ch.name}`); neu++;
      if (!kat) continue;
      c = await tun(() => discord("POST", `/guilds/${SERVER}/channels`, {
        name: ch.name, type: typ === "voice" ? 2 : 0, parent_id: kat.id,
        ...(ch.thema ? { topic: ch.thema } : {}), permission_overwrites: overwritesNeu(rechte),
      }));
      if (c) { kanaele.push(c); reihe.push(c.id); }
      continue;
    }
    vorhanden++;
    const aenderung = {};
    if (c.name !== ch.name) aenderung.name = ch.name;
    if (kat && c.parent_id !== kat.id) aenderung.parent_id = kat.id;
    // Thema setzen, wenn leer oder der Kanal einen neuen Zweck hat (über einen alten Namen gefunden)
    if (ch.thema && typ === "text" && (!c.topic || kern(c.name) !== kern(ch.name))) aenderung.topic = ch.thema;
    if (Object.keys(aenderung).length) {
      const was = [aenderung.name ? `umbenennen: ${c.name} → ${ch.name}` : "", aenderung.parent_id ? "in diese Kategorie verschieben" : "",
        aenderung.topic ? "Beschreibung setzen" : ""].filter(Boolean).join(", ");
      console.log(`  ~ ${zeichen(typ)}${c.name} (${was})`); geaendert++;
      await tun(() => discord("PATCH", `/channels/${c.id}`, aenderung));
    } else console.log(`  = ${zeichen(typ)}${c.name}`);
    if (zugangOk) geaendert += await rechteAngleichen(c, rechte, "    ");
    reihe.push(c.id);
  }
  if (kat) kanalReihenfolge.set(kat.id, reihe);
}

// ----- Nicht mehr gebrauchte Kanäle ins Archiv -----
console.log(`\nIns Archiv (${ARCHIV.name}):`);
const archivId = kategorieIds.get(ARCHIV.name);
for (const [name, typ] of ARCHIVIEREN) {
  const c = kanaele.find((x) => passtTyp(x, typ) && kern(x.name) === kern(name));
  if (!c) { console.log(`  = ${zeichen(typ)}${name} (gibt es nicht)`); continue; }
  const imArchiv = archivId && c.parent_id === archivId;
  if (!imArchiv) {
    console.log(`  → ${zeichen(typ)}${c.name} kommt ins Archiv`); archiviert++;
    if (archivId) await tun(() => discord("PATCH", `/channels/${c.id}`, { parent_id: archivId }));
  } else console.log(`  = ${zeichen(typ)}${c.name} (schon im Archiv)`);
  if (zugangOk || !imArchiv) geaendert += await rechteAngleichen(c, ARCHIV.rechte, "    ");
  if (archivId) kanalReihenfolge.get(archivId)?.push(c.id);
}

// ----- Leere alte Kategorien entfernen -----
if (AUSFUEHREN) kanaele = await discord("GET", `/guilds/${SERVER}/channels`);
console.log("\nAlte Kategorien:");
for (const name of LEERE_KATEGORIEN) {
  const kat = kanaele.find((c) => c.type === 4 && kern(c.name) === name);
  if (!kat) { console.log(`  = ${name} (gibt es nicht)`); continue; }
  const inhalt = kanaele.filter((c) => c.parent_id === kat.id);
  const bleibt = inhalt.filter((c) => !ARCHIVIEREN.some(([n]) => kern(c.name) === n));
  if (bleibt.length) { console.log(`  ! ${kat.name} bleibt – enthält noch ${bleibt.map((c) => c.name).join(", ")}`); continue; }
  console.log(`  - ${kat.name} (leer, wird gelöscht)`); geloescht++;
  await tun(() => discord("DELETE", `/channels/${kat.id}`));
}

// ----- Reihenfolge: Kategorien wie im Plan, Archiv ganz unten; Kanäle wie im Plan -----
if (AUSFUEHREN) {
  kanaele = await discord("GET", `/guilds/${SERVER}/channels`);
  const kats = kanaele.filter((c) => c.type === 4).sort((a, b) => a.position - b.position);
  const unsere = KATEGORIEN.map((k) => kategorieIds.get(k.name)).filter(Boolean);
  const fremde = kats.map((c) => c.id).filter((id) => !unsere.includes(id) && id !== archivId);
  const katZiel = [...unsere, ...fremde, ...(archivId ? [archivId] : [])];
  const aenderungen = katZiel.map((id, i) => ({ id, position: i }));
  for (const [katId, reihe] of kanalReihenfolge) {
    const rest = kanaele.filter((c) => c.parent_id === katId && !reihe.includes(c.id))
      .sort((a, b) => a.position - b.position).map((c) => c.id);
    [...reihe, ...rest].forEach((id, i) => aenderungen.push({ id, position: i }));
  }
  const noetig = aenderungen.filter((a) => kanaele.find((c) => c.id === a.id)?.position !== a.position);
  if (noetig.length) {
    console.log("\nReihenfolge der Kategorien und Kanäle angleichen.");
    await tun(() => discord("PATCH", `/guilds/${SERVER}/channels`, noetig));
  }
}

if (vonHand.length) {
  console.log("\nVon Hand setzen (der Bot hat diese Rechte selbst nicht und darf sie daher nicht vergeben):");
  for (const v of vonHand) console.log(`  • ${v}`);
}
console.log(`\n${AUSFUEHREN ? "Angelegt" : "Würde anlegen"}: ${neu} · ${AUSFUEHREN ? "Geändert" : "Würde ändern"}: ${geaendert} · Archiviert: ${archiviert} · ${AUSFUEHREN ? "Gelöscht" : "Würde löschen"}: ${geloescht} · Schon vorhanden: ${vorhanden}${fehler ? ` · Fehler: ${fehler}` : ""}`);
if (!AUSFUEHREN) console.log("Nichts verändert. Zum Anwenden den Workflow mit \"ausfuehren\" starten.");
process.exit(fehler ? 1 : 0);
