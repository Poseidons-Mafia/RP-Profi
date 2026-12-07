// Gemeinsame Helfer: Nigel schreibt auf Discord – als normale Nachricht (keine Karte), als Antwort auf die
// Nachricht, in der er gepingt wurde. Hat er dort schon geantwortet (Bestätigung), bearbeitet er diese
// Nachricht, statt eine neue zu schreiben.
const API = "https://discord.com/api/v10";

async function discord(methode, pfad, body) {
  const token = process.env.DISCORD_BOT_TOKEN;
  for (let versuch = 0; versuch < 3; versuch++) {
    const res = await fetch(API + pfad, {
      method: methode,
      headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 429) { await new Promise((r) => setTimeout(r, 2000)); continue; }
    const daten = await res.json().catch(() => ({}));
    if (!res.ok) console.log(`::warning::Discord ${methode} ${pfad} → ${res.status}: ${JSON.stringify(daten).slice(0, 300)}`);
    return { ok: res.ok, daten };
  }
  return { ok: false, daten: {} };
}

// bearbeiten: ID von Nigels bisheriger Antwort (wird ersetzt); anhaengen: Text unter die bisherige Antwort setzen
export async function nigelAntwortet(kanalId, nachrichtId, text, { bearbeiten = "", anhaengen = false } = {}) {
  if (!process.env.DISCORD_BOT_TOKEN || !kanalId || !nachrichtId) { console.log("Nigel würde antworten:\n" + text); return false; }
  if (/^\d+$/.test(bearbeiten)) {
    let inhalt = text;
    if (anhaengen) {
      const alt = await discord("GET", `/channels/${kanalId}/messages/${bearbeiten}`);
      if (alt.ok && alt.daten.content) inhalt = `${alt.daten.content}\n\n${text}`;
    }
    const r = await discord("PATCH", `/channels/${kanalId}/messages/${bearbeiten}`, {
      content: inhalt.slice(0, 2000), embeds: [], allowed_mentions: { parse: [] },
    });
    if (r.ok) return true; // sonst (z. B. gelöscht) unten neu antworten
  }
  const r = await discord("POST", `/channels/${kanalId}/messages`, {
    content: text.slice(0, 2000),
    message_reference: { message_id: nachrichtId, fail_if_not_exists: false },
    allowed_mentions: { parse: [], replied_user: true },
  });
  return r.ok;
}
