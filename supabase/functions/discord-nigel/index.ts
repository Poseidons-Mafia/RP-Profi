// =============================================================
//  Wiwang Law – Edge Function "discord-nigel"
//
//  Nigel auf Discord: Wer auf dem Server Nigel (den Bot) mit @ erwähnt –
//  am besten als Antwort auf eine Nachricht (Discord-Antwortfunktion) –,
//  gibt ihm einen Auftrag. Nigel erledigt ihn im Modus „Organisatorisch“
//  (Termine, Aufgaben, Akteneinträge, Pinnwand, Kollegen Bescheid geben,
//  Auskunft …) und antwortet direkt unter der Nachricht.
//    @Nigel trag das als Termin für morgen 18 Uhr ein   (als Antwort auf eine Nachricht)
//  Wer auf eine Antwort von Nigel antwortet, setzt das Gespräch fort – dafür
//  ist kein erneuter Ping nötig.
//
//  Ablauf: Ein Zeitplan in der Datenbank (pg_cron, supabase-update-28.sql)
//  ruft diese Funktion alle 20 Sekunden auf. Sie fragt bei Discord nach,
//  in welchen Kanälen es neue Nachrichten gibt, liest nur diese und sucht
//  Erwähnungen von Nigel. Jeder Auftrag wird genau einmal bearbeitet
//  (Tabelle discord_nigel_auftraege). Es läuft kein eigener Bot-Prozess.
//
//  Der ADMIN (personen.ist_admin) gibt Nigel stattdessen Wünsche für die
//  Website oder den Discord-Server: Nigel bestätigt sofort, der Auftrag geht
//  an GitHub (Workflow „Nigel-Auftrag“, Claude Code setzt ihn um und öffnet
//  einen Pull Request), danach antwortet Nigel mit dem Ergebnis; nach dem
//  Merge meldet er, dass die Änderung live ist. Secret: GITHUB_NIGEL_TOKEN.
//
//  Rechte (alle anderen): Nigel arbeitet mit dem Login des zuletzt genutzten, freigegebenen
//  Kanzlei-Charakters der Person (erkannt über die Discord-ID, gespeichert beim
//  Login mit Discord). Es gelten also dieselben Rechte, Kanzlei-Vorgaben und
//  dasselbe KI-Budget wie auf der Website. Mandanten und Unbekannte bekommen
//  einen kurzen Hinweis.
//
//  Einrichtung: siehe README, „Nigel auf Discord ansprechen“.
//  Edge Function mit "Verify JWT" AUS (der Zeitplan schickt einen eigenen
//  Schlüssel aus dem Supabase-Vault mit, den die Funktion prüft).
//  Secrets: DISCORD_BOT_TOKEN (wie für ki-assistent), optional DISCORD_SERVER_ID,
//  GITHUB_NIGEL_TOKEN (Fine-grained Token, nur dieses Repository, „Contents: Read and write“).
//  Discord Developer Portal → Bot → „Message Content Intent“ einschalten,
//  sonst kann Nigel die Nachricht, auf die geantwortet wird, nicht lesen.
// =============================================================

import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const TOKEN = Deno.env.get("DISCORD_BOT_TOKEN") || "";
const SERVER = Deno.env.get("DISCORD_SERVER_ID") || "1572531594227355739";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const API = "https://discord.com/api/v10";
const WEBSITE = "https://wiwang.de";
const NIGEL_BILD = `${WEBSITE}/assets/nigel.png`;
const FARBE = 0xc9a227;            // Gold der Kanzlei
const FARBE_HINWEIS = 0x8a8f98;
const TEXTKANAELE = new Set([0, 2, 5, 10, 11, 12]); // Text, Sprach-Chat, Ankündigung, Threads
const MAX_VERLAUF = 6;             // so viele Nachrichten der Antwortkette liest Nigel mit
const MAX_ZEICHEN = 4000;          // Länge einer zitierten Nachricht
const GITHUB_TOKEN = Deno.env.get("GITHUB_NIGEL_TOKEN") || "";
const GITHUB_REPO = Deno.env.get("GITHUB_NIGEL_REPO") || "Poseidons-Mafia/RP-Profi";

const admin = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// deno-lint-ignore no-explicit-any
type Zeile = Record<string, any>;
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
const snowflakeZeit = (id: string) => Number((BigInt(id) >> 22n) + 1420070400000n);

