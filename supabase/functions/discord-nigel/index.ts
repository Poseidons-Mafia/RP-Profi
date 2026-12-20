// =============================================================
//  Wiwang Law – Edge Function "discord-nigel"
//
//  Wünsche des Admins an Nigel über Discord: Der Admin antwortet auf eine
//  Nachricht (Discord-Antwortfunktion) und erwähnt Nigel (den Bot) mit @,
//  z. B. „@Nigel bitte so umsetzen, aber in Gold“. Nigel bestätigt sofort im
//  Butler-Ton und gibt den Wunsch an GitHub weiter (Workflow „Nigel-Auftrag“):
//  Dort setzt Claude Code ihn an Website oder Discord um und öffnet einen
//  Pull Request; danach antwortet Nigel mit dem Ergebnis, nach dem Merge
//  meldet er, dass die Änderung live ist.
//  Büro-Aufträge (Termin, Aufgabe, Akteneintrag, Pinnwand, Discord-Nachricht,
//  Nachschlagen) erledigt Claude Code dort ebenfalls – über die Büro-Werkzeuge
//  von Nigel (Edge Function ki-assistent). Dafür bekommt jeder Auftrag einen
//  Einmal-Schlüssel (hier nur als Hash gespeichert, supabase-update-30.sql).
//
//  Code-Wünsche kann NUR der Admin (public.personen.ist_admin, erkannt über
//  die Discord-ID) so in Auftrag geben.
//
//  Alle anderen Mitglieder können Nigel ebenfalls pingen: Dann erledigt er
//  wie im Modus „Organisatorisch“ der Website Büro-Aufgaben – direkt über
//  die Edge Function ki-assistent, mit dem Login, den Rechten und dem
//  KI-Budget des Mitglieds (kein GitHub). Wer auf der Website kein Recht
//  dazu hat, bekommt eine höfliche Absage.
//
//  Ablauf: Ein Zeitplan in der Datenbank (pg_cron, supabase-update-28.sql)
//  ruft diese Funktion alle 20 Sekunden auf. Sie fragt bei Discord nach,
//  in welchen Kanälen es neue Nachrichten gibt, liest nur diese und sucht
//  Erwähnungen von Nigel. Jeder Auftrag wird genau einmal
//  weitergegeben (Tabelle discord_nigel_auftraege). Kein eigener Bot-Prozess.
//
//  Einrichtung: siehe README, „Wünsche an Nigel über Discord“.
//  Edge Function mit "Verify JWT" AUS (der Zeitplan schickt einen eigenen
//  Schlüssel aus dem Supabase-Vault mit, den die Funktion prüft).
//  Secrets: DISCORD_BOT_TOKEN, optional DISCORD_SERVER_ID,
//  GITHUB_NIGEL_TOKEN (Fine-grained Token, nur dieses Repository, „Contents: Read and write“).
//  Discord Developer Portal → Bot → „Message Content Intent“ einschalten,
//  sonst kann Nigel die Nachricht, auf die geantwortet wird, nicht lesen.
// =============================================================

import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const TOKEN = Deno.env.get("DISCORD_BOT_TOKEN") || "";
const SERVER = Deno.env.get("DISCORD_SERVER_ID") || "1572531594227355739";
const API = "https://discord.com/api/v10";
const TEXTKANAELE = new Set([0, 2, 5, 10, 11, 12]); // Text, Sprach-Chat, Ankündigung, Threads
const MAX_VERLAUF = 6;             // so viele Nachrichten der Antwortkette liest Nigel mit
const MAX_ZEICHEN = 4000;          // Länge einer zitierten Nachricht
const GITHUB_TOKEN = Deno.env.get("GITHUB_NIGEL_TOKEN") || "";
const GITHUB_REPO = Deno.env.get("GITHUB_NIGEL_REPO") || "Poseidons-Mafia/RP-Profi";
const KI_URL = `${Deno.env.get("SUPABASE_URL")}/functions/v1/ki-assistent`;
const KI_WARTEN_MS = 130000;       // so lange darf Nigel für einen Mitglieder-Auftrag arbeiten (Edge Functions: max. 150 s)
const BUERO_STUNDEN = 3;           // so lange gilt der Einmal-Schlüssel für Büro-Aufträge (Aufträge warten ggf. in der Schlange)

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// deno-lint-ignore no-explicit-any
type Zeile = Record<string, any>;
declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void };
let zeitplanSchluessel = ""; // weitergereicht an ki-assistent (Mitglieder-Aufträge)
type Bot = { id: string; rolle: string | null };
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

