// Nach Claude Code: Änderungen als Pull Request einreichen und Nigel auf Discord antworten lassen.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { nigelAntwortet } from "./discord.mjs";

const { KANAL_ID, NACHRICHT_ID, AUFTRAG = "", VON = "", VORSCHLAG_VON = "", VORSCHLAG_VON_ID = "", LAUF_URL, GITHUB_TOKEN, GITHUB_REPOSITORY, CLAUDE_ERGEBNIS } = process.env;
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const FEHLER = 0xb3261e;

let ergebnis = null;
try { if (existsSync(".nigel-ergebnis.json")) ergebnis = JSON.parse(readFileSync(".nigel-ergebnis.json", "utf8")); }
catch (e) { console.log("::warning::.nigel-ergebnis.json ist kein gültiges JSON: " + e.message); }
rmSync(".nigel-ergebnis.json", { force: true });
rmSync(".nigel-auftrag.md", { force: true });

const geaendert = git("status", "--porcelain");
if (!ergebnis?.antwort) {
  console.log(`::error::Kein Ergebnis von Claude Code (Schritt: ${CLAUDE_ERGEBNIS}).`);
  await nigelAntwortet(KANAL_ID, NACHRICHT_ID,
    "Most irregular, Sir – bei der Arbeit an Ihrem Wunsch ist mir leider ein Missgeschick unterlaufen. " +
    `Ich bitte vielmals um Verzeihung. Die Einzelheiten finden sich [hier](${LAUF_URL}).`, { farbe: FEHLER });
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
    `<!-- nigel-discord: ${KANAL_ID || ""}/${NACHRICHT_ID || ""} -->`);
  const res = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/pulls`, {
    method: "POST",
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: "application/vnd.github+json" },
    body: JSON.stringify({ title: titel, head: branch, base: "main", body: teile.join("\n") }),
  });
  const pr = await res.json();
  if (!res.ok) {
    console.log(`::error::Pull Request nicht erstellt: ${res.status} ${JSON.stringify(pr)}`);
    await nigelAntwortet(KANAL_ID, NACHRICHT_ID,
      `Ich habe Ihren Wunsch umgesetzt, Sir, konnte ihn aber nicht zur Freigabe vorlegen. Verzeihung – [Einzelheiten](${LAUF_URL}).`, { farbe: FEHLER });
    process.exit(1);
  }
  prUrl = pr.html_url;
  console.log("Pull Request: " + prUrl);
}
} catch (e) {
  console.log(`::error::${e.message}`);
  await nigelAntwortet(KANAL_ID, NACHRICHT_ID,
    "Most irregular, Sir – ich hatte Ihren Wunsch bereits umgesetzt, doch beim Vorlegen zur Freigabe ist mir ein Missgeschick unterlaufen. " +
    `Ich bitte vielmals um Verzeihung. Die Einzelheiten finden sich [hier](${LAUF_URL}).`, { farbe: FEHLER });
  process.exit(1);
}

await nigelAntwortet(KANAL_ID, NACHRICHT_ID, String(ergebnis.antwort) + (prUrl ? `\n\n[Zur Freigabe](${prUrl})` : ""));
