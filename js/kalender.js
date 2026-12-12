// =============================================================
//  Wiwang Law – Kalender & Aufgaben
// =============================================================

function joinHtml(parts, sep = " · ") {
  return parts.filter((p) => p !== null && p !== undefined && p !== false && p !== "")
    .flatMap((p, i) => (i ? [sep, p] : [p]));
}

function terminArtClass(art) {
  if (["Verhandlung", "Haftprüfung"].includes(art)) return "gericht";
  if (["Frist", "Wiedervorlage"].includes(art)) return "hoch";
  if (art === "Mandantengespräch") return "blue";
  return "gold";
}

function istMeinTermin(t) {
  if (t.verantwortlich) return t.verantwortlich === state.me.id;
  const a = byId("akten", t.akte_id);
  return (a && a.zustaendig_id === state.me.id) || isMe(t.created_by);
}

// ---------- Bausteine (auch in Akten & Übersicht genutzt) ----------
// mandant: false → Akten-Chip ohne Mandantennamen (z. B. im Mandanten-Dossier)
// checkNurFrist: Häkchen nur bei abhakbaren Fristen/Wiedervorlagen, sonst Kalender-Icon
function terminRow(t, { akte = true, datum = true, mandant = true, checkNurFrist = false } = {}) {
  const a = byId("akten", t.akte_id);
  const overdue = terminUeberfaellig(t);
  const abhakbar = !checkNurFrist || ["Frist", "Wiedervorlage"].includes(t.art);
  return html`
    <li class="${overdue ? "overdue" : ""} ${a ? rgKlasse(a.area) : ""}" data-live="termine:${t.id}">
      ${abhakbar ? html`<label class="check-hit"><input type="checkbox" title="Erledigt" data-change="termin-erledigt" data-id="${t.id}" ${t.erledigt ? "checked" : ""}></label>`
        : html`<span class="termin-icon" title="Termin" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 9.5h17M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>`}
      <div class="when">${datum ? html`<strong>${fmt.tag(t.beginn)}</strong>` : ""}${fmt.zeit(t.beginn)} Uhr</div>
      <div class="grow">
        <div class="title ${t.erledigt ? "strike" : ""}">${t.titel}
          <span class="badge ${terminArtClass(t.art)}">${t.art}</span>
          ${overdue ? html`<span class="badge alert">überfällig</span>` : ""}
        </div>
        <div class="meta">${joinHtml([
          t.ort,
          akte && a ? akteChip(a, mandant ? mandantName(a) : "") : null,
          t.verantwortlich && t.verantwortlich !== state.me.id ? personName(t.verantwortlich) : null,
          vonNigel(t),
        ])}</div>
        ${t.notiz ? html`<div class="meta pre">${t.notiz}</div>` : ""}
      </div>
      <div class="tools">
        <button class="icon-btn" title="In den Handy-Kalender übernehmen (.ics)" data-action="termin-ics" data-id="${t.id}">⇩</button>
        <button class="icon-btn" title="Bearbeiten" data-action="termin-bearbeiten" data-id="${t.id}">✎</button>
      </div>
    </li>`;
}

function sortAufgaben(a, b) {
  const fa = a.faellig ? parseDate(a.faellig).getTime() : Infinity;
  const fb = b.faellig ? parseDate(b.faellig).getTime() : Infinity;
  return fa - fb || new Date(a.created_at) - new Date(b.created_at);
}

function aufgabeRow(t, { akte = true } = {}) {
  const a = byId("akten", t.akte_id);
  const overdue = aufgabeUeberfaellig(t);
  return html`
    <li class="${overdue ? "overdue" : ""}" data-live="aufgaben:${t.id}">
      <label class="check-hit"><input type="checkbox" title="Erledigt" data-change="aufgabe-erledigt" data-id="${t.id}" ${t.erledigt ? "checked" : ""}></label>
      <div class="grow">
        <div class="${t.erledigt ? "strike" : ""}">${t.text}</div>
        <div class="meta">${joinHtml([
          t.faellig ? html`<span class="${overdue ? "faellig-ueber" : ""}">fällig ${fmt.tag(t.faellig)}</span>` : null,
          // Eigener Name ist redundant – nur zeigen, wenn jemand anderes zuständig ist
          t.zustaendig && t.zustaendig !== state.me.id ? personName(t.zustaendig) : null,
          akte && a ? akteChip(a, a.title) : null,
          t.erledigt && t.erledigt_am ? `erledigt ${fmt.relativ(t.erledigt_am)}` : null,
          vonNigel(t),
        ])}</div>
      </div>
      <div class="tools"><button class="icon-btn" title="Bearbeiten" data-action="aufgabe-bearbeiten" data-id="${t.id}">✎</button></div>
    </li>`;
}

// Ruhiger, klickbarer Akten-Verweis (Rot bleibt der Überfälligkeit vorbehalten)
function akteChip(a, zusatz) {
  return html`<a class="akte-chip" href="#/akten/${a.id}" title="${a.number} · ${a.title}"><span class="mono">${a.number}</span>${zusatz ? html` · ${truncate(zusatz, 30)}` : ""}</a>`;
}

// Datumsfeld mit sichtbarem Platzhalter: Safari/iPadOS zeigt ein leeres
// <input type="date"> sonst als weiße Box. Ruhezustand type="text", beim
// Fokus type="date" (siehe Listener unten), ohne Wert zurück zu text.
function datumPlatzhalter(name, id, placeholder = "Fällig am …", wert = "") {
  // wert: z. B. aus ui.drafts – dann gleich als Datumsfeld, damit es ein Neuzeichnen übersteht
  return html`<span class="datum-feld">
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 9.5h17M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
    <input type="${wert ? "date" : "text"}" id="${id}" name="${name}" value="${wert}" data-input="draft" data-datum-platzhalter placeholder="${placeholder}" title="Fällig am" aria-label="Fällig am" inputmode="none" autocomplete="off">
  </span>`;
}

