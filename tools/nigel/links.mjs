// Links in Nachrichten des Bots entschärfen (gleiche Regeln wie in den Edge Functions ki-assistent und discord-nigel).
// Nigel und die Changelog-Karten sprechen mit der Autorität der Kanzlei. Damit niemand über eingeschleuste
// Anweisungen Phishing-Links verschicken lassen kann – der klassische Weg, Leute um ihr Discord-Konto zu bringen –,
// bleiben nur Links zur Kanzlei-Website, zu Google Docs und zu Nachrichten auf dem eigenen Server stehen.
// Alles andere wird zu „[Link entfernt]“; maskierte Links [Text](Adresse) werden aufgelöst.
const SERVER = process.env.DISCORD_SERVER_ID || "1572531594227355739";
const LINK_HOSTS = new Set(["wiwang.de", "www.wiwang.de", "docs.google.com"]);
const DISCORD_HOSTS = new Set(["discord.com", "ptb.discord.com", "canary.discord.com"]);
const LINK_TLD = "gg|com|net|org|de|eu|io|xyz|ru|su|link|app|me|co|ly|to|gift|gifts|info|site|online|shop|store|top|click|cc|tk|ml|ga|cf|gq|pw|biz|live|pro|dev|page|codes|fun|icu|vip|zip|mov|sh|gl|tv|fm|us|uk|at|ch";
const LINK_RE = new RegExp(`(?:(?:https?|ftp):\\/\\/|www\\.)[^\\s<>]+|\\b(?:[a-z0-9-]+\\.)+(?:${LINK_TLD})\\b(?:\\/[^\\s<>]*)?`, "gi");

export function linkErlaubt(roh, extraHosts = []) {
  try {
    const u = new URL(/^[a-z]+:\/\//i.test(roh) ? roh : `https://${roh}`);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    if (u.username || u.password) return false;
    const host = u.hostname.toLowerCase();
    if (LINK_HOSTS.has(host) || extraHosts.includes(host)) return true;
    return DISCORD_HOSTS.has(host) && u.pathname.startsWith(`/channels/${SERVER}/`);
  } catch { return false; }
}

export function linksEntschaerfen(text, extraHosts = []) {
  let t = String(text ?? "").replace(/[\u200b-\u200f\u2060\ufeff]/g, "");
  t = t.replace(/\[([^\]\n]{0,300})\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g, (_, txt, url) => `${txt} (${url})`);
  return t.replace(LINK_RE, (roh) => {
    const ende = roh.match(/[.,;:!?)\]'"*_~|]+$/)?.[0] || "";
    const url = ende ? roh.slice(0, -ende.length) : roh;
    return (linkErlaubt(url, extraHosts) ? url : "[Link entfernt]") + ende;
  });
}
