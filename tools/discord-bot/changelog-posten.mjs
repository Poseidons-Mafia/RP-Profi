// =============================================================
//  Postet eine Änderung der Website als kurze, verständliche Karte in
//  den Discord-Kanal #changelog – gedacht für Kanzlei-Mitglieder und
//  Mandanten, nicht für Technik.
//
//  Gepostet wird NUR der Abschnitt "## Changelog" aus der Beschreibung
//  des Pull Requests (bis zur nächsten Überschrift). Fehlt er, wird
//  nichts gepostet (reine Technik-Änderung).
//
//  Eine Zeile "Art: Neues Feature | Größere Änderung | Kleine Änderung | Bugfix"
//  im Abschnitt legt fest, wie die Karte aussieht (Symbol, Farbe, Label),
//  damit sofort klar ist, wie groß die Änderung ist. Ohne Zeile: kleine Änderung.
//  Eine Zeile "Wunsch von: Name (Discord 123…)" erscheint unten als
//  „💡 Auf Wunsch von @Name“ (Erwähnung ohne Ping).
//
//  Gibt es für denselben Pull Request schon eine Karte, wird sie
//  bearbeitet statt neu gepostet (so lassen sich Texte korrigieren).
//  Hat der Pull Request keinen Abschnitt (mehr), wird eine vorhandene
//  Karte gelöscht – so lassen sich zwei Karten zusammenführen: Text in
//  einem PR zusammenfassen, Abschnitt im anderen entfernen, beide neu ausführen.
//
//  Eingabe: DISCORD_BOT_TOKEN, DISCORD_SERVER_ID, PR_NUMMER,
//  GITHUB_TOKEN, GITHUB_REPOSITORY (setzt GitHub Actions).
// =============================================================
import { readFileSync } from "node:fs";
import { linksEntschaerfen } from "../nigel/links.mjs";

const { DISCORD_BOT_TOKEN: TOKEN, DISCORD_SERVER_ID: SERVER, PR_NUMMER: NR, GITHUB_TOKEN, GITHUB_REPOSITORY } = process.env;
const KANAL = (process.env.CHANGELOG_KANAL || "changelog").trim().toLowerCase();
const API = "https://discord.com/api/v10";
const FUSS = (nr) => `Wiwang Law · Änderung Nr. ${nr}`;

if (!TOKEN || !SERVER || !NR) {
  console.log("::warning::DISCORD_BOT_TOKEN, DISCORD_SERVER_ID oder PR_NUMMER fehlt – kein Changelog gepostet.");
  process.exit(0);
}
if (!/^\d+$/.test(String(NR).trim())) {
  console.log(`::error::Ungültige PR_NUMMER: ${NR}`);
  process.exit(1);
}

// Pull Request frisch von GitHub holen (so wirken nachträgliche Korrekturen der Beschreibung)
const prRes = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/pulls/${String(NR).trim()}`, {
  headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: "application/vnd.github+json" },
  signal: AbortSignal.timeout(15000),
});
if (!prRes.ok) { console.log(`::error::Pull Request #${NR} nicht lesbar: ${prRes.status}`); process.exit(1); }
const pr = await prRes.json();