// Wer ist der Bot (Nigel), und welche Rolle hat Discord ihm gegeben?
let bot: { id: string; rolle: string | null } | null = null;
async function botLaden() {
  if (bot) return bot;
  const [ich, rollen] = await Promise.all([discord("GET", "/users/@me"), discord("GET", `/guilds/${SERVER}/roles`)]);
  if (!ich.ok) throw new Error(`Bot-Token ungültig oder Discord nicht erreichbar (${ich.status})`);
  const rolle = Array.isArray(rollen.daten) ? rollen.daten.find((r: Zeile) => r.tags?.bot_id === ich.daten.id) : null;
  bot = { id: String(ich.daten.id), rolle: rolle ? String(rolle.id) : null };
  return bot;
}

// Erwähnt die Nachricht Nigel ausdrücklich (Benutzer oder Bot-Rolle) im Text?
function erwaehnt(m: Zeile, b: { id: string; rolle: string | null }) {
  const t = String(m.content || "");
  return t.includes(`<@${b.id}>`) || t.includes(`<@!${b.id}>`) || (!!b.rolle && t.includes(`<@&${b.rolle}>`));
}

// Text lesbar machen: Erwähnungen von Nigel entfernen, andere Erwähnungen als @Name
function textAus(m: Zeile, b: { id: string; rolle: string | null }) {
  const namen = new Map<string, string>((m.mentions || []).map((u: Zeile) => [String(u.id), u.global_name || u.username]));
  let t = String(m.content || "")
    .replace(new RegExp(`<@!?${b.id}>`, "g"), "")
    .replace(b.rolle ? new RegExp(`<@&${b.rolle}>`, "g") : /$^/, "")
    .replace(/<@!?(\d+)>/g, (_, id) => `@${namen.get(id) || "jemand"}`)
    .replace(/<#(\d+)>/g, "#Kanal")
    .trim();
  // Nigels eigene Antworten stehen in einer Karte
  if (!t && m.embeds?.length) t = m.embeds.map((e: Zeile) => [e.title, e.description].filter(Boolean).join("\n")).join("\n\n");
  const anhaenge = (m.attachments || []).map((a: Zeile) => `[Anhang: ${a.filename}]`).join(" ");
  return [t, anhaenge].filter(Boolean).join("\n").slice(0, MAX_ZEICHEN);
}
const wer = (m: Zeile) => m.member?.nick || m.author?.global_name || m.author?.username || "Unbekannt";

// ---------- Neue Nachrichten suchen ----------
async function abfragen() {
  const b = await botLaden();
  const [kr, tr] = await Promise.all([
    discord("GET", `/guilds/${SERVER}/channels`),
    discord("GET", `/guilds/${SERVER}/threads/active`),
  ]);
  if (!kr.ok) throw new Error(`Kanäle nicht lesbar (${kr.status})`);
  const kanaele: Zeile[] = [...(Array.isArray(kr.daten) ? kr.daten : []), ...(tr.ok && Array.isArray(tr.daten.threads) ? tr.daten.threads : [])]
    .filter((c) => TEXTKANAELE.has(c.type) && c.last_message_id);
  if (!kanaele.length) return { kanaele: 0, auftraege: 0 };

  const { data: stand, error } = await admin.from("discord_nigel_kanaele").select("kanal_id, letzte_nachricht")
    .in("kanal_id", kanaele.map((c) => String(c.id)));
  if (error) throw error;
  const bisher = new Map<string, string>((stand || []).map((s) => [s.kanal_id, s.letzte_nachricht]));

  const neuerStand: Zeile[] = [];
  const kandidaten: { kanal: Zeile; m: Zeile; folge: boolean }[] = [];
  for (const c of kanaele) {
    const id = String(c.id), letzte = String(c.last_message_id);
    let ab = bisher.get(id);
    if (!ab) {
      // Unbekannter Kanal: alte Nachrichten nicht nachträglich bearbeiten – außer bei ganz neuen Threads
      if (Date.now() - snowflakeZeit(id) > 5 * 60 * 1000) { neuerStand.push({ kanal_id: id, letzte_nachricht: letzte }); continue; }
      ab = (BigInt(id) - 1n).toString();
    }
    if (!groesser(letzte, ab)) continue;
    const r = await discord("GET", `/channels/${id}/messages?after=${ab}&limit=50`);
    if (!r.ok || !Array.isArray(r.daten)) { neuerStand.push({ kanal_id: id, letzte_nachricht: letzte }); continue; } // kein Zugriff
    const nachrichten = r.daten.sort((x: Zeile, y: Zeile) => (groesser(x.id, y.id) ? 1 : -1));
    let hoechste = ab;
    for (const m of nachrichten) {
      if (groesser(m.id, hoechste)) hoechste = String(m.id);
      if (m.author?.bot || ![0, 19].includes(m.type)) continue;
      if (erwaehnt(m, b)) kandidaten.push({ kanal: c, m, folge: false });
      else if (m.type === 19 && m.referenced_message?.author?.id === b.id) kandidaten.push({ kanal: c, m, folge: true });
    }
    neuerStand.push({ kanal_id: id, letzte_nachricht: hoechste });
  }
  if (neuerStand.length) {
    const { error: e2 } = await admin.from("discord_nigel_kanaele")
      .upsert(neuerStand.map((s) => ({ ...s, aktualisiert: new Date().toISOString() })), { onConflict: "kanal_id" });
    if (e2) console.error("Stand speichern", e2);
  }

  // Antworten auf Nigel zählen nur, wenn sie einer echten Nigel-Antwort gelten (nicht z. B. dem Changelog)
  const folgeIds = kandidaten.filter((k) => k.folge).map((k) => String(k.m.referenced_message.id));
  const nigelAntworten = new Set<string>();
  if (folgeIds.length) {
    const { data } = await admin.from("discord_nigel_auftraege").select("antwort_id").in("antwort_id", folgeIds);
    for (const d of data || []) nigelAntworten.add(d.antwort_id);
  }

  let gestartet = 0;
  for (const k of kandidaten) {
    if (k.folge && !nigelAntworten.has(String(k.m.referenced_message.id))) continue;
    // Jeder Auftrag genau einmal (auch wenn sich zwei Abfragen überschneiden)
    const { error: e3 } = await admin.from("discord_nigel_auftraege").insert({
      nachricht_id: String(k.m.id), kanal_id: String(k.kanal.id), discord_id: String(k.m.author.id),
      auftrag: textAus(k.m, b).slice(0, 2000),
    });
    if (e3) { if (e3.code !== "23505") console.error("Auftrag speichern", e3); continue; }
    gestartet++;
    const arbeit = bearbeiten(k.kanal, k.m, b).catch((e) => console.error("Auftrag", k.m.id, e));
    // Im Hintergrund weiterarbeiten, die Antwort an den Zeitplan geht sofort zurück
    // deno-lint-ignore no-explicit-any
    const er = (globalThis as any).EdgeRuntime;
    if (er?.waitUntil) er.waitUntil(arbeit); else await arbeit;
  }
  return { kanaele: kanaele.length, auftraege: gestartet };
}

// ---------- Antworten ----------
async function antworten(kanal: string, auf: string, karte: Zeile) {
  const r = await discord("POST", `/channels/${kanal}/messages`, {
    embeds: [karte],
    message_reference: { message_id: auf, fail_if_not_exists: false },
    allowed_mentions: { parse: [], replied_user: true },
  });
  if (!r.ok) console.error("Antwort senden", r.status, JSON.stringify(r.daten).slice(0, 300));
  return r.ok ? String(r.daten.id) : null;
}
const hinweis = (text: string) => ({ author: { name: "Nigel", icon_url: NIGEL_BILD }, description: text, color: FARBE_HINWEIS });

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
function verlaufText(kette: Zeile[], b: { id: string; rolle: string | null }) {
  const teile = ["Bisheriger Verlauf auf Discord (die letzte Nachricht ist die, auf die geantwortet wurde):"];
  for (const k of kette) {
    const vonNigel = k.author?.id === b.id;
    const t = textAus(k, b) || "(Inhalt nicht lesbar – im Discord Developer Portal muss beim Bot „Message Content Intent“ eingeschaltet sein)";
    teile.push(`--- ${vonNigel ? "Nigel (du)" : wer(k)}, ${new Date(k.timestamp).toLocaleString("de-DE", { timeZone: "Europe/Berlin" })}:\n${t}`);
  }
  return teile.join("\n\n");
}

// ---------- Entwicklungsauftrag (nur Admin): Änderung an Website oder Discord ----------
// Nigel bestätigt sofort und gibt den Auftrag an GitHub weiter (Workflow „Nigel-Auftrag“). Dort setzt
// Claude Code die Änderung um und öffnet einen Pull Request; der Workflow antwortet danach als Nigel.
async function entwicklung(kanal: Zeile, m: Zeile, b: { id: string; rolle: string | null }) {
  const kanalId = String(kanal.id), id = String(m.id);
  if (!GITHUB_TOKEN) {
    const text = "Verzeihung, Sir – mir fehlt noch der Schlüssel zur Werkstatt (Secret GITHUB_NIGEL_TOKEN in Supabase).";
    const antwortId = await antworten(kanalId, id, hinweis(text));
    return await fertig(id, { status: "fehler", fehler: text, antwort_id: antwortId });
  }
  const kette = await ketteLesen(kanalId, m);
  const auftrag = textAus(m, b) || "Bitte kümmere dich um die Nachricht, auf die ich geantwortet habe.";
  const bestaetigung = await antworten(kanalId, id, {
    author: { name: "Nigel", icon_url: NIGEL_BILD },
    description: BESTAETIGUNGEN[Math.floor(Math.random() * BESTAETIGUNGEN.length)],
    color: FARBE,
  });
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
        auftrag: auftrag.slice(0, 8000),
        verlauf: kette.length ? verlaufText(kette, b).slice(0, 40000) : "",
      },
    }),
  });
  if (!res.ok) {
    console.error("GitHub", res.status, (await res.text()).slice(0, 300));
    const text = `Most irregular, Sir – die Werkstatt hat den Auftrag nicht angenommen (GitHub ${res.status}). Ist der Schlüssel GITHUB_NIGEL_TOKEN noch gültig?`;
    const antwortId = await antworten(kanalId, id, hinweis(text));
    return await fertig(id, { status: "fehler", fehler: text, antwort_id: antwortId });
  }
  await fertig(id, { status: "fertig", antwort_id: bestaetigung });
}
const BESTAETIGUNGEN = [
  "Sehr wohl, Sir. Ich nehme mich der Angelegenheit umgehend an und melde mich, sobald alles bereitsteht.",
  "Selbstverständlich, Sir. Ich kümmere mich darum – einen Augenblick Geduld, wenn ich bitten darf.",
  "Wie Sie wünschen, Sir. Ich mache mich sogleich an die Arbeit.",
];

