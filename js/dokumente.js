// =============================================================
//  Wiwang Law – Dokumente & Druck
//  Aufbau wie die bisherigen Kanzlei-Dokumente: Logo oben links,
//  Datum und Verfasser oben rechts (auf jeder Seite), großer
//  zentrierter Titel, §-Überschriften fett, Unterschriftsblock mit
//  Linie, Name, Rang und „Ort den Datum“.
//  Die Vorschau ist direkt bearbeitbar; "Drucken" erzeugt auf dem
//  iPhone/Mac auch ein PDF (Teilen → Drucken → PDF sichern).
// =============================================================

const s = () => state.settings;
const DOC_LOGO = "assets/logo-dokument.png?v=2"; // freigestelltes Logo aus den alten Kanzlei-Dokumenten

// ---------- Seitenrahmen ----------
// Kopf (thead) und unterer Rand (tfoot) wiederholen sich beim Drucken
// auf jeder Seite – so hat auch Seite 2 Logo, Datum und Verfasser.
function dokumentSeite(inhalt, { autor, datum } = {}) {
  return html`
    <div class="doc-bg" aria-hidden="true"></div>
    <table class="doc-frame" role="presentation">
      <thead><tr><td>
        <div class="doc-kopf">
          <img src="${DOC_LOGO}" alt="${s().kanzlei}">
          <div class="doc-kopf-meta" contenteditable="true" spellcheck="false">
            <div>${fmt.datum(datum || new Date())}</div>
            <div>${autor || myName()}</div>
          </div>
        </div>
      </td></tr></thead>
      <tfoot><tr><td><div class="doc-fuss"></div></td></tr></tfoot>
      <tbody><tr><td><div class="doc-inhalt" contenteditable="true" spellcheck="true">${inhalt}</div></td></tr></tbody>
    </table>`;
}

function dokumentDrucken(page) {
  const area = $("print-area");
  area.innerHTML = `<div class="doc-page">${page.innerHTML}</div>`;
  area.querySelectorAll("[contenteditable]").forEach((el) => el.removeAttribute("contenteditable"));
  setTimeout(() => window.print(), 60);
}

// Ankreuzfelder (☐/☒) per Klick umschalten
function dokumentKreuzchen(root) {
  root.addEventListener("click", (e) => {
    const box = e.target.closest(".doc-check");
    if (!box) return;
    e.preventDefault();
    box.textContent = box.textContent === "☒" ? "☐" : "☒";
  });
}

// ---------- Bausteine ----------
function ortDatum(datum = new Date()) {
  return `${s().ort} den ${fmt.datum(datum)}`;
}

function kanzleiAnschrift() {
  return [s().kanzlei, s().adresse ? `${s().adresse} ${s().ort}` : s().ort].join(", ");
}

// kleine Absenderzeile über der Empfängeranschrift (Briefe)
function absenderZeile() {
  return html`<div class="doc-absender">${joinHtml([s().kanzlei, s().adresse, s().ort, s().telefon ? `Tel. ${s().telefon}` : null], " · ")}</div>`;
}

function empfaenger(zeilen) {
  return html`<div class="doc-empfaenger">${absenderZeile()}<div>${zeilen}</div></div>`;
}

function anwaltVon(akte) {
  const id = (akte && akte.zustaendig_id) || state.me.id;
  const p = profileOf(id) || {};
  return { name: personName(id, myName()), titel: rangName(p) || "Rechtsanwalt" };
}

// Unterschrift der Kanzlei: Schriftzug über der Linie, darunter Name, Rang, Ort/Datum
function unterschrift(person, datum, { gruss = true } = {}) {
  return html`
    <div class="doc-unterschrift">
      ${gruss ? html`<p>Mit freundlichen Grüßen</p>` : ""}
      <div class="doc-sig-linie"><span class="sig">${signatureName(person.name)}</span></div>
      <div>${person.name}</div>
      <div>${person.titel} bei ${s().kanzlei}</div>
      <div>${ortDatum(datum)}</div>
    </div>`;
}

// Leere Unterschriftslinie (z. B. für den Mandanten)
function unterschriftFeld(name, zusatz, datum) {
  return html`
    <div class="doc-unterschrift">
      <div class="doc-sig-linie"></div>
      <div>${name}</div>
      ${zusatz ? html`<div>${zusatz}</div>` : ""}
      <div>${ortDatum(datum)}</div>
    </div>`;
}

function platzhalter(text) {
  return html`<span class="doc-platzhalter">[${text}]</span>`;
}

function kreuz(an) {
  return html`<span class="doc-check" contenteditable="false" title="Zum Ankreuzen klicken">${an ? "☒" : "☐"}</span>`;
}

// Freitext in Absätze: Leerzeile = neuer Absatz, Zeilenumbruch bleibt
function absaetze(text) {
  return String(text || "").split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean)
    .map((t) => html`<p>${multiline(t)}</p>`);
}

function aktenzeichenZeile(a) {
  return joinHtml([a.number ? `Unser Az.: ${a.number}` : null, a.az_extern ? `Ihr Az.: ${a.az_extern}` : null], " · ");
}

// ---------- Dokument-Dialog ----------
// Oben eine Leiste mit allem, was man braucht: offene Lücken (gelb) der Reihe nach
// anspringen, Text kopieren (Discord / ingame), in der Akte speichern, drucken.
// Ein Klick auf eine gelbe Lücke markiert sie ganz – einfach lostippen ersetzt sie.

const luecken = (root) => [...root.querySelectorAll(".doc-inhalt .doc-platzhalter")];

// Inhalt eines Elements markieren (Lücke ersetzen durch Lostippen)
function markiere(el) {
  const sel = window.getSelection();
  const r = document.createRange();
  r.selectNodeContents(el);
  sel.removeAllRanges();
  sel.addRange(r);
}

// Lücke in normalen Text verwandeln, sobald darin getippt wurde
function lueckeAufloesen(span) {
  if (!span || !span.parentNode) return;
  // Schreibmarke merken: beim Umhängen der Textknoten setzt der Browser sie sonst an den Anfang
  const sel = window.getSelection();
  const knoten = sel.anchorNode, stelle = sel.anchorOffset;
  span.replaceWith(...span.childNodes);
  if (knoten && knoten.isConnected) {
    const r = document.createRange();
    r.setStart(knoten, Math.min(stelle, knoten.nodeType === Node.TEXT_NODE ? knoten.length : knoten.childNodes.length));
    r.collapse(true);
    sel.removeAllRanges();
    sel.addRange(r);
  }
}

