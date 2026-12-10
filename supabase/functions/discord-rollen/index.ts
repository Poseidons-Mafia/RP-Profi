// =============================================================
//  Wiwang Law – Discord-Rollen abgleichen (Supabase Edge Function)
//
//  Die Website ist die einzige Quelle für Rollen auf dem Discord-Server.
//  Auf Knopfdruck (Personal → Ränge & Berechtigungen → „Discord abgleichen“)
//  bekommt jedes Mitglied des Servers genau die Rollen, die zu seinen
//  freigegebenen Charakteren auf der Website passen:
//    • Rang-Rolle  = Name des Rangs (Chairman, Partner, …) – nur Anzeige
//    • „Kanzlei“   = Rang hat das Recht „Discord: Kanzlei“
//    • „Leitung“   = Rang hat das Recht „Discord: Leitung“
//    • „Mandant“   = freigegebener Mandanten-Zugang
//  Wer auf der Website keinen passenden Charakter (mehr) hat – ausgeschieden,
//  gesperrt, kein Discord verknüpft –, verliert diese Rollen. Alle anderen
//  Rollen (Server-Admin, Bot-Rollen, eigene Rollen) bleiben unangetastet.
//  Fehlt eine Rang-Rolle auf Discord, wird sie angelegt (ohne Rechte).
//
//  { "ausfuehren": false } → Vorschau (ändert nichts)
//  { "ausfuehren": true }  → Änderungen vornehmen
//  Antwort: { aenderungen: [{ name, discord, hinzu, weg }], hinweise: [...], fehler: [...], neueRollen: [...] }
//
//  Recht: „Personal bearbeiten“. Secrets: DISCORD_BOT_TOKEN, optional DISCORD_SERVER_ID.
//  Der Bot braucht „Rollen verwalten“ und den „Server Members Intent“; seine Rolle
//  muss über allen Rollen stehen, die er vergibt.
// =============================================================

import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const antwort = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const fehler = (text: string, status = 400) => antwort({ fehler: text }, status);

const TOKEN = Deno.env.get("DISCORD_BOT_TOKEN") || "";
const SERVER = Deno.env.get("DISCORD_SERVER_ID") || "1572531594227355739";
const API = "https://discord.com/api/v10";
const ZUGANG = { kanzlei: "Kanzlei", leitung: "Leitung", mandant: "Mandant" };

const gleich = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

// deno-lint-ignore no-explicit-any
async function discord(methode: string, pfad: string, body?: unknown): Promise<any> {
  for (let versuch = 0; versuch < 5; versuch++) {
    const res = await fetch(API + pfad, {
      method: methode,
      headers: {
        Authorization: `Bot ${TOKEN}`, "Content-Type": "application/json",
        "X-Audit-Log-Reason": encodeURIComponent("Abgleich mit der Website"),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15000),
    });
    if (res.status === 429) {
      const warte = (await res.json().catch(() => ({}))).retry_after ?? 2;
      if (warte > 20) throw new Error("Discord bremst gerade – bitte in einer Minute noch einmal versuchen.");
      await new Promise((r) => setTimeout(r, Math.ceil(warte * 1000) + 100));
      continue;
    }
    if (!res.ok) {
      const text = await res.text();
      if (res.status === 403) throw new Error("Dem Bot fehlt ein Recht auf dem Server oder seine Rolle steht zu niedrig.");
      throw new Error(`Discord antwortet mit Fehler ${res.status}: ${text.slice(0, 200)}`);
    }
    return res.status === 204 ? null : await res.json();
  }
  throw new Error("Discord bremst gerade – bitte in einer Minute noch einmal versuchen.");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return fehler("Nur POST", 405);

  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return fehler("Nicht angemeldet", 401);
  const url = Deno.env.get("SUPABASE_URL")!;
  const db = createClient(url, Deno.env.get("SUPABASE_ANON_KEY") || "", {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: u, error: ue } = await db.auth.getUser(token);
  if (ue || !u?.user) return fehler("Anmeldung abgelaufen. Bitte neu anmelden.", 401);
  const { data: darf } = await db.rpc("hat_recht", { p_recht: "personal_verwalten" });
  if (darf !== true) return fehler("Dafür brauchst du das Recht „Personal bearbeiten“.", 403);
  if (!TOKEN) return fehler("Der Discord-Bot ist nicht eingerichtet (Secret DISCORD_BOT_TOKEN fehlt).", 503);

  // deno-lint-ignore no-explicit-any
  let body: any = {};
  try { body = await req.json(); } catch { /* leer = Vorschau */ }
  const ausfuehren = body?.ausfuehren === true;

  try {
    return antwort(await abgleichen(url, ausfuehren));
  } catch (e) {
    console.error(e);
    return fehler(e instanceof Error ? e.message : String(e), 502);
  }
});

