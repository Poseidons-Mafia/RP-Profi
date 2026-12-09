// Büro-Werkzeuge von Nigel für Discord-Aufträge (läuft im Workflow „Nigel-Auftrag“).
// Ruft einzeln die Werkzeuge des Orga-Modus der Website auf (Edge Function ki-assistent) –
// mit dem Einmal-Schlüssel des Auftrags (Umgebungsvariable NIGEL_BUERO) und den Rechten des Admins.
//
//   node tools/nigel/buero.mjs kontext                         → Anleitung, Mitglieder, Werkzeuge
//   node tools/nigel/buero.mjs <werkzeug> '<JSON-Argumente>'    → Werkzeug ausführen
//   node tools/nigel/buero.mjs <werkzeug> @datei.json           → Argumente aus Datei (wird danach gelöscht)
import { readFileSync, rmSync } from "node:fs";

const URL_FUNKTION = "https://btpgnraeumxortphkpgz.supabase.co/functions/v1/ki-assistent";
const schluessel = process.env.NIGEL_BUERO || "";
const [werkzeug = "kontext", roh = "{}"] = process.argv.slice(2);

const raus = (obj, code = 0) => { console.log(JSON.stringify(obj, null, 2)); process.exit(code); };
if (!schluessel) raus({ fehler: "Für diesen Auftrag stehen keine Büro-Werkzeuge zur Verfügung (kein Schlüssel). Nur Änderungen am Code sind möglich." }, 1);

let args;
try {
  if (roh.startsWith("@")) {
    const datei = roh.slice(1);
    try { args = JSON.parse(readFileSync(datei, "utf8")); } finally { rmSync(datei, { force: true }); }
  } else args = JSON.parse(roh);
} catch (e) { raus({ fehler: `Argumente sind kein gültiges JSON: ${e.message}` }, 1); }

const res = await fetch(URL_FUNKTION, {
  method: "POST",
  headers: { "Content-Type": "application/json", "x-nigel-auftrag": schluessel },
  body: JSON.stringify({ werkzeug, args }),
}).catch((e) => ({ ok: false, status: 0, json: async () => ({ fehler: `Nicht erreichbar: ${e.message}` }) }));
const daten = await res.json().catch(() => ({ fehler: `Antwort nicht lesbar (HTTP ${res.status})` }));
raus(daten, res.ok ? 0 : 1);