// Dokument als schlichter Text (Überschriften fett für Discord, Listen mit Strich)
function dokumentAlsText(inhalt) {
  const zeilen = [];
  const inline = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent.replace(/\s+/g, " ");
    if (node.nodeName === "BR") return "\n";
    return [...node.childNodes].map(inline).join("");
  };
  const block = (el) => {
    for (const n of el.childNodes) {
      if (n.nodeType === Node.TEXT_NODE) { const t = n.textContent.trim(); if (t) zeilen.push(t); continue; }
      if (n.nodeType !== Node.ELEMENT_NODE) continue;
      const tag = n.nodeName;
      if (/^H[1-4]$/.test(tag)) { zeilen.push("", `**${inline(n).trim()}**`); continue; }
      if (tag === "P") { zeilen.push(inline(n).trim(), ""); continue; }
      if (tag === "UL" || tag === "OL") {
        [...n.children].forEach((li, i) => zeilen.push(`${tag === "OL" ? `${i + 1}.` : "-"} ${inline(li).trim()}`));
        zeilen.push(""); continue;
      }
      if (tag === "TABLE") {
        n.querySelectorAll("tr").forEach((tr) => zeilen.push([...tr.children].map((c) => inline(c).trim()).filter(Boolean).join(" | ")));
        zeilen.push(""); continue;
      }
      if (n.classList.contains("doc-sig-linie")) { const sig = inline(n).trim(); if (sig) zeilen.push(sig); continue; }
      block(n);
    }
  };
  block(inhalt);
  return zeilen.join("\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

function openDocument({ title, content, autor, datum, onPrinted, verlaufAkte, verlaufText, hinweis = "",
                        hinweisTitel = "Hinweise von Nigel", onSpeichern = null, akte = null }) {
  akte = akte || verlaufAkte || null; // zu welcher Akte gehört das Dokument? (Google Doc landet im Ordner der Akte)
  if (!darf("akten_schreiben")) verlaufAkte = null;
  const google = gdocBereit();
  const dlg = openDialog({
    id: "doc-dialog",
    wide: true,
    title,
    body: html`
      <div class="doc-toolbar">
        <div class="doc-luecken" aria-live="polite"></div>
        <span class="spacer"></span>
        ${verlaufAkte ? html`<label class="check small" title="Beim Drucken einen Eintrag „Schriftverkehr“ in der Akte anlegen"><input type="checkbox" id="doc-verlauf" checked> Im Verlauf vermerken</label>` : ""}
        <button class="btn" type="button" data-doc="kopieren" title="Als Text kopieren – z. B. für Discord oder ingame">Text kopieren</button>
        ${onSpeichern ? html`<button class="btn" type="button" data-doc="speichern">In der Akte speichern</button>` : ""}
        <button class="btn ${google ? "" : "primary"}" type="button" data-doc="print">Drucken / PDF</button>
        <button class="btn primary gdoc-knopf" type="button" data-doc="google" title="Als Google Doc anlegen und öffnen${akte && darf("akten_schreiben") ? " – der Link landet im Verlauf der Akte" : ""}" ${google ? "" : "hidden"}>${new SafeHtml(GDOC_ICON)} Als Google Doc</button>
      </div>
      <p class="doc-tipp">Alles im Blatt lässt sich direkt anklicken und ändern. Gelbe Lücken anklicken und lostippen, ☐ zum Ankreuzen anklicken.</p>
      ${hinweis ? html`<details class="doc-hinweis" open><summary>${hinweisTitel} (wird nicht gedruckt)</summary><div class="ki-md">${hinweis}</div></details>` : ""}
      <div class="doc-preview"><div class="doc-page">${dokumentSeite(content, { autor, datum })}</div></div>`,
  });
  const page = dlg.querySelector(".doc-page");
  const inhalt = dlg.querySelector(".doc-inhalt");
  const status = dlg.querySelector(".doc-luecken");
  dokumentKreuzchen(page);

  // Lücken zählen und die nächste anspringen
  let zuletzt = -1;
  const zeigeLuecken = () => {
    const n = luecken(page).length;
    status.innerHTML = String(n
      ? html`<button type="button" class="btn small doc-luecke-btn" data-doc="naechste">${anzahl(n, "Lücke", "Lücken")} offen · nächste ausfüllen →</button>`
      : html`<span class="doc-fertig">✓ Keine Lücken mehr offen</span>`);
  };
  const naechste = () => {
    const alle = luecken(page);
    if (!alle.length) return;
    zuletzt = (zuletzt + 1) % alle.length;
    const el = alle[zuletzt];
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    inhalt.focus({ preventScroll: true });
    markiere(el);
  };
  zeigeLuecken();
  status.addEventListener("click", (e) => { if (e.target.closest('[data-doc="naechste"]')) naechste(); });

  inhalt.addEventListener("click", (e) => {
    const l = e.target.closest(".doc-platzhalter");
    if (l && window.getSelection().isCollapsed) markiere(l);
  });
  inhalt.addEventListener("input", () => {
    const sel = window.getSelection();
    const node = sel.anchorNode && (sel.anchorNode.nodeType === Node.ELEMENT_NODE ? sel.anchorNode : sel.anchorNode.parentElement);
    const l = node && node.closest(".doc-platzhalter");
    if (l) { lueckeAufloesen(l); zuletzt = -1; }
    // leer gewordene Lücken (alles gelöscht) entfernen
    luecken(page).forEach((x) => { if (!x.textContent.trim()) x.remove(); });
    zeigeLuecken();
  });

  dlg.querySelector('[data-doc="kopieren"]').addEventListener("click", async () => {
    const ok = await copyText(dokumentAlsText(inhalt));
    toast(ok ? "Text kopiert – jetzt einfügen, z. B. in Discord." : "Kopieren hat nicht geklappt.", ok ? "ok" : "error");
  });

  if (onSpeichern) {
    const knopf = dlg.querySelector('[data-doc="speichern"]');
    knopf.addEventListener("click", async () => {
      knopf.disabled = true;
      try { await onSpeichern(inhalt); } catch (e) { console.error(e); toast(errorText(e), "error"); }
      knopf.disabled = false;
    });
  }
  let vermerkt = false;
  // Google Doc: einmal anlegen, danach nur noch öffnen
  const gKnopf = dlg.querySelector('[data-doc="google"]');
  const pKnopf = dlg.querySelector('[data-doc="print"]');
  if (!google) gdocPruefen().then((ok) => { if (ok && dlg.isConnected) { gKnopf.hidden = false; pKnopf.classList.remove("primary"); } });
  let gUrl = null;
  gKnopf.addEventListener("click", async () => {
    if (gUrl) { window.open(gUrl, "_blank", "noopener"); return; }
    const offen = luecken(page).length;
    if (offen && !confirm(`Im Dokument ${offen === 1 ? "ist noch 1 gelbe Lücke" : `sind noch ${offen} gelbe Lücken`} offen – sie bleiben im Google Doc gelb markiert.\n\nTrotzdem anlegen?`)) {
      naechste();
      return;
    }
    const fenster = gdocFenster();
    gKnopf.disabled = true;
    const vorher = gKnopf.innerHTML;
    gKnopf.innerHTML = '<span class="spinner"></span> Wird angelegt …';
    try {
      const d = await gdocAnlegen({ titel: title, html: gdocAusSeite(page), akte });
      gUrl = d.url;
      fenster.zeigen(gUrl);
      const box = dlg.querySelector("#doc-verlauf");
      if (akte && (!box || box.checked)) { await gdocInAkte(akte, title, gUrl); vermerkt = true; }
      toast(akte && darf("akten_schreiben") ? "Google Doc angelegt – der Link steht im Verlauf der Akte." : "Google Doc angelegt.");
      gKnopf.innerHTML = `${GDOC_ICON} Google Doc öffnen`;
    } catch (e) {
      fenster.schliessen();
      console.error(e);
      toast(e.message || "Google Doc konnte nicht angelegt werden.", "error");
      gKnopf.innerHTML = vorher;
    }
    gKnopf.disabled = false;
  });

  dlg.querySelector('[data-doc="print"]').addEventListener("click", async () => {
    const offen = luecken(page).length;
    if (offen && !confirm(`Im Dokument ${offen === 1 ? "ist noch 1 gelbe Lücke" : `sind noch ${offen} gelbe Lücken`} offen.\n\nTrotzdem drucken?`)) {
      naechste();
      return;
    }
    const box = dlg.querySelector("#doc-verlauf");
    if (verlaufAkte && box && box.checked && !vermerkt) {
      vermerkt = true;
      attempt(() => insertRow("eintraege", { akte_id: verlaufAkte, art: "Schriftverkehr", text: verlaufText || `Dokument erstellt: ${title}` }));
    }
    if (onPrinted) onPrinted();
    dokumentDrucken(page);
  });
}

// ---------- Vorlagen ----------
// Jede Vorlage hat optional ein paar kurze Fragen (fragen), deren Antworten das
// Dokument fertig formulieren – was offen bleibt, steht gelb als Lücke im Blatt.
// Behörden und Paragraphen nach den Gesetzen des Servers (StPO, LPolG).

function akteKontext(a) {
  const m = byId("mandanten", a.mandant_id) || {};
  return { a, m, mandant: mandantName(a), anwalt: anwaltVon(a) };
}

// Wert oder gelbe Lücke
function wert(v, luecke) {
  return v !== null && v !== undefined && String(v).trim() !== "" ? v : platzhalter(luecke);
}
function geldOder(v, luecke = "Betrag") {
  return Number(v) > 0 ? fmt.geld(v) : html`${s().waehrung}${platzhalter(luecke)}`;
}
function textOder(v, luecke) {
  return v && String(v).trim() ? absaetze(v) : html`<p>${platzhalter(luecke)}</p>`;
}
function zeilenListe(text) {
  return String(text || "").split("\n").map((t) => t.replace(/^\s*[-–•*]\s*/, "").trim()).filter(Boolean);
}
// „a, b und c“
function aufzaehlung(teile, und = "und") {
  const t = teile.filter(Boolean);
  return t.length < 2 ? t.join("") : `${t.slice(0, -1).join(", ")} ${und} ${t[t.length - 1]}`;
}
const plusTage = (datum, n) => addDays(parseDate(datum) || new Date(), n);

function beteiligteMit(a, rolle) {
  return kinder("beteiligte", a.id).filter((b) => b.rolle === rolle);
}
function beamte(a) { return beteiligteMit(a, "Beamter"); }
function personZeile(b) { return b.name + (b.kontakt ? ` (${b.kontakt})` : ""); }

// Gegenseite: Beamte (mit Dienstnummer) → Gegenpartei → Feld „Gegenpartei“ der Akte
function beklagte(a) {
  const liste = beamte(a).length ? beamte(a) : beteiligteMit(a, "Gegenpartei");
  if (liste.length) return liste.map(personZeile);
  return a.opponent ? [a.opponent] : [];
}

function strafrahmenVon(a) {
  return (a.vorwuerfe || []).length ? vorwurfStrafrahmen(a.vorwuerfe) : null;
}
function haftMax(a) {
  const r = strafrahmenVon(a);
  return r && r.haft ? r.haft.max : 0;
}
function vorwurfListe(a) {
  const list = a.vorwuerfe || [];
  if (!list.length) return "";
  return html`<ul>${list.map((v) => html`<li>${v.paragraph ? `${v.paragraph} – ` : ""}${v.titel}${(v.anzahl || 1) > 1 ? ` (${v.anzahl}×)` : ""}</li>`)}</ul>`;
}
function strafrahmenSatz(a) {
  const r = strafrahmenVon(a);
  if (!r) return "";
  const teile = [r.haft ? `Haft ${spanneText(r.haft, "haft")}` : null, r.geld ? `Geldstrafe ${spanneText(r.geld, "geld")}` : null].filter(Boolean);
  return teile.length ? teile.join(", ") : "";
}

function beweisListe(a) {
  const list = kinder("beweise", a.id);
  if (!list.length) return "";
  return html`<ul>${list.map((x) => html`<li>${x.art}: ${x.titel}</li>`)}</ul>`;
}

function sachverhalt(a, hinweis) {
  return a.summary ? absaetze(a.summary) : html`<p>${platzhalter(hinweis)}</p>`;
}

function kuenftigeTermine(a) {
  const jetzt = Date.now();
  return kinder("termine", a.id)
    .filter((t) => !t.erledigt && !["Frist", "Wiedervorlage"].includes(t.art) && new Date(t.beginn) >= jetzt)
    .sort((x, y) => new Date(x.beginn) - new Date(y.beginn));
}

function vermerkt(a, stichwort) {
  return kinder("eintraege", a.id).some((e) => (e.text || "").includes(stichwort));
}

function preislisteAnlage() {
  if (!state.gebuehren.length) return "";
  const liste = [...state.gebuehren].sort((x, y) => x.bezeichnung.localeCompare(y.bezeichnung, "de"));
  return html`
    <div class="doc-anlage">
      <h2 class="doc-title doc-title-klein">Anlage: Preisliste von ${s().kanzlei}</h2>
      <p class="doc-small center">Stand ${fmt.datum(new Date())}</p>
      <table class="doc-table"><thead><tr><th>Leistung</th><th class="num">Preis</th></tr></thead>
      <tbody>${liste.map((g) => html`<tr><td>${g.bezeichnung}</td><td class="num">${fmt.geld(g.preis)}</td></tr>`)}</tbody></table>
    </div>`;
}

// ---------- Empfänger ----------
// zHd: Beteiligte mit dieser Rolle werden als „z. Hd.“ ergänzt (z. B. der zuständige Staatsanwalt)
const EMPFAENGER = {
  sta: { label: "Staatsanwaltschaft (Office of the San Andreas Attorney General)", zHd: "Staatsanwalt",
    zeilen: () => ["Office of the San Andreas Attorney General", "– Staatsanwaltschaft –", s().ort] },
  district: { label: "District Court", zHd: "Richter", zeilen: () => ["District Court", s().ort] },
  appeals: { label: "Court of Appeals", zHd: "Richter", zeilen: () => ["Court of Appeals", s().ort] },
  supreme: { label: "San Andreas Supreme Court", zeilen: () => ["San Andreas Supreme Court", s().ort] },
  lspd: { label: "Los Santos Police Department", zeilen: () => ["Los Santos Police Department", s().ort] },
  dienstaufsicht: { label: "LSPD – Dienstaufsicht", zeilen: () => ["Los Santos Police Department", "– Dienstaufsicht –", s().ort] },
  mandant: { label: "Mandant", zeilen: ({ mandant, m }) => [mandant, m.adresse] },
  gegner: { label: "Gegenpartei", zeilen: ({ a }) => [beklagte(a)[0] || null] },
  frei: { label: "Anderer Empfänger (im Dokument eintragen)", zeilen: () => [] },
};

function empfaengerBlock(key, ctx) {
  const e = EMPFAENGER[key] || EMPFAENGER.frei;
  const zeilen = e.zeilen(ctx).filter(Boolean);
  const zhd = e.zHd ? beteiligteMit(ctx.a, e.zHd)[0] : null;
  if (zhd) zeilen.push(`z. Hd. ${zhd.name}`);
  return empfaenger(zeilen.length ? joinHtml(zeilen, html`<br>`) : platzhalter("Empfänger mit Anschrift"));
}

function empfaengerFeld(standard, keys = Object.keys(EMPFAENGER)) {
  return { name: "empfaenger", label: "An wen geht das Schreiben?", type: "select", required: true, default: standard,
    options: keys.map((k) => ({ value: k, label: EMPFAENGER[k].label })) };
}

// Betreffzeile mit Aktenzeichen
function betreff(text, a) {
  return html`<p class="doc-subject">${text}<br><span class="doc-small">${aktenzeichenZeile(a)}</span></p>`;
}

// ---------- Die Vorlagen ----------
const VORLAGEN_GRUPPEN = ["Mandat & Mandant", "Strafverfahren", "Polizei & Beschwerden", "Zivilrecht", "Sonstiges"];

const VORLAGEN = [
  // ===== Mandat & Mandant =====
  {
    key: "mandatsvertrag",
    gruppe: "Mandat & Mandant",
    label: "Mandatsvertrag",
    text: "Vertrag mit Vergütung und Preisliste als Anlage – zum Unterschreiben.",
    passt: (a) => !vermerkt(a, "Mandatsvertrag") && "Noch kein Mandatsvertrag in der Akte vermerkt",
    fragen: () => [
      { name: "verguetung", label: "Vergütung", type: "select", required: true, default: "preisliste", options: [
        { value: "preisliste", label: "Nach Preisliste" },
        { value: "rabatt", label: "Nach Preisliste mit Rabatt" },
        { value: "festpreis", label: "Festpreis" },
        { value: "sach", label: "Sachvergütung" },
      ] },
      { name: "betrag", label: "Festpreis", type: "money", half: true, help: "Nur bei Festpreis" },
      { name: "rabatt", label: "Rabatt in %", type: "number", half: true, help: "Nur bei Rabatt" },
      { name: "sache", label: "Sachvergütung durch", half: true, help: "Nur bei Sachvergütung" },
      { name: "rahmen", label: "Kostenobergrenze (optional)", type: "money", half: true },
      { name: "erfolg", label: "Erfolgsbeteiligung am Streitwert in % (optional)", type: "number", half: true },
    ],
    build: ({ a, mandant, anwalt }, w) => {
      const v = w.verguetung || "preisliste";
      const lin = (x, breite = "__________") => (x ? x : breite);
      return html`
      <h1 class="doc-title">Mandatsvertrag</h1>
      <div class="doc-vertrag">
        <p>Zwischen</p>
        <p><em><u>${mandant}</u> (nachfolgend Mandant)</em></p>
        <p>und</p>
        <p><em>${kanzleiAnschrift()} (nachfolgend ${s().kanzlei})</em></p>
        <p>wird Folgendes vereinbart:</p>

        <h3>§1 Geltungsbereich</h3>
        <p>Der Mandant beauftragt ${s().kanzlei} in folgender Angelegenheit:<br>
          <u>${a.title}${a.opponent ? ` gegen ${a.opponent}` : ""}</u> (Az. ${a.number})</p>
        <p>Dieser Vertrag gilt für alle Handlungen, die in direktem Bezug zur vorgenannten Angelegenheit stehen, bis zur formalen Beendigung durch ${s().kanzlei}.</p>

        <h3>§2 Vergütung</h3>
        <p>Für die vorgenannten Aufgaben wird folgende Vergütung vereinbart:</p>
        <ul class="doc-optionen">
          <li>${kreuz(v === "festpreis")} Ein Festpreis von ${v === "festpreis" && Number(w.betrag) > 0 ? fmt.geld(w.betrag) : `${s().waehrung}__________`}</li>
          <li>${kreuz(v === "sach")} Eine Sachvergütung durch ${v === "sach" ? lin(w.sache, "__________________") : "__________________"}</li>
          <li>${kreuz(v === "preisliste")} Eine Vergütung entsprechend der aktuellen Preisliste von ${s().kanzlei}</li>
          <li>${kreuz(v === "rabatt")} Eine Vergütung entsprechend der aktuellen Preisliste von ${s().kanzlei} mit Reduzierung um ${v === "rabatt" && w.rabatt ? fmt.zahl(w.rabatt) : "____"} %</li>
        </ul>
        <p>Diese wird im Voraus auf einen maximalen Rahmen von ${Number(w.rahmen) > 0 ? fmt.geld(w.rahmen) : `${s().waehrung}__________`} festgesetzt.
          <span class="doc-janein">${kreuz(Number(w.rahmen) > 0)} Ja ${kreuz(!(Number(w.rahmen) > 0))} Nein</span></p>
        <p>Sowie ein Anteil des Streitwertes in Höhe von ${Number(w.erfolg) > 0 ? fmt.zahl(w.erfolg) : "____"} % im Erfolgsfall.
          <span class="doc-janein">${kreuz(Number(w.erfolg) > 0)} Ja ${kreuz(!(Number(w.erfolg) > 0))} Nein</span></p>
        <p>Rechnungen sind innerhalb von ${s().zahlungsziel_tage || 7} Tagen nach Zugang zu begleichen.</p>

        <h3>§3 Haftungsbeschränkung</h3>
        <p>${s().kanzlei} haftet nicht für Entscheidungen und Handlungen legitimierter Gerichte und Behörden des Staates San Andreas.</p>
        <p>${s().kanzlei} haftet für fahrlässige oder missgünstige Handlungen seiner Mitarbeiter, die in Bezug zum Mandanten stehen. Diese Haftung ist auf einen maximalen Streitwert von ${fmt.geld(100000)} beschränkt.</p>
        <p>Diese Haftungsbeschränkung gilt für alle in der Vergangenheit, Gegenwart und Zukunft auftretenden Forderungen in direktem Zusammenhang mit diesem Mandat.</p>

        <h3>§4 Garantien des Mandanten</h3>
        <p>Der Mandant verpflichtet sich durch Unterzeichnung dieses Vertrages:</p>
        <ul>
          <li>zur Verschwiegenheit über Firmengeheimnisse von ${s().kanzlei},</li>
          <li>zur ausschließlichen Vertretung eigener Interessen in rechtlichen Angelegenheiten,</li>
          <li>${s().kanzlei} im Umfang des Mandates nicht aktiv zu schaden,</li>
          <li>alle anfallenden Kosten wie vereinbart umgehend zu begleichen.</li>
        </ul>

        <h3>§5 Vertragsmissachtung</h3>
        <p>Bei Missachtung dieses Vertrages durch den Mandanten verfallen sämtliche Ansprüche des Mandanten gegenüber ${s().kanzlei}. Dies schließt die Schweigepflicht ein. Ebenso steht ${s().kanzlei} eine Schadensforderung von mindestens ${fmt.geld(1000000)} zu.</p>
        <p>Bei Missachtung dieses Vertrages durch ${s().kanzlei} verfallen sämtliche Ansprüche von ${s().kanzlei} gegenüber dem Mandanten. Eine Schadensforderung ist entsprechend den in §3 genannten Richtlinien möglich.</p>
      </div>
      <div class="doc-unterschriften">
        ${unterschrift(anwalt, undefined, { gruss: false })}
        ${unterschriftFeld(mandant, "Mandant")}
      </div>
      ${v === "preisliste" || v === "rabatt" ? preislisteAnlage() : ""}`;
    },
  },
  {
    key: "vollmacht",
    gruppe: "Mandat & Mandant",
    label: "Vollmacht",
    text: "Mandant bevollmächtigt die Kanzlei – für Polizei, Staatsanwaltschaft und Gerichte.",
    passt: (a) => !vermerkt(a, "Vollmacht") && "Noch keine Vollmacht in der Akte vermerkt",
    build: ({ a, m, mandant, anwalt }) => html`
      <h1 class="doc-title">Vollmacht</h1>
      <p>Hiermit erteile ich,</p>
      <p><em><u>${mandant}</u>${m.geburtsdatum ? html`, geboren am ${m.geburtsdatum}` : ""}${m.adresse ? html`, wohnhaft ${m.adresse}` : ""}</em></p>
      <p>der Kanzlei</p>
      <p><em>${kanzleiAnschrift()}</em>, vertreten durch ${anwalt.name} (${anwalt.titel}),</p>
      <p>Vollmacht, mich in der Angelegenheit</p>
      ${betreff(a.title, a)}
      <p>außergerichtlich und gerichtlich zu vertreten und zu verteidigen (§ 35 StPO). Die Vollmacht umfasst insbesondere:</p>
      <ul>
        <li>die Vertretung gegenüber Polizei, Staatsanwaltschaft, Gerichten und Behörden,</li>
        <li>die Akteneinsicht einschließlich Bodycam-Aufnahmen und Einsatzberichten,</li>
        <li>die Stellung von Anträgen, insbesondere auf Haftprüfung (§ 44 StPO) und Einstellung des Verfahrens,</li>
        <li>die Einlegung und Rücknahme von Rechtsmitteln, insbesondere der Berufung,</li>
        <li>den Abschluss von Vergleichen und Absprachen,</li>
        <li>den Empfang von Zustellungen, Geldern und Wertsachen, insbesondere Entschädigungen.</li>
      </ul>
      <p>Die Vollmacht gilt bis zum schriftlichen Widerruf.</p>
      <div class="doc-unterschriften">
        ${unterschriftFeld(mandant, "Vollmachtgeber")}
        ${unterschrift(anwalt, undefined, { gruss: false })}
      </div>`,
  },
  {
    key: "sachstand",
    gruppe: "Mandat & Mandant",
    label: "Sachstandsbericht an Mandanten",
    text: "Brief an den Mandanten: Stand der Sache, Strafrahmen, nächste Termine, was er tun soll.",
    fragen: ({ a }) => [
      { name: "stand", label: "Wie ist der aktuelle Stand?", type: "textarea", rows: 3, placeholder: "z. B. Akteneinsicht liegt vor, die Bodycam zeigt …" },
      { name: "weiter", label: "Wie geht es weiter?", type: "textarea", rows: 2, placeholder: "z. B. Wir beantragen die Einstellung des Verfahrens." },
      { name: "aufgabe", label: "Was brauchen wir vom Mandanten? (optional)", type: "textarea", rows: 2, placeholder: "z. B. Namen von Zeugen, Screenshots, Rückruf" },
      ...((a.vorwuerfe || []).length ? [{ name: "rahmen", label: "Mögliche Strafe nennen", type: "checkbox", default: true }] : []),
    ],
    build: (ctx, w) => {
      const { a, mandant, anwalt } = ctx;
      const termine = kuenftigeTermine(a);
      const satz = strafrahmenSatz(a);
      return html`
        ${empfaengerBlock("mandant", ctx)}
        <h1 class="doc-title">Sachstandsbericht</h1>
        ${betreff(a.title, a)}
        <p>Sehr geehrte/r ${mandant},</p>
        <p>gern informieren wir Sie über den aktuellen Stand Ihrer Angelegenheit.</p>
        <h3>Aktueller Stand</h3>
        ${textOder(w.stand, "Was ist seit dem letzten Gespräch passiert?")}
        ${w.rahmen && (a.vorwuerfe || []).length ? html`
          <h3>Vorwürfe</h3>
          <p>Ihnen wird derzeit Folgendes vorgeworfen:</p>
          ${vorwurfListe(a)}
          ${satz ? html`<p>Nach dem Strafkatalog ist dafür insgesamt möglich: <strong>${satz}</strong>. Das ist der gesetzliche Rahmen, nicht die zu erwartende Strafe – wir setzen uns für ein möglichst mildes Ergebnis ein.</p>` : ""}` : ""}
        <h3>Wie geht es weiter?</h3>
        ${textOder(w.weiter, "Nächste Schritte der Kanzlei")}
        ${termine.length ? html`
          <h3>Ihre nächsten Termine</h3>
          <ul>${termine.map((t) => html`<li>${fmt.datumZeit(t.beginn)} Uhr – ${t.art}: ${t.titel}${t.ort ? ` (${t.ort})` : ""}</li>`)}</ul>
          <p>Bitte seien Sie pünktlich und melden Sie sich vorher kurz bei uns.</p>` : ""}
        ${w.aufgabe && w.aufgabe.trim() ? html`<h3>Was wir von Ihnen brauchen</h3>${absaetze(w.aufgabe)}` : ""}
        <p>Bitte sprechen Sie mit niemandem außer uns über den Fall – insbesondere nicht mit Polizei oder Staatsanwaltschaft ohne Ihren Anwalt. Bei Fragen erreichen Sie uns jederzeit${s().telefon ? ` unter ${s().telefon}` : ""}.</p>
        ${unterschrift(anwalt)}`;
    },
  },
  {
    key: "niederlegung",
    gruppe: "Mandat & Mandant",
    label: "Mandatsniederlegung",
    text: "Beendigung des Mandats – an den Mandanten, mit Hinweis auf Termine und offene Rechnungen.",
    passt: (a) => a.status === "Geschlossen" && a.ergebnis === "Mandat beendet" && "Akte als „Mandat beendet“ geschlossen",
    fragen: () => [
      { name: "grund", label: "Grund", type: "select", required: true, default: "wunsch", options: [
        { value: "wunsch", label: "Auf Wunsch des Mandanten" },
        { value: "vertrauen", label: "Vertrauensverhältnis gestört" },
        { value: "zahlung", label: "Offene Rechnungen" },
        { value: "konflikt", label: "Interessenkonflikt" },
        { value: "ohne", label: "Ohne Angabe" },
      ] },
    ],
    build: (ctx, w) => {
      const { a, mandant, anwalt } = ctx;
      const termine = kuenftigeTermine(a);
      const offen = state.rechnungen.filter((r) => r.akte_id === a.id && r.status === "Offen");
      const summe = offen.reduce((t, r) => t + (Number(r.summe) || 0), 0);
      const grund = {
        wunsch: "Wie mit Ihnen besprochen, beenden wir auf Ihren Wunsch das Mandat",
        vertrauen: "Da das für eine Vertretung notwendige Vertrauensverhältnis nicht mehr besteht, legen wir das Mandat nieder",
        zahlung: "Da trotz Erinnerung offene Rechnungen nicht beglichen wurden, legen wir das Mandat nieder",
        konflikt: "Aufgrund eines Interessenkonflikts sind wir verpflichtet, das Mandat niederzulegen",
        ohne: "Hiermit legen wir das Mandat nieder",
      }[w.grund || "ohne"];
      return html`
        ${empfaengerBlock("mandant", ctx)}
        <h1 class="doc-title">Mandatsniederlegung</h1>
        ${betreff(a.title, a)}
        <p>Sehr geehrte/r ${mandant},</p>
        <p>${grund} – mit Wirkung zum ${fmt.datum(new Date())}. Die erteilte Vollmacht erlischt damit.</p>
        ${termine.length ? html`
          <p>Bitte beachten Sie, dass folgende Termine weiterhin bestehen und von Ihnen selbst oder einem neuen Anwalt wahrgenommen werden müssen:</p>
          <ul>${termine.map((t) => html`<li>${fmt.datumZeit(t.beginn)} Uhr – ${t.art}: ${t.titel}${t.ort ? ` (${t.ort})` : ""}</li>`)}</ul>` : ""}
        ${offen.length ? html`<p>Es sind noch ${anzahl(offen.length, "Rechnung", "Rechnungen")} über insgesamt <strong>${fmt.geld(summe)}</strong> offen (${offen.map((r) => r.nummer).join(", ")}). Wir bitten um Ausgleich innerhalb von ${s().zahlungsziel_tage || 7} Tagen.</p>` : ""}
        <p>Ihre Unterlagen stellen wir Ihnen auf Wunsch gern zur Verfügung. Wir wünschen Ihnen für die Zukunft alles Gute.</p>
        ${unterschrift(anwalt)}`;
    },
  },

  // ===== Strafverfahren =====
  {
    key: "akteneinsicht",
    gruppe: "Strafverfahren",
    label: "Verteidigeranzeige & Akteneinsicht",
    text: "Meldet die Verteidigung an und fordert Berichte, Bodycam und Aussagen an.",
    passt: (a) => a.area === "Strafrecht" && !vermerkt(a, "Akteneinsicht") && "Strafsache – Akteneinsicht noch nicht vermerkt",
    fragen: () => [
      empfaengerFeld("sta", ["sta", "lspd", "district"]),
      { name: "unterlagen", label: "Welche Unterlagen?", type: "checks", default: ["berichte", "bodycam", "aussagen", "beweise", "befehl"], options: [
        { value: "berichte", label: "Einsatz- und Festnahmeberichte" },
        { value: "bodycam", label: "Bodycam- und Dashcam-Aufnahmen" },
        { value: "aussagen", label: "Zeugenaussagen und Vernehmungsprotokolle" },
        { value: "beweise", label: "Sichergestellte Beweismittel" },
        { value: "befehl", label: "Straf- oder Haftbefehl" },
        { value: "doku", label: "Dokumentation des vereinfachten Verfahrens (§ 64 StPO)" },
      ] },
      { name: "schweigen", label: "Mandant äußert sich vorerst nicht zur Sache", type: "checkbox", default: true },
      { name: "vernehmung", label: "Vernehmungen nur im Beisein der Verteidigung", type: "checkbox", default: true },
      { name: "frist", label: "Frist in Tagen", type: "number", default: 3, half: true },
    ],
    build: (ctx, w) => {
      const { a, mandant, anwalt } = ctx;
      const texte = {
        berichte: "Einsatz- und Festnahmeberichte,",
        bodycam: "Bodycam- und Dashcam-Aufnahmen,",
        aussagen: "Zeugenaussagen und Vernehmungsprotokolle,",
        beweise: "sichergestellte Beweismittel und Spurenberichte,",
        befehl: "einen etwaigen Straf- oder Haftbefehl (§ 42 StPO),",
        doku: "die Dokumentation eines vereinfachten Verfahrens (§ 64 StPO),",
      };
      const gew = (w.unterlagen || []).filter((k) => texte[k]);
      const frist = Number(w.frist) || 3;
      return html`
        ${empfaengerBlock(w.empfaenger || "sta", ctx)}
        <h1 class="doc-title">Verteidigeranzeige und Antrag auf Akteneinsicht</h1>
        ${betreff(`Ermittlungsverfahren gegen ${mandant}`, a)}
        <p>Sehr geehrte Damen und Herren,</p>
        <p>hiermit zeige ich an, dass ich ${mandant} in dem oben genannten Verfahren verteidige (§ 35 StPO). Eine Vollmacht liegt vor.</p>
        <p>Ich beantrage Einsicht in die vollständige Verfahrensakte${gew.length ? ", insbesondere in" : "."}</p>
        ${gew.length ? html`<ul>${gew.map((k, i) => html`<li>${i === gew.length - 1 ? texte[k].replace(/,$/, ".") : texte[k]}</li>`)}</ul>` : ""}
        <p>Ich bitte um Übermittlung der Unterlagen oder um einen Termin zur Einsichtnahme bis zum <strong>${fmt.datum(plusTage(new Date(), frist))}</strong>.</p>
        ${w.schweigen ? html`<p>Mein Mandant wird sich bis zum Abschluss der Akteneinsicht nicht zur Sache äußern (§ 32 Abs. 2 Nr. 1 StPO).</p>` : ""}
        ${w.vernehmung ? html`<p>Ich bitte, meinen Mandanten nur in meinem Beisein zu vernehmen und Ladungen über meine Kanzlei zuzustellen.</p>` : ""}
        ${unterschrift(anwalt)}`;
    },
  },
  {
    key: "haftpruefung",
    gruppe: "Strafverfahren",
    label: "Antrag auf Haftprüfung",
    text: "§ 44 StPO – Aufhebung des Haftbefehls, hilfsweise Haftverschonung gegen Auflagen.",
    passt: (a) => a.in_haft && "Mandant ist in Haft",
    fragen: ({ a, m }) => {
      const max = haftMax(a);
      const bagatell = (a.vorwuerfe || []).length && max > 0 && max <= 15;
      return [
        { type: "info", html: html`Hake an, was zutrifft – daraus wird die Begründung formuliert.${strafrahmenSatz(a) ? html` Möglicher Strafrahmen laut Akte: <strong>${strafrahmenSatz(a)}</strong>.` : ""}` },
        { name: "gruende", label: "Warum soll die Haft aufgehoben werden?", type: "checks",
          default: ["verhaeltnis", ...(m.adresse ? ["wohnsitz"] : []), ...(bagatell ? ["bagatell"] : [])], options: [
          { value: "tatverdacht", label: "Kein dringender Tatverdacht" },
          { value: "wohnsitz", label: `Fester Wohnsitz${m.adresse ? ` (${m.adresse})` : ""}` },
          { value: "arbeit", label: "Arbeitsplatz / feste Bindungen in Los Santos" },
          { value: "kooperation", label: "Hat sich gestellt bzw. bei der Festnahme kooperiert" },
          { value: "beweise", label: "Beweise sind gesichert – nichts mehr zu verdunkeln" },
          { value: "bagatell", label: "Nur bis 15 HE oder Geldstrafe bedroht (§ 41 Abs. 4 S. 2)" },
          { value: "dauer", label: "Haft dauert schon so lange wie die zu erwartende Strafe (§ 42 Abs. 5)" },
          { value: "verhaeltnis", label: "Haft steht außer Verhältnis zur Sache (§ 41 Abs. 4 S. 1)" },
        ] },
        { name: "auflagen", label: "Hilfsweise vorgeschlagene Auflagen", type: "checks", default: ["kaution", "melden"], options: [
          { value: "kaution", label: "Kaution" },
          { value: "melden", label: "Meldeauflage" },
          { value: "kontakt", label: "Kontaktverbot zu Zeugen" },
          { value: "stadt", label: "Los Santos nicht verlassen" },
        ] },
        { name: "kaution", label: "Angebotene Kaution (optional)", type: "money", half: true },
        { name: "weiteres", label: "Weitere Begründung (optional)", type: "textarea", rows: 2 },
      ];
    },
    build: (ctx, w) => {
      const { a, m, mandant, anwalt } = ctx;
      const g = w.gruende || [];
      const flucht = ["wohnsitz", "arbeit", "kooperation"].filter((k) => g.includes(k));
      const fluchtText = {
        wohnsitz: `hat einen festen Wohnsitz${m.adresse ? ` (${m.adresse})` : ""}`,
        arbeit: "geht einer geregelten Arbeit nach und ist in Los Santos fest verwurzelt",
        kooperation: "hat sich dem Verfahren nicht entzogen, sondern mit den Behörden kooperiert",
      };
      const aufl = {
        kaution: `Hinterlegung einer Kaution${Number(w.kaution) > 0 ? ` in Höhe von ${fmt.geld(w.kaution)}` : ""}`,
        melden: "regelmäßige Meldung bei der Polizei",
        kontakt: "kein Kontakt zu Zeugen und Mitbeschuldigten",
        stadt: "Los Santos nicht verlassen",
      };
      const auflagen = (w.auflagen || []).filter((k) => aufl[k]).map((k) => aufl[k]);
      return html`
        ${empfaengerBlock("district", ctx)}
        <h1 class="doc-title">Antrag auf Haftprüfung</h1>
        ${betreff(`In der Strafsache gegen ${mandant}`, a)}
        <p>Sehr geehrte Damen und Herren,</p>
        <p>in der oben genannten Sache verteidige ich ${mandant}. Eine Vollmacht liegt vor.</p>
        <p>Namens und in Vollmacht meines Mandanten beantrage ich gemäß § 44 StPO,</p>
        <ol>
          <li>die Haft zu überprüfen und hierüber kurzfristig mündlich zu verhandeln (§ 44 Abs. 2 StPO),</li>
          <li>den Haftbefehl aufzuheben,</li>
          <li>hilfsweise den Vollzug des Haftbefehls${auflagen.length ? " gegen Auflagen" : ""} auszusetzen.</li>
        </ol>
        <h3>Begründung</h3>
        <h4>I. Sachverhalt</h4>
        ${sachverhalt(a, "Sachverhalt aus Sicht des Mandanten")}
        ${(a.vorwuerfe || []).length ? html`<p>Meinem Mandanten wird Folgendes vorgeworfen:</p>${vorwurfListe(a)}` : ""}
        ${a.haft_bis ? html`<p>Die Haft ist derzeit bis ${fmt.datumZeit(a.haft_bis)} Uhr angeordnet.</p>` : ""}
        <h4>II. Die Voraussetzungen der Untersuchungshaft liegen nicht vor</h4>
        <p>Untersuchungshaft darf nach § 41 Abs. 1 StPO nur angeordnet werden, wenn der Beschuldigte der Tat dringend verdächtig ist und ein Haftgrund besteht.</p>
        ${g.includes("tatverdacht") ? html`<p>Ein dringender Tatverdacht besteht nicht. ${platzhalter("Warum? z. B. keine Identifizierung, widersprüchliche Aussagen, fehlende Beweise")}</p>` : ""}
        ${flucht.length ? html`<p>Fluchtgefahr (§ 41 Abs. 2 Nr. 2 StPO) besteht nicht. Mein Mandant ${aufzaehlung(flucht.map((k) => fluchtText[k]))}. Es gibt keinen Anhaltspunkt dafür, dass er sich dem Verfahren entziehen wird.</p>` : ""}
        ${g.includes("bagatell") ? html`<p>Wegen Verdunkelungsgefahr darf die Untersuchungshaft hier schon von Gesetzes wegen nicht angeordnet werden: Die vorgeworfenen Taten sind nur mit Freiheitsstrafe bis zu 15 Hafteinheiten oder Geldstrafe bedroht (§ 41 Abs. 4 S. 2 StPO).</p>`
          : g.includes("beweise") ? html`<p>Auch Verdunkelungsgefahr (§ 41 Abs. 2 Nr. 3 StPO) liegt nicht vor. Die Beweismittel sind bereits gesichert; mein Mandant hat weder auf Beweise noch auf Zeugen eingewirkt.</p>` : ""}
        ${g.includes("beweise") && g.includes("bagatell") ? html`<p>Im Übrigen sind die Beweismittel bereits gesichert.</p>` : ""}
        ${g.includes("verhaeltnis") ? html`<p>Jedenfalls steht die Untersuchungshaft außer Verhältnis zur Bedeutung der Sache und der zu erwartenden Strafe (§ 41 Abs. 4 S. 1 StPO)${strafrahmenSatz(a) ? ` – der gesetzliche Rahmen liegt bei ${strafrahmenSatz(a)}` : ""}.</p>` : ""}
        ${g.includes("dauer") ? html`<p>Die Dauer der Untersuchungshaft darf die zu erwartende Strafe nicht überschreiten (§ 42 Abs. 5 StPO). Mein Mandant befindet sich bereits seit ${platzhalter("Zeitpunkt der Festnahme")} in Haft; das entspricht bereits der zu erwartenden Strafe.</p>` : ""}
        ${w.weiteres && w.weiteres.trim() ? absaetze(w.weiteres) : ""}
        ${!g.length && !(w.weiteres || "").trim() ? html`<p>${platzhalter("Begründung: kein Haftgrund, weil …")}</p>` : ""}
        ${auflagen.length ? html`<h4>III. Mildere Mittel</h4><p>Jedenfalls genügen mildere Mittel, um den Zweck der Untersuchungshaft zu erreichen. Mein Mandant ist mit folgenden Auflagen einverstanden:</p><ul>${auflagen.map((x) => html`<li>${x}</li>`)}</ul>` : ""}
        ${unterschrift(anwalt)}`;
    },
  },
  {
    key: "einstellung",
    gruppe: "Strafverfahren",
    label: "Antrag auf Einstellung",
    text: "An die Staatsanwaltschaft – §§ 53–56 StPO, mit passender Begründung.",
    passt: (a) => a.area === "Strafrecht" && a.status !== "Geschlossen" && (a.vorwuerfe || []).length && "Offene Strafsache mit Tatvorwürfen",
    fragen: ({ a }) => {
      const max = haftMax(a);
      return [
        empfaengerFeld("sta", ["sta", "district"]),
        { name: "grundlage", label: "Worauf stützt sich der Antrag?", type: "select", required: true, default: "56", options: [
          { value: "56", label: "§ 56 – Verurteilung nicht zu erwarten (zu wenig Beweise)" },
          { value: "53", label: "§ 53 – Geringfügigkeit (geringe Schuld)" },
          { value: "54", label: "§ 54 – Absehen gegen Auflagen (z. B. Wiedergutmachung)" },
          { value: "55", label: `§ 55 – Absehen gegen Geldzahlung (bis 60 HE)${max > 60 ? " – laut Akte mehr als 60 HE möglich!" : ""}` },
        ] },
        { name: "luecken", label: "Nur bei § 56: Was fehlt?", type: "checks", default: ["physisch"], options: [
          { value: "zeugen", label: "Nicht genug geeignete Zeugen (Nr. 1)" },
          { value: "zeit", label: "Zeugen können wegen Zeitablaufs nichts Verwertbares mehr sagen (Nr. 2)" },
          { value: "physisch", label: "Keine oder zu wenige physische Beweise (Nr. 3)" },
        ] },
        { name: "auflage", label: "Nur bei § 54: Angebotene Auflage", placeholder: "z. B. Wiedergutmachung des Schadens an den Geschädigten" },
        { name: "betrag", label: "Nur bei § 54/55: Angebotener Geldbetrag (optional)", type: "money", half: true },
        { name: "anklage", label: "Anklage ist schon erhoben", type: "checkbox", half: true },
        { name: "weiteres", label: "Eigene Begründung (optional)", type: "textarea", rows: 3 },
      ];
    },
    build: (ctx, w) => {
      const { a, mandant, anwalt } = ctx;
      const gl = w.grundlage || "56";
      const nr = { zeugen: "nicht genügend geeignete Zeugen für die Aufklärung der Tat vorhanden sind (Nr. 1)",
        zeit: "Zeugen aufgrund des Zeitablaufs keine verwertbare Aussage mehr machen können (Nr. 2)",
        physisch: "keine oder zu wenige physische Beweise für eine Aufklärung vorliegen (Nr. 3)" };
      const fehlt = (w.luecken || []).filter((k) => nr[k]).map((k) => nr[k]);
      const antrag = {
        56: "das Verfahren gemäß § 56 StPO mangels hinreichenden Tatverdachts einzustellen",
        53: "gemäß § 53 StPO wegen Geringfügigkeit von der Verfolgung abzusehen",
        54: "gemäß § 54 StPO vorläufig von der Erhebung der Klage abzusehen und meinem Mandanten geeignete Auflagen zu erteilen",
        55: "gemäß § 55 StPO gegen Zahlung eines Geldbetrags von der Erhebung der öffentlichen Klage abzusehen",
      }[gl];
      return html`
        ${empfaengerBlock(w.empfaenger || "sta", ctx)}
        <h1 class="doc-title">Antrag auf Einstellung des Verfahrens</h1>
        ${betreff(`Ermittlungsverfahren gegen ${mandant}`, a)}
        <p>Sehr geehrte Damen und Herren,</p>
        <p>in der oben genannten Sache verteidige ich ${mandant}. Namens und in Vollmacht meines Mandanten beantrage ich,</p>
        <p class="doc-antrag">${antrag}${w.anklage ? " – mit Zustimmung des Gerichts, da die öffentliche Klage bereits erhoben ist" : ""}.</p>
        <h3>Begründung</h3>
        <h4>I. Sachverhalt</h4>
        ${sachverhalt(a, "Sachverhalt aus Sicht der Verteidigung")}
        ${(a.vorwuerfe || []).length ? html`<p>Meinem Mandanten wird vorgeworfen:</p>${vorwurfListe(a)}` : ""}
        <h4>II. Rechtliche Würdigung</h4>
        ${gl === "56" ? html`
          <p>Eine Verurteilung meines Mandanten ist nicht zu erwarten. Nach § 56 Abs. 1 StPO kann das Verfahren insbesondere eingestellt werden, wenn ${fehlt.length ? aufzaehlung(fehlt) : platzhalter("was fehlt: Zeugen, Beweise …")}.</p>
          <p>So liegt es hier: ${platzhalter("konkret: welche Beweise fehlen, welche Aussagen widersprüchlich sind")}</p>
          ${w.anklage ? html`<p>Da die öffentliche Klage bereits erhoben ist, wird um Herbeiführung der Zustimmung des Gerichts gebeten (§ 56 Abs. 2 StPO).</p>` : ""}` : ""}
        ${gl === "53" ? html`
          <p>Das Verfahren hat ein Vergehen zum Gegenstand, die Schuld meines Mandanten wäre – den Vorwurf unterstellt – gering (§ 53 Abs. 1 StPO). ${platzhalter("Warum gering? z. B. Ersttäter, geringer Schaden, Tat aus Not")}</p>
          <p>${w.anklage ? "Die Zustimmung des Gerichts wird erbeten." : "Soweit die Tat nicht mit einer im Mindestmaß erhöhten Strafe bedroht ist und ihre Folgen gering sind, bedarf es nicht einmal der Zustimmung des Gerichts (§ 53 Abs. 2 StPO)."}</p>` : ""}
        ${gl === "54" ? html`
          <p>Mein Mandant ist bereit, ${w.auflage && w.auflage.trim() ? w.auflage.trim() : platzhalter("Auflage, z. B. Wiedergutmachung des Schadens")}${Number(w.betrag) > 0 ? ` sowie einen Geldbetrag von ${fmt.geld(w.betrag)} zugunsten der Staatskasse zu zahlen` : ""}. Diese Auflage ist geeignet, das öffentliche Interesse an der Strafverfolgung zu beseitigen; die Schwere der Schuld steht nicht entgegen (§ 54 StPO).</p>
          <p>Mein Mandant stimmt diesem Vorgehen ausdrücklich zu.</p>` : ""}
        ${gl === "55" ? html`
          <p>Die zu erwartende Haftzeit liegt ${haftMax(a) && haftMax(a) <= 60 ? html`nach dem Strafkatalog bei höchstens ${fmt.haft(haftMax(a))} und damit` : ""} nicht über 60 Hafteinheiten (§ 55 Abs. 1 StPO).</p>
          <p>Mein Mandant ist bereit, ${Number(w.betrag) > 0 ? html`einen Betrag von <strong>${fmt.geld(w.betrag)}</strong>` : "den von der Staatsanwaltschaft festgesetzten Betrag (§ 55 Abs. 2 StPO)"} zu zahlen.</p>` : ""}
        ${w.weiteres && w.weiteres.trim() ? absaetze(w.weiteres) : ""}
        <p>Ich bitte um Mitteilung der Entscheidung (§ 51 Abs. 2 StPO).</p>
        ${unterschrift(anwalt)}`;
    },
  },
  {
    key: "beweisantrag",
    gruppe: "Strafverfahren",
    label: "Beweisantrag",
    text: "Zeugen laden, Videos und Dokumente einführen – Auswahl aus Beteiligten und Beweisen.",
    fragen: ({ a }) => {
      const personen = kinder("beteiligte", a.id).filter((b) => ["Zeuge", "Sachverständiger", "Geschädigter", "Beamter"].includes(b.rolle));
      const beweise = kinder("beweise", a.id);
      return [
        empfaengerFeld("district", ["district", "sta", "appeals"]),
        personen.length
          ? { name: "zeugen", label: "Zeugen laden", type: "checks", default: personen.filter((b) => b.rolle === "Zeuge").map((b) => b.id),
            options: personen.map((b) => ({ value: b.id, label: `${b.rolle}: ${b.name}` })) }
          : { type: "info", html: "Keine Zeugen in der Akte (Reiter Beteiligte) – Zeugen können im Dokument ergänzt werden." },
        beweise.length
          ? { name: "beweise", label: "Beweismittel einführen", type: "checks", default: beweise.map((b) => b.id),
            options: beweise.map((b) => ({ value: b.id, label: `${b.art}: ${b.titel}` })) }
          : { type: "info", html: "Keine Beweise in der Akte (Reiter Beweise)." },
        { name: "thema", label: "Was soll damit bewiesen werden?", type: "textarea", rows: 2, placeholder: "z. B. mein Mandant war zur Tatzeit nicht am Tatort" },
      ];
    },
    build: (ctx, w) => {
      const { a, mandant, anwalt } = ctx;
      const personen = kinder("beteiligte", a.id).filter((b) => (w.zeugen || []).includes(b.id));
      const beweise = kinder("beweise", a.id).filter((b) => (w.beweise || []).includes(b.id));
      const wie = (b) => (["Foto", "Video", "Bodycam"].includes(b.art) ? "Inaugenscheinnahme" : ["Dokument", "Chatverlauf", "Zeugenaussage"].includes(b.art) ? "Verlesung" : "Beiziehung");
      const punkte = [
        ...personen.map((b) => html`Vernehmung ${b.rolle === "Beamter" ? "des Beamten" : b.rolle === "Sachverständiger" ? "des Sachverständigen" : "des Zeugen"} <strong>${b.name}</strong>${b.kontakt ? `, erreichbar über ${b.kontakt}` : ""}`),
        ...beweise.map((b) => html`${wie(b)} des Beweismittels „${b.titel}“ (${b.art})`),
      ];
      return html`
        ${empfaengerBlock(w.empfaenger || "district", ctx)}
        <h1 class="doc-title">Beweisantrag</h1>
        ${betreff(`In der Strafsache gegen ${mandant}`, a)}
        <p>Sehr geehrte Damen und Herren,</p>
        <p>namens und in Vollmacht meines Mandanten beantrage ich, folgende Beweise zu erheben:</p>
        ${punkte.length ? html`<ol>${punkte.map((p) => html`<li>${p}</li>`)}</ol>` : html`<ol><li>${platzhalter("Zeuge / Beweismittel")}</li></ol>`}
        <p><strong>zum Beweis der Tatsache, dass</strong> ${w.thema && w.thema.trim() ? w.thema.trim().replace(/^dass\s+/i, "") : platzhalter("was bewiesen werden soll")}.</p>
        <h3>Begründung</h3>
        <p>Die Tatsache ist für die Entscheidung erheblich, weil ${platzhalter("warum ist das wichtig für den Ausgang?")}. Die benannten Beweismittel sind geeignet und erreichbar.</p>
        <p>Mein Mandant macht damit von seinem Recht Gebrauch, zu seiner Entlastung Beweiserhebungen zu beantragen (§ 32 Abs. 2 Nr. 3 StPO).</p>
        ${unterschrift(anwalt)}`;
    },
  },
  {
    key: "berufung",
    gruppe: "Strafverfahren",
    label: "Berufung",
    text: "An den Court of Appeals – Frist 5 Tage beim vereinfachten Verfahren (§ 65 StPO).",
    passt: (a) => a.ergebnis === "Verurteilung" && "Akte endet mit Verurteilung",
    fragen: ({ a }) => [
      { name: "gegen", label: "Wogegen?", type: "select", required: true, default: "vereinfacht", options: [
        { value: "vereinfacht", label: "Strafe im vereinfachten Verfahren / Strafbefehl" },
        { value: "urteil", label: "Urteil des District Court" },
      ] },
      { name: "datum", label: "Datum der Entscheidung", type: "date", required: true, default: ymd(new Date()), half: true },
      { name: "az", label: "Aktenzeichen der Entscheidung", default: a.az_extern || "", half: true },
      { name: "strafe", label: "Verhängte Strafe", placeholder: "z. B. 40 HE und $12.000", default: a.ergebnis_details || "" },
      { name: "ziel", label: "Ziel", type: "select", required: true, default: "freispruch", options: [
        { value: "freispruch", label: "Freispruch" },
        { value: "milder", label: "Mildere Strafe" },
      ] },
      { name: "gruende", label: "Warum ist die Entscheidung falsch?", type: "textarea", rows: 3, placeholder: "z. B. keine zwei Beweise nach § 62 StPO, keine Belehrung nach § 63 StPO …" },
    ],
    hinweis: (ctx, w) => {
      if (w.gegen !== "vereinfacht" || !w.datum) return "";
      const frist = plusTage(w.datum, 5);
      const vorbei = startOfDay(frist) < startOfDay(new Date());
      return html`<p><strong>Frist:</strong> Die Berufung muss bis spätestens <strong>${fmt.datum(frist)}</strong> schriftlich beim Court of Appeals sein (5 Tage, § 65 Abs. 2 StPO).${vorbei ? html` <strong>Achtung: Die Frist scheint abgelaufen</strong> – eine verspätete Berufung wird ohne Verhandlung verworfen (§ 65 Abs. 5).` : ""}</p>
        <p>Die Berufung hemmt die Vollstreckung nicht (§ 65 Abs. 3) – Haft und Geldstrafe laufen trotzdem.</p>`;
    },
    build: (ctx, w) => {
      const { a, mandant, anwalt } = ctx;
      const vereinfacht = w.gegen !== "urteil";
      const was = vereinfacht ? "die im vereinfachten Verfahren festgesetzte Strafe" : "das Urteil des District Court";
      return html`
        ${empfaengerBlock("appeals", ctx)}
        <h1 class="doc-title">Berufung</h1>
        ${betreff(`In der Strafsache gegen ${mandant}`, a)}
        <p>Sehr geehrte Damen und Herren,</p>
        <p>namens und in Vollmacht meines Mandanten lege ich gegen ${was} vom <strong>${w.datum ? fmt.datum(w.datum) : platzhalter("Datum")}</strong>${w.az ? ` (Az. ${w.az})` : ""}${w.strafe ? `, mit der auf ${w.strafe} erkannt wurde,` : ""}</p>
        <p class="doc-antrag">Berufung</p>
        <p>ein${vereinfacht ? " (§ 65 Abs. 2 StPO)" : ""}. Ich beantrage,</p>
        <ol>
          <li>${vereinfacht ? "die festgesetzte Strafe" : "das angefochtene Urteil"} aufzuheben,</li>
          <li>${w.ziel === "milder" ? "auf eine deutlich mildere Strafe zu erkennen" : "meinen Mandanten freizusprechen, hilfsweise auf eine mildere Strafe zu erkennen"},</li>
          ${w.ziel !== "milder" ? html`<li>im Fall des Freispruchs festzustellen, dass meinem Mandanten eine Entschädigung nach § 84 StPO zusteht.</li>` : ""}
        </ol>
        <h3>Begründung</h3>
        <h4>I. Sachverhalt</h4>
        ${sachverhalt(a, "Was ist passiert?")}
        <h4>II. Die Entscheidung ist fehlerhaft</h4>
        ${w.gruende && w.gruende.trim() ? absaetze(w.gruende) : html`<p>${platzhalter("Fehler der Entscheidung, z. B. keine zwei Beweise nach § 62 StPO, fehlende Belehrung nach § 63 StPO, falscher Strafrahmen")}</p>`}
        ${vereinfacht ? html`<p>Ohne Geständnis darf im vereinfachten Verfahren eine Strafe nur festgesetzt werden, wenn der Sachverhalt durch mindestens zwei der in § 62 Abs. 1 StPO genannten Beweise belegt ist. ${platzhalter("Lag das vor? Welche Beweise gab es?")}</p>` : ""}
        <p>Ich beantrage, über die Berufung in einer Hauptverhandlung zu entscheiden${vereinfacht ? " (§ 65 Abs. 4 StPO)" : ""}.</p>
        ${unterschrift(anwalt)}`;
    },
  },
  {
    key: "entschaedigung",
    gruppe: "Strafverfahren",
    label: "Antrag auf Entschädigung",
    text: "Nach Freispruch: § 84 StPO – rechnet Haft und Geldstrafe automatisch aus.",
    passt: (a) => a.ergebnis === "Freispruch" && "Akte endet mit Freispruch",
    fragen: () => [
      empfaengerFeld("appeals", ["appeals", "district", "supreme", "sta"]),
      { name: "datum", label: "Datum des Freispruchs", type: "date", half: true },
      { name: "he", label: "Verbüßte Haft in HE", type: "number", half: true },
      { name: "geld", label: "Gezahlte Geldstrafe", type: "money", half: true },
      { name: "fahrverbot", label: "Es wurde ein Fahrverbot verhängt", type: "checkbox", half: true },
      { name: "sachen", label: "Beschlagnahmte Gegenstände (je Zeile einer, optional)", type: "textarea", rows: 2 },
    ],
    build: (ctx, w) => {
      const { a, mandant, anwalt } = ctx;
      const SATZ = 3000;
      const he = Number(w.he) || 0;
      const geld = Number(w.geld) || 0;
      const sachen = zeilenListe(w.sachen);
      return html`
        ${empfaengerBlock(w.empfaenger || "appeals", ctx)}
        <h1 class="doc-title">Antrag auf Entschädigung</h1>
        ${betreff(`In der Strafsache gegen ${mandant}`, a)}
        <p>Sehr geehrte Damen und Herren,</p>
        <p>mein Mandant wurde am ${w.datum ? fmt.datum(w.datum) : platzhalter("Datum")} freigesprochen, nachdem zuvor auf ${he ? "Freiheitsstrafe" : ""}${he && geld ? " und " : ""}${geld ? "Geldstrafe" : ""}${!he && !geld ? platzhalter("Freiheits- und/oder Geldstrafe") : ""} erkannt worden war. Nach § 84 StPO steht ihm deshalb eine Entschädigung zu.</p>
        <p>Namens und in Vollmacht meines Mandanten beantrage ich, ihm folgende Entschädigung zu gewähren:</p>
        <table class="doc-table">
          <thead><tr><th>Posten</th><th>Grundlage</th><th class="num">Betrag</th></tr></thead>
          <tbody>
            <tr><td>Verbüßte Freiheitsstrafe: ${he ? fmt.haft(he) : platzhalter("HE")} × ${fmt.geld(SATZ)}</td><td>§ 84 Abs. 3 StPO</td><td class="num">${he ? fmt.geld(he * SATZ) : "–"}</td></tr>
            <tr><td>Gezahlte Geldstrafe</td><td>§ 84 Abs. 2 StPO</td><td class="num">${geld ? fmt.geld(geld) : "–"}</td></tr>
          </tbody>
          <tfoot><tr class="total"><td colspan="2">Summe</td><td class="num">${fmt.geld(he * SATZ + geld)}</td></tr></tfoot>
        </table>
        ${sachen.length ? html`<p>Außerdem sind folgende beschlagnahmte, nicht verwertete Gegenstände herauszugeben (§ 84 Abs. 4 S. 1 StPO):</p><ul>${sachen.map((x) => html`<li>${x}</li>`)}</ul>` : ""}
        ${w.fahrverbot ? html`<p>Das angeordnete Fahrverbot ist mit der Aufhebung des Urteils nichtig (§ 84 Abs. 4 S. 2 StPO). Ich bitte, dies zu bestätigen und die Fahrerlaubnis freizugeben.</p>` : ""}
        <p>Ich bitte, den Betrag zu Händen meiner Kanzlei auszuzahlen; eine Geldempfangsvollmacht liegt vor.</p>
        ${unterschrift(anwalt)}`;
    },
  },

  // ===== Polizei & Beschwerden =====
  {
    key: "beschwerde",
    gruppe: "Polizei & Beschwerden",
    label: "Dienstaufsichtsbeschwerde",
    text: "Gegen Beamte – Verstöße zum Ankreuzen, mit den passenden Paragraphen.",
    passt: (a) => beamte(a).length && "Beamte als Beteiligte erfasst",
    fragen: ({ a }) => [
      { name: "beamte", label: "Gegen wen? (Name und Dienstnummer)", default: beamte(a).map(personZeile).join(", ") },
      { name: "wann", label: "Wann und wo?", placeholder: "z. B. 20.11., ca. 21 Uhr, Pillbox Hill" },
      { name: "verstoesse", label: "Was ist passiert?", type: "checks", default: [], options: [
        { value: "belehrung", label: "Keine Belehrung über die Rechte (§ 34 StPO)" },
        { value: "anwalt", label: "Anwalt verweigert (§§ 35, 37 StPO)" },
        { value: "methoden", label: "Drohung, Täuschung o. Ä. bei der Vernehmung (§ 33 StPO)" },
        { value: "gewalt", label: "Unverhältnismäßige Gewalt (§§ 5, 25 LPolG)" },
        { value: "medizin", label: "Keine medizinische Versorgung (§ 25 Abs. 5 LPolG)" },
        { value: "dienstnummer", label: "Dienstnummer / Ausweis verweigert (§ 8 LPolG)" },
        { value: "durchsuchung", label: "Durchsuchung / Beschlagnahme ohne Anordnung (§ 4 StPO)" },
        { value: "verhalten", label: "Beleidigung / unangemessenes Verhalten" },
      ] },
      { name: "schilderung", label: "Kurze Schilderung (optional)", type: "textarea", rows: 3 },
      { name: "bodycam", label: "Sicherung der Bodycam-Aufnahmen verlangen", type: "checkbox", default: true },
    ],
    build: (ctx, w) => {
      const { a, mandant, anwalt } = ctx;
      const gegen = w.beamte && w.beamte.trim() ? w.beamte.trim() : null;
      const t = {
        belehrung: "Mein Mandant wurde nach seiner Festnahme nicht bzw. nicht vollständig über seine Rechte belehrt. Nach § 34 StPO ist der festgenommene Beschuldigte unverzüglich und verständlich zu belehren.",
        anwalt: "Meinem Mandanten wurde der Kontakt zu seinem Verteidiger verweigert, obwohl er sich in jeder Lage des Verfahrens eines Verteidigers bedienen darf (§ 35 Abs. 1 StPO). Eine schriftlich begründete Versagung nach § 37 Abs. 2 StPO lag nicht vor.",
        methoden: "Bei der Vernehmung wurden unzulässige Methoden angewandt (§ 33 StPO): " + "__DETAIL__",
        gewalt: "Gegen meinen Mandanten wurde Zwang angewandt, der nicht erforderlich und damit unverhältnismäßig war (§ 5 LPolG). Unmittelbarer Zwang ist nur zulässig, wenn andere Mittel nicht in Betracht kommen, und muss angekündigt werden (§ 25 Abs. 3 LPolG).",
        medizin: "Obwohl mein Mandant verletzt war, wurde ihm keine angemessene medizinische Versorgung gewährt (§ 25 Abs. 5 LPolG).",
        dienstnummer: "Auf Verlangen meines Mandanten haben die Beamten ihre Dienstnummer bzw. ihren Dienstausweis nicht vorgezeigt, obwohl er von der Maßnahme unmittelbar betroffen war (§ 8 Abs. 1 LPolG). Dies ist disziplinarrechtlich zu ahnden.",
        durchsuchung: "Es wurde eine Durchsuchung bzw. Beschlagnahme vorgenommen, die dem Gericht vorbehalten ist (§ 4 Abs. 1 StPO), ohne dass eine Anordnung oder Gefahr im Verzug vorlag.",
        verhalten: "Die Beamten traten meinem Mandanten gegenüber beleidigend und unangemessen auf: " + "__DETAIL__",
      };
      const absatz = (k) => {
        const [vor, detail] = t[k].split("__DETAIL__");
        return html`<p>${vor}${detail !== undefined ? platzhalter("Was genau?") : ""}${detail !== undefined ? "." : ""}</p>`;
      };
      const gew = (w.verstoesse || []).filter((k) => t[k]);
      return html`
        ${empfaengerBlock("dienstaufsicht", ctx)}
        <h1 class="doc-title">Dienstaufsichtsbeschwerde</h1>
        <p class="doc-subject">gegen ${gegen || platzhalter("Name und Dienstnummer der Beamten")}<br><span class="doc-small">${aktenzeichenZeile(a)}</span></p>
        <p>Sehr geehrte Damen und Herren,</p>
        <p>namens und in Vollmacht von ${mandant} erhebe ich Dienstaufsichtsbeschwerde gegen ${gegen || "die beteiligten Beamten"} wegen ihres Verhaltens am ${w.wann && w.wann.trim() ? w.wann.trim() : platzhalter("Datum, Uhrzeit und Ort")}.</p>
        <h3>Sachverhalt</h3>
        ${w.schilderung && w.schilderung.trim() ? absaetze(w.schilderung) : sachverhalt(a, "Was ist passiert? Wann und wo?")}
        <h3>Beanstandetes Verhalten</h3>
        ${gew.length ? gew.map(absatz) : html`<p>${platzhalter("z. B. unverhältnismäßige Gewalt, Verweigerung des Anwalts, fehlende Belehrung")}</p>`}
        ${kinder("beweise", a.id).length ? html`<p>Zum Beweis verweise ich auf:</p>${beweisListe(a)}` : ""}
        <h3>Anliegen</h3>
        <p>Ich bitte um</p>
        <ul>
          ${w.bodycam ? html`<li>umgehende Sicherung aller Bodycam- und Dashcam-Aufnahmen der beteiligten Beamten,</li>` : ""}
          <li>Prüfung des Vorgangs und eine schriftliche Stellungnahme,</li>
          <li>Mitteilung der ergriffenen dienstrechtlichen Maßnahmen.</li>
        </ul>
        ${unterschrift(anwalt)}`;
    },
  },

  // ===== Zivilrecht =====
  {
    key: "aufforderung",
    gruppe: "Zivilrecht",
    label: "Zahlungsaufforderung",
    text: "Außergerichtliches Schreiben an die Gegenseite mit Frist – vor einer Klage.",
    passt: (a) => a.area === "Zivilrecht" && !vermerkt(a, "Zahlungsaufforderung") && "Zivilsache – noch keine Aufforderung vermerkt",
    fragen: ({ a }) => [
      { name: "gegner", label: "An wen?", default: beklagte(a)[0] || "" },
      { name: "betrag", label: "Geforderter Betrag", type: "money", half: true },
      { name: "frist", label: "Frist in Tagen", type: "number", default: 3, half: true },
      { name: "grund", label: "Wofür? (kurz)", type: "textarea", rows: 3, placeholder: "z. B. Ersatz des am 20.11. beschädigten Fahrzeugs" },
    ],
    build: (ctx, w) => {
      const { a, mandant, anwalt } = ctx;
      const frist = plusTage(new Date(), Number(w.frist) || 3);
      return html`
        ${empfaenger(w.gegner && w.gegner.trim() ? w.gegner.trim() : platzhalter("Name und Anschrift der Gegenseite"))}
        <h1 class="doc-title">Zahlungsaufforderung</h1>
        ${betreff(`${mandant} ./. ${w.gegner && w.gegner.trim() ? w.gegner.trim() : "Sie"}`, a)}
        <p>Sehr geehrte Damen und Herren,</p>
        <p>hiermit zeige ich an, dass ich ${mandant} vertrete. Eine Vollmacht liegt vor.</p>
        ${textOder(w.grund, "Worum geht es? Was ist passiert, welcher Schaden ist entstanden?")}
        <p>Namens meines Mandanten fordere ich Sie auf, den Betrag von <strong>${geldOder(w.betrag)}</strong> bis zum</p>
        <p class="doc-antrag">${fmt.datum(frist)}</p>
        <p>an meinen Mandanten zu zahlen oder in meiner Kanzlei zu hinterlegen.</p>
        <p>Sollte die Frist ergebnislos verstreichen, werde ich meinem Mandanten empfehlen, ohne weitere Ankündigung Klage beim District Court zu erheben. Die dadurch entstehenden weiteren Kosten hätten Sie zu tragen.</p>
        ${unterschrift(anwalt)}`;
    },
  },
  {
    key: "klage",
    gruppe: "Zivilrecht",
    label: "Schadenersatzklage",
    text: "Klage beim District Court – Beklagte aus den Beteiligten, Schadensposten als Tabelle.",
    passt: (a) => a.area === "Zivilrecht" && vermerkt(a, "Zahlungsaufforderung") && "Zahlungsaufforderung ist raus",
    fragen: () => [
      { name: "posten", label: "Schadensposten – je Zeile „Bezeichnung: Betrag“", type: "textarea", rows: 4,
        placeholder: "Reparatur Fahrzeug: 12000\nVerdienstausfall: 5000\nSchmerzensgeld: 8000" },
      { name: "betrag", label: "Gesamtbetrag (leer = Summe der Posten)", type: "money", half: true },
      { name: "person", label: "Beruf / Lebensumstände des Mandanten (optional)", half: true },
    ],
    build: (ctx, w) => {
      const { a, m, mandant, anwalt } = ctx;
      const gegen = beklagte(a);
      const posten = zeilenListe(w.posten).map((z) => {
        const t = z.match(/^(.*?)[:=]\s*([\d.,\s$€]+)$/);
        return t ? { text: t[1].trim(), betrag: parseNumber(t[2]) } : { text: z, betrag: null };
      });
      const summePosten = posten.reduce((x, p) => x + (Number(p.betrag) || 0), 0);
      const gesamt = Number(w.betrag) > 0 ? Number(w.betrag) : summePosten;
      const betrag = geldOder(gesamt);
      return html`
        ${empfaengerBlock("district", ctx)}
        <h1 class="doc-title">Schadenersatzklage</h1>
        <table class="doc-parteien">
          <tr><th>Kläger</th><td>${mandant}<br><span class="doc-small">vertreten durch ${s().kanzlei}, ${anwalt.name}</span></td></tr>
          <tr><th>Beklagte</th><td>${gegen.length ? joinHtml(gegen, html`<br>`) : platzhalter("Name bzw. Dienstnummer der Beklagten")}</td></tr>
          <tr><th>wegen</th><td>Schadenersatz in Höhe von ${betrag}</td></tr>
          ${a.az_extern ? html`<tr><th>Az.</th><td>${a.az_extern}</td></tr>` : ""}
        </table>

        <h3>Anträge</h3>
        <p>Namens und in Vollmacht des Klägers beantragen wir,</p>
        <ol>
          <li>${gegen.length > 1 ? "die Beklagten als Gesamtschuldner" : "die beklagte Partei"} zu verurteilen, an den Kläger ${betrag} zu zahlen,</li>
          <li>${gegen.length > 1 ? "den Beklagten" : "der beklagten Partei"} die Kosten des Verfahrens aufzuerlegen.</li>
        </ol>

        <h3>Begründung</h3>
        <h4>I. Sachverhalt</h4>
        ${sachverhalt(a, "Was ist passiert? Wann, wo, durch wen?")}
        ${kinder("beweise", a.id).length ? html`<p><strong>Beweis:</strong></p>${beweisListe(a)}` : ""}

        <div class="doc-zusammen">
          <h4>II. Schaden</h4>
          <p>${mandant}${m.geburtsdatum ? `, geboren am ${m.geburtsdatum}` : ""}${w.person && w.person.trim() ? `, ${w.person.trim()}` : ""}, ist folgender Schaden entstanden:</p>
          ${posten.length ? html`
            <table class="doc-table">
              <thead><tr><th>Posten</th><th class="num">Betrag</th></tr></thead>
              <tbody>${posten.map((p) => html`<tr><td>${p.text}</td><td class="num">${p.betrag !== null ? fmt.geld(p.betrag) : platzhalter("Betrag")}</td></tr>`)}</tbody>
              <tfoot><tr class="total"><td>Summe</td><td class="num">${fmt.geld(summePosten)}</td></tr></tfoot>
            </table>` : html`<p>${platzhalter("Worin besteht der Schaden und wie errechnet sich der Betrag?")}</p>`}
          <p>Somit ergibt sich ein Schaden in Höhe von ${betrag}, dessen Ersatz der Kläger von ${gegen.length ? joinHtml(gegen, " und ") : "der beklagten Partei"} verlangt.</p>
        </div>

        ${unterschrift(anwalt, undefined, { gruss: false })}`;
    },
  },

  // ===== Sonstiges =====
  {
    key: "schriftsatz",
    gruppe: "Sonstiges",
    label: "Freier Schriftsatz",
    text: "Leerer Brief mit Briefkopf, Empfänger und Unterschrift.",
    fragen: () => [
      empfaengerFeld("frei"),
      { name: "titel", label: "Titel", placeholder: "z. B. Stellungnahme" },
    ],
    build: (ctx, w) => {
      const { a, mandant, anwalt } = ctx;
      return html`
        ${empfaengerBlock(w.empfaenger || "frei", ctx)}
        <h1 class="doc-title">${w.titel && w.titel.trim() ? w.titel.trim() : platzhalter("Titel")}</h1>
        ${betreff(`In der Sache ${mandant} – ${a.title}`, a)}
        <p>${w.empfaenger === "mandant" ? `Sehr geehrte/r ${mandant},` : "Sehr geehrte Damen und Herren,"}</p>
        <p>${platzhalter("Text")}</p>
        ${unterschrift(anwalt)}`;
    },
  },
];

// Vorschläge für diese Akte (höchstens drei)
function vorlagenVorschlaege(a) {
  return VORLAGEN.map((v) => ({ v, grund: v.passt ? v.passt(a) : false })).filter((x) => x.grund).slice(0, 3);
}

function vorlageKnopf(v, grund) {
  return html`<button type="button" data-vorlage="${v.key}"${grund ? html` class="empfohlen"` : ""}>
    <strong>${v.label}</strong><span>${v.text}</span>${grund ? html`<em class="vorlage-grund">${grund}</em>` : ""}</button>`;
}

function openVorlagenWahl(akteId) {
  const a = byId("akten", akteId);
  const vorschlaege = vorlagenVorschlaege(a);
  const dlg = openDialog({
    title: `Dokument erstellen – ${a.number}`,
    wide: true,
    body: html`
      <p class="muted" style="margin-top:0">Die Vorlage wird mit den Daten der Akte gefüllt. Bei manchen kommen vorher ein paar kurze Fragen – danach kannst du im Blatt noch alles ändern, drucken, als PDF speichern oder als Text kopieren.</p>
      <div class="vorlagen-wahl">
        ${vorschlaege.length ? html`
          <section class="vorlagen-gruppe"><h3>Passt gerade zu dieser Akte</h3>
            <div class="template-list">${vorschlaege.map(({ v, grund }) => vorlageKnopf(v, grund))}</div></section>` : ""}
        ${VORLAGEN_GRUPPEN.map((g) => html`
          <section class="vorlagen-gruppe"><h3>${g}</h3>
            <div class="template-list">${VORLAGEN.filter((v) => v.gruppe === g).map((v) => vorlageKnopf(v))}</div></section>`)}
      </div>`,
  });
  dlg.querySelector(".vorlagen-wahl").addEventListener("click", (e) => {
    const b = e.target.closest("[data-vorlage]");
    if (!b) return;
    dlg.close();
    vorlageStarten(a, VORLAGEN.find((x) => x.key === b.dataset.vorlage));
  });
}

function vorlageStarten(a, v) {
  const ctx = akteKontext(a);
  const erzeugen = (w = {}) => openDocument({
    title: `${v.label} – ${a.number}`, content: v.build(ctx, w), autor: ctx.anwalt.name,
    hinweis: v.hinweis ? v.hinweis(ctx, w) : "", hinweisTitel: "Hinweis",
    verlaufAkte: a.id, verlaufText: `Dokument erstellt: ${v.label}`,
  });
  if (!v.fragen) { erzeugen(); return; }
  openForm({
    title: `${v.label} – ${a.number}`,
    intro: "Kurz ausfüllen – alles ist freiwillig. Was leer bleibt, steht danach gelb als Lücke im Dokument.",
    fields: v.fragen(ctx),
    submitLabel: "Dokument erstellen",
    onSubmit: (werte) => { setTimeout(() => erzeugen(werte), 0); },
  });
}

// ---------- Rechnung ----------
function posMenge(p) {
  return /^\s*\d+([.,]\d+)?\s*$/.test(String(p.menge ?? "1")) ? parseNumber(p.menge) : null;
}
function posGesamt(p) {
  const n = posMenge(p);
  return (n === null ? 1 : n) * (Number(p.einzel) || 0);
}

// Gemeinsamer Rechnungsinhalt (Kanzlei und Mandantenportal)
function rechnungInhalt(r, { aktenNr, unterzeichner, zusatz = "" }) {
  return html`
    ${empfaenger(r.empfaenger)}
    <h1 class="doc-title">Rechnung</h1>
    <table class="doc-info"><tbody>
      <tr><th>Rechnungs-Nr.</th><td>${r.nummer}</td></tr>
      <tr><th>Datum</th><td>${fmt.datum(r.datum)}</td></tr>
      ${aktenNr ? html`<tr><th>Akte</th><td>${aktenNr}</td></tr>` : ""}
    </tbody></table>
    <p class="doc-subject">${r.betreff || "Anwaltliche Leistungen"}</p>
    <p>Sehr geehrte/r ${r.empfaenger},</p>
    <p>${s().rechnung_einleitung}</p>
    <table class="doc-table">
      <thead><tr><th>Dienstleistung</th><th class="num">Anzahl</th><th class="num">Einzel</th><th class="num">Gesamt</th></tr></thead>
      <tbody>
        ${(r.positionen || []).map((p) => html`<tr>
          <td>${p.text}</td><td class="num">${p.menge ?? 1}</td>
          <td class="num">${posMenge(p) === null ? "/" : fmt.geld(p.einzel)}</td>
          <td class="num">${fmt.geld(posGesamt(p))}</td></tr>`)}
      </tbody>
      <tfoot><tr class="total"><td colspan="3">Summe</td><td class="num">${fmt.geld(r.summe)}</td></tr></tfoot>
    </table>
    <p>${s().rechnung_hinweis}</p>
    ${zusatz}
    ${unterschrift(unterzeichner, parseDate(r.datum))}`;
}

function rechnungDokument(r) {
  const unterzeichner = { name: personName(r.unterzeichner || state.me.id), titel: rangName(profileOf(r.unterzeichner || state.me.id)) || "Rechtsanwalt" };
  const a = byId("akten", r.akte_id);
  return rechnungInhalt(r, { aktenNr: a && a.number, unterzeichner });
}

function zahlungserinnerung(r) {
  const offene = state.rechnungen.filter((x) => x.status === "Offen" && norm(x.empfaenger) === norm(r.empfaenger))
    .sort((x, y) => (x.nummer || "").localeCompare(y.nummer || ""));
  const summe = offene.reduce((t, x) => t + (Number(x.summe) || 0), 0);
  return html`
    ${empfaenger(r.empfaenger)}
    <h1 class="doc-title">Zahlungserinnerung</h1>
    <p class="doc-subject">Offene Rechnungen – Stand ${fmt.datum(new Date())}</p>
    <p>Sehr geehrte/r ${r.empfaenger},</p>
    <p>sicher ist es Ihrer Aufmerksamkeit entgangen, dass folgende Rechnungen noch nicht beglichen wurden:</p>
    <table class="doc-table">
      <thead><tr><th>Rechnung</th><th>Datum</th><th>Betreff</th><th class="num">Betrag</th></tr></thead>
      <tbody>
        ${offene.map((x) => html`<tr><td>${x.nummer}</td><td>${fmt.datum(x.datum)}</td><td>${x.betreff || "–"}</td><td class="num">${fmt.geld(x.summe)}</td></tr>`)}
      </tbody>
      <tfoot><tr class="total"><td colspan="3">Summe</td><td class="num">${fmt.geld(summe)}</td></tr></tfoot>
    </table>
    <p>Wir bitten Sie, den offenen Betrag innerhalb von 3 Tagen zu begleichen. Sollte sich Ihre Zahlung mit diesem Schreiben überschnitten haben, betrachten Sie es bitte als gegenstandslos.</p>
    ${unterschrift(anwaltVon(null))}`;
}

// ---------- Aktenblatt ----------
function aktenblatt(a) {
  const m = byId("mandanten", a.mandant_id) || {};
  const rahmen = vorwurfStrafrahmen(a.vorwuerfe);
  const eintraege = kinder("eintraege", a.id).sort((x, y) => new Date(x.created_at) - new Date(y.created_at));
  const termine = kinder("termine", a.id).sort((x, y) => new Date(x.beginn) - new Date(y.beginn));
  const zeile = (label, value) => (value ? html`<tr><th>${label}</th><td>${value}</td></tr>` : "");
  return html`
    <h1 class="doc-title">Aktenblatt ${a.number}</h1>
    <p class="center doc-small" style="margin-top:-6mm;margin-bottom:6mm">Stand ${fmt.datumZeit(new Date())} · vertraulich</p>
    <table class="doc-info doc-info-breit"><tbody>
      ${zeile("Betreff", a.title)}
      ${zeile("Mandant", [mandantName(a), m.telefon].filter(Boolean).join(" · "))}
      ${zeile("Gegenpartei", a.opponent)}
      ${zeile("Rechtsgebiet / Mandatsart", [a.area, a.typ].filter(Boolean).join(" / "))}
      ${zeile("Status / Priorität", `${a.status} / ${a.prioritaet || "Normal"}`)}
      ${zeile("Zuständig", personName(a.zustaendig_id, a.lawyer || ""))}
      ${zeile("Az. Behörde / Gericht", a.az_extern)}
      ${zeile("Haft", a.in_haft ? `in Haft${a.haft_bis ? ` bis ${fmt.datumZeit(a.haft_bis)}` : ""}` : "")}
      ${zeile("Ergebnis", a.ergebnis ? `${a.ergebnis}${a.ergebnis_details ? ` – ${a.ergebnis_details}` : ""}` : "")}
    </tbody></table>
    <h3>Sachverhalt</h3>
    ${a.summary ? absaetze(a.summary) : html`<p>–</p>`}
    ${(a.vorwuerfe || []).length ? html`
      <h3>Tatvorwürfe</h3>
      <table class="doc-table"><thead><tr><th>Vorwurf</th><th class="num">Anzahl</th><th class="num">Haft</th><th class="num">Geldstrafe</th></tr></thead><tbody>
        ${a.vorwuerfe.map((v) => { const r = vorwurfRahmen(v); return html`<tr><td>${v.paragraph ? `${v.paragraph} – ` : ""}${v.titel}</td><td class="num">${v.anzahl || 1}</td>
          <td class="num">${vorwurfZeileText(r, v.anzahl, "haft")}</td><td class="num">${vorwurfZeileText(r, v.anzahl, "geld")}</td></tr>`; })}
      </tbody>
      <tfoot><tr class="total"><td>Mögliche Bestrafung (Spanne)</td><td></td><td class="num">${spanneText(rahmen.haft, "haft")}</td><td class="num">${spanneText(rahmen.geld, "geld")}</td></tr></tfoot></table>
      <p class="doc-small">${strafrahmenHinweise(rahmen).join(" ")}</p>` : ""}
    ${kinder("beteiligte", a.id).length ? html`<h3>Beteiligte</h3><ul>${kinder("beteiligte", a.id).map((b) => html`<li><strong>${b.rolle}:</strong> ${b.name}${b.kontakt ? ` (${b.kontakt})` : ""}${b.notiz ? ` – ${b.notiz}` : ""}</li>`)}</ul>` : ""}
    ${kinder("beweise", a.id).length ? html`<h3>Beweismittel</h3><ul>${kinder("beweise", a.id).map((b) => html`<li><strong>${b.art}:</strong> ${b.titel}${b.link ? html` – <span class="doc-small">${b.link}</span>` : ""}${b.beschreibung ? ` – ${b.beschreibung}` : ""}</li>`)}</ul>` : ""}
    ${termine.length ? html`<h3>Termine</h3><ul>${termine.map((t) => html`<li>${fmt.datumZeit(t.beginn)} – ${t.art}: ${t.titel}${t.ort ? ` (${t.ort})` : ""}${t.erledigt ? " ✓" : ""}</li>`)}</ul>` : ""}
    ${eintraege.length ? html`<h3>Verlauf</h3>${eintraege.map((e) => html`<div class="doc-eintrag"><div class="doc-small">${fmt.datumZeit(e.created_at)} · ${e.art || "Notiz"} · ${eintragAutor(e)}${e.wichtig ? " · WICHTIG" : ""}</div><p>${multiline(e.text)}</p></div>`)}` : ""}`;
}

// ---------- Aktionen ----------
Object.assign(ACTIONS, {
  "dokument-waehlen": (d) => openVorlagenWahl(d.id),
  aktenblatt: (d) => {
    const a = byId("akten", d.id);
    openDocument({ title: `Aktenblatt ${a.number}`, content: aktenblatt(a), akte: a.id });
  },
  "rechnung-drucken": (d) => {
    const r = byId("rechnungen", d.id);
    openDocument({ title: `Rechnung ${r.nummer}`, content: rechnungDokument(r),
      autor: personName(r.unterzeichner || state.me.id), datum: parseDate(r.datum),
      verlaufAkte: r.akte_id, verlaufText: `Rechnung ${r.nummer} über ${fmt.geld(r.summe)} gedruckt` });
  },
  "rechnung-erinnerung": (d) => {
    const r = byId("rechnungen", d.id);
    openDocument({ title: `Zahlungserinnerung – ${r.empfaenger}`, content: zahlungserinnerung(r),
      verlaufAkte: r.akte_id, verlaufText: `Zahlungserinnerung an ${r.empfaenger} erstellt` });
  },
});
