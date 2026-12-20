// Nach Claude Code: Änderungen als Pull Request einreichen, bei unbedenklichen Website-Änderungen SOFORT selbst
// mergen (Wunsch des Admins – nur er kann Nigel beauftragen) und alles erledigen, was sonst nach einem Merge passiert
// (Changelog-Karte posten). Danach antwortet Nigel auf Discord.
// Hinweis: Ein Merge mit dem Workflow-Token löst keine anderen Workflows aus – deshalb läuft das hier direkt.
//
// Sicherheit (Claude Code liest Discord-Nachrichten anderer Personen – die können versuchen, ihm Anweisungen
// unterzuschieben):
// - Dieses Skript läuft aus einer Kopie außerhalb des Repositorys, die VOR Claude Code angelegt wurde – Änderungen
//   von Claude an tools/ werden hier also nie mit den Schlüsseln des Workflows ausgeführt.
// - Git arbeitet mit einer ebenfalls vorher gesicherten Kopie des .git-Ordners (NIGEL_GIT_DIR): Hooks oder
//   Einstellungen, die jemand in .git/ hinterlegt, werden nie ausgeführt.
// - Automatisch übernommen werden nur Änderungen an der Website (Seiten, Styles, Bilder, Gesetzestexte) ohne neue
//   fremde Adressen und ohne Eingriffe in die Anmeldung. Alles andere (Workflows, Werkzeuge, Discord-Server-Plan,
//   Edge Functions, SQL, CLAUDE.md, Konfiguration …) wartet als Pull Request auf die Freigabe des Admins in GitHub.
// - Nigels Antwort und die Changelog-Karte enthalten keine fremden Links (siehe links.mjs).
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { nigelAntwortet } from "./discord.mjs";
import { linksEntschaerfen } from "./links.mjs";

const { KANAL_ID, NACHRICHT_ID, BESTAETIGUNG_ID = "", AUFTRAG = "", VON = "", VORSCHLAG_VON = "", VORSCHLAG_VON_ID = "", LAUF_URL, GITHUB_TOKEN, GITHUB_REPOSITORY, CLAUDE_ERGEBNIS, NIGEL_GIT_DIR = "" } = process.env;

// Git nur mit der gesicherten Kopie von .git (ohne Hooks, ohne Systemeinstellungen)
const gitUmgebung = { ...process.env, GIT_CONFIG_NOSYSTEM: "1", GIT_TERMINAL_PROMPT: "0" };
if (NIGEL_GIT_DIR && existsSync(NIGEL_GIT_DIR)) Object.assign(gitUmgebung, { GIT_DIR: NIGEL_GIT_DIR, GIT_WORK_TREE: process.cwd() });
else console.log("::warning::NIGEL_GIT_DIR fehlt – Git arbeitet mit dem .git-Ordner des Arbeitsverzeichnisses.");
const git = (...args) => execFileSync("git", ["-c", "core.hooksPath=/dev/null", "-c", "core.fsmonitor=false", ...args], { encoding: "utf8", env: gitUmgebung }).trim();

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
// Antwort von Claude Code: keine fremden Links (Phishing über Nigels Namen)
let antwort = linksEntschaerfen(String(ergebnis.antwort));

// ---------- Darf das ohne Freigabe live gehen? ----------
// Nur diese Dateien dürfen automatisch übernommen werden. Anmeldung (konto.js), Datenbank-Zugang (data.js) und die
// HTML-Schutzfunktionen (util.js) gehören nicht dazu; SVG-Dateien auch nicht (können Skripte enthalten).
const AUTOMATISCH = [
  /^js\/(?!konto\.js$|data\.js$|util\.js$)[\w.-]+\.js$/,
  /^css\/[\w.-]+\.css$/, /^style\.css$/, /^index\.html$/, /^version\.json$/, /^README\.md$/,
  /^gesetze\/[\w.-]+\.txt$/, /^leitfaden\/[\w.-]+\.html$/, /^assets\/[\w.-]+\.(png|jpe?g|webp|gif|woff2|txt)$/i,
];
// Adressen, die Website-Code schon heute benutzt; jede andere neue Adresse braucht eine Freigabe
const ADRESSEN = new Set(["wiwang.de", "www.wiwang.de", "btpgnraeumxortphkpgz.supabase.co", "cdn.jsdelivr.net",
  "www.w3.org", "cdn.discordapp.com", "docs.google.com", "discord.com"]);