async function abgleichen(url: string, ausfuehren: boolean) {
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const hinweise: string[] = [];
  const fehlerListe: string[] = [];

  // ---------- Soll laut Website ----------
  const [raengeQ, personenQ, charQ, profQ] = await Promise.all([
    admin.from("raenge").select("id, name, berechtigungen"),
    admin.from("personen").select("user_id, discord_id, discord_name, status"),
    admin.from("charaktere").select("person_id, user_id, name, art, status"),
    admin.from("profiles").select("user_id, rang_id, status"),
  ]);
  for (const q of [raengeQ, personenQ, charQ, profQ]) if (q.error) throw new Error(`Datenbank: ${q.error.message}`);
  const raenge = raengeQ.data!;
  const rangVon = new Map(raenge.map((r) => [r.id, r]));
  const profilVon = new Map(profQ.data!.map((p) => [p.user_id, p]));
  const hat = (r: { berechtigungen: unknown }, recht: string) => Array.isArray(r.berechtigungen) && r.berechtigungen.includes(recht);

  // Sicherung: Solange kein Rang ein Discord-Recht hat, würde der Abgleich allen „Kanzlei“/„Leitung“ nehmen.
  if (!raenge.some((r) => hat(r, "discord_kanzlei") || hat(r, "discord_leitung"))) {
    throw new Error("Noch kein Rang hat das Recht „Discord: Kanzlei“ oder „Discord: Leitung“. Bitte zuerst in der Rechte-Tabelle anhaken – sonst würden alle ihren Zugang zu den Kanzlei-Kanälen verlieren.");
  }

  // Gesperrte Logins (Personal → sperren) zählen nicht
  const gesperrt = new Set<string>();
  for (let seite = 1; ; seite++) {
    const { data, error } = await admin.auth.admin.listUsers({ page: seite, perPage: 1000 });
    if (error) throw new Error(`Datenbank: ${error.message}`);
    for (const x of data.users) if (x.banned_until && new Date(x.banned_until) > new Date()) gesperrt.add(x.id);
    if (data.users.length < 1000) break;
  }

  type Soll = { name: string; rollen: Set<string> };
  const soll = new Map<string, Soll>(); // Discord-ID → Rollennamen
  const personVon = new Map(personenQ.data!.map((p) => [p.user_id, p]));
  for (const c of charQ.data!) {
    const p = personVon.get(c.person_id);
    if (!p || !p.discord_id || p.status !== "frei" || c.status !== "frei") continue;
    if (c.user_id && gesperrt.has(c.user_id)) continue;
    const eintrag = soll.get(p.discord_id) || { name: c.name, rollen: new Set<string>() };
    if (c.art === "mandant") {
      eintrag.rollen.add(ZUGANG.mandant);
    } else {
      const pr = c.user_id ? profilVon.get(c.user_id) : null;
      const r = pr && pr.status !== "Ausgeschieden" ? rangVon.get(pr.rang_id) : null;
      if (!r) continue;
      eintrag.name = c.name; // Kanzlei-Charakter bevorzugt als Anzeigename
      eintrag.rollen.add(r.name);
      if (hat(r, "discord_kanzlei") || hat(r, "discord_leitung")) eintrag.rollen.add(ZUGANG.kanzlei);
      if (hat(r, "discord_leitung")) eintrag.rollen.add(ZUGANG.leitung);
    }
    soll.set(p.discord_id, eintrag);
  }

  // ---------- Ist auf Discord ----------
  const ich = await discord("GET", "/users/@me");
  let rollen: { id: string; name: string; position: number; managed?: boolean }[] = await discord("GET", `/guilds/${SERVER}/roles`);
  const botMitglied = await discord("GET", `/guilds/${SERVER}/members/${ich.id}`);
  const botOben = Math.max(0, ...botMitglied.roles.map((id: string) => rollen.find((r) => r.id === id)?.position ?? 0));

  // Verwaltete Rollen: alle Ränge der Website + Kanzlei, Leitung, Mandant
  const verwaltetNamen = [...raenge.map((r) => r.name), ZUGANG.kanzlei, ZUGANG.leitung, ZUGANG.mandant];
  const neueRollen: string[] = [];
  const idVon = new Map<string, string>(); // Name (klein) → ID
  for (const name of verwaltetNamen) {
    const r = rollen.find((x) => !x.managed && gleich(x.name, name));
    if (r) {
      if (r.position >= botOben) fehlerListe.push(`Die Rolle „${r.name}“ steht auf Discord über der Rolle des Bots – er kann sie nicht vergeben. Bitte in den Server-Einstellungen die Bot-Rolle nach oben ziehen.`);
      else idVon.set(name.toLowerCase(), r.id);
      continue;
    }
    if (Object.values(ZUGANG).includes(name)) {
      fehlerListe.push(`Die Rolle „${name}“ gibt es auf Discord nicht. Bitte einmal „Discord-Server einrichten“ ausführen lassen.`);
      continue;
    }
    // Neuer Rang auf der Website → Rolle anlegen (nur Anzeige, keine Rechte)
    neueRollen.push(name);
    if (ausfuehren) {
      const neu = await discord("POST", `/guilds/${SERVER}/roles`, { name, permissions: "0", hoist: true, mentionable: false });
      idVon.set(name.toLowerCase(), neu.id);
    } else {
      idVon.set(name.toLowerCase(), `neu:${name}`);
    }
  }
  if (ausfuehren && neueRollen.length) rollen = await discord("GET", `/guilds/${SERVER}/roles`);
  const verwaltet = new Set(idVon.values());
  const nameVonId = new Map([...idVon].map(([n, id]) => [id, verwaltetNamen.find((x) => x.toLowerCase() === n) || n]));

  // Alle Mitglieder (braucht den „Server Members Intent“)
  // deno-lint-ignore no-explicit-any
  const mitglieder: any[] = [];
  try {
    for (let nach = "0"; ;) {
      const seite = await discord("GET", `/guilds/${SERVER}/members?limit=1000&after=${nach}`);
      mitglieder.push(...seite);
      if (seite.length < 1000) break;
      nach = seite[seite.length - 1].user.id;
    }
  } catch (e) {
    throw new Error(`Die Mitgliederliste des Servers ist nicht lesbar (${e instanceof Error ? e.message : e}). Im Discord Developer Portal unter Bot den „Server Members Intent“ einschalten.`);
  }

  // ---------- Vergleichen und (optional) ändern ----------
  const aenderungen: { name: string; discord: string; hinzu: string[]; weg: string[]; fehler?: string }[] = [];
  const aufServer = new Set<string>();
  for (const m of mitglieder) {
    if (m.user.bot) continue;
    aufServer.add(m.user.id);
    const s = soll.get(m.user.id);
    const sollIds = new Set([...(s?.rollen || [])].map((n) => idVon.get(n.toLowerCase())).filter(Boolean) as string[]);
    const istIds: string[] = m.roles;
    const hinzu = [...sollIds].filter((id) => !istIds.includes(id));
    const weg = istIds.filter((id) => verwaltet.has(id) && !sollIds.has(id));
    if (!hinzu.length && !weg.length) continue;
    const discordName = m.nick || m.user.global_name || m.user.username;
    const eintrag = {
      name: s?.name || discordName, discord: discordName,
      hinzu: hinzu.map((id) => nameVonId.get(id)!), weg: weg.map((id) => nameVonId.get(id)!),
    } as (typeof aenderungen)[number];
    if (ausfuehren) {
      try {
        const neu = [...istIds.filter((id) => !weg.includes(id)), ...hinzu];
        await discord("PATCH", `/guilds/${SERVER}/members/${m.user.id}`, { roles: neu });
      } catch (e) {
        eintrag.fehler = e instanceof Error ? e.message : String(e);
      }
    }
    aenderungen.push(eintrag);
  }

  for (const [id, s] of soll) {
    if (!aufServer.has(id)) hinweise.push(`${s.name} ist nicht auf dem Discord-Server und bekommt deshalb keine Rollen.`);
  }

  return { ausgefuehrt: ausfuehren, aenderungen, neueRollen, hinweise, fehler: fehlerListe };
}
