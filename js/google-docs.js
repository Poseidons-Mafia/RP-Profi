// =============================================================
//  Wiwang Law – Google Docs
//  Dokumente (Vorlagen der Akte, Rechnungen, Plädoyers, Nigels
//  Entwürfe …) als Google Doc anlegen. Der Browser baut das Blatt
//  mit Briefkopf als HTML und schickt es an die Edge Function
//  "google-docs"; die reicht es an die Google-Brücke im Kanzlei-Konto
//  weiter (tools/google-bruecke/Code.gs) und gibt den Link zurück.
//  Ohne eingerichtete Brücke bleibt alles wie bisher (Drucken / PDF).
// =============================================================

const gdoc = { bereit: null, pruefung: null };

async function gdocAufruf(body) {
  const { data, error } = await db.functions.invoke("google-docs", { body });
  if (error) {
    let msg = error.message;
    try { const j = await error.context.json(); if (j && j.fehler) msg = j.fehler; } catch {}
    throw new Error(/Failed to fetch|NetworkError|Load failed/i.test(msg) ? "Google Docs ist gerade nicht erreichbar." : msg);
  }
  return data || {};
}

// Ist die Google-Brücke eingerichtet? (einmal je Sitzung nachfragen)
function gdocPruefen() {
  if (gdoc.bereit !== null) return Promise.resolve(gdoc.bereit);
  if (!gdoc.pruefung) {
    gdoc.pruefung = gdocAufruf({ pruefen: true })
      .then((d) => !!d.bereit, () => false)
      .then((ok) => { gdoc.bereit = ok; gdoc.pruefung = null; if (ok) scheduleRender(); return ok; });
  }
  return gdoc.pruefung;
}
const gdocBereit = () => { if (gdoc.bereit === null) gdocPruefen(); return gdoc.bereit === true; };

// ---------- Blatt für Google Docs ----------
// Google übernimmt beim Umwandeln nur einfache Formatierung – deshalb alles als Inline-Stil.
const GDOC_STILE = [
  ["h1, h2, h3, h4", "font-size:11pt;font-weight:bold;color:#111111;margin:12pt 0 4pt"],
  ["h4", "font-style:italic"],
  ["p", "margin:0 0 8pt"],
  ["ul, ol", "margin:0 0 8pt"],
  [".doc-title", "text-align:center;font-size:24pt;font-weight:normal;margin:6pt 0 24pt"],
  [".doc-title-klein", "font-size:16pt;margin-bottom:6pt"],
  [".center", "text-align:center"],
  [".doc-antrag", "text-align:center;font-weight:bold"],
  [".doc-subject", "font-weight:bold;margin-bottom:16pt"],
  [".doc-small", "font-size:9pt;color:#444444;font-weight:normal"],
  [".doc-platzhalter", "background-color:#fff3b0"],
  ["mark, .nw-platzhalter", "background-color:#fff3b0;color:#111111"],
  [".doc-absender", "font-size:7.5pt;color:#555555;text-decoration:underline;margin-bottom:6pt"],
  [".doc-empfaenger", "margin-bottom:22pt"],
  ["table", "border-collapse:collapse"],
  ["td, th", "border:none;vertical-align:top;text-align:left;padding:2pt 8pt 2pt 0"],
  [".doc-table", "width:100%;font-size:10pt"],
  [".doc-table th", "border-bottom:1px solid #222222;font-weight:bold"],
  [".doc-table td", "border-bottom:0.5px solid #c9c2ad"],
  [".doc-table tfoot td, .doc-table .total td", "font-weight:bold;border-top:1px solid #222222"],
  [".doc-table .num", "text-align:right"],
  [".doc-info", "font-size:10pt"],
  [".doc-info th", "font-weight:normal;color:#555555"],
  [".doc-parteien th", "font-weight:bold"],
  [".doc-unterschrift", "margin-top:30pt;font-size:10.5pt"],
  [".sig", "font-family:'Great Vibes',cursive;font-size:24pt;color:#1f2f6b"],
  [".doc-anlage", "page-break-before:always"],
  [".doc-optionen", "list-style:none"],
];

