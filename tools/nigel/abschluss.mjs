// Nach Claude Code: Änderungen als Pull Request einreichen, SOFORT selbst mergen (Wunsch des Admins –
// nur er kann Nigel beauftragen) und alles erledigen, was sonst nach einem Merge passiert:
// Changelog-Karte posten, Discord-Server einrichten (falls geändert). Danach antwortet Nigel auf Discord.
// Hinweis: Ein Merge mit dem Workflow-Token löst keine anderen Workflows aus – deshalb läuft das hier direkt.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { nigelAntwortet } from "./discord.mjs";

const { KANAL_ID, NACHRICHT_ID, BESTAETIGUNG_ID = "", AUFTRAG = "", VON = "", VORSCHLAG_VON = "", VORSCHLAG_VON_ID = "", LAUF_URL, GITHUB_TOKEN, GITHUB_REPOSITORY, CLAUDE_ERGEBNIS } = process.env;
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

let ergebnis = null;
try { if (existsSync(".nigel-ergebnis.json")) ergebnis = JSON.parse(readFileSync(".nigel-ergebnis.json", "utf8")); }
catch (e) { console.log("::warning::.nigel-ergebnis.json ist kein gültiges JSON: " + e.message); }
rmSync(".nigel-ergebnis.json", { force: true });
rmSync(".nigel-auftrag.md", { force: true });
// Reste der Büro-Werkzeuge (Argument-Dateien) nie mit einreichen
for (const f of readdirSync(".")) if (/^\.nigel-buero.*\.json$/.test(f)) rmSync(f, { force: true });
rmSync(join(homedir(), ".nigel-buero"), { force: true }); // Einmal-Schlüssel nach dem Auftrag entfernen

const geaendert = git("status", "--porcelain");
if (!ergebnis?.antwort) {
  console.log(`::error::Kein Ergebnis von Claude Code (Schritt: ${CLAUDE_ERGEBNIS}).`);
  await nigelAntwortet(KANAL_ID, NACHRICHT_ID,
    "Most irregular, Sir – bei der Arbeit an Ihrem Wunsch ist mir leider ein Missgeschick unterlaufen. " +
    `Ich bitte vielmals um Verzeihung. Die Einzelheiten finden sich [hier](${LAUF_URL}).`, { bearbeiten: BESTAETIGUNG_ID });
  process.exit(1);
}

