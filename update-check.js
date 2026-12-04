// Wiwang Law – Automatische Aktualisierung
//
// GitHub Pages lässt Browser die Seite bis zu 10 Minuten zwischenspeichern.
// Damit niemand mit einer alten Version arbeitet, fragt die Seite beim Öffnen
// (und wenn man zum Tab zurückkehrt) die aktuelle Versionsnummer ab – am
// Zwischenspeicher vorbei. Gibt es eine neuere, lädt sie sich selbst neu.
//
// Bei jeder Änderung an der Website die Versionsnummer an 3 Stellen erhöhen:
//   version.json, <meta name="app-version"> und die ?v=… in index.html

(function () {
  const meta = document.querySelector('meta[name="app-version"]');
  const current = meta ? meta.content : null;
  if (!current || location.protocol === "file:") return;

  async function check(beimStart) {
    try {
      const params = new URLSearchParams(location.search);
      // Laufenden Discord-OAuth-Rücksprung (?code=…) niemals mit location.replace unterbrechen
      if (params.has("code") || params.has("error")) return;
      // Bei Tab-Rückkehr nicht mitten in einem offenen Formular/Dialog neu laden
      if (!beimStart && (document.querySelector("dialog[open]") || document.activeElement?.matches("input, textarea, select, [contenteditable]"))) return;

      const res = await fetch("version.json?t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) return;
      const body = await res.json();
      const latest = body && body.version != null ? String(body.version).trim() : "";
      if (!latest || latest === current) return;

      // Schutz vor Endlosschleife: pro Version nur einmal neu laden
      if (params.get("v") === latest) return;
      params.set("v", latest);
      location.replace(location.pathname + "?" + params.toString() + location.hash);
    } catch {
      // offline o. Ä. – einfach mit der aktuellen Version weiterarbeiten
    }
  }

  check(true);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") check(false);
  });
})();