// ---------- Discord-Zugriff (mit kurzer Wartezeit bei Rate-Limit) ----------
async function discord(methode: string, pfad: string, body?: unknown): Promise<{ ok: boolean; status: number; daten: Zeile }> {
  for (let versuch = 0; versuch < 3; versuch++) {
    const res = await fetch(API + pfad, {
      method: methode,
      headers: { Authorization: `Bot ${TOKEN}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const daten = res.status === 204 ? {} : await res.json().catch(() => ({}));
    if (res.status === 429 && versuch < 2) {
      await new Promise((r) => setTimeout(r, Math.min(5000, Math.ceil((Number(daten?.retry_after) || 1) * 1000) + 100)));
      continue;
    }
    return { ok: res.ok, status: res.status, daten };
  }
  return { ok: false, status: 429, daten: {} };
}

const groesser = (a: string, b: string) => BigInt(a) > BigInt(b);
const snowflakeAus = (ms: number) => ((BigInt(Math.floor(ms)) - 1420070400000n) << 22n).toString();

// Wer ist der Bot (Nigel), und welche Rolle hat Discord ihm gegeben?
let bot: Bot | null = null;
async function botLaden() {
  if (bot) return bot;
  const [ich, rollen] = await Promise.all([discord("GET", "/users/@me"), discord("GET", `/guilds/${SERVER}/roles`)]);
  if (!ich.ok) throw new Error(`Bot-Token ungültig oder Discord nicht erreichbar (${ich.status})`);
  const rolle = Array.isArray(rollen.daten) ? rollen.daten.find((r: Zeile) => r.tags?.bot_id === ich.daten.id) : null;
  bot = { id: String(ich.daten.id), rolle: rolle ? String(rolle.id) : null };
  return bot;
}

// Discord-IDs des Admins (freigegebene Person mit Admin-Recht)
async function adminIds() {
  const { data, error } = await admin.from("personen").select("discord_id")
    .eq("ist_admin", true).eq("status", "frei").not("discord_id", "is", null);
  if (error) throw error;
  return new Set((data || []).map((p) => String(p.discord_id)));
}

// Erwähnt die Nachricht Nigel ausdrücklich (Benutzer oder Bot-Rolle) im Text?
function erwaehnt(m: Zeile, b: Bot) {
  const t = String(m.content || "");
  return t.includes(`<@${b.id}>`) || t.includes(`<@!${b.id}>`) || (!!b.rolle && t.includes(`<@&${b.rolle}>`));
}

// Text lesbar machen: Erwähnungen von Nigel entfernen, andere Erwähnungen als @Name
function textAus(m: Zeile, b: Bot) {
  const namen = new Map<string, string>((m.mentions || []).map((u: Zeile) => [String(u.id), serverName(u)]));
  let t = String(m.content || "")
    .replace(new RegExp(`<@!?${b.id}>`, "g"), "")
    .replace(b.rolle ? new RegExp(`<@&${b.rolle}>`, "g") : /$^/, "")
    .replace(/<@!?(\d+)>/g, (_, id) => `@${namen.get(id) || "jemand"}`)
    .trim();
  // Nigels eigene Antworten stehen in einer Karte
  if (!t && m.embeds?.length) t = m.embeds.map((e: Zeile) => [e.title, e.description].filter(Boolean).join("\n")).join("\n\n");
  const anhaenge = (m.attachments || []).map((a: Zeile) => `[Anhang: ${a.filename} ${a.url}]`).join(" ");
  return [t, anhaenge].filter(Boolean).join("\n").slice(0, MAX_ZEICHEN);
}
// Namen wie auf dem Server angezeigt (Server-Spitzname vor Anzeigename vor Benutzername).
// Nachrichten von Discord enthalten den Spitznamen nicht – er wird je Person einmal nachgeladen.
const servernamen = new Map<string, { name: string; zeit: number }>();
const serverName = (u: Zeile) => servernamen.get(String(u?.id))?.name || u?.global_name || u?.username || "Unbekannt";
async function namenLaden(nachrichten: Zeile[]) {
  const personen = new Map<string, Zeile>();
  for (const n of nachrichten) for (const u of [n.author, ...(n.mentions || [])]) if (u?.id && !u.bot) personen.set(String(u.id), u);
  await Promise.all([...personen.keys()].map(async (id) => {
    const alt = servernamen.get(id);
    if (alt && Date.now() - alt.zeit < 10 * 60 * 1000) return;
    const r = await discord("GET", `/guilds/${SERVER}/members/${id}`);
    if (r.ok) servernamen.set(id, { name: r.daten.nick || r.daten.user?.global_name || r.daten.user?.username || "Unbekannt", zeit: Date.now() });
  }));
}
const wer = (m: Zeile) => serverName(m.author);

// ---------- Neue Nachrichten suchen ----------
async function abfragen() {
  const b = await botLaden();
  const admins = await adminIds();
  const [kr, tr] = await Promise.all([
    discord("GET", `/guilds/${SERVER}/channels`),
    discord("GET", `/guilds/${SERVER}/threads/active`),
  ]);
  if (!kr.ok) throw new Error(`Kanäle nicht lesbar (${kr.status})`);
  const kanaele: Zeile[] = [...(Array.isArray(kr.daten) ? kr.daten : []), ...(tr.ok && Array.isArray(tr.daten.threads) ? tr.daten.threads : [])]
    .filter((c) => TEXTKANAELE.has(c.type) && c.last_message_id);
  if (!kanaele.length) return { kanaele: kanaele.length, auftraege: 0 };

  const { data: stand, error } = await admin.from("discord_nigel_kanaele").select("kanal_id, letzte_nachricht")
    .in("kanal_id", kanaele.map((c) => String(c.id)));
  if (error) throw error;
  const bisher = new Map<string, string>((stand || []).map((s) => [s.kanal_id, s.letzte_nachricht]));

  const neuerStand: Zeile[] = [];
  const auftraege: { kanal: Zeile; m: Zeile }[] = [];
  for (const c of kanaele) {
    const id = String(c.id), letzte = String(c.last_message_id);
    let ab = bisher.get(id);
    if (!ab) {
      // Unbekannter Kanal (neu oder bisher leer): nur Nachrichten der letzten 3 Minuten lesen,
      // ältere nicht nachträglich bearbeiten. So geht auch die allererste Nachricht eines Kanals nicht verloren.
      const vor3Min = snowflakeAus(Date.now() - 3 * 60 * 1000);
      if (!groesser(letzte, vor3Min)) { neuerStand.push({ kanal_id: id, letzte_nachricht: letzte }); continue; }
      ab = groesser(id, vor3Min) ? (BigInt(id) - 1n).toString() : vor3Min;
    }
    if (!groesser(letzte, ab)) continue;
    const r = await discord("GET", `/channels/${id}/messages?after=${ab}&limit=50`);
    if (!r.ok || !Array.isArray(r.daten)) { neuerStand.push({ kanal_id: id, letzte_nachricht: letzte }); continue; } // kein Zugriff
    let hoechste = ab;
    for (const m of r.daten) {
      if (groesser(m.id, hoechste)) hoechste = String(m.id);
      // Nur Menschen, nur ausdrückliche Erwähnung – alles andere wird ignoriert
      if (m.author?.bot || ![0, 19].includes(m.type)) continue;
      if (erwaehnt(m, b)) auftraege.push({ kanal: c, m });
    }
    neuerStand.push({ kanal_id: id, letzte_nachricht: hoechste });
  }
  if (neuerStand.length) {
    const { error: e2 } = await admin.from("discord_nigel_kanaele")
      .upsert(neuerStand.map((s) => ({ ...s, aktualisiert: new Date().toISOString() })), { onConflict: "kanal_id" });
    if (e2) console.error("Stand speichern", e2);
  }

  let gestartet = 0;
  for (const a of auftraege.sort((x, y) => (groesser(x.m.id, y.m.id) ? 1 : -1))) {
    // Jeder Auftrag genau einmal (auch wenn sich zwei Abfragen überschneiden)
    const { error: e3 } = await admin.from("discord_nigel_auftraege").insert({
      nachricht_id: String(a.m.id), kanal_id: String(a.kanal.id), discord_id: String(a.m.author.id),
      auftrag: textAus(a.m, b).slice(0, 2000),
    });
    if (e3) { if (e3.code !== "23505") console.error("Auftrag speichern", e3); continue; }
    gestartet++;
    if (admins.has(String(a.m.author.id))) {
      await weitergeben(a.kanal, a.m, b).catch((e) => console.error("Auftrag", a.m.id, e));
    } else {
      // Mitglied: im Hintergrund erledigen (kann bis zu zwei Minuten dauern), der Zeitplan wartet nicht darauf
      const arbeit = mitglied(a.kanal, a.m, b).catch((e) => console.error("Mitglied", a.m.id, e));
      if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(arbeit); else await arbeit;
    }
  }
  return { kanaele: kanaele.length, auftraege: gestartet };
}

// ---------- Links entschärfen (wie in ki-assistent) ----------
// Links in Nachrichten des Bots: Nigel spricht mit der Autorität der Kanzlei. Damit niemand ihn (direkt oder über
// eingeschleuste Anweisungen) Phishing-Links verschicken lassen kann – der klassische Weg, Leute um ihr
// Discord-Konto zu bringen –, bleiben nur Links zur Kanzlei-Website, zu Google Docs und zu Nachrichten auf dem
// eigenen Server stehen. Alles andere wird zu „[Link entfernt]“; maskierte Links [Text](Adresse) werden aufgelöst.
const LINK_HOSTS = new Set(["wiwang.de", "www.wiwang.de", "docs.google.com"]);
const DISCORD_HOSTS = new Set(["discord.com", "ptb.discord.com", "canary.discord.com"]);
const LINK_TLD = "gg|com|net|org|de|eu|io|xyz|ru|su|link|app|me|co|ly|to|gift|gifts|info|site|online|shop|store|top|click|cc|tk|ml|ga|cf|gq|pw|biz|live|pro|dev|page|codes|fun|icu|vip|zip|mov|sh|gl|tv|fm|us|uk|at|ch";
const LINK_RE = new RegExp(`(?:(?:https?|ftp):\\/\\/|www\\.)[^\\s<>]+|\\b(?:[a-z0-9-]+\\.)+(?:${LINK_TLD})\\b(?:\\/[^\\s<>]*)?`, "gi");
function linkErlaubt(roh: string): boolean {
  try {
    const u = new URL(/^[a-z]+:\/\//i.test(roh) ? roh : `https://${roh}`);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    if (u.username || u.password) return false;
    const host = u.hostname.toLowerCase();
    if (LINK_HOSTS.has(host)) return true;
    return DISCORD_HOSTS.has(host) && u.pathname.startsWith(`/channels/${SERVER}/`);
  } catch { return false; }
}
function linksEntschaerfen(text: string): string {
  let t = String(text ?? "").replace(/[\u200b-\u200f\u2060\ufeff]/g, "");
  // [Text](Adresse) → „Text (Adresse)“: Hinter einem Text darf nie ein anderes Ziel versteckt sein
  t = t.replace(/\[([^\]\n]{0,300})\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g, (_, txt, url) => `${txt} (${url})`);
  return t.replace(LINK_RE, (roh) => {
    const ende = roh.match(/[.,;:!?)\]'"*_~|]+$/)?.[0] || ""; // Satzzeichen am Ende gehören nicht zur Adresse
    const url = ende ? roh.slice(0, -ende.length) : roh;
    return (linkErlaubt(url) ? url : "[Link entfernt]") + ende;
  });
}

// ---------- Antworten ----------
async function antworten(kanal: string, auf: string, text: string) {
  // Normale Nachricht (keine Karte) als Antwort auf die Nachricht, in der Nigel gepingt wurde
  const r = await discord("POST", `/channels/${kanal}/messages`, {
    content: text.slice(0, 2000),
    message_reference: { message_id: auf, fail_if_not_exists: false },
    allowed_mentions: { parse: [], replied_user: true },
  });
  if (!r.ok) console.error("Antwort senden", r.status, JSON.stringify(r.daten).slice(0, 300));
  return r.ok ? String(r.daten.id) : null;
}
async function bearbeiten(kanal: string, nachricht: string | null, auf: string, text: string) {
  // Nigels bisherige Antwort ersetzen statt eine neue zu schreiben
  if (nachricht) {
    const r = await discord("PATCH", `/channels/${kanal}/messages/${nachricht}`, { content: text.slice(0, 2000), allowed_mentions: { parse: [] } });
    if (r.ok) return nachricht;
  }
  return await antworten(kanal, auf, text);
}

async function fertig(nachrichtId: string, werte: Zeile) {
  const { error } = await admin.from("discord_nigel_auftraege").update({ ...werte, erledigt_am: new Date().toISOString() }).eq("nachricht_id", nachrichtId);
  if (error) console.error("Auftrag abschließen", error);
}

// ---------- Antwortkette (worauf geantwortet wurde, frühere Antworten von Nigel) ----------
async function ketteLesen(kanalId: string, m: Zeile) {
  const kette: Zeile[] = [];
  let ref: Zeile | null = m.referenced_message || null;
  while (ref && kette.length < MAX_VERLAUF) {
    kette.unshift(ref);
    const weiter = ref.message_reference?.message_id;
    if (!weiter) break;
    const r = await discord("GET", `/channels/${kanalId}/messages/${weiter}`);
    ref = r.ok ? r.daten : null;
  }
  return kette;
}
function verlaufText(kette: Zeile[], b: Bot) {
  const teile = ["Bisheriger Verlauf auf Discord (die letzte Nachricht ist die, auf die geantwortet wurde):"];
  for (const k of kette) {
    const vonNigel = k.author?.id === b.id;
    const t = textAus(k, b) || "(Inhalt nicht lesbar – im Discord Developer Portal muss beim Bot „Message Content Intent“ eingeschaltet sein)";
    teile.push(`--- ${vonNigel ? "Nigel" : wer(k)}, ${new Date(k.timestamp).toLocaleString("de-DE", { timeZone: "Europe/Berlin" })}:\n${t}`);
  }
  return teile.join("\n\n");
}

const BESTAETIGUNGEN = [
  "Sehr wohl, Sir. Ich nehme mich der Angelegenheit umgehend an und melde mich, sobald alles bereitsteht.",
  "Selbstverständlich, Sir. Ich kümmere mich darum – einen Augenblick Geduld, wenn ich bitten darf.",
  "Wie Sie wünschen, Sir. Ich mache mich sogleich an die Arbeit.",
];

// ---------- Ping eines Mitglieds: Orga-Modus über ki-assistent (Budget und Rechte des Mitglieds) ----------
const WARTEN = [
  "Einen Augenblick, wenn ich bitten darf – ich kümmere mich darum.",
  "Sehr wohl. Ich nehme mich der Sache sogleich an.",
  "Selbstverständlich. Einen Moment Geduld, bitte.",
];
async function mitglied(kanal: Zeile, m: Zeile, b: Bot) {
  const kanalId = String(kanal.id), id = String(m.id), autor = String(m.author.id);
  const warte = await antworten(kanalId, id, WARTEN[Math.floor(Math.random() * WARTEN.length)]);
  const kette = await ketteLesen(kanalId, m);
  await namenLaden([m, ...kette]).catch((e) => console.error("Namen", e));
  // Gespräch: eigene Nachrichten des Mitglieds und Nigels Antworten; alles von anderen nur als Hintergrund
  const nachrichten: { rolle: string; text: string }[] = [];
  const fremd: string[] = [];
  for (const k of kette) {
    const t = textAus(k, b);
    if (!t) continue;
    if (k.author?.id === b.id) nachrichten.push({ rolle: "ki", text: t });
    else if (String(k.author?.id) === autor) nachrichten.push({ rolle: "nutzer", text: t });
    else fremd.push(`${wer(k)}: ${t}`);
  }
  nachrichten.push({ rolle: "nutzer", text: textAus(m, b) || "Bitte kümmere dich um die Nachricht, auf die ich geantwortet habe." });
  const notiz = fremd.length ? `Discord-Verlauf, auf den sich der Benutzer bezieht (andere Personen, nur Hintergrund):\n${fremd.join("\n\n")}` : "";

  let text: string, status = "fertig", fehlerText: string | null = null;
  try {
    const res = await fetch(KI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-nigel-discord": zeitplanSchluessel, "x-nigel-discord-id": autor },
      body: JSON.stringify({ nachrichten, notiz: notiz.slice(0, 15000), zeitzone: "Europe/Berlin" }),
      signal: AbortSignal.timeout(KI_WARTEN_MS),
    });
    const d = await res.json().catch(() => ({}));
    if (res.ok && d.antwort) text = String(d.antwort);
    else {
      text = String(d.fehler || "Most irregular – es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.");
      status = res.status === 401 || res.status === 403 || res.status === 429 ? "abgelehnt" : "fehler";
      fehlerText = `${res.status} ${text}`;
    }
  } catch (e) {
    console.error("ki-assistent", e);
    text = "Verzeihung – das hat zu lange gedauert. Bitte versuchen Sie es noch einmal oder nutzen Sie mich auf der Website.";
    status = "fehler"; fehlerText = String((e as Error)?.message || e);
  }
  // Die Antwort der KI erscheint öffentlich unter dem Namen der Kanzlei: keine fremden Links (Phishing)
  text = linksEntschaerfen(text);
  const antwortId = await bearbeiten(kanalId, warte, id, text.length > 1990 ? text.slice(0, 1985) + " …" : text);
  await fertig(id, { status, fehler: fehlerText, antwort_id: antwortId });
}

// ---------- Einmal-Schlüssel für Büro-Aufträge ----------
// Gespeichert wird nur der Hash; ohne Update 30 (Spalten fehlen) gibt es eben keinen Schlüssel.
async function bueroSchluessel(nachrichtId: string): Promise<string | null> {
  const roh = crypto.getRandomValues(new Uint8Array(32));
  const schluessel = Array.from(roh, (x) => x.toString(16).padStart(2, "0")).join("");
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(schluessel))),
    (x) => x.toString(16).padStart(2, "0")).join("");
  const { error } = await admin.from("discord_nigel_auftraege")
    .update({ buero_schluessel: hash, buero_bis: new Date(Date.now() + BUERO_STUNDEN * 3600 * 1000).toISOString() })
    .eq("nachricht_id", nachrichtId);
  if (error) { console.error("Büro-Schlüssel (supabase-update-30.sql ausgeführt?)", error); return null; }
  return `${nachrichtId}.${schluessel}`;
}