// Quick-Add; klappbar = im Ruhezustand nur die Textzeile (Übersicht)
ui.quickAddOffen = ui.quickAddOffen || {};
function aufgabeSchnellForm(akteId, { klappbar = false } = {}) {
  const id = `aufgabe-${akteId || "allgemein"}`;
  // Zuständig und Datum werden wie der Text als Entwurf gemerkt – sonst setzt ein Live-Update sie zurück
  const zustaendig = ui.drafts[`${id}-zustaendig`] ?? state.me.id;
  const faellig = ui.drafts[`${id}-faellig`] || "";
  const offen = !klappbar || ui.quickAddOffen[id] || !!ui.drafts[id] || !!faellig;
  return html`
    <form class="quick-add ${klappbar ? "klappbar" : ""} ${offen ? "offen" : ""}" data-submit="aufgabe-schnell" data-akte="${akteId || ""}" data-klapp-id="${id}">
      <input id="${id}" name="text" data-input="draft" value="${ui.drafts[id] || ""}" required placeholder="Neue Aufgabe … z. B. Bodycam anfordern" autocomplete="off">
      <div class="quick-add-mehr">
        <select id="${id}-zustaendig" name="zustaendig" data-input="draft" title="Zuständig">
          ${teamOptions().map((o) => html`<option value="${o.value}" ${o.value === zustaendig ? "selected" : ""}>${o.label}</option>`)}
        </select>
        ${datumPlatzhalter("faellig", `${id}-faellig`, "Fällig am …", faellig)}
        <button class="btn primary" type="submit" title="Aufgabe anlegen">+ Aufgabe</button>
      </div>
    </form>`;
}

function quickAddKlappen(form, offen) {
  if (!form || !form.classList.contains("klappbar")) return;
  form.classList.toggle("offen", offen);
  if (offen) ui.quickAddOffen[form.dataset.klappId] = true;
  else delete ui.quickAddOffen[form.dataset.klappId];
}

document.addEventListener("focusin", (e) => {
  const el = e.target;
  if (el.matches && el.matches("input[data-datum-platzhalter]") && el.type !== "date") {
    el.type = "date";
    try { if (el.showPicker && matchMedia("(pointer: fine)").matches) el.showPicker(); } catch {}
  }
  quickAddKlappen(el.closest && el.closest("form.quick-add.klappbar"), true);
});
document.addEventListener("focusout", (e) => {
  const el = e.target;
  if (el.matches && el.matches("input[data-datum-platzhalter]") && !el.value) el.type = "text";
  const form = el.closest && el.closest("form.quick-add.klappbar");
  if (!form) return;
  // Einklappen nur, wenn der Fokus das Formular verlässt und das Textfeld leer ist
  setTimeout(() => {
    if (!form.isConnected || form.contains(document.activeElement)) return;
    const hatDatum = form.elements.faellig && form.elements.faellig.value;
    if (!form.elements.text.value.trim() && !hatDatum) quickAddKlappen(form, false);
  }, 120);
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const form = e.target.closest && e.target.closest("form.quick-add.klappbar");
  if (!form) return;
  quickAddLeeren(form);
  quickAddKlappen(form, false);
  e.target.blur();
});

