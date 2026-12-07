// =============================================================
//  Wiwang Law – Google Docs anlegen (Supabase Edge Function)
//
//  Der Browser schickt Titel und fertigen Text (HTML mit Briefkopf).
//  Diese Funktion prüft die Anmeldung und das Recht des Mitglieds und
//  reicht die Anfrage mit dem geheimen Passwort an die Google-Brücke
//  weiter (Google Apps Script im Kanzlei-Konto, tools/google-bruecke/Code.gs).
//  Zurück kommt der Link zum neuen Google Doc.
//
//  { "pruefen": true }  → { bereit: true|false } (ist die Brücke eingerichtet?)
//  { "titel", "html", "unterordner"? } → { url, id }
//
//  Secrets (Supabase → Edge Functions → Secrets):
//    GOOGLE_BRUECKE_URL       Adresse der Web-App (…/exec)
//    GOOGLE_BRUECKE_PASSWORT  Passwort aus der Funktion „einrichten“ im Google-Skript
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

const BRUECKE_URL = (Deno.env.get("GOOGLE_BRUECKE_URL") || "").trim();
const BRUECKE_PW = (Deno.env.get("GOOGLE_BRUECKE_PASSWORT") || "").trim();
const MAX_HTML = 3_000_000;
// Wer Dokumente erzeugen kann, darf sie auch als Google Doc anlegen
const RECHTE = ["akten_lesen", "ki_assistent", "rechnungen_lesen", "buchhaltung_sehen"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return fehler("Nur POST", 405);

  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return fehler("Nicht angemeldet", 401);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY") || "", {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: u, error: ue } = await db.auth.getUser(token);
  if (ue || !u?.user) return fehler("Anmeldung abgelaufen. Bitte neu anmelden.", 401);

  // deno-lint-ignore no-explicit-any
  let body: any;
  try { body = await req.json(); } catch { return fehler("Ungültige Anfrage"); }

  const rechte = await Promise.all(RECHTE.map((p_recht) => db.rpc("hat_recht", { p_recht })));
  if (!rechte.some((r) => r.data === true)) return fehler("Ihr Rang erlaubt es nicht, Dokumente anzulegen.", 403);

  if (body?.pruefen) return antwort({ bereit: !!(BRUECKE_URL && BRUECKE_PW) });
  if (!BRUECKE_URL || !BRUECKE_PW) return fehler("Google Docs ist noch nicht eingerichtet.", 503);

  const titel = String(body?.titel || "Dokument").replace(/\s+/g, " ").trim().slice(0, 200) || "Dokument";
  const html = typeof body?.html === "string" ? body.html : "";
  if (!html.trim()) return fehler("Das Dokument ist leer.");
  if (html.length > MAX_HTML) return fehler("Das Dokument ist zu groß für Google Docs.");
  const unterordner = String(body?.unterordner || "").replace(/[\\/]/g, "-").trim().slice(0, 100);

  let res: Response;
  try {
    // Apps Script antwortet mit einer Weiterleitung; fetch folgt ihr von selbst
    res = await fetch(BRUECKE_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ passwort: BRUECKE_PW, titel, html, unterordner }),
      signal: AbortSignal.timeout(60000),
    });
  } catch (e) {
    console.error(e);
    return fehler("Google ist gerade nicht erreichbar. Bitte gleich noch einmal versuchen.", 502);
  }
  const roh = await res.text();
  let d: { ok?: boolean; url?: string; id?: string; fehler?: string } = {};
  try { d = JSON.parse(roh); } catch {
    console.error("Antwort der Brücke:", res.status, roh.slice(0, 500));
    return fehler("Die Google-Brücke antwortet nicht richtig. Ist die Web-App mit „Zugriff: Jeder“ bereitgestellt?", 502);
  }
  if (!d.ok || !d.url) return fehler(`Google Docs: ${d.fehler || "unbekannter Fehler"}`, 502);
  return antwort({ url: d.url, id: d.id || null });
});