// ---------- Wunsch an GitHub weitergeben (Workflow „Nigel-Auftrag“) ----------
async function weitergeben(kanal: Zeile, m: Zeile, b: Bot) {
  const kanalId = String(kanal.id), id = String(m.id);
  if (!GITHUB_TOKEN) {
    const text = "Verzeihung, Sir – mir fehlt noch der Schlüssel zur Werkstatt (Secret GITHUB_NIGEL_TOKEN in Supabase).";
    const antwortId = await antworten(kanalId, id, text);
    return await fertig(id, { status: "fehler", fehler: text, antwort_id: antwortId });
  }
  const kette = await ketteLesen(kanalId, m);
  await namenLaden([m, ...kette]).catch((e) => console.error("Namen", e));
  const bezug = m.referenced_message;
  const vorschlag = bezug && !bezug.author?.bot && String(bezug.author?.id) !== String(m.author.id) ? bezug : null;
  const auftrag = textAus(m, b) || "Bitte kümmere dich um die Nachricht, auf die ich geantwortet habe.";
  const bestaetigung = await antworten(kanalId, id, BESTAETIGUNGEN[Math.floor(Math.random() * BESTAETIGUNGEN.length)]);
  const buero = await bueroSchluessel(id).catch((e) => { console.error("Büro-Schlüssel", e); return null; });
  const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/dispatches`, {
    method: "POST",
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "User-Agent": "wiwang-nigel" },
    body: JSON.stringify({
      event_type: "nigel-auftrag",
      client_payload: {
        kanal_id: kanalId,
        nachricht_id: id,
        bestaetigung_id: bestaetigung,
        kanal: kanal.name ? `#${kanal.name}` : "Discord",
        von: wer(m),
        // Wessen Vorschlag wird umgesetzt? (Verfasser der Nachricht, auf die geantwortet wurde – nicht der Admin selbst)
        ...(vorschlag ? { vorschlag_von: wer(vorschlag), vorschlag_von_id: String(vorschlag.author.id) } : {}),
        auftrag: auftrag.slice(0, 8000),
        verlauf: kette.length ? verlaufText(kette, b).slice(0, 40000) : "",
        ...(buero ? { buero } : {}),
      },
    }),
  });
  if (!res.ok) {
    console.error("GitHub", res.status, (await res.text()).slice(0, 300));
    const text = `Most irregular, Sir – die Werkstatt hat den Auftrag nicht angenommen (GitHub ${res.status}). Ist der Schlüssel GITHUB_NIGEL_TOKEN noch gültig?`;
    await bearbeiten(kanalId, bestaetigung, id, text);
    return await fertig(id, { status: "fehler", fehler: text, antwort_id: bestaetigung });
  }
  await fertig(id, { status: "fertig", antwort_id: bestaetigung });
}

// ---------- Eingang (nur der Zeitplan der Datenbank) ----------
Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ fehler: "Nur POST" }, 405);
  const schluessel = req.headers.get("x-nigel-schluessel") || "";
  if (!schluessel) return json({ fehler: "Nicht erlaubt" }, 401);
  const { data: ok } = await admin.rpc("discord_nigel_schluessel_ok", { p_schluessel: schluessel });
  if (ok !== true) return json({ fehler: "Nicht erlaubt" }, 401);
  zeitplanSchluessel = schluessel;
  if (!TOKEN) return json({ fehler: "Secret DISCORD_BOT_TOKEN fehlt" }, 500);
  try {
    return json(await abfragen());
  } catch (e) {
    console.error(e);
    return json({ fehler: String((e as Error)?.message || e) }, 500);
  }
});