function gdocInhalt(el) {
  const k = el.cloneNode(true);
  k.querySelectorAll("button, script, style, input, .doc-hinweis").forEach((x) => x.remove());
  for (const [sel, stil] of GDOC_STILE) {
    k.querySelectorAll(sel).forEach((x) => x.setAttribute("style", x.getAttribute("style") ? `${x.getAttribute("style")};${stil}` : stil));
  }
  // Unterschriftslinie: als Tabellenzelle mit Linie unten – so bleibt sie so breit wie der Name
  k.querySelectorAll(".doc-sig-linie").forEach((x) => {
    const t = document.createElement("table");
    t.setAttribute("style", "border-collapse:collapse;margin-top:10pt");
    t.innerHTML = `<tr><td style="border:none;border-bottom:1px solid #222222;padding:14pt 12pt 0 4pt;width:260px">${x.innerHTML || "&nbsp;"}</td></tr>`;
    x.replaceWith(t);
  });
  k.querySelectorAll("*").forEach((x) => {
    for (const a of [...x.attributes]) if (a.name === "contenteditable" || a.name === "spellcheck" || a.name.startsWith("data-") || a.name === "title") x.removeAttribute(a.name);
  });
  return k.innerHTML;
}

// Ganzes Blatt: Briefkopf (Logo links, Datum und Verfasser rechts) und Inhalt
function gdocBlatt(inhaltHtml, kopfZeilen = []) {
  const logo = new URL(DOC_LOGO, location.href).href;
  const meta = kopfZeilen.filter(Boolean).map((z) => esc(z)).join("<br>");
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.4;color:#111111">
<table style="width:100%;border-collapse:collapse;margin-bottom:18pt"><tr>
<td style="border:none;vertical-align:top;padding:0"><img src="${esc(logo)}" alt="${esc(s().kanzlei)}" height="64"></td>
<td style="border:none;vertical-align:top;text-align:right;font-size:10pt;padding:0">${meta}</td>
</tr></table>
${inhaltHtml}
</body></html>`;
}

// Dokument aus einem fertigen Blatt (.doc-page) anlegen
function gdocAusSeite(page) {
  const meta = [...page.querySelectorAll(".doc-kopf-meta > div")].map((d) => d.textContent.trim());
  return gdocBlatt(gdocInhalt(page.querySelector(".doc-inhalt")), meta);
}

// Neues Google Doc anlegen → { url, id }
async function gdocAnlegen({ titel, html: blatt, akte = null }) {
  const a = akte ? byId("akten", akte) : null;
  const d = await gdocAufruf({ titel, html: blatt, unterordner: a ? a.number : "" });
  if (!d.url || !/^https:\/\/(docs|drive)\.google\.com\//.test(d.url)) throw new Error("Google Docs hat keinen Link zurückgegeben.");
  return d;
}

// Im Verlauf der Akte festhalten (mit Link zum Öffnen)
async function gdocInAkte(akte, titel, url) {
  if (!akte || !darf("akten_schreiben") || !byId("akten", akte)) return null;
  try {
    return await insertRow("eintraege", { akte_id: akte, art: "Schriftverkehr", typ: "google_doc", titel,
      text: `Google Doc erstellt: ${titel}\n${url}`, daten: { url } });
  } catch (e) {
    console.error(e);
    toast("Das Google Doc ist angelegt, konnte aber nicht in der Akte vermerkt werden.", "error");
    return null;
  }
}

// Ein neues Fenster sofort beim Klick öffnen (sonst blockiert der Browser es) und später zum Doc schicken
function gdocFenster() {
  const w = window.open("", "_blank");
  if (w) {
    try {
      w.document.title = "Google Doc wird angelegt …";
      w.document.body.innerHTML = '<p style="font:16px system-ui,sans-serif;padding:24px">Google Doc wird angelegt …</p>';
    } catch {}
  }
  return {
    zeigen(url) { if (w && !w.closed) { try { w.opener = null; } catch {} w.location.href = url; } else window.open(url, "_blank", "noopener"); },
    schliessen() { if (w && !w.closed) w.close(); },
  };
}

// Eintrag im Verlauf: Link zum Google Doc
function gdocEintrag(e) {
  const url = (e.daten && e.daten.url) || "";
  const gueltig = /^https:\/\/(docs|drive)\.google\.com\//.test(url);
  return html`<div class="gdoc-eintrag">
    <span class="gdoc-symbol" aria-hidden="true">${new SafeHtml(GDOC_ICON)}</span>
    <strong>${e.titel || "Google Doc"}</strong>
    ${gueltig ? html`<a class="btn small" href="${url}" target="_blank" rel="noopener">In Google Docs öffnen</a>` : ""}
  </div>`;
}

const GDOC_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 2h9l5 5v15H6z" fill="#4285f4"/><path d="M15 2v5h5" fill="#a1c2fa"/><path d="M9 12h8M9 15h8M9 18h5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>';