// Eingriffe in Anmeldung/Sitzung oder Code aus Text – brauchen immer eine Freigabe
const HEIKEL = [/auth-token/i, /getSession|setSession|refreshSession/, /access_token|refresh_token|provider_token/i,
  /sendBeacon/, /new\s+WebSocket/, /\beval\s*\(/, /new\s+Function\s*\(/, /<\s*(script|iframe|object|embed)\b/i,
  /signInWith|signUp\s*\(|updateUser|linkIdentity/, /document\.cookie/];

function bedenken() {
  const gruende = [];
  const dateien = git("diff", "--cached", "--name-only", "--no-renames").split("\n").filter(Boolean);
  const nichtAutomatisch = dateien.filter((d) => !AUTOMATISCH.some((re) => re.test(d)));
  if (nichtAutomatisch.length) gruende.push(`Dateien außerhalb der Website: ${nichtAutomatisch.join(", ")}`);
  // Hinzugefügte Zeilen in Website-Code auf fremde Adressen und heikle Stellen prüfen
  const code = dateien.filter((d) => /\.(js|css|html)$/i.test(d));
  if (code.length) {
    const diff = git("diff", "--cached", "--no-color", "--no-ext-diff", "--unified=0", "--", ...code);
    const neu = diff.split("\n").filter((z) => z.startsWith("+") && !z.startsWith("+++")).join("\n");
    const hosts = new Set();
    for (const m of neu.matchAll(/(?:https?:|wss?:)?\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)+)/gi)) {
      const h = m[1].toLowerCase();
      if (!ADRESSEN.has(h)) hosts.add(h);
    }
    if (hosts.size) gruende.push(`neue Adressen im Website-Code: ${[...hosts].join(", ")}`);
    const heikel = HEIKEL.filter((re) => re.test(neu)).map((re) => re.source);
    if (heikel.length) gruende.push(`heikle Stellen im Website-Code (${heikel.join(" | ")})`);
  }
  return gruende;
}

let prUrl = null;
let gruende = [];
try {
if (geaendert) {
  const branch = `nigel/${/^\d+$/.test(NACHRICHT_ID || "") ? NACHRICHT_ID : Date.now()}`;
  git("config", "user.name", "Nigel");
  git("config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com");
  git("checkout", "-b", branch);
  git("add", "-A");
  gruende = bedenken();
  console.log(gruende.length ? `Freigabe durch den Admin nötig: ${gruende.join("; ")}` : "Unbedenkliche Website-Änderung – wird automatisch übernommen.");
  const titel = String(ergebnis.titel || "Wunsch von Discord").replace(/\s+/g, " ").slice(0, 120);
  git("commit", "-m", `${titel}\n\nAuftrag über Discord von ${VON}.`);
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
  if (gruende.length) {
    teile.push("## ⚠️ Nicht automatisch übernommen",
      "Diese Änderung berührt sicherheitsrelevante Bereiche und wartet deshalb auf die Freigabe des Admins (bitte genau prüfen, bevor du mergst):",
      ...gruende.map((g) => `- ${g}`), "");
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

  if (gruende.length) {
    // Nicht selbst mergen – der Admin gibt in GitHub frei (danach laufen Changelog, Server-Einrichtung usw. wie gewohnt)
    console.log("::warning::Nicht automatisch übernommen: " + gruende.join("; "));
    antwort += `\n\n_Eine Anmerkung, Sir: Da diese Änderung sicherheitsrelevante Bereiche berührt, habe ich sie nicht selbst übernommen. ` +
      `Sie liegt [hier](${prUrl}) zu Ihrer Freigabe bereit und ist erst danach in Kraft._`;
  } else {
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

    // Was sonst nach dem Merge automatisch passiert, hier direkt ausführen (Skript aus der sicheren Kopie)
    try {
      execFileSync("node", [fileURLToPath(new URL("../discord-bot/changelog-posten.mjs", import.meta.url))],
        { stdio: "inherit", env: { ...process.env, PR_NUMMER: String(pr.number) } });
    } catch (e) { console.log(`::warning::changelog-posten.mjs: ${e.message}`); }
  }
}
} catch (e) {
  console.log(`::error::${e.message}`);
  await nigelAntwortet(KANAL_ID, NACHRICHT_ID,
    "Most irregular, Sir – ich hatte Ihren Wunsch bereits umgesetzt, doch beim Übernehmen ist mir ein Missgeschick unterlaufen. " +
    `Ich bitte vielmals um Verzeihung. Die Einzelheiten finden sich [hier](${LAUF_URL})${prUrl ? `, die Änderung liegt [hier](${prUrl}) bereit` : ""}.`, { bearbeiten: BESTAETIGUNG_ID });
  process.exit(1);
}

await nigelAntwortet(KANAL_ID, NACHRICHT_ID, antwort, { bearbeiten: BESTAETIGUNG_ID });