let prUrl = null;
try {
if (geaendert) {
  const branch = `nigel/${NACHRICHT_ID || Date.now()}`;
  git("config", "user.name", "Nigel");
  git("config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com");
  git("checkout", "-b", branch);
  git("add", "-A");
  const titel = String(ergebnis.titel || "Wunsch von Discord").slice(0, 120);
  git("commit", "-m", `${titel}\n\nAuftrag über Discord von ${VON}.`);
  // Claude Code räumt seine Git-Anmeldung am Ende ab – deshalb ausdrücklich mit dem Token des Workflows pushen
  try { git("config", "--local", "--unset-all", "http.https://github.com/.extraheader"); } catch { /* war nicht gesetzt */ }
  git("push", `https://x-access-token:${GITHUB_TOKEN}@github.com/${GITHUB_REPOSITORY}.git`, `HEAD:refs/heads/${branch}`);

  const c = ergebnis.changelog;
  const teile = [];
  if (c && c.ueberschrift) {
    teile.push("## Changelog", `**${c.ueberschrift}**`, `Art: ${c.art || "Kleine Änderung"}`,
      ...(Array.isArray(c.stichpunkte) ? c.stichpunkte : []).map((p) => `- ${p}`),
      // Wird in der Changelog-Karte zu „💡 Auf Wunsch von @Name“
      ...(VORSCHLAG_VON ? [`Wunsch von: ${VORSCHLAG_VON}${/^\d+$/.test(VORSCHLAG_VON_ID) ? ` (Discord ${VORSCHLAG_VON_ID})` : ""}`] : []), "");
  }
  teile.push("## Was wurde geändert", String(ergebnis.technik || "–"), "",
    "## Worauf beim Prüfen achten", String(ergebnis.pruefen || "–"), "",
    "## Auftrag", `Über Discord von ${VON}:`, ...AUFTRAG.split("\n").map((z) => `> ${z}`), "",
    `<!-- nigel-discord: ${KANAL_ID || ""}/${NACHRICHT_ID || ""}/${BESTAETIGUNG_ID || ""} -->`);
  const res = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/pulls`, {
    method: "POST",
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: "application/vnd.github+json" },
    body: JSON.stringify({ title: titel, head: branch, base: "main", body: teile.join("\n") }),
  });
  const pr = await res.json();
  if (!res.ok) {
    console.log(`::error::Pull Request nicht erstellt: ${res.status} ${JSON.stringify(pr)}`);
    await nigelAntwortet(KANAL_ID, NACHRICHT_ID,
      `Ich habe Ihren Wunsch umgesetzt, Sir, konnte ihn aber nicht übernehmen. Verzeihung – [Einzelheiten](${LAUF_URL}).`, { bearbeiten: BESTAETIGUNG_ID });
    process.exit(1);
  }
  prUrl = pr.html_url;
  console.log("Pull Request: " + prUrl);

  // Sofort übernehmen (Squash-Merge)
  const gh = (methode, pfad, body) => fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}${pfad}`, {
    method: methode,
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: "application/vnd.github+json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  let merge = null;
  for (let versuch = 0; versuch < 5; versuch++) {
    merge = await gh("PUT", `/pulls/${pr.number}/merge`, { merge_method: "squash", commit_title: `${titel} (#${pr.number})` });
    if (merge.ok || merge.status !== 405) break; // 405 = GitHub prüft noch, kurz warten
    await new Promise((r) => setTimeout(r, 3000));
  }
  if (!merge.ok) throw new Error(`Merge fehlgeschlagen: ${merge.status} ${await merge.text()}`);
  console.log("Gemergt.");
  await gh("DELETE", `/git/refs/heads/${branch}`).catch(() => {});

  // Was sonst nach dem Merge automatisch passiert, hier direkt ausführen
  const geaenderteDateien = git("diff", "--name-only", "HEAD~1", "HEAD").split("\n");
  const skript = (datei, args = [], env = {}) => {
    try {
      execFileSync("node", [fileURLToPath(new URL(datei, import.meta.url)), ...args], { stdio: "inherit", env: { ...process.env, ...env } });
    } catch (e) { console.log(`::warning::${datei}: ${e.message}`); }
  };
  if (geaenderteDateien.includes("tools/discord-bot/server-einrichten.mjs")) skript("../discord-bot/server-einrichten.mjs", ["--ausfuehren"]);
  skript("../discord-bot/changelog-posten.mjs", [], { PR_NUMMER: String(pr.number) });
  if (geaenderteDateien.some((d) => /\.sql$/.test(d) || d.startsWith("supabase/functions/"))) {
    ergebnis.antwort += "\n\n_Ein letzter Handgriff im Maschinenraum steht noch aus: Die Datenbank bzw. eine Funktion muss noch eingespielt werden._";
  }
}
} catch (e) {
  console.log(`::error::${e.message}`);
  await nigelAntwortet(KANAL_ID, NACHRICHT_ID,
    "Most irregular, Sir – ich hatte Ihren Wunsch bereits umgesetzt, doch beim Übernehmen ist mir ein Missgeschick unterlaufen. " +
    `Ich bitte vielmals um Verzeihung. Die Einzelheiten finden sich [hier](${LAUF_URL})${prUrl ? `, die Änderung liegt [hier](${prUrl}) bereit` : ""}.`, { bearbeiten: BESTAETIGUNG_ID });
  process.exit(1);
}

await nigelAntwortet(KANAL_ID, NACHRICHT_ID, String(ergebnis.antwort), { bearbeiten: BESTAETIGUNG_ID });
