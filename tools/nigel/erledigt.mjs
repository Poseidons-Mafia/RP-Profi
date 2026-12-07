// Nach dem Merge eines Nigel-Pull-Requests: Nigel meldet auf Discord, dass die Änderung live ist.
import { nigelAntwortet } from "./discord.mjs";

const { PR_BODY = "", PR_DATEIEN_URL, GITHUB_TOKEN } = process.env;
const treffer = PR_BODY.match(/nigel-discord:\s*(\d+)\/(\d+)(?:\/(\d*))?/);
if (!treffer) { console.log("Keine Discord-Nachricht hinterlegt."); process.exit(0); }

// Braucht die Änderung noch einen Handgriff (Datenbank, Edge Function)?
let dateien = [];
try {
  const res = await fetch(PR_DATEIEN_URL, { headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: "application/vnd.github+json" } });
  if (res.ok) dateien = (await res.json()).map((d) => d.filename);
} catch { /* egal */ }
const nochOffen = dateien.some((d) => /\.sql$/.test(d) || d.startsWith("supabase/functions/"));
const discordGeaendert = dateien.includes("tools/discord-bot/server-einrichten.mjs");

const text = [
  "Ich darf vermelden, Sir: Ihr Wunsch ist erfüllt und ab sofort in Kraft.",
  discordGeaendert ? "Den Discord-Server richte ich in diesen Minuten entsprechend her." : "",
  nochOffen ? "Ein letzter Handgriff im Maschinenraum steht allerdings noch aus – die Datenbank bzw. eine Funktion muss noch eingespielt werden." : "",
  "Stets zu Diensten.",
].filter(Boolean).join(" ");
// Unter Nigels bisherige Antwort setzen (dieselbe Nachricht bearbeiten)
await nigelAntwortet(treffer[1], treffer[2], text, { bearbeiten: treffer[3] || "", anhaengen: true });