// Abschnitt "## Changelog" herausschneiden
const zeilen = (pr.body || "").replace(/\r/g, "").split("\n");
const start = zeilen.findIndex((z) => /^#{1,6}\s*.*changelog/i.test(z));
// Ohne Abschnitt: nichts posten, aber eine vorhandene Karte entfernen (siehe oben)
let loeschen = start < 0;
let titel = pr.title, text = "";
const ARTEN = {
  feature: { symbol: "🚀", label: "Neues Feature", farbe: 0x2ecc71 },
  gross: { symbol: "🔧", label: "Größere Änderung", farbe: 0xc9a227 },
  bugfix: { symbol: "🐞", label: "Bugfix", farbe: 0x010101 },
  klein: { symbol: "✨", label: "Kleine Änderung", farbe: 0x95a5a6 },
};
let art = ARTEN.klein;
if (!loeschen) {
  const ebene = zeilen[start].match(/^#+/)[0].length;
  const abschnitt = [];
  for (const z of zeilen.slice(start + 1)) {
    const h = z.match(/^(#{1,6})\s/);
    if ((h && h[1].length <= ebene) || /^\s*(---|\*\*\*|___)\s*$/.test(z)) break;
    abschnitt.push(z.replace(/^#{1,6}\s+(.*)$/, "**$1**"));
  }
  text = abschnitt.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!text) loeschen = true;
}
if (!loeschen) {
  // Die Karte erscheint im Namen der Kanzlei (auch bei Mandanten): keine fremden Links (Phishing)
  text = linksEntschaerfen(text);
  if (text.length > 3800) text = text.slice(0, 3800).replace(/\s+\S*$/, "") + " …";

  // Überschrift der Karte: erste fette Zeile im Abschnitt ("**Titel**") oder Titel des PR
  const fett = text.match(/^\*\*(.+?)\*\*\s*\n/);
  if (fett) { titel = fett[1]; text = text.slice(fett[0].length).trim(); }

  // Größe der Änderung: Zeile "Art: …" auslesen und aus dem Text entfernen
  const artZeile = text.match(/^\s*\**\s*(?:Art|Typ|Größe)\s*:\**\s*(.+?)\s*$/im);
  if (artZeile) {
    const w = artZeile[1].toLowerCase();
    if (/bug|fehler|behoben|fix/.test(w)) art = ARTEN.bugfix;
    else if (/feature|neu/.test(w)) art = ARTEN.feature;
    else if (/gr(ö|oe)ßer|gross|groß|größ|major|umfangreich/.test(w)) art = ARTEN.gross;
    text = text.replace(artZeile[0], "").replace(/\n{3,}/g, "\n\n").trim();
  }

  // Wessen Vorschlag war das? Zeile "Wunsch von: Name (Discord 123…)" → unten "💡 Auf Wunsch von @Name" (ohne Ping)
  const wunschZeile = text.match(/^\s*[-*]?\s*\**\s*(?:Wunsch|Vorschlag)\s+von\s*:\**\s*(.+?)\s*$/im);
  if (wunschZeile) {
    const id = wunschZeile[1].match(/\(Discord (\d{15,25})\)/);
    const name = wunschZeile[1].replace(/\s*\(Discord \d+\)/, "").trim();
    text = text.replace(wunschZeile[0], "").replace(/\n{3,}/g, "\n\n").trim();
    if (name || id) text += `\n\n💡 Auf Wunsch von ${id ? `<@${id[1]}>` : `**${name}**`}`;
  }
}

let version = "";
try { version = JSON.parse(readFileSync("version.json", "utf8")).version; } catch {}

async function discord(methode, pfad, body) {
  for (let i = 0; i < 5; i++) {
    const res = await fetch(API + pfad, {
      method: methode,
      headers: { Authorization: `Bot ${TOKEN}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15000),
    });
    if (res.status === 429) {
      const w = (await res.json().catch(() => ({}))).retry_after ?? 2;
      await new Promise((r) => setTimeout(r, Math.ceil(w * 1000) + 100));
      continue;
    }
    if (!res.ok) throw new Error(`${methode} ${pfad} → ${res.status} ${await res.text()}`);
    return res.status === 204 ? null : await res.json();
  }
  throw new Error("Zu viele Rate-Limits");
}

try {
  const kanaele = await discord("GET", `/guilds/${SERVER}/channels`);
  // Kanalnamen tragen ein Emoji davor ("🆕・changelog") – verglichen wird der Name dahinter.
  const ohneEmoji = (n) => { const s = n.toLowerCase(); const i = s.lastIndexOf("・"); return i >= 0 ? s.slice(i + 1) : s; };
  const kanal = kanaele.find((c) => [0, 5].includes(c.type) && ohneEmoji(c.name) === ohneEmoji(KANAL));
  if (!kanal) {
    console.log(`::warning::Kanal #${KANAL} nicht gefunden – erst "Discord-Server einrichten" ausführen.`);
    process.exit(0);
  }
  const karte = {
    allowed_mentions: { parse: [] },
    content: "",
    embeds: [{
      author: { name: `${art.symbol} ${art.label}` },
      title: linksEntschaerfen(titel).slice(0, 256),
      description: text,
      color: art.farbe,
      footer: { text: FUSS(NR) + (version ? ` · Version ${version}` : "") },
      timestamp: pr.merged_at || new Date().toISOString(),
    }],
  };

  // Schon eine Karte zu diesem PR? Dann bearbeiten (auch ältere Karten mit "#NR" im Feld)
  const ich = await discord("GET", "/users/@me");
  const letzte = await discord("GET", `/channels/${kanal.id}/messages?limit=100`);
  const alt = letzte.find((m) => m.author?.id === ich.id && (m.embeds || []).some((e) =>
    (e.footer?.text || "").startsWith(FUSS(NR) + " ") || (e.footer?.text || "") === FUSS(NR) ||
    (e.fields || []).some((f) => f.name === "Pull Request" && f.value === `#${NR}`)));

  if (loeschen) {
    if (alt) {
      await discord("DELETE", `/channels/${kanal.id}/messages/${alt.id}`);
      console.log(`PR #${NR} hat keinen Changelog-Abschnitt mehr – alte Karte in #${kanal.name} gelöscht.`);
    } else {
      console.log(`PR #${NR} hat keinen Abschnitt "## Changelog" – nichts gepostet.`);
    }
  } else if (alt) {
    await discord("PATCH", `/channels/${kanal.id}/messages/${alt.id}`, karte);
    console.log(`Karte zu Änderung ${NR} in #${kanal.name} aktualisiert.`);
  } else {
    await discord("POST", `/channels/${kanal.id}/messages`, karte);
    console.log(`Karte zu Änderung ${NR} in #${kanal.name} gepostet.`);
  }
} catch (e) {
  console.log(`::error::${e.message}`);
  process.exit(1);
}