// Blättern mit der Tastatur: ← / → vorige bzw. nächste Woche (Monat), T springt zu heute
document.addEventListener("keydown", (e) => {
  if (!state.loaded || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
  if (parseRoute().page !== "kalender" || !document.body.classList.contains("in-app")) return;
  if (e.target.closest("input, textarea, select, [contenteditable], [role=tablist]") || document.querySelector("dialog[open]")) return;
  const delta = { ArrowLeft: "-1", ArrowRight: "1", t: "0", T: "0" }[e.key];
  const modus = ui.kalender.modus;
  if (delta === undefined || (modus !== "woche" && modus !== "monat")) return;
  e.preventDefault();
  ACTIONS[modus]({ delta });
});

// Leeren (nach dem Anlegen oder mit Esc): Entwürfe vergessen und Felder ausdrücklich zurücksetzen
// (form.reset() würde auf die beim Zeichnen eingesetzten Entwurfswerte zurückspringen)
function quickAddLeeren(form) {
  const id = form.elements.text.id;
  delete ui.drafts[id];
  delete ui.drafts[`${id}-zustaendig`];
  delete ui.drafts[`${id}-faellig`];
  form.elements.text.value = "";
  if (form.elements.zustaendig && state.me) form.elements.zustaendig.value = state.me.id;
  const df = form.querySelector("input[data-datum-platzhalter]");
  if (df) { df.value = ""; df.type = "text"; }
}

// Zweimal schnell Enter legt die Aufgabe nur einmal an (das Feld wird erst nach dem Speichern geleert)
const schnellAufgabeLaeuft = new Set();
SUBMITS["aufgabe-schnell"] = async (form) => {
  const text = form.elements.text.value.trim();
  if (!text) return;
  const schluessel = form.elements.text.id;
  if (schnellAufgabeLaeuft.has(schluessel)) return;
  schnellAufgabeLaeuft.add(schluessel);
  let ok;
  try {
    ok = await attempt(() => insertRow("aufgaben", {
      text, akte_id: form.dataset.akte || null, zustaendig: form.elements.zustaendig.value || null, faellig: form.elements.faellig.value || null,
    }), "Aufgabe angelegt");
  } finally {
    schnellAufgabeLaeuft.delete(schluessel);
  }
  if (ok !== undefined) {
    quickAddLeeren(form);
    quickAddKlappen(form, false);
    if (form.contains(document.activeElement)) document.activeElement.blur();
  }
};

function aufgabeFields() {
  return [
    { name: "text", label: "Aufgabe", type: "textarea", rows: 2, required: true },
    { name: "zustaendig", label: "Zuständig", type: "select", options: teamOptions, half: true },
    { name: "faellig", label: "Fällig am", type: "date", half: true },
    { name: "akte_id", label: "Akte", type: "select", options: akteOptions, emptyLabel: "— keine Akte —" },
    { name: "erledigt", label: "Erledigt", type: "checkbox" },
  ];
}

function terminFields() {
  return [
    { name: "titel", label: "Titel", required: true, placeholder: "z. B. Hauptverhandlung, Frist Einspruch" },
    { name: "art", label: "Art", type: "select", options: OPTIONEN.terminArt, required: true, half: true },
    { name: "beginn", label: "Datum & Uhrzeit", type: "datetime", required: true, half: true },
    { name: "ort", label: "Ort", half: true, placeholder: "z. B. Gericht, Mission Row PD" },
    { name: "verantwortlich", label: "Verantwortlich", type: "select", options: teamOptions, half: true },
    { type: "info", html: html`<div class="termin-konflikt" aria-live="polite" hidden></div>` },
    { name: "akte_id", label: "Akte", type: "select", options: akteOptions, emptyLabel: "— keine Akte —" },
    { name: "notiz", label: "Notiz", type: "textarea", rows: 3 },
    { name: "erledigt", label: "Erledigt", type: "checkbox" },
  ];
}

// Überschneidungen: Wer ist um diese Zeit schon verplant? (Termine gelten wie im Wochenraster als 1 Stunde.)
// Fristen und Wiedervorlagen belegen keine Zeit und zählen nicht. Termine ohne Verantwortliche/n gelten fürs ganze Team.
function terminUeberschneidungen({ id, art, beginn, verantwortlich }) {
  const start = beginn ? new Date(beginn).getTime() : NaN;
  if (!Number.isFinite(start) || TERMIN_ARTEN_LANE.includes(art)) return [];
  return state.termine.filter((t) => {
    if (t.id === id || t.erledigt || TERMIN_ARTEN_LANE.includes(t.art)) return false;
    const s = new Date(t.beginn).getTime();
    if (!Number.isFinite(s) || Math.abs(s - start) >= 60 * 60000) return false;
    return !verantwortlich || !t.verantwortlich || t.verantwortlich === verantwortlich;
  }).sort((a, b) => new Date(a.beginn) - new Date(b.beginn));
}

function terminKonfliktZeigen(form, termin) {
  const box = form.querySelector(".termin-konflikt");
  if (!box) return;
  const liste = terminUeberschneidungen({
    id: termin && termin.id, art: form.elements.art.value,
    beginn: fromLocalInput(form.elements.beginn.value), verantwortlich: form.elements.verantwortlich.value || null,
  });
  box.hidden = !liste.length;
  box.innerHTML = liste.length ? String(html`<strong>Zur selben Zeit schon verplant:</strong>
    <ul>${liste.slice(0, 3).map((t) => {
      const a = byId("akten", t.akte_id);
      return html`<li>${fmt.tag(t.beginn)}, ${fmt.zeit(t.beginn)} Uhr · ${t.verantwortlich ? personName(t.verantwortlich) : "ganzes Team"}: „${t.titel}“${t.ort ? ` (${t.ort})` : ""}${a ? html` <span class="mono">${a.number}</span>` : ""}</li>`;
    })}${liste.length > 3 ? html`<li>… und ${liste.length - 3} weitere</li>` : ""}</ul>
    <span class="small">Nur ein Hinweis – speichern geht trotzdem.</span>`) : "";
}

function openTerminForm(termin, preset = {}, { intro = "" } = {}) {
  const morgen = addDays(startOfDay(), 1);
  morgen.setHours(10);
  openForm({
    title: termin ? "Termin bearbeiten" : "Neuer Termin",
    intro,
    fields: terminFields(),
    values: termin || { art: "Verhandlung", beginn: morgen.toISOString(), verantwortlich: state.me.id, ...preset },
    onMount: (form) => {
      terminKonfliktZeigen(form, termin);
      form.addEventListener("input", (e) => { if (e.target.name === "beginn") terminKonfliktZeigen(form, termin); });
      if (termin && erlaubt(AKTIONS_RECHTE["termin-neu"])) terminKopierenKnopf(form, termin);
    },
    onChange: (name, form) => {
      if (name === "art" && !form.elements.titel.value.trim()) form.elements.titel.value = form.elements.art.value;
      if (["art", "beginn", "verantwortlich"].includes(name)) terminKonfliktZeigen(form, termin);
    },
    onSubmit: async (v) => {
      if (termin) await updateRow("termine", termin.id, v);
      else await insertRow("termine", v);
      toast(termin ? "Termin gespeichert" : "Termin angelegt");
    },
    onDelete: termin ? async () => {
      if (!confirm(`Termin „${termin.titel}“ löschen?`)) return false;
      await deleteRow("termine", termin.id);
      toast("Termin gelöscht");
    } : null,
  });
}

// „Kopieren“ im Bearbeiten-Dialog: gleicher Termin eine Woche später (z. B. wöchentliche Besprechung).
// Kopiert wird der gespeicherte Stand; ungespeicherte Änderungen am Original werden vorher abgefragt.
function terminKopierenKnopf(form, termin) {
  const raster = form.querySelector(".form-grid");
  if (!raster) return;
  raster.insertAdjacentHTML("beforeend", String(html`<div class="field full termin-kopieren">
    <button type="button" class="link-btn" data-termin-kopieren title="Datum lässt sich vor dem Speichern noch ändern">+ Kopie eine Woche später anlegen</button></div>`));
  form.querySelector("[data-termin-kopieren]").addEventListener("click", () => {
    if (!dialogSchliessenGeschuetzt($("form-dialog"))) return;
    const beginn = new Date(termin.beginn);
    beginn.setDate(beginn.getDate() + 7);
    const { id, erledigt, created_at, created_by, updated_at, ...rest } = termin;
    openTerminForm(null, { ...rest, beginn: beginn.toISOString() },
      { intro: `Kopie von „${termin.titel}“ – eine Woche später. Datum prüfen und speichern.` });
  });
}

// ---------- Kalender-Export (.ics für iPhone, Google, Outlook) ----------
function icsDate(d) {
  return new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}
function icsEscape(s) {
  return String(s || "").replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}
function icsEvent(t) {
  const a = byId("akten", t.akte_id);
  const start = new Date(t.beginn);
  const end = new Date(start.getTime() + 60 * 60000);
  const summary = (t.titel === t.art ? t.titel : `${t.art}: ${t.titel}`) + (a ? ` – ${mandantName(a)}` : "");
  const desc = [a ? `Akte ${a.number}: ${a.title}` : "", t.notiz || ""].filter(Boolean).join("\n");
  return [
    "BEGIN:VEVENT", `UID:${t.id}@wiwang-law`, `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(start)}`, `DTEND:${icsDate(end)}`, `SUMMARY:${icsEscape(summary)}`,
    t.ort ? `LOCATION:${icsEscape(t.ort)}` : null, desc ? `DESCRIPTION:${icsEscape(desc)}` : null,
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Erinnerung", "TRIGGER:-PT30M", "END:VALARM",
    "END:VEVENT",
  ].filter(Boolean);
}
function icsFile(termine) {
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wiwang Law//Aktensystem//DE", "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH", ...termine.flatMap(icsEvent), "END:VCALENDAR"].join("\r\n");
}

// ---------- Seite ----------
// Drei Ansichten: Woche (Standard am Rechner), Liste (Standard am Handy) und Monat.
// Links: Monatsübersicht zum Springen, Terminarten zum Ein-/Ausblenden und die Aufgaben.
const KAL_MODUS_KEY = "wiwang-kalender-modus";
const kalSchmal = () => window.matchMedia("(max-width: 767px)").matches;
(() => {
  let gemerkt = null;
  try { gemerkt = localStorage.getItem(KAL_MODUS_KEY); } catch {}
  ui.kalender.modus = ["agenda", "woche", "monat"].includes(gemerkt) ? gemerkt : kalSchmal() ? "agenda" : "woche";
  ui.kalender.woche = ymd(wochenStart(new Date()));
  ui.kalender.aus = new Set();
})();

function wochenStart(d) {
  const x = startOfDay(parseDate(d));
  return addDays(x, -((x.getDay() + 6) % 7)); // Montag
}

const TERMIN_ARTEN_LANE = ["Frist", "Wiedervorlage"];

VIEWS.kalender = () => {
  const k = ui.kalender;
  let termine = state.termine.filter((t) => !k.aus.has(t.art));
  if (k.meine) termine = termine.filter(istMeinTermin);

  let aufgaben = state.aufgaben.filter((t) => !t.erledigt);
  if (k.meine) aufgaben = aufgaben.filter((t) => t.zustaendig === state.me.id || (!t.zustaendig && isMe(t.created_by)));
  aufgaben.sort(sortAufgaben);
  const modi = [["agenda", "Liste"], ["woche", "Woche"], ["monat", "Monat"]];
  const start = parseDate(k.woche);
  const untertitel = k.modus === "woche"
    ? `KW ${kalenderwoche(start)} · ${start.toLocaleDateString("de-DE", { day: "numeric", month: "long" })} bis ${addDays(start, 6).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" })}`
    : k.modus === "monat" ? (() => { const n = termine.filter((t) => ymd(t.beginn).startsWith(k.monat)).length; return n === 1 ? "1 Termin in diesem Monat" : `${n || "Keine"} Termine in diesem Monat`; })()
    : "Alles, was ansteht – nach Tagen";

  return html`
    <div class="page kalender-seite">
      <div class="page-head">
        <div><h1>Kalender</h1><p>${untertitel}</p></div>
        <div class="page-actions">
          ${k.modus === "woche" ? html`<div class="kal-blaettern">
            <button class="btn small" data-action="woche" data-delta="0">Heute</button>
            <button class="btn small icon-only" data-action="woche" data-delta="-1" title="Vorige Woche" aria-label="Vorige Woche">‹</button>
            <button class="btn small icon-only" data-action="woche" data-delta="1" title="Nächste Woche" aria-label="Nächste Woche">›</button>
          </div>` : ""}
          <div class="seg-tabs" role="tablist" aria-label="Ansicht">${modi.map(([m, l]) => html`<button type="button" role="tab" class="seg-tab ${k.modus === m ? "active" : ""}" aria-selected="${k.modus === m}" data-action="kalender-modus" data-modus="${m}">${l}</button>`)}</div>
          <button class="btn" data-action="termine-export" title="Alle kommenden Termine (so gefiltert wie hier angezeigt) als Datei für den Handy-Kalender">${navIcon("kalender")}<span>In Handy-Kalender</span></button>
          <button class="btn primary" data-action="termin-neu">${navIcon("plus")}<span>Termin</span></button>
        </div>
      </div>
      <div class="kal-raster">
        <aside class="kal-seite">
          ${miniMonat()}
          <section class="kal-filter" aria-label="Anzeigen">
            <label class="check"><input type="checkbox" id="kal-meine" data-change="kalender-meine" ${k.meine ? "checked" : ""}> Nur meine Termine</label>
            <details class="kal-arten" ${k.aus.size || k.artenOffen ? "open" : ""}>
              <summary>Terminarten${k.aus.size ? html` <span class="muted">(${k.aus.size} ausgeblendet)</span>` : ""}</summary>
              ${OPTIONEN.terminArt.map((art) => html`<label class="check"><input type="checkbox" data-change="kalender-art" data-art="${art}" ${k.aus.has(art) ? "" : "checked"}> ${art}
                <small>${state.termine.filter((t) => t.art === art && !t.erledigt && new Date(t.beginn) >= startOfDay()).length || ""}</small></label>`)}
            </details>
            <p class="kal-legende">Die Farbe am Rand ist das Rechtsgebiet der Akte, wie überall im System.</p>
          </section>
          <section class="card kal-aufgaben">
            <div class="card-head"><h2>Aufgaben</h2><span class="muted small">${aufgaben.length} offen</span></div>
            ${aufgabeSchnellForm(null, { klappbar: true })}
            ${aufgaben.length ? html`<ul class="rows kompakt">${aufgaben.map((t) => aufgabeRow(t))}</ul>` : html`<p class="empty">Nichts zu tun.</p>`}
          </section>
        </aside>
        <section class="card kal-haupt ansicht-${k.modus}">${k.modus === "monat" ? monatsAnsicht(termine) : k.modus === "woche" ? (kalSchmal() ? wocheAlsListe(termine) : wochenAnsicht(termine)) : agendaAnsicht(termine)}</section>
      </div>
    </div>`;
};

// Monatsübersicht: Woche bzw. Monat wählen, Punkte zeigen Fristen
function miniMonat() {
  const k = ui.kalender;
  const wStart = parseDate(k.woche);
  const heuteInWoche = new Date() >= wStart && new Date() < addDays(wStart, 7);
  const basis = k.modus === "monat" ? parseDate(`${k.monat}-01`) : k.mini ? parseDate(k.mini) : heuteInWoche ? new Date() : addDays(wStart, 3);
  const first = new Date(basis.getFullYear(), basis.getMonth(), 1);
  const start = wochenStart(first);
  const wochenAnfang = ymd(parseDate(k.woche));
  const fristTage = new Set(state.termine.filter((t) => !t.erledigt && TERMIN_ARTEN_LANE.includes(t.art)).map((t) => ymd(t.beginn)));
  const zellen = [];
  for (let i = 0; i < 42; i++) {
    const d = addDays(start, i);
    if (i >= 35 && d.getMonth() !== first.getMonth()) break;
    const inWoche = k.modus === "woche" && ymd(wochenStart(d)) === wochenAnfang;
    zellen.push(html`<button type="button" class="mm-tag ${d.getMonth() !== first.getMonth() ? "fremd" : ""} ${sameDay(d, new Date()) ? "heute" : ""} ${inWoche ? "woche" : ""} ${fristTage.has(ymd(d)) ? "frist" : ""}"
      data-action="kal-springen" data-datum="${ymd(d)}" aria-label="${d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" })}">${d.getDate()}</button>`);
  }
  return html`<section class="card mini-monat" aria-label="Monatsübersicht">
    <div class="mm-kopf"><strong>${MONATE[first.getMonth()]} ${first.getFullYear()}</strong>
      <button type="button" class="icon-btn" data-action="mini-monat" data-delta="-1" aria-label="Voriger Monat">‹</button>
      <button type="button" class="icon-btn" data-action="mini-monat" data-delta="1" aria-label="Nächster Monat">›</button></div>
    <div class="mm-raster">${["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((t) => html`<span class="mm-wt">${t}</span>`)}${zellen}</div>
  </section>`;
}

// Woche als Raster: oben die Spur für Fristen und Wiedervorlagen, darunter die Stunden (abends, wann gespielt wird)
function wochenAnsicht(termine) {
  const start = parseDate(ui.kalender.woche);
  const tage = [...Array(7)].map((_, i) => addDays(start, i));
  const ende = addDays(start, 7);
  const inWoche = termine.filter((t) => new Date(t.beginn) >= start && new Date(t.beginn) < ende);
  const spur = inWoche.filter((t) => TERMIN_ARTEN_LANE.includes(t.art));
  const raster = inWoche.filter((t) => !TERMIN_ARTEN_LANE.includes(t.art));
  const stunden = raster.map((t) => new Date(t.beginn).getHours());
  const von = Math.min(16, ...stunden);
  const bis = 24;
  const H = 56;
  const jetzt = new Date();
  const zeile = (t) => {
    const a = byId("akten", t.akte_id);
    return { t, a, start: new Date(t.beginn).getHours() * 60 + new Date(t.beginn).getMinutes() };
  };
  const spalte = (d) => {
    const liste = raster.filter((t) => sameDay(t.beginn, d)).map(zeile).sort((x, y) => x.start - y.start);
    // Überschneidungen: nebeneinander in Bahnen (Dauer je Termin: 1 Stunde), Cluster-Breite gemeinsam berechnen
    const bahnen = [];
    for (const e of liste) {
      let b = bahnen.findIndex((ende) => ende <= e.start);
      if (b < 0) { b = bahnen.length; bahnen.push(0); }
      bahnen[b] = e.start + 60;
      e.bahn = b;
    }
    let cluster = [], clusterEnde = -1;
    const clusterFertig = () => {
      if (!cluster.length) return;
      const breite = cluster.reduce((m, x) => Math.max(m, x.bahn + 1), 1);
      for (const x of cluster) x.breite = breite;
      cluster = [];
    };
    for (const e of liste) {
      if (cluster.length && e.start >= clusterEnde) clusterFertig();
      cluster.push(e);
      clusterEnde = Math.max(clusterEnde, e.start + 60);
    }
    clusterFertig();
    const heute = sameDay(d, jetzt);
    const maxH = (bis - von) * H;
    const slots = [];
    for (let h = von; h < bis; h++) {
      slots.push(html`<button type="button" class="kal-slot" style="top:${(h - von) * H}px;height:${H}px" data-action="termin-neu" data-datum="${ymd(d)}" data-zeit="${pad2(h)}:00" tabindex="-1" aria-label="Neuer Termin am ${fmt.datum(d)} um ${h}:00"></button>`);
    }
    return html`<div class="kal-tag ${heute ? "heute" : ""}" style="height:${maxH}px">
      ${slots}
      ${liste.map((e) => {
        const top = Math.max(0, (e.start - von * 60) / 60 * H);
        const hoehe = Math.max(22, Math.min(H - 4, maxH - top - 4));
        const vorbei = new Date(e.t.beginn).getTime() + 3600000 < jetzt.getTime() || e.t.erledigt;
        return html`<button type="button" class="kal-ev ${e.a ? rgKlasse(e.a.area) : "rg-keine"} ${vorbei ? "vorbei" : ""} ${e.t.art === "Termin mit StA" ? "sta" : ""} ${!e.t.verantwortlich ? "alle" : ""}"
          style="top:${top + 2}px;height:${hoehe}px;left:calc(${(e.bahn / e.breite) * 100}% + 3px);width:calc(${100 / e.breite}% - 6px)"
          data-action="termin-bearbeiten" data-id="${e.t.id}" data-live="termine:${e.t.id}" title="${fmt.zeit(e.t.beginn)} ${e.t.titel}${e.t.ort ? ` – ${e.t.ort}` : ""}">
          <strong>${e.t.titel}</strong><small>${fmt.zeit(e.t.beginn)}${e.t.ort ? ` · ${e.t.ort}` : ""}</small></button>`;
      })}
      ${heute && jetzt.getHours() >= von ? html`<span class="kal-jetzt" style="top:${((jetzt.getHours() * 60 + jetzt.getMinutes()) - von * 60) / 60 * H}px" aria-hidden="true"></span>` : ""}
    </div>`;
  };
  return html`<div class="kal-woche" style="--h:${H}px">
    <div class="kw-ecke" title="Kalenderwoche ${kalenderwoche(start)}"><span>KW</span><b>${kalenderwoche(start)}</b></div>
    ${tage.map((d) => html`<div class="kw-kopf ${sameDay(d, jetzt) ? "heute" : ""}"><span>${d.toLocaleDateString("de-DE", { weekday: "short" }).replace(".", "")}</span><b>${d.getDate()}</b></div>`)}
    <div class="kw-spur-titel">Fristen</div>
    ${tage.map((d) => html`<div class="kw-spur ${sameDay(d, jetzt) ? "heute" : ""}">${spur.filter((t) => sameDay(t.beginn, d)).map((t) => {
      const a = byId("akten", t.akte_id);
      const ueberfaellig = !t.erledigt && new Date(t.beginn) < new Date();
      const knapp = !t.erledigt && !ueberfaellig && new Date(t.beginn) < addDays(startOfDay(), 2);
      return html`<button type="button" class="kw-frist ${ueberfaellig ? "ueberfaellig" : knapp ? "knapp" : ""} ${t.erledigt ? "erledigt" : ""} ${t.art === "Wiedervorlage" ? "wv" : ""}" data-action="termin-bearbeiten" data-id="${t.id}"
        title="${t.art}: ${t.titel}${a ? ` (${a.number})` : ""}, ${fmt.zeit(t.beginn)}">${t.titel}</button>`;
    })}</div>`)}
    <div class="kw-stunden" style="height:${(bis - von) * H}px">${[...Array(bis - von)].map((_, i) => html`<span style="top:${i * H}px">${von + i}:00</span>`)}</div>
    ${tage.map(spalte)}
  </div>
  ${raster.some((t) => new Date(t.beginn).getHours() < 16) ? "" : html`<p class="muted small kal-hinweis">Die Woche zeigt die Abendstunden ab 16 Uhr, frühere Termine erweitern sie automatisch. Ein Klick in eine freie Stunde legt dort einen Termin an.</p>`}`;
}

// Handy: dieselbe Woche als Tagesliste
function wocheAlsListe(termine) {
  const start = parseDate(ui.kalender.woche);
  const tage = [...Array(7)].map((_, i) => addDays(start, i));
  return html`${tage.map((d) => {
    const liste = termine.filter((t) => sameDay(t.beginn, d)).sort((a, b) => new Date(a.beginn) - new Date(b.beginn));
    return html`<div class="day-group ${sameDay(d, new Date()) ? "today" : ""}"><h3>${fmt.tagLang(d)}</h3>
      ${liste.length ? html`<ul class="rows">${liste.map((t) => terminRow(t, { datum: false }))}</ul>` : html`<p class="empty">Keine Termine.</p>`}</div>`;
  })}`;
}

function agendaAnsicht(termine) {
  const today = startOfDay();
  const ueberfaellig = termine.filter(terminUeberfaellig).sort((a, b) => new Date(a.beginn) - new Date(b.beginn));
  const kommend = termine.filter((t) => !terminUeberfaellig(t) && new Date(t.beginn) >= today)
    .sort((a, b) => new Date(a.beginn) - new Date(b.beginn));
  const vergangen = ui.kalender.vergangene
    ? termine.filter((t) => !terminUeberfaellig(t) && new Date(t.beginn) < today && new Date(t.beginn) >= addDays(today, -60))
      .sort((a, b) => new Date(b.beginn) - new Date(a.beginn))
    : [];
  const tage = new Map();
  for (const t of kommend) {
    const key = ymd(t.beginn);
    if (!tage.has(key)) tage.set(key, []);
    tage.get(key).push(t);
  }
  return html`
    ${ueberfaellig.length ? html`<div class="day-group ueberfaellig"><h3>Überfällig</h3><ul class="rows">${ueberfaellig.map((t) => terminRow(t))}</ul></div>` : ""}
    ${[...tage.entries()].map(([day, list]) => html`
      <div class="day-group ${day === ymd(today) ? "today" : ""}">
        <h3>${fmt.tagLang(day)}</h3>
        <ul class="rows">${list.map((t) => terminRow(t, { datum: false }))}</ul>
      </div>`)}
    ${!kommend.length && !ueberfaellig.length ? html`<p class="empty">Keine anstehenden Termine.</p>` : ""}
    <div class="actions-row" style="margin-top:8px">
      <button class="link-btn" data-action="kalender-vergangene">${ui.kalender.vergangene ? "Vergangene ausblenden" : "Vergangene Termine anzeigen"}</button>
    </div>
    ${vergangen.length ? html`<div class="day-group" style="margin-top:12px"><h3>Vergangen (60 Tage)</h3><ul class="rows">${vergangen.map((t) => terminRow(t))}</ul></div>` : ""}`;
}

function monatsAnsicht(termine) {
  const [y, m] = ui.kalender.monat.split("-").map(Number);
  const first = new Date(y, m - 1, 1);
  const start = addDays(first, -((first.getDay() + 6) % 7)); // Montag davor
  const last = new Date(y, m, 0);
  const weeks = Math.ceil((((first.getDay() + 6) % 7) + last.getDate()) / 7);
  const byDay = new Map();
  for (const t of termine) {
    const key = ymd(t.beginn);
    if (!byDay.has(key)) byDay.set(key, []);
    byDay.get(key).push(t);
  }
  const cells = [];
  for (let i = 0; i < weeks * 7; i++) {
    const d = addDays(start, i);
    const key = ymd(d);
    const items = (byDay.get(key) || []).sort((a, b) => new Date(a.beginn) - new Date(b.beginn));
    cells.push(html`
      <div class="day-cell ${d.getMonth() !== m - 1 ? "other" : ""} ${sameDay(d, new Date()) ? "today" : ""}" data-action="termin-neu" data-datum="${key}" title="Neuer Termin am ${fmt.datum(d)}">
        <span class="d">${d.getDate()}</span>
        ${items.slice(0, 3).map((t) => html`<a class="cal-item ${norm(t.art)} ${t.erledigt ? "done" : ""}" data-action="termin-bearbeiten" data-id="${t.id}" title="${fmt.zeit(t.beginn)} ${t.titel}">${fmt.zeit(t.beginn)} ${t.titel}</a>`)}
        ${items.length > 3 ? html`<span class="cal-more">+${items.length - 3} weitere</span>` : ""}
      </div>`);
  }
  return html`
    <div class="month-head">
      <button class="btn small" data-action="monat" data-delta="-1" title="Voriger Monat">‹</button>
      <h2>${MONATE[m - 1]} ${y}</h2>
      <button class="btn small" data-action="monat" data-delta="1" title="Nächster Monat">›</button>
      <button class="btn small" data-action="monat" data-delta="0">Heute</button>
    </div>
    <div class="month-grid">
      ${["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((d) => html`<div class="dow">${d}</div>`)}
      ${cells}
    </div>
    <p class="muted small">Tipp: Auf einen Tag tippen, um dort einen Termin anzulegen.</p>`;
}

// ---------- Aktionen ----------
Object.assign(ACTIONS, {
  "kalender-modus": (d) => {
    ui.kalender.modus = d.modus;
    try { localStorage.setItem(KAL_MODUS_KEY, d.modus); } catch {}
    render();
  },
  woche: (d) => {
    ui.kalender.woche = d.delta === "0" ? ymd(wochenStart(new Date())) : ymd(addDays(parseDate(ui.kalender.woche), 7 * Number(d.delta)));
    ui.kalender.mini = null;
    render();
  },
  "mini-monat": (d) => {
    const k = ui.kalender;
    if (k.modus === "monat") return ACTIONS.monat(d);
    const w = parseDate(k.woche);
    const b = k.mini ? parseDate(k.mini) : new Date() >= w && new Date() < addDays(w, 7) ? new Date() : addDays(w, 3);
    k.mini = ymd(new Date(b.getFullYear(), b.getMonth() + Number(d.delta), 1));
    render();
  },
  "kal-springen": (d) => {
    const k = ui.kalender;
    if (k.modus === "monat") { k.monat = d.datum.slice(0, 7); render(); return; }
    k.woche = ymd(wochenStart(d.datum));
    k.mini = null;
    if (k.modus === "agenda") { k.modus = "woche"; try { localStorage.setItem(KAL_MODUS_KEY, "woche"); } catch {} }
    render();
  },
  "kalender-vergangene": () => { ui.kalender.vergangene = !ui.kalender.vergangene; render(); },
  monat: (d) => {
    if (d.delta === "0") ui.kalender.monat = ymd(new Date()).slice(0, 7);
    else {
      const [y, m] = ui.kalender.monat.split("-").map(Number);
      const n = new Date(y, m - 1 + Number(d.delta), 1);
      ui.kalender.monat = ymd(n).slice(0, 7);
    }
    render();
  },
  "termin-neu": (d) => {
    const preset = {};
    if (d.akte) preset.akte_id = d.akte;
    if (d.datum) {
      const t = parseDate(d.datum);
      const [hh, mm] = (d.zeit || "10:00").split(":").map(Number);
      t.setHours(hh, mm || 0, 0, 0);
      preset.beginn = t.toISOString();
    }
    openTerminForm(null, preset);
  },
  "termin-bearbeiten": (d) => { const t = byId("termine", d.id); if (t) openTerminForm(t); },
  "termin-ics": (d) => {
    const t = byId("termine", d.id);
    if (!t) return;
    downloadFile(`termin-${ymd(t.beginn)}.ics`, icsFile([t]), "text/calendar");
  },
  "termine-export": () => {
    // Gleiche Auswahl wie auf dem Bildschirm: „Nur meine“ und ausgeblendete Terminarten
    const list = state.termine.filter((t) => !t.erledigt && new Date(t.beginn) >= startOfDay())
      .filter((t) => !ui.kalender.meine || istMeinTermin(t))
      .filter((t) => !ui.kalender.aus.has(t.art));
    if (!list.length) return toast("Keine kommenden Termine zum Exportieren.");
    downloadFile(`wiwang-termine-${ymd(new Date())}.ics`, icsFile(list), "text/calendar");
    toast(list.length === 1 ? "1 Termin exportiert – Datei öffnen, um ihn in den Kalender zu übernehmen." : `${list.length} Termine exportiert – Datei öffnen, um sie in den Kalender zu übernehmen.`);
  },
  "aufgabe-bearbeiten": (d) => {
    const t = byId("aufgaben", d.id);
    if (!t) return;
    openForm({
      title: "Aufgabe bearbeiten",
      fields: aufgabeFields(),
      values: t,
      onSubmit: async (v) => {
        if (v.erledigt && !t.erledigt) v.erledigt_am = new Date().toISOString();
        if (!v.erledigt) v.erledigt_am = null;
        await updateRow("aufgaben", t.id, v);
        toast("Aufgabe gespeichert");
      },
      onDelete: async () => {
        if (!confirm("Aufgabe löschen?")) return false;
        await deleteRow("aufgaben", t.id);
      },
    });
  },
});

// Auf-/Zuklappen der Terminarten merken – sonst klappt jedes Neuzeichnen (Live-Update, Minutentakt) die Liste wieder zu
document.addEventListener("toggle", (e) => {
  if (e.target instanceof HTMLDetailsElement && e.target.matches("#main details.kal-arten")) ui.kalender.artenOffen = e.target.open;
}, true);
CHANGES["kalender-meine"] = (el) => { ui.kalender.meine = el.checked; render(); };
CHANGES["kalender-art"] = (el) => {
  if (el.checked) ui.kalender.aus.delete(el.dataset.art); else ui.kalender.aus.add(el.dataset.art);
  render();
};
// Handy ↔ Rechner: Wochenraster bzw. Tagesliste
window.matchMedia("(max-width: 767px)").addEventListener("change", () => { if (state.loaded && parseRoute().page === "kalender") render(); });
// Abgehakt verschwindet die Zeile oft sofort (z. B. auf „Heute“) – deshalb „Rückgängig“ in der Meldung
CHANGES["termin-erledigt"] = async (el) => {
  const ziel = el.checked, id = el.dataset.id;
  el.disabled = true;
  const ok = await attempt(() => updateRow("termine", id, { erledigt: ziel }));
  el.disabled = false;
  if (ok === undefined) { el.checked = !ziel; return; }
  if (ziel) toast("Termin erledigt", "ok", { aktion: { label: "Rückgängig",
    los: () => attempt(() => updateRow("termine", id, { erledigt: false }), "Termin wieder offen") } });
};
CHANGES["aufgabe-erledigt"] = async (el) => {
  const ziel = el.checked, id = el.dataset.id;
  el.disabled = true;
  const ok = await attempt(() => updateRow("aufgaben", id, { erledigt: ziel, erledigt_am: ziel ? new Date().toISOString() : null }));
  el.disabled = false;
  if (ok === undefined) { el.checked = !ziel; return; }
  if (ziel) toast("Aufgabe erledigt ✓", "ok", { aktion: { label: "Rückgängig",
    los: () => attempt(() => updateRow("aufgaben", id, { erledigt: false, erledigt_am: null }), "Aufgabe wieder offen") } });
};

// ---------- Erinnerung kurz vor eigenen Terminen ----------
// 15 Minuten vor einem Termin, für den man verantwortlich ist, erscheint eine Meldung mit „Öffnen“ –
// bei verstecktem Tab als Desktop-Hinweis (nur, wenn unter der Glocke erlaubt). Einmal je Termin und Uhrzeit:
// Wird der Termin verschoben, erinnert es zur neuen Zeit erneut. Fristen und Wiedervorlagen sind ausgenommen.
const TERMIN_ERINNERUNG_MIN = 15;
const TERMIN_ERINNERT_KEY = "wiwang-termin-erinnert";
const TERMIN_OHNE_ERINNERUNG = new Set(["Frist", "Wiedervorlage"]);

function terminErinnerungen() {
  try {
    if (!state.loaded || !state.me || !document.body.classList.contains("in-app")) return;
    const jetzt = Date.now();
    const anstehend = (state.termine || []).filter((t) => {
      if (t.erledigt || t.verantwortlich !== state.me.id || TERMIN_OHNE_ERINNERUNG.has(t.art)) return false;
      const ms = new Date(t.beginn) - jetzt;
      return ms > 0 && ms <= TERMIN_ERINNERUNG_MIN * 60000;
    });
    if (!anstehend.length) return;
    let erinnert = {};
    try { erinnert = JSON.parse(localStorage.getItem(TERMIN_ERINNERT_KEY) || "{}") || {}; } catch {}
    for (const [k, zeit] of Object.entries(erinnert)) if (jetzt - zeit > 2 * 86400000) delete erinnert[k];
    const versteckt = document.visibilityState === "hidden";
    const desktop = "Notification" in window && Notification.permission === "granted";
    let geaendert = false;
    for (const t of anstehend) {
      const schluessel = `${t.id}|${t.beginn}`;
      if (erinnert[schluessel]) continue;
      const min = Math.max(1, Math.round((new Date(t.beginn) - jetzt) / 60000));
      const ziel = t.akte_id && byId("akten", t.akte_id) ? `akten/${t.akte_id}/termine` : "kalender";
      const text = `In ${min} Min.: ${t.titel} (${fmt.zeit(t.beginn)} Uhr${t.ort ? `, ${t.ort}` : ""})`;
      if (versteckt) {
        // Ohne Erlaubnis für Desktop-Hinweise später erinnern, sobald der Tab wieder sichtbar ist
        if (!desktop) continue;
        try {
          const n = new Notification(state.settings.kanzlei || "Wiwang Law", { body: text, icon: "assets/icon.png", tag: `termin-${schluessel}` });
          n.onclick = () => { window.focus(); go(ziel); n.close(); };
        } catch { continue; }
      } else {
        toast(text, "ok", { dauer: 15000, aktion: { label: "Öffnen", los: () => go(ziel) } });
      }
      erinnert[schluessel] = jetzt;
      geaendert = true;
    }
    if (geaendert) try { localStorage.setItem(TERMIN_ERINNERT_KEY, JSON.stringify(erinnert)); } catch {}
  } catch (err) {
    console.error(err);
  }
}
setInterval(terminErinnerungen, 30000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") terminErinnerungen(); });
