// Gemeinsame Helfer: Nigel schreibt auf Discord (als Antwort auf eine Nachricht)
export const WEBSITE = "https://wiwang.de";
const API = "https://discord.com/api/v10";
const FARBE = 0xc9a227; // Gold der Kanzlei

export async function nigelAntwortet(kanalId, nachrichtId, text, { farbe = FARBE } = {}) {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token || !kanalId || !nachrichtId) { console.log("Nigel würde antworten:\n" + text); return false; }
  for (let versuch = 0; versuch < 3; versuch++) {
    const res = await fetch(`${API}/channels/${kanalId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        embeds: [{ author: { name: "Nigel", icon_url: `${WEBSITE}/assets/nigel.png` }, description: text.slice(0, 4000), color: farbe }],
        message_reference: { message_id: nachrichtId, fail_if_not_exists: false },
        allowed_mentions: { parse: [], replied_user: true },
      }),
    });
    if (res.status === 429) { await new Promise((r) => setTimeout(r, 2000)); continue; }
    if (!res.ok) { console.log(`::warning::Discord antwortet mit ${res.status}: ${await res.text()}`); return false; }
    return true;
  }
  return false;
}