// ---------- Einen Auftrag bearbeiten ----------
async function bearbeiten(kanal: Zeile, m: Zeile, b: { id: string; rolle: string | null }) {
  const kanalId = String(kanal.id), id = String(m.id);
  const ablehnen = async (text: string) => {
    const antwortId = await antworten(kanalId, id, hinweis(text));
    await fertig(id, { status: "abgelehnt", fehler: text, antwort_id: antwortId });
  };

  // 1. Wer ist das? (Person über die Discord-ID, dann der zuletzt genutzte Kanzlei-Charakter)
  const { data: person } = await admin.from("personen").select("user_id, status, server_mitglied, ist_admin")
    .eq("discord_id", String(m.author.id)).maybeSingle();
  if (!person) return await ablehnen(`Verzeihung – ich kenne Sie noch nicht. Bitte melden Sie sich einmal auf ${WEBSITE} mit Discord an.`);
  if (person.status !== "frei") return await ablehnen("Verzeihung – Ihr Konto auf der Website ist noch nicht freigegeben.");
  // Der Admin gibt Nigel Wünsche für Website und Discord – die setzt Nigel in der Werkstatt (GitHub) um
  if (person.ist_admin) return await entwicklung(kanal, m, b);
  const { data: charaktere } = await admin.from("charaktere").select("user_id, name, zuletzt_aktiv")
    .eq("person_id", person.user_id).eq("status", "frei").eq("art", "mitarbeiter").not("user_id", "is", null)
    .order("zuletzt_aktiv", { ascending: false, nullsFirst: false });
  let charakter: Zeile | null = null;
  if (charaktere?.length) {
    const { data: profile } = await admin.from("profiles").select("user_id, status").in("user_id", charaktere.map((c) => c.user_id));
    const weg = new Set((profile || []).filter((p) => p.status === "Ausgeschieden").map((p) => p.user_id));
    charakter = charaktere.find((c) => !weg.has(c.user_id)) || null;
  }
  if (!charakter) return await ablehnen("Verzeihung – Aufträge nehme ich nur von Mitgliedern der Kanzlei an.");

  // Discord zeigt „Nigel schreibt …“, solange er arbeitet
  const tippen = () => discord("POST", `/channels/${kanalId}/typing`).catch(() => {});
  tippen();
  const tipper = setInterval(tippen, 8000);

  let zugang: string | null = null;
  try {
    // 2. Als dieser Charakter anmelden (einmaliger Login-Link, ohne Passwort)
    const { data: konto } = await admin.auth.admin.getUserById(charakter.user_id);
    const email = konto?.user?.email;
    if (!email) throw new Error("Charakter ohne E-Mail");
    const { data: link, error: linkFehler } = await admin.auth.admin.generateLink({ type: "magiclink", email });
    if (linkFehler || !link?.properties?.hashed_token) throw linkFehler || new Error("Kein Login-Link");
    const anmelden = createClient(SUPABASE_URL, ANON, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: sitzung, error: otpFehler } = await anmelden.auth.verifyOtp({ type: "magiclink", token_hash: link.properties.hashed_token });
    if (otpFehler || !sitzung?.session) throw otpFehler || new Error("Keine Sitzung");
    zugang = sitzung.session.access_token;

    // 3. Antwortkette lesen (worauf wurde geantwortet, frühere Antworten von Nigel)
    const kette = await ketteLesen(kanalId, m);
    const kanalName = kanal.name ? `#${kanal.name}` : "Discord";
    const auftrag = textAus(m, b);
    const teile = [
      `Dieser Auftrag kommt über Discord (Kanal ${kanalName}) von ${wer(m)} (Charakter ${charakter.name}). ` +
      `Deine Antwort erscheint dort als Antwort unter der Nachricht – fasse dich kurz und schreibe in Discord-Markdown (keine Tabellen).`,
    ];
    if (kette.length) teile.push(verlaufText(kette, b));
    const frage = auftrag || (kette.length
      ? "Bitte kümmere dich um die Nachricht, auf die ich geantwortet habe."
      : "Guten Tag, Nigel.");

    // 4. Nigel (Modus „Organisatorisch“) mit dem Login des Charakters fragen
    const res = await fetch(`${SUPABASE_URL}/functions/v1/ki-assistent`, {
      method: "POST",
      headers: { Authorization: `Bearer ${zugang}`, apikey: ANON, "Content-Type": "application/json" },
      body: JSON.stringify({ modus: "orga", zeitzone: "Europe/Berlin", notiz: teile.join("\n\n"), nachrichten: [{ rolle: "nutzer", text: frage }] }),
    });
    const daten: Zeile = await res.json().catch(() => ({}));
    if (!res.ok || !daten.antwort) {
      const text = daten.fehler || "Most irregular – es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.";
      const antwortId = await antworten(kanalId, id, hinweis(text));
      return await fertig(id, { status: "fehler", fehler: text, antwort_id: antwortId });
    }

    // 5. Antwort als Karte unter die Nachricht, darunter was Nigel erledigt hat
    const erledigt = (daten.aktionen || []).map((a: Zeile) =>
      `✅ ${a.link ? `[${a.text}](${a.link.startsWith("#") ? WEBSITE + "/" + a.link : a.link})` : a.text}`);
    let text = String(daten.antwort);
    const zusatz = erledigt.length ? `\n\n${erledigt.join("\n")}` : "";
    if (text.length + zusatz.length > 4000) text = text.slice(0, 3990 - zusatz.length) + " …";
    const antwortId = await antworten(kanalId, id, {
      author: { name: "Nigel", icon_url: NIGEL_BILD },
      description: text + zusatz,
      color: FARBE,
      footer: { text: `Im Auftrag von ${charakter.name}` },
    });
    await fertig(id, { status: "fertig", antwort_id: antwortId, charakter_user: charakter.user_id, kosten: Number(daten.kosten) || null });
  } catch (e) {
    console.error("Auftrag", id, e);
    const text = "Most irregular – ich konnte den Auftrag nicht annehmen. Bitte versuchen Sie es später erneut oder nutzen Sie mich auf der Website.";
    const antwortId = await antworten(kanalId, id, hinweis(text));
    await fertig(id, { status: "fehler", fehler: String((e as Error)?.message || e).slice(0, 500), antwort_id: antwortId });
  } finally {
    clearInterval(tipper);
    // Die Sitzung des Charakters wieder beenden (nur diese, nicht die auf der Website)
    if (zugang) await admin.auth.admin.signOut(zugang, "local").catch(() => {});
  }
}

// ---------- Eingang (nur der Zeitplan der Datenbank) ----------
Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ fehler: "Nur POST" }, 405);
  const schluessel = req.headers.get("x-nigel-schluessel") || "";
  if (!schluessel) return json({ fehler: "Nicht erlaubt" }, 401);
  const { data: ok } = await admin.rpc("discord_nigel_schluessel_ok", { p_schluessel: schluessel });
  if (ok !== true) return json({ fehler: "Nicht erlaubt" }, 401);
  if (!TOKEN) return json({ fehler: "Secret DISCORD_BOT_TOKEN fehlt" }, 500);
  try {
    return json(await abfragen());
  } catch (e) {
    console.error(e);
    return json({ fehler: String((e as Error)?.message || e) }, 500);
  }
});
