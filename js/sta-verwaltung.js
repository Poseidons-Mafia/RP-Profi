// =============================================================
//  Wiwang Law – Portal der Staatsanwaltschaft aus Sicht der Kanzlei
//  (Update 22; Rechte „Staatsanwaltschaft lesen/bearbeiten“)
//
//  • Reiter „Staatsanwaltschaft“ in der Akte (#/akten/<id>/sta):
//    Akte freigeben, Nachrichten, Verhandlungsstand (Vorschläge),
//    Unterlagen (befristet, widerrufbar, Öffnen wird protokolliert),
//    Anfragen der StA zu dieser Akte
//  • Seite StA-Portal (#/sta): Handlungsbedarf über alle Akten,
//    Anfragen, freigegebene Akten, Zugang der StA
//  Die StA selbst sieht nur das, was sta_daten() herausgibt (js/sta-portal.js).
// =============================================================

const staBereit = () => !FEHLENDE_TABELLEN.has("sta_akten");
const staFreigabe = (akteId) => index("sta_akten", "akte_id").get(akteId);
const staNachrichten = (akteId) => kinder("sta_nachrichten", akteId).sort((x, y) => new Date(x.created_at) - new Date(y.created_at));
const staUnterlagen = (akteId) => kinder("sta_unterlagen", akteId).sort((x, y) => new Date(y.created_at) - new Date(x.created_at));
const staVorschlaege = (akteId) => kinder("sta_vorschlaege", akteId).sort((x, y) => new Date(x.created_at) - new Date(y.created_at));
const staAbrufe = (unterlageId) => (gruppen("sta_abrufe", "unterlage_id").get(unterlageId) || []).slice().sort((x, y) => new Date(y.zeit) - new Date(x.zeit));
const staAnfragenOffen = () => state.sta_anfragen.filter((x) => x.status === "offen" || x.status === "angenommen");
const staOffenerVorschlag = (akteId) => staVorschlaege(akteId).find((x) => x.status === "offen");
const staAkteTitel = (a) => (staFreigabe(a.id) || {}).titel || a.title;

// Termine, die die StA im Portal sieht (wie _sta_termin_sichtbar in der Datenbank)
const STA_TERMIN_ARTEN = ["Verhandlung", "Haftprüfung", "Vernehmung", "Termin mit StA"];

const STA_ANFRAGE_ART = { termin: "Terminanfrage", kontakt: "Kontaktanfrage" };
const STA_ANFRAGE_STATUS = { offen: "offen", angenommen: "in Bearbeitung", erledigt: "erledigt", abgelehnt: "abgelehnt" };
const STA_VORSCHLAG_STATUS = { offen: "offen", angenommen: "angenommen", abgelehnt: "abgelehnt", zurueckgezogen: "zurückgezogen", ersetzt: "ersetzt" };

function staUnterlageStand(u) {
  if (u.von_sta) return "sta";
  if (u.widerrufen_am) return "widerrufen";
  if (u.gueltig_bis && new Date(u.gueltig_bis) <= new Date()) return "abgelaufen";
  return "aktiv";
}

// Was wartet in einer Akte auf die Kanzlei? (für Reiter, Übersicht und Menü)
function staBedarfAkte(akteId) {
  if (!staBereit()) return [];
  const out = [];
  const ungelesen = staNachrichten(akteId).filter((n) => n.von_sta && !n.gelesen_am).length;
  if (ungelesen) out.push({ key: "nachricht", text: `${anzahl(ungelesen, "Nachricht", "Nachrichten")} der StA unbeantwortet`, rot: true });
  if (staVorschlaege(akteId).some((x) => x.status === "offen" && x.von_sta)) out.push({ key: "vorschlag", text: "Vorschlag der StA wartet auf Antwort", rot: true });
  const anfragen = state.sta_anfragen.filter((x) => x.akte_id === akteId && x.status === "offen").length;
  if (anfragen) out.push({ key: "anfrage", text: `${anzahl(anfragen, "offene Anfrage", "offene Anfragen")} der StA`, rot: true });
  const neu = staUnterlagen(akteId).filter((u) => u.von_sta && !u.beweis_id).length;
  if (neu) out.push({ key: "unterlage", text: `${anzahl(neu, "Unterlage", "Unterlagen")} der StA noch nicht bei den Beweisen` });
  return out;
}

// Akten mit Handlungsbedarf (rot) – für Menü-Zähler, Übersicht und StA-Seite
function staAktenMitBedarf() {
  if (!staBereit() || !darf("sta_lesen")) return [];
  const ids = new Set([...state.sta_akten.map((x) => x.akte_id), ...staAnfragenOffen().map((x) => x.akte_id).filter(Boolean)]);
  return [...ids].map((id) => ({ akte: byId("akten", id), id, bedarf: staBedarfAkte(id) }))
    .filter((x) => x.bedarf.some((b) => b.rot));
}

function staNavZahl() {
  if (!staBereit() || !darf("sta_lesen")) return 0;
  return staAktenMitBedarf().length + state.sta_anfragen.filter((x) => x.status === "offen" && !x.akte_id).length;
}

// Hinweis auf der Übersicht (unter dem Notruf)
function staSlot() {
  const n = staNavZahl();
  if (!n) return "";
  const akten = staAktenMitBedarf().length;
  const anfragen = state.sta_anfragen.filter((x) => x.status === "offen").length;
  return html`<a class="box sta-slot" href="#/sta">${navIcon("sta")}
    <span><strong>Staatsanwaltschaft</strong> · ${joinHtml([
      akten ? anzahl(akten, "Akte wartet", "Akten warten") + " auf Antwort" : null,
      anfragen ? anzahl(anfragen, "offene Anfrage", "offene Anfragen") : null].filter(Boolean))}</span>
    <span class="sta-slot-pfeil" aria-hidden="true">→</span></a>`;
}

function staVerfasser(x) {
  return x.von_sta ? html`<strong>${x.verfasser || "Staatsanwaltschaft"}</strong> <span class="badge sta">StA</span>`
    : html`<strong>${x.verfasser || personName(x.autor)}</strong>`;
}

function staVorschlagZahlen(v) {
  return joinHtml([v.haft ? html`Haft <strong>${fmt.haft(v.haft)}</strong>` : null,
    v.geldstrafe ? html`Geldstrafe <strong>${fmt.geld(v.geldstrafe)}</strong>` : null].filter(Boolean)) || html`<span class="muted">ohne Strafmaß</span>`;
}

function staVorschlagBadge(v) {
  const ton = { offen: "gold", angenommen: "ok", abgelehnt: "alert", zurueckgezogen: "geschlossen", ersetzt: "geschlossen" }[v.status] || "";
  return html`<span class="badge ${ton}">${STA_VORSCHLAG_STATUS[v.status] || v.status}</span>`;
}

// =============================================================
//  Reiter „Staatsanwaltschaft“ in der Akte
// =============================================================
function tabSta(a) {
  if (!staBereit()) return html`<div class="box info"><strong>Noch nicht eingerichtet.</strong> Für das Portal der Staatsanwaltschaft fehlt das Datenbank-Update 22.</div>`;
  const f = staFreigabe(a.id);
  const S = darf("sta_schreiben");
  if (!f) {
    const frueher = staNachrichten(a.id).length + staVorschlaege(a.id).length;
    return html`
      <div class="sta-leer">
        <div class="sta-leer-kopf">${navIcon("sta")}<div>
          <h3>Für die Staatsanwaltschaft nicht sichtbar</h3>
          <p class="muted small">Die StA hat ein eigenes Portal. Sie sieht dort nur Akten, die ihr ausdrücklich freigebt.</p></div></div>
        ${staSichtbarkeitsListe()}
        ${S ? html`<div class="actions-row"><button class="btn primary" data-action="sta-freigeben" data-id="${a.id}">Für die StA freigeben</button></div>` : ""}
        ${frueher ? html`<p class="small muted">Aus einer früheren Freigabe gibt es noch ${anzahl(frueher, "Eintrag", "Einträge")} (Nachrichten, Vorschläge). Sie werden wieder sichtbar, wenn ihr die Akte erneut freigebt.</p>` : ""}
      </div>`;
  }
  const bedarf = staBedarfAkte(a.id);
  return html`
    <div class="sta-kopf">
      <div class="grow">
        <div><span class="badge sichtbar">${icon("auge")}Für die StA freigegeben</span>
          <span class="muted small">seit ${fmt.datum(f.created_at)}${f.freigegeben_von ? ` · von ${personName(f.freigegeben_von)}` : ""}</span></div>
        <div class="small">Im Portal der StA als: <strong>${staAkteTitel(a)}</strong>
          ${S ? html` <button type="button" class="link-btn small" data-action="sta-titel" data-id="${a.id}">ändern</button>` : ""}</div>
      </div>
      <div class="actions-row">
        <button type="button" class="info-tipp" popovertarget="sta-sicht-${a.id}" aria-label="Was sieht die StA?" title="Was sieht die StA?">ⓘ</button>
        <div popover id="sta-sicht-${a.id}" class="info-popover">${staSichtbarkeitsListe()}</div>
        ${S ? html`<button class="btn small danger" data-action="sta-freigabe-ende" data-id="${a.id}">Freigabe beenden</button>` : ""}
      </div>
    </div>
    ${bedarf.length ? html`<div class="box ${bedarf.some((b) => b.rot) ? "warning" : "info"} sta-bedarf"><strong>Handlungsbedarf:</strong> ${joinHtml(bedarf.map((b) => b.text))}</div>` : ""}
    <div class="sta-raster">
      <section class="sta-block sta-block-chat">${staChatBlock(a, S)}</section>
      <div class="sta-spalte">
        <section class="sta-block">${staVerhandlungBlock(a, S)}</section>
        <section class="sta-block">${staUnterlagenBlock(a, S)}</section>
        ${staAnfragenBlock(a)}
      </div>
    </div>`;
}

function staSichtbarkeitsListe() {
  return html`<div class="sta-sicht">
    <div><strong>Die StA sieht:</strong> Aktenzeichen, Bezeichnung, Status, Mandant (Beschuldigte/r), Haft, Tatvorwürfe mit Strafrahmen,
      Ergebnis, zuständige/n Anwalt/Anwältin mit Telefon, Termine der Arten ${STA_TERMIN_ARTEN.join(", ")} –
      und was ihr hier schreibt, vorschlagt oder als Unterlage freigebt.</div>
    <div><strong>Nie:</strong> Verlauf, Sachverhalt, Beteiligte, Beweise (außer einzeln freigegeben), Aufgaben, Rechnungen,
      Kontaktdaten des Mandanten, Mandantengespräche, Fristen und Wiedervorlagen.</div></div>`;
}

// ---------- Nachrichten ----------
function staChatBlock(a, S) {
  const liste = staNachrichten(a.id);
  const textId = `sta-text-${a.id}`;
  const ungelesen = liste.filter((n) => n.von_sta && !n.gelesen_am).length;
  return html`
    <div class="sta-block-kopf"><h3>Nachrichten mit der StA</h3>
      ${ungelesen && S ? html`<button type="button" class="link-btn small" data-action="sta-erledigt" data-id="${a.id}" title="Gelesen, keine Antwort nötig">Als erledigt markieren</button>` : ""}</div>
    ${liste.length ? html`<ul class="sta-chat">${liste.map((n) => html`
      <li class="${n.von_sta ? "fremd" : "eigene"} ${n.von_sta && !n.gelesen_am ? "ungelesen" : ""}" data-live="sta_nachrichten:${n.id}">
        <div class="head">${staVerfasser(n)} · ${fmt.datumZeit(n.created_at)}
          ${n.von_sta && !n.gelesen_am ? html`<span class="badge alert">neu</span>` : ""}
          ${!n.von_sta ? html`<span class="sta-gelesen" title="${n.gelesen_am ? `von der StA gelesen ${fmt.datumZeit(n.gelesen_am)}` : "noch nicht gelesen"}">${n.gelesen_am ? "✓✓ gelesen" : "✓ zugestellt"}</span>` : ""}</div>
        <p>${multiline(n.text)}</p></li>`)}</ul>`
      : html`<p class="empty">Noch keine Nachrichten. Die StA wird benachrichtigt, wenn ihr schreibt.</p>`}
    ${S ? html`<form class="sta-chat-form" data-submit="sta-nachricht" data-id="${a.id}">
      <textarea id="${textId}" name="text" rows="3" maxlength="4000" required data-input="draft"
        placeholder="Nachricht an die Staatsanwaltschaft … (nur sachlich – die StA ist die Gegenseite)">${ui.drafts[textId] || ""}</textarea>
      <div class="actions-row"><span class="small muted">Die StA sieht deinen Namen.</span><span class="spacer"></span><button class="btn primary" type="submit">An die StA senden</button></div>
    </form>` : ""}`;
}

SUBMITS["sta-nachricht"] = async (form) => {
  const id = form.dataset.id;
  const text = form.elements.text.value.trim();
  if (!text) return;
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  const ok = await attempt(async () => {
    const { error } = await db.rpc("sta_nachricht_senden", { p_akte: id, p_text: text });
    if (error) throw error;
  }, "An die StA gesendet");
  button.disabled = false;
  if (ok) {
    delete ui.drafts[`sta-text-${id}`];
    form.elements.text.value = "";
    await neuLaden(["sta_nachrichten"]);
  }
};

// ---------- Verhandlungsstand ----------
function staVerhandlungBlock(a, S) {
  const liste = staVorschlaege(a.id);
  const offen = liste.find((x) => x.status === "offen");
  const einigung = [...liste].reverse().find((x) => x.status === "angenommen");
  const verlauf = liste.filter((x) => x !== offen).reverse();
  const rahmen = (a.vorwuerfe || []).length ? vorwurfStrafrahmen(a.vorwuerfe) : null;
  return html`
    <div class="sta-block-kopf"><h3>Verhandlungsstand</h3>
      ${S ? html`<button class="btn small" data-action="sta-vorschlag-neu" data-id="${a.id}">${offen && offen.von_sta ? "Gegenvorschlag" : "+ Vorschlag"}</button>` : ""}</div>
    ${einigung && !offen ? html`<div class="box ok"><strong>Einigung:</strong> ${staVorschlagZahlen(einigung)} – angenommen ${fmt.datum(einigung.beantwortet_am)}${einigung.beantwortet_name ? ` von ${einigung.beantwortet_name}` : ""}
      <div class="pre small">${einigung.text}</div></div>` : ""}
    ${offen ? html`<div class="sta-vorschlag offen ${offen.von_sta ? "von-sta" : ""}">
        <div class="head">${offen.von_sta ? "Vorschlag der StA" : "Unser Vorschlag"} · ${staVerfasser(offen)} · ${fmt.relativ(offen.created_at)} ${staVorschlagBadge(offen)}</div>
        <div class="sta-vorschlag-zahlen">${staVorschlagZahlen(offen)}</div>
        <div class="pre">${offen.text}</div>
        ${S ? html`<div class="actions-row">${offen.von_sta ? html`
            <button class="btn small primary" data-action="sta-vorschlag-antwort" data-id="${offen.id}" data-status="angenommen">Annehmen</button>
            <button class="btn small danger" data-action="sta-vorschlag-antwort" data-id="${offen.id}" data-status="abgelehnt">Ablehnen</button>
            <button class="btn small" data-action="sta-vorschlag-neu" data-id="${a.id}">Gegenvorschlag</button>` : html`
            <span class="small muted">wartet auf die StA</span><span class="spacer"></span>
            <button class="btn small ghost" data-action="sta-vorschlag-antwort" data-id="${offen.id}" data-status="zurueckgezogen">Zurückziehen</button>`}</div>` : ""}
      </div>` : !einigung ? html`<p class="empty">Noch kein Vorschlag. ${S ? "Hier könnt ihr der StA eine Einigung vorschlagen (z. B. Geständnis gegen ein bestimmtes Strafmaß)." : ""}</p>` : ""}
    ${rahmen && rahmen.haft ? html`<p class="small muted">Zum Vergleich – Spanne laut Tatvorwürfen: Haft ${spanneText(rahmen.haft, "haft")}${rahmen.geld ? `, Geldstrafe ${spanneText(rahmen.geld, "geld")}` : ""}.</p>` : ""}
    ${verlauf.length ? html`<details class="sta-verlauf"><summary class="small muted">Bisherige Vorschläge (${verlauf.length})</summary>
      <ul class="rows">${verlauf.map((v) => html`<li><div class="grow">
        <div class="title">${v.von_sta ? "StA" : "Kanzlei"}: ${staVorschlagZahlen(v)} ${staVorschlagBadge(v)}</div>
        <div class="pre small">${v.text}</div>
        <div class="meta">${v.verfasser || ""} · ${fmt.datumZeit(v.created_at)}${v.beantwortet_am ? ` · ${STA_VORSCHLAG_STATUS[v.status]} ${fmt.datumZeit(v.beantwortet_am)}${v.beantwortet_name ? ` von ${v.beantwortet_name}` : ""}` : ""}</div>
        ${v.antwort ? html`<div class="pre small"><strong>Antwort:</strong> ${v.antwort}</div>` : ""}</div></li>`)}</ul></details>` : ""}`;
}

// Überblick der Akte: der Verhandlungsstand mit der StA auf einen Blick – Annehmen, Ablehnen, Gegenvorschlag direkt
function staDealKarte(a) {
  if (!staBereit() || !darf("sta_lesen")) return "";
  const liste = staVorschlaege(a.id);
  const offen = liste.find((x) => x.status === "offen");
  const einigung = [...liste].reverse().find((x) => x.status === "angenommen");
  if (!offen && !einigung) return "";
  const S = darf("sta_schreiben");
  const zahlen = (v) => [Number(v.haft) ? fmt.haft(v.haft) : null, Number(v.geldstrafe) ? fmt.geld(v.geldstrafe) : null].filter(Boolean).join(" und ") || "ohne Strafmaß";
  if (!offen) {
    return html`<section class="deal-karte einigung">
      <div class="deal-text"><h2>Einigung mit der StA: ${zahlen(einigung)}</h2>
        <p>${einigung.text ? html`${einigung.text} ` : ""}Angenommen ${fmt.datum(einigung.beantwortet_am)}${einigung.beantwortet_name ? ` von ${einigung.beantwortet_name}` : ""}.</p></div>
      <a class="btn small" href="#/akten/${a.id}/sta">Zum Verlauf</a>
    </section>`;
  }
  const rahmen = (a.vorwuerfe || []).length ? vorwurfStrafrahmen(a.vorwuerfe) : null;
  const unter = rahmen && rahmen.haft && Number(offen.haft) && Number(offen.haft) < rahmen.haft.min;
  return html`<section class="deal-karte ${offen.von_sta ? "von-sta" : "eigener"}" data-live="sta_vorschlaege:${offen.id}">
    <div class="deal-text">
      <h2>${offen.von_sta ? "Die StA schlägt vor:" : "Unser Vorschlag an die StA:"} ${zahlen(offen)}</h2>
      <p>${offen.text ? html`${offen.text} ` : ""}${unter ? html`Liegt unter dem Mindestmaß von ${fmt.haft(rahmen.haft.min)}. ` : ""}<span class="deal-wer">${offen.verfasser || (offen.von_sta ? "Staatsanwaltschaft" : personName(offen.autor))}, ${fmt.relativ(offen.created_at)}</span></p>
    </div>
    <div class="deal-knoepfe">${S ? (offen.von_sta ? html`
        <button class="btn small danger" data-action="sta-vorschlag-antwort" data-id="${offen.id}" data-status="abgelehnt">Ablehnen</button>
        <button class="btn small" data-action="sta-vorschlag-neu" data-id="${a.id}">Gegenvorschlag</button>
        <button class="btn small primary" data-action="sta-vorschlag-antwort" data-id="${offen.id}" data-status="angenommen">Annehmen</button>` : html`
        <span class="small muted">wartet auf die StA</span>
        <button class="btn small ghost" data-action="sta-vorschlag-antwort" data-id="${offen.id}" data-status="zurueckgezogen">Zurückziehen</button>`) : ""}
      <a class="btn small ghost" href="#/akten/${a.id}/sta">Nachrichten</a>
    </div>
  </section>`;
}

// ---------- Unterlagen ----------
function staUnterlagenBlock(a, S) {
  const liste = staUnterlagen(a.id);
  const eigene = liste.filter((u) => !u.von_sta);
  const vonSta = liste.filter((u) => u.von_sta);
  return html`
    <div class="sta-block-kopf"><h3>Unterlagen</h3>
      ${S ? html`<button class="btn small" data-action="sta-unterlage-neu" data-id="${a.id}">+ Unterlage freigeben</button>` : ""}</div>
    ${eigene.length ? html`<ul class="rows sta-unterlagen">${eigene.map((u) => staUnterlageZeile(u, S))}</ul>`
      : html`<p class="empty">Noch nichts freigegeben. Einzelne Beweismittel, Schriftsätze oder Links lassen sich befristet freigeben – jedes Öffnen wird protokolliert.</p>`}
    ${vonSta.length ? html`<div class="group-title">Von der StA übermittelt</div>
      <ul class="rows sta-unterlagen">${vonSta.map((u) => {
        const url = safeUrl(u.link);
        return html`<li><div class="grow">
          <div class="title">${url ? html`<a href="${url}" target="_blank" rel="noopener noreferrer">${u.titel} ↗</a>` : u.titel}
            <span class="badge gold">${u.art}</span> ${u.beweis_id ? html`<span class="badge ok">bei den Beweisen</span>` : ""}</div>
          ${u.beschreibung ? html`<div class="pre small">${u.beschreibung}</div>` : ""}
          <div class="meta">${u.verfasser || "StA"} · ${fmt.datumZeit(u.created_at)}</div></div>
          ${!u.beweis_id && S && darf("akten_schreiben") ? html`<button class="btn small" data-action="sta-unterlage-uebernehmen" data-id="${u.id}">In Beweise übernehmen</button>` : ""}</li>`;
      })}</ul>` : ""}`;
}

function staUnterlageZeile(u, S) {
  const stand = staUnterlageStand(u);
  const abrufe = staAbrufe(u.id);
  const badge = {
    aktiv: u.gueltig_bis ? html`<span class="badge sichtbar" title="${fmt.datumZeit(u.gueltig_bis)}">sichtbar bis ${fmt.tag(u.gueltig_bis)}, ${fmt.zeit(u.gueltig_bis)}</span>` : html`<span class="badge sichtbar">sichtbar (unbefristet)</span>`,
    abgelaufen: html`<span class="badge geschlossen">abgelaufen ${fmt.datum(u.gueltig_bis)}</span>`,
    widerrufen: html`<span class="badge alert">zurückgezogen ${fmt.datum(u.widerrufen_am)}</span>`,
  }[stand];
  const url = safeUrl(u.link);
  return html`<li class="sta-unterlage ${stand}" data-live="sta_unterlagen:${u.id}"><div class="grow">
    <div class="title">${u.titel} <span class="badge gold">${u.art}</span> ${badge}</div>
    ${u.beschreibung ? html`<div class="pre small">${u.beschreibung}</div>` : ""}
    <div class="meta">${joinHtml([
      `freigegeben ${fmt.datumZeit(u.created_at)}${u.verfasser ? ` von ${u.verfasser}` : ""}`,
      url ? html`<a href="${url}" target="_blank" rel="noopener noreferrer">Link ↗</a>` : null,
      u.inhalt ? html`<button type="button" class="link-btn small" data-action="sta-unterlage-text" data-id="${u.id}">Text ansehen</button>` : null,
    ].filter(Boolean))}</div>
    <div class="meta sta-abrufe">${abrufe.length
      ? html`<details><summary>${icon("auge")} ${abrufe.length}× von der StA geöffnet, zuletzt ${fmt.relativ(abrufe[0].zeit)}${abrufe[0].verfasser ? ` (${abrufe[0].verfasser})` : ""}</summary>
          <ul>${abrufe.map((x) => html`<li>${fmt.datumZeit(x.zeit)} – ${x.verfasser || "StA"}</li>`)}</ul></details>`
      : html`<span class="muted">von der StA noch nicht geöffnet</span>`}</div>
    </div>
    ${S ? html`<div class="tools nowrap">
      ${stand === "aktiv" ? html`<button class="btn small" data-action="sta-unterlage-frist" data-id="${u.id}">Frist</button>
        <button class="btn small danger" data-action="sta-unterlage-aktion" data-aktion="widerrufen" data-id="${u.id}">Zurückziehen</button>` : ""}
      ${stand === "widerrufen" ? html`<button class="btn small" data-action="sta-unterlage-aktion" data-aktion="wiederherstellen" data-id="${u.id}">Wieder freigeben</button>` : ""}
      ${stand === "abgelaufen" ? html`<button class="btn small" data-action="sta-unterlage-frist" data-id="${u.id}">Verlängern</button>` : ""}
    </div>` : ""}</li>`;
}

// Für den Reiter „Beweise“: ist dieses Beweismittel gerade für die StA freigegeben?
function staBeweisFreigabe(b) {
  if (!staBereit()) return null;
  return staUnterlagen(b.akte_id).find((u) => !u.von_sta && u.beweis_id === b.id && staUnterlageStand(u) === "aktiv") || null;
}

// ---------- Anfragen der StA ----------
function staAnfragenBlock(a) {
  const liste = state.sta_anfragen.filter((x) => x.akte_id === a.id).sort((x, y) => new Date(y.created_at) - new Date(x.created_at));
  if (!liste.length) return "";
  const offen = liste.filter((x) => x.status === "offen" || x.status === "angenommen");
  const rest = liste.filter((x) => !offen.includes(x));
  return html`<section class="sta-block">
    <div class="sta-block-kopf"><h3>Anfragen der StA</h3></div>
    ${offen.length ? html`<ul class="rows">${offen.map((x) => staAnfrageZeile(x, { akte: false }))}</ul>` : html`<p class="empty">Keine offenen Anfragen.</p>`}
    ${rest.length ? html`<details class="sta-verlauf"><summary class="small muted">Erledigt (${rest.length})</summary><ul class="rows">${rest.map((x) => staAnfrageZeile(x, { akte: false }))}</ul></details>` : ""}
  </section>`;
}

function staAnfrageZeile(x, { akte = true } = {}) {
  const a = x.akte_id && byId("akten", x.akte_id);
  const S = darf("sta_schreiben");
  const ton = { offen: "alert", angenommen: "gold", erledigt: "ok", abgelehnt: "geschlossen" }[x.status] || "";
  return html`<li class="sta-anfrage ${x.status}" data-live="sta_anfragen:${x.id}"><div class="grow">
      <div class="title"><span class="badge ${x.art === "termin" ? "sichtbar" : "gold"}">${STA_ANFRAGE_ART[x.art] || x.art}</span>
        <strong>${x.verfasser || "StA"}</strong> <span class="badge ${ton}">${STA_ANFRAGE_STATUS[x.status] || x.status}</span></div>
      <div class="pre">${x.text}</div>
      <div class="meta">${joinHtml([
        fmt.relativ(x.created_at),
        x.wunsch_beginn ? html`Wunsch: <strong>${fmt.tag(x.wunsch_beginn)}, ${fmt.zeit(x.wunsch_beginn)}</strong>${x.wunsch_ort ? ` · ${x.wunsch_ort}` : ""}` : x.wunsch_ort ? `Ort: ${x.wunsch_ort}` : null,
        akte && a ? html`<a href="#/akten/${a.id}/sta">${a.number}</a>` : akte && !x.akte_id ? "ohne Akte" : null,
        x.bearbeiter ? html`${x.status === "angenommen" ? "übernommen" : x.status} von ${x.bearbeiter === state.me.id ? html`<strong>dir</strong>` : personName(x.bearbeiter)}` : null,
      ].filter(Boolean))}</div>
      ${x.termin_beginn ? html`<div class="small sta-termin-ok">📅 Termin bestätigt: <strong>${fmt.datumZeit(x.termin_beginn)}</strong>${x.termin_ort ? ` · ${x.termin_ort}` : ""}</div>` : ""}
      ${x.antwort ? html`<div class="pre small anliegen-antwort"><strong>Antwort:</strong> ${x.antwort}</div>` : ""}
    </div>
    ${S ? html`<div class="nowrap anliegen-tools">
      ${x.status === "offen" ? html`<button class="btn small" data-action="sta-anfrage-status" data-id="${x.id}" data-status="angenommen">Übernehmen</button>` : ""}
      ${x.art === "termin" && (x.status === "offen" || x.status === "angenommen") && darf("termine_schreiben") ? html`<button class="btn small primary" data-action="sta-anfrage-termin" data-id="${x.id}">Termin bestätigen</button>` : ""}
      ${x.status === "offen" || x.status === "angenommen" ? html`
        <button class="btn small" data-action="sta-anfrage-antworten" data-id="${x.id}" data-status="erledigt">Antworten & erledigen</button>
        <button class="btn small ghost" data-action="sta-anfrage-antworten" data-id="${x.id}" data-status="abgelehnt">Ablehnen</button>`
      : html`<button class="btn small ghost" data-action="sta-anfrage-status" data-id="${x.id}" data-status="offen">Wieder öffnen</button>`}
    </div>` : ""}
  </li>`;
}

// =============================================================
//  Seite StA-Portal (#/sta)
// =============================================================
ui.staZugaenge = null;
async function ladeStaZugaenge() {
  if (ui.staZugaengeLaedt || !staBereit()) return;
  ui.staZugaengeLaedt = true;
  const { data, error } = await db.rpc("sta_zugaenge");
  ui.staZugaengeLaedt = false;
  ui.staZugaenge = error ? [] : data || [];
  if (error && !isMissingSchema(error)) console.warn(error);
  scheduleRender();
}

VIEWS.sta = () => {
  if (!staBereit()) return html`<div class="page"><div class="page-head"><div><h1>Staatsanwaltschaft</h1></div></div>
    <div class="box info"><strong>Noch nicht eingerichtet.</strong> Für das Portal der Staatsanwaltschaft fehlt das Datenbank-Update 22 (supabase-update-22.sql).</div></div>`;
  if (ui.staZugaenge === null) ladeStaZugaenge();
  const bedarf = staAktenMitBedarf();
  const anfragen = staAnfragenOffen().sort((x, y) => (x.status === "offen" ? 0 : 1) - (y.status === "offen" ? 0 : 1) || new Date(y.created_at) - new Date(x.created_at));
  const erledigt = state.sta_anfragen.filter((x) => !anfragen.includes(x)).sort((x, y) => new Date(y.created_at) - new Date(x.created_at)).slice(0, 25);
  const freigaben = state.sta_akten.map((f) => ({ f, a: byId("akten", f.akte_id) })).filter((x) => x.a)
    .sort((x, y) => (x.a.status === "Geschlossen") - (y.a.status === "Geschlossen") || new Date(y.f.created_at) - new Date(x.f.created_at));
  const offeneVorschlaege = state.sta_vorschlaege.filter((v) => v.status === "offen");
  return html`
    <div class="page sta-seite">
      <div class="page-head"><div><h1>Staatsanwaltschaft</h1>
        <p class="muted">Portal der StA: was die StA sieht, was sie von euch will und wo eine Antwort fehlt.</p></div></div>
      <div class="kpi-reihe" role="list">
        <div role="listitem">${kpiKachel({ label: "Akten mit Handlungsbedarf", n: bedarf.length, ton: "danger", href: "#/sta", hinweis: "StA wartet auf Antwort", ruhigText: "Nichts offen" })}</div>
        <div role="listitem">${kpiKachel({ label: "Offene Anfragen", n: state.sta_anfragen.filter((x) => x.status === "offen").length, ton: "warning", href: "#/sta", hinweis: "Termin- und Kontaktanfragen", ruhigText: "Keine offenen Anfragen" })}</div>
        <div role="listitem">${kpiKachel({ label: "Offene Vorschläge", n: offeneVorschlaege.length, ton: "warning", href: "#/sta", hinweis: `${offeneVorschlaege.filter((v) => v.von_sta).length} von der StA`, ruhigText: "Keine laufenden Verhandlungen" })}</div>
        <div role="listitem">${kpiKachel({ label: "Für die StA freigegeben", n: freigaben.filter((x) => x.a.status !== "Geschlossen").length, ton: "info", href: "#/sta", hinweis: "laufende Akten", ruhigText: "Keine laufende Akte freigegeben" })}</div>
      </div>
      <div class="grid-2">
        <section class="card">
          <div class="card-head"><h2>Handlungsbedarf</h2><span class="muted small">${anzahl(bedarf.length, "Akte", "Akten")}</span></div>
          ${bedarf.length ? html`<ul class="rows">${bedarf.map((x) => html`<li><div class="grow">
              <div class="title">${x.akte ? html`<a href="#/akten/${x.id}/sta"><span class="mono">${x.akte.number}</span> · ${x.akte.title}</a>` : "Akte"}</div>
              <div class="meta">${joinHtml(x.bedarf.map((b) => (b.rot ? html`<strong class="danger-text">${b.text}</strong>` : b.text)))}</div></div>
              <a class="btn small" href="#/akten/${x.id}/sta">Öffnen</a></li>`)}</ul>`
            : html`<p class="empty">Alles beantwortet – die StA wartet auf nichts.</p>`}
        </section>
        <section class="card">
          <div class="card-head"><h2>Anfragen der StA</h2><span class="muted small">${anzahl(anfragen.length, "offene", "offene")}</span></div>
          ${anfragen.length ? html`<ul class="rows">${anfragen.map((x) => staAnfrageZeile(x))}</ul>` : html`<p class="empty">Keine offenen Anfragen.</p>`}
          ${erledigt.length ? html`<details class="sta-verlauf"><summary class="small muted">Erledigt (${erledigt.length})</summary><ul class="rows">${erledigt.map((x) => staAnfrageZeile(x))}</ul></details>` : ""}
        </section>
      </div>
      <section class="card">
        <div class="card-head"><h2>Für die StA freigegebene Akten</h2><span class="muted small">Freigeben: in der Akte → Reiter „Staatsanwaltschaft“</span></div>
        ${freigaben.length ? html`<div class="table-wrap"><table class="table">
          <thead><tr><th>Akte</th><th>Im Portal als</th><th>Status</th><th>Letzte Nachricht</th><th>Verhandlung</th><th>Unterlagen</th><th>Freigegeben</th></tr></thead>
          <tbody>${freigaben.map(({ f, a }) => {
            const n = staNachrichten(a.id);
            const letzte = n[n.length - 1];
            const v = staOffenerVorschlag(a.id);
            const u = staUnterlagen(a.id).filter((x) => !x.von_sta && staUnterlageStand(x) === "aktiv").length;
            const b = staBedarfAkte(a.id).filter((x) => x.rot);
            return html`<tr class="clickable" data-action="sta-akte-oeffnen" data-id="${a.id}">
              <td class="nowrap"><a href="#/akten/${a.id}/sta" class="mono">${a.number}</a>${b.length ? html` <span class="badge sta-bedarf" title="${b.map((x) => x.text).join(" · ")}">wartet</span>` : ""}</td>
              <td>${f.titel || a.title}</td>
              <td>${statusBadge(a.status)}</td>
              <td class="small">${letzte ? html`${letzte.von_sta ? html`<strong>StA</strong>` : "Kanzlei"} · ${fmt.relativ(letzte.created_at)}` : html`<span class="muted">–</span>`}</td>
              <td class="small">${v ? html`${v.von_sta ? "Vorschlag der StA" : "unser Vorschlag"} offen` : staVorschlaege(a.id).some((x) => x.status === "angenommen") ? html`<span class="badge ok">Einigung</span>` : html`<span class="muted">–</span>`}</td>
              <td class="small">${u ? `${u} sichtbar` : html`<span class="muted">–</span>`}</td>
              <td class="nowrap small">${fmt.datum(f.created_at)}</td></tr>`;
          })}</tbody></table></div>`
          : html`<p class="empty">Noch keine Akte freigegeben. Öffne eine Akte und wähle den Reiter „Staatsanwaltschaft“.</p>`}
      </section>
      ${staZugangHinweis()}
      <details class="card sta-erklaerung"><summary><strong>So funktioniert das Portal der Staatsanwaltschaft</strong></summary>
        <ul>
          <li>Die StA meldet sich auf derselben Website mit <strong>E-Mail und Passwort</strong> an (gemeinsamer Zugang für alle Staatsanwälte) und landet in ihrem eigenen Portal.
            Jede Person gibt dort ihren Namen an – er steht an ihren Nachrichten, Vorschlägen und Anfragen.</li>
          <li>Sie sieht <strong>nur Akten, die ihr freigebt</strong> (Akte → Reiter „Staatsanwaltschaft“), und darin nur Eckdaten, Tatvorwürfe, gemeinsame Termine,
            die Nachrichten mit euch, den Verhandlungsstand und einzeln freigegebene Unterlagen.</li>
          <li><strong>Unterlagen</strong> lassen sich befristen und jederzeit zurückziehen; jedes Öffnen wird mit Zeit und Namen protokolliert.</li>
          <li>Die StA kann <strong>Termine und Kontakt anfragen</strong>, Unterlagen übermitteln (z. B. die Ermittlungsakte) und <strong>Vorschläge</strong> machen oder beantworten.
            Ihr bekommt dafür Benachrichtigungen (Glocke) – an die/den Zuständige/n der Akte, sonst an alle mit dem Recht „Staatsanwaltschaft bearbeiten“.</li>
          <li>Wer was darf, steht unter Personal → Ränge & Berechtigungen → <strong>Staatsanwaltschaft</strong>. Den Zugang der StA verwaltet, wer „Personal bearbeiten“ darf – unter <a href="#/zugaenge/sta">Zugänge → Staatsanwaltschaft</a>.</li>
        </ul></details>
    </div>`;
};

// Kurzer Stand auf der StA-Seite – verwaltet wird der Zugang zentral unter Zugänge → Staatsanwaltschaft
function staZugangHinweis() {
  const liste = ui.staZugaenge;
  if (liste === null) return "";
  const z = liste[0];
  return html`<a class="box ${z ? (z.gesperrt ? "warning" : "info") : "warning"} zugaenge-hinweis" href="#/zugaenge/sta">
    <strong>Zugang der StA: ${z ? (z.gesperrt ? "gesperrt" : "aktiv") : "noch nicht eingerichtet"}</strong>
    <span>${z && z.zuletzt_aktiv ? `zuletzt angemeldet ${fmt.relativ(z.zuletzt_aktiv)} · ` : ""}verwalten unter Zugänge → Staatsanwaltschaft →</span></a>`;
}

function staZugangKarte() {
  const V = darf("personal_verwalten");
  const liste = ui.staZugaenge;
  return html`<section class="card">
    <div class="card-head"><h2>Zugang der Staatsanwaltschaft</h2>
      ${V && liste && !liste.length ? html`<button class="btn small primary" data-action="sta-zugang-neu">Zugang anlegen</button>` : ""}</div>
    ${liste === null ? html`<p class="muted">Wird geladen …</p>` : liste.length ? html`<ul class="rows">${liste.map((z) => html`<li><div class="grow">
        <div class="title">${z.name} ${z.gesperrt ? html`<span class="badge alert">gesperrt</span>` : html`<span class="badge ok">aktiv</span>`}</div>
        <div class="meta">${joinHtml([z.email ? html`Anmeldung: <strong class="mono">${z.email}</strong>` : null,
          z.zuletzt_aktiv ? `zuletzt angemeldet ${fmt.relativ(z.zuletzt_aktiv)}` : "noch nie angemeldet",
          `angelegt ${fmt.datum(z.created_at)}`].filter(Boolean))}</div></div>
        ${V ? html`<div class="nowrap tools">
          <button class="btn small" data-action="sta-zugang-aktion" data-aktion="passwort" data-id="${z.user_id}">Neues Passwort</button>
          <button class="btn small" data-action="sta-zugang-aktion" data-aktion="name" data-id="${z.user_id}">Name</button>
          ${z.gesperrt ? html`<button class="btn small" data-action="sta-zugang-aktion" data-aktion="entsperren" data-id="${z.user_id}">Entsperren</button>`
            : html`<button class="btn small danger" data-action="sta-zugang-aktion" data-aktion="sperren" data-id="${z.user_id}">Sperren</button>`}
          <button class="btn small ghost" data-action="sta-zugang-aktion" data-aktion="loeschen" data-id="${z.user_id}">Löschen</button></div>` : ""}</li>`)}</ul>
      ${V ? html`<p class="small muted">Alle Staatsanwälte nutzen diesen einen Zugang. Wechselt jemand die Behörde oder ist das Passwort zu weit herumgegangen: „Neues Passwort“ und es nur den Richtigen geben.
        Sperren wirkt sofort.</p>` : ""}`
    : html`<p class="empty">Noch kein Zugang eingerichtet.${V ? "" : " Anlegen kann ihn, wer „Personal bearbeiten“ darf."}</p>`}
  </section>`;
}

// =============================================================
//  Aktionen
// =============================================================
const staZufallsPasswort = () => {
  const zeichen = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const z = crypto.getRandomValues(new Uint32Array(14));
  return Array.from(z, (n) => zeichen[n % zeichen.length]).join("").replace(/(.{5})(.{4})(.{5})/, "$1-$2-$3");
};

async function staRpc(name, args, ok, tabellen) {
  const { data, error } = await db.rpc(name, args);
  if (error) throw error;
  if (ok) toast(ok);
  if (tabellen && tabellen.length) await neuLaden(tabellen);
  return data;
}

function staZugangsdatenZeigen(email, passwort) {
  const dlg = openDialog({
    title: "Zugangsdaten für die Staatsanwaltschaft",
    body: html`<p>Gib diese Daten an die Staatsanwaltschaft weiter. Das Passwort wird <strong>nur jetzt</strong> angezeigt.</p>
      <dl class="facts"><div><dt>Adresse</dt><dd class="mono">${location.origin + location.pathname}</dd></div>
        <div><dt>E-Mail</dt><dd class="mono">${email || "–"}</dd></div><div><dt>Passwort</dt><dd class="mono">${passwort}</dd></div></dl>
      <div class="actions-row"><span class="spacer"></span><button type="button" class="btn primary" data-kopieren>Kopieren</button></div>`,
  });
  dlg.querySelector("[data-kopieren]").addEventListener("click", () => copyText(
    `Portal der Staatsanwaltschaft – ${state.settings.kanzlei}\n${location.origin + location.pathname}\nE-Mail: ${email || ""}\nPasswort: ${passwort}`));
}

Object.assign(ACTIONS, {
  "sta-akte-oeffnen": (d) => go(`akten/${d.id}/sta`),
  "sta-freigeben": (d) => {
    const a = byId("akten", d.id);
    if (!a) return;
    openForm({
      title: "Akte für die Staatsanwaltschaft freigeben",
      intro: staSichtbarkeitsListe(),
      fields: [{ name: "titel", label: "Bezeichnung im Portal der StA", required: true, placeholder: a.title,
        help: "So heißt die Akte bei der StA – ohne interne Zusätze." }],
      values: { titel: a.title },
      submitLabel: "Freigeben",
      onSubmit: (v) => staRpc("sta_akte_freigeben", { p_akte: a.id, p_freigeben: true, p_titel: v.titel }, `${a.number} ist für die StA freigegeben – sie wird benachrichtigt`, ["sta_akten"]),
    });
  },
  "sta-titel": (d) => {
    const a = byId("akten", d.id);
    if (!a) return;
    openForm({
      title: "Bezeichnung im Portal der StA",
      fields: [{ name: "titel", label: "Bezeichnung", required: true }],
      values: { titel: staAkteTitel(a) },
      onSubmit: (v) => staRpc("sta_akte_freigeben", { p_akte: a.id, p_freigeben: true, p_titel: v.titel }, "Gespeichert", ["sta_akten"]),
    });
  },
  "sta-freigabe-ende": async (d) => {
    const a = byId("akten", d.id);
    if (!a || !confirm(`Freigabe von ${a.number} für die Staatsanwaltschaft beenden?\n\nDie StA sieht die Akte, die Nachrichten und Unterlagen dann nicht mehr (sie wird benachrichtigt). Was sie schon geöffnet hat, kann sie sich aber notiert haben.`)) return;
    await attempt(() => staRpc("sta_akte_freigeben", { p_akte: a.id, p_freigeben: false }, "Freigabe beendet", ["sta_akten"]));
  },
  "sta-erledigt": (d) => attempt(() => staRpc("sta_gelesen", { p_akte: d.id }, "Als erledigt markiert", ["sta_nachrichten"])),

  "sta-unterlage-neu": (d) => {
    const a = byId("akten", d.id || d.akte);
    if (!a) return;
    if (!staFreigabe(a.id)) { toast("Die Akte ist noch nicht für die StA freigegeben (Reiter „Staatsanwaltschaft“).", "error"); return; }
    const beweise = kinder("beweise", a.id).sort((x, y) => new Date(y.created_at) - new Date(x.created_at));
    const vorgabe = d.beweis ? beweise.find((b) => b.id === d.beweis) : null;
    const bis = new Date(Date.now() + 7 * 86400000);
    openForm({
      title: "Unterlage für die StA freigeben",
      intro: html`Die StA sieht Bezeichnung und Beschreibung sofort, <strong>Link und Text erst beim Öffnen</strong> – jedes Öffnen wird mit Zeit und Namen protokolliert.
        Ihr könnt die Unterlage jederzeit zurückziehen (was einmal geöffnet wurde, kann sich die StA aber notiert haben).`,
      fields: [
        ...(beweise.length ? [{ name: "beweis", label: "Aus den Beweismitteln übernehmen (optional)", type: "select", emptyLabel: "— nein, eigene Unterlage —",
          options: beweise.map((b) => ({ value: b.id, label: `${b.art} · ${truncate(b.titel, 60)}` })) }] : []),
        { name: "titel", label: "Bezeichnung", required: true, half: true, placeholder: "z. B. Dashcam Kreuzung Vinewood" },
        { name: "art", label: "Art", type: "select", options: [...OPTIONEN.beweisArt.filter((x) => x !== "Sonstiges"), "Schriftsatz", "Sonstiges"], required: true, half: true },
        { name: "link", label: "Link (optional)", type: "url", placeholder: "https://…" },
        { name: "inhalt", label: "Text (optional) – z. B. ein Schriftsatz", type: "textarea", rows: 5, placeholder: "Wird bei der Freigabe kopiert – spätere Änderungen in der Akte sieht die StA nicht." },
        { name: "beschreibung", label: "Beschreibung für die StA (optional, sofort sichtbar)", type: "textarea", rows: 2 },
        { name: "bis", label: "Sichtbar bis (leer = unbefristet)", type: "datetime" },
      ],
      values: vorgabe ? { beweis: vorgabe.id, titel: vorgabe.titel, art: OPTIONEN.beweisArt.includes(vorgabe.art) ? vorgabe.art : "Dokument", link: vorgabe.link || "", bis: bis.toISOString() }
        : { art: "Dokument", bis: bis.toISOString() },
      onChange: (name, form) => {
        if (name !== "beweis") return;
        const b = beweise.find((x) => x.id === form.elements.beweis.value);
        if (!b) return;
        form.elements.titel.value = b.titel || "";
        form.elements.link.value = b.link || "";
        if (OPTIONEN.beweisArt.includes(b.art)) form.elements.art.value = b.art;
      },
      submitLabel: "Freigeben",
      onSubmit: (v) => staRpc("sta_unterlage_freigeben", {
        p_akte: a.id, p_titel: v.titel, p_art: v.art, p_link: v.link, p_inhalt: v.inhalt, p_beschreibung: v.beschreibung,
        p_bis: v.bis, p_beweis: v.beweis || null,
      }, "Unterlage freigegeben – die StA wird benachrichtigt", ["sta_unterlagen"]),
    });
  },
  "sta-unterlage-text": (d) => {
    const u = byId("sta_unterlagen", d.id);
    if (!u) return;
    openDialog({ title: u.titel, wide: true, body: html`<p class="small muted">So sieht die StA den Text (Stand der Freigabe ${fmt.datumZeit(u.created_at)}).</p><div class="pre sta-text">${u.inhalt}</div>` });
  },
  "sta-unterlage-frist": (d) => {
    const u = byId("sta_unterlagen", d.id);
    if (!u) return;
    openForm({
      title: `Frist: ${u.titel}`,
      fields: [{ name: "bis", label: "Sichtbar bis (leer = unbefristet)", type: "datetime" }],
      values: { bis: u.gueltig_bis && new Date(u.gueltig_bis) > new Date() ? u.gueltig_bis : new Date(Date.now() + 7 * 86400000).toISOString() },
      onSubmit: (v) => staRpc("sta_unterlage_aendern", { p_id: u.id, p_aktion: "befristen", p_bis: v.bis }, v.bis ? `Sichtbar bis ${fmt.datumZeit(v.bis)}` : "Jetzt unbefristet sichtbar", ["sta_unterlagen"]),
    });
  },
  "sta-unterlage-aktion": async (d) => {
    const u = byId("sta_unterlagen", d.id);
    if (!u) return;
    if (d.aktion === "widerrufen" && !confirm(`„${u.titel}“ für die StA zurückziehen? Sie kann die Unterlage danach nicht mehr öffnen.`)) return;
    await attempt(() => staRpc("sta_unterlage_aendern", { p_id: u.id, p_aktion: d.aktion },
      d.aktion === "widerrufen" ? "Zurückgezogen" : "Wieder freigegeben", ["sta_unterlagen"]));
  },
  "sta-unterlage-uebernehmen": async (d) => {
    const u = byId("sta_unterlagen", d.id);
    if (!u || !darf("akten_schreiben")) return;
    await attempt(async () => {
      const b = await insertRow("beweise", { akte_id: u.akte_id, art: OPTIONEN.beweisArt.includes(u.art) ? u.art : "Dokument",
        titel: u.titel, link: u.link || null, beschreibung: [u.beschreibung, `Von der StA übermittelt (${u.verfasser || "StA"}, ${fmt.datum(u.created_at)})`].filter(Boolean).join("\n\n") });
      await staRpc("sta_unterlage_aendern", { p_id: u.id, p_aktion: "uebernommen", p_beweis: b.id }, "In die Beweise übernommen", ["sta_unterlagen"]);
    });
  },

  "sta-vorschlag-neu": (d) => {
    const a = byId("akten", d.id);
    if (!a) return;
    const offen = staOffenerVorschlag(a.id);
    openForm({
      title: offen && offen.von_sta ? "Gegenvorschlag an die StA" : "Vorschlag an die StA",
      intro: html`${offen ? html`Ersetzt den offenen Vorschlag (${offen.von_sta ? "der StA" : "von euch"}: ${staVorschlagZahlen(offen)}). ` : ""}Die StA wird benachrichtigt und kann annehmen, ablehnen oder einen Gegenvorschlag machen.
        <strong>Vorher mit dem Mandanten absprechen.</strong>`,
      fields: [
        { name: "haft", label: `Haft (${state.settings.haft_einheit || "HE"}, optional)`, type: "number", half: true },
        { name: "geldstrafe", label: "Geldstrafe (optional)", type: "money", half: true },
        { name: "text", label: "Bedingungen und Begründung", type: "textarea", rows: 5, required: true,
          placeholder: "z. B. Geständnis zu § … gegen Einstellung der übrigen Vorwürfe; Wiedergutmachung …" },
      ],
      submitLabel: "Vorschlag senden",
      onSubmit: (v) => staRpc("sta_vorschlag_senden", { p_akte: a.id, p_haft: v.haft, p_geldstrafe: v.geldstrafe, p_text: v.text }, "Vorschlag gesendet", ["sta_vorschlaege"]),
    });
  },
  "sta-vorschlag-antwort": (d) => {
    const v = byId("sta_vorschlaege", d.id);
    if (!v) return;
    const titel = { angenommen: "Vorschlag der StA annehmen", abgelehnt: "Vorschlag der StA ablehnen", zurueckgezogen: "Eigenen Vorschlag zurückziehen" }[d.status];
    openForm({
      title: titel,
      intro: html`${staVorschlagZahlen(v)} – „${truncate(v.text, 200)}“${d.status === "angenommen" ? html`<br><strong>Mit dem Mandanten abgesprochen?</strong> Die Annahme ist für beide Seiten sichtbar.` : ""}`,
      fields: [{ name: "antwort", label: "Nachricht an die StA (optional)", type: "textarea", rows: 3 }],
      submitLabel: { angenommen: "Annehmen", abgelehnt: "Ablehnen", zurueckgezogen: "Zurückziehen" }[d.status],
      onSubmit: (x) => staRpc("sta_vorschlag_beantworten", { p_id: v.id, p_status: d.status, p_antwort: x.antwort },
        { angenommen: "Angenommen – die StA wird benachrichtigt", abgelehnt: "Abgelehnt", zurueckgezogen: "Zurückgezogen" }[d.status], ["sta_vorschlaege"]),
    });
  },

  "sta-anfrage-status": (d) => attempt(() => staRpc("sta_anfrage_bearbeiten", { p_id: d.id, p_status: d.status },
    d.status === "angenommen" ? "Übernommen – die StA weiß Bescheid" : "Wieder offen", ["sta_anfragen"])),
  "sta-anfrage-antworten": (d) => {
    const x = byId("sta_anfragen", d.id);
    if (!x) return;
    const ablehnen = d.status === "abgelehnt";
    openForm({
      title: ablehnen ? "Anfrage ablehnen" : "Antworten und erledigen",
      intro: html`<strong>${STA_ANFRAGE_ART[x.art]}</strong> von ${x.verfasser || "der StA"}: „${truncate(x.text, 200)}“`,
      fields: [{ name: "antwort", label: "Antwort an die StA", type: "textarea", rows: 4, required: !ablehnen, placeholder: "Erscheint im Portal der StA, sie wird benachrichtigt." }],
      submitLabel: ablehnen ? "Ablehnen" : "Senden & erledigen",
      onSubmit: (v) => staRpc("sta_anfrage_bearbeiten", { p_id: x.id, p_status: d.status, p_antwort: v.antwort }, ablehnen ? "Abgelehnt" : "Erledigt – die StA wird benachrichtigt", ["sta_anfragen"]),
    });
  },
  "sta-anfrage-termin": (d) => {
    const x = byId("sta_anfragen", d.id);
    if (!x) return;
    openForm({
      title: "Termin mit der StA bestätigen",
      intro: html`${x.verfasser || "Die StA"}: „${truncate(x.text, 200)}“<br>Der Termin wird als „Termin mit StA“ ${x.akte_id ? "in der Akte und " : ""}im Kalender angelegt. Der Mandant sieht ihn nicht.`,
      fields: [
        { name: "beginn", label: "Wann?", type: "datetime", required: true, half: true },
        { name: "ort", label: "Wo?", half: true, placeholder: "z. B. Kanzlei, Mission Row PD" },
        { name: "antwort", label: "Nachricht an die StA (optional)", type: "textarea", rows: 2 },
      ],
      values: { beginn: x.termin_beginn || x.wunsch_beginn || null, ort: x.termin_ort || x.wunsch_ort || "" },
      submitLabel: "Termin bestätigen",
      onSubmit: (v) => staRpc("sta_anfrage_bearbeiten", { p_id: x.id, p_status: "erledigt", p_antwort: v.antwort, p_termin: v.beginn, p_ort: v.ort },
        "Termin bestätigt – die StA wird benachrichtigt", ["sta_anfragen", "termine"]),
    });
  },

  "sta-zugang-neu": () => {
    const passwort = staZufallsPasswort();
    openForm({
      title: "Zugang für die Staatsanwaltschaft anlegen",
      intro: html`Ein <strong>gemeinsamer Zugang</strong> für alle Staatsanwälte. Die E-Mail-Adresse ist nur der Anmeldename – sie muss nicht existieren.
        Wer sich anmeldet, landet direkt im Portal der StA und sieht nur die Akten, die ihr freigebt.`,
      fields: [
        { name: "name", label: "Name der Behörde", required: true, placeholder: "Staatsanwaltschaft Los Santos" },
        { name: "email", label: "E-Mail (Anmeldename)", type: "email", required: true, half: true, placeholder: "staatsanwaltschaft@wiwang.de" },
        { name: "passwort", label: "Passwort (mind. 8 Zeichen)", required: true, half: true },
      ],
      values: { name: "Staatsanwaltschaft Los Santos", email: "staatsanwaltschaft@wiwang.de", passwort },
      submitLabel: "Zugang anlegen",
      onSubmit: async (v) => {
        await staRpc("sta_zugang_anlegen", { p_email: v.email, p_passwort: v.passwort, p_name: v.name }, "Zugang angelegt");
        ui.staZugaenge = null;
        scheduleRender();
        setTimeout(() => staZugangsdatenZeigen(v.email.trim().toLowerCase(), v.passwort), 0);
      },
    });
  },
  "sta-zugang-aktion": async (d) => {
    const z = (ui.staZugaenge || []).find((x) => x.user_id === d.id);
    if (!z) return;
    const fertig = async (ok) => { toast(ok); ui.staZugaenge = null; scheduleRender(); };
    if (d.aktion === "passwort") {
      const passwort = staZufallsPasswort();
      openForm({
        title: "Neues Passwort für die StA",
        intro: "Das alte Passwort gilt danach nicht mehr – wer schon angemeldet ist, bleibt es bis zur nächsten Anmeldung. Zum sofortigen Aussperren: „Sperren“.",
        fields: [{ name: "passwort", label: "Neues Passwort (mind. 8 Zeichen)", required: true }],
        values: { passwort },
        submitLabel: "Passwort setzen",
        onSubmit: async (v) => {
          await staRpc("sta_zugang_aendern", { p_user: z.user_id, p_aktion: "passwort", p_wert: v.passwort });
          await fertig("Passwort geändert");
          setTimeout(() => staZugangsdatenZeigen(z.email, v.passwort), 0);
        },
      });
      return;
    }
    if (d.aktion === "name") {
      openForm({
        title: "Name der Behörde",
        fields: [{ name: "name", label: "Name", required: true }],
        values: { name: z.name },
        onSubmit: async (v) => { await staRpc("sta_zugang_aendern", { p_user: z.user_id, p_aktion: "name", p_wert: v.name }); await fertig("Gespeichert"); },
      });
      return;
    }
    const fragen = {
      sperren: "Zugang der StA sperren? Niemand von der StA kommt dann noch ins Portal (wirkt sofort).",
      entsperren: "Zugang der StA wieder freischalten?",
      loeschen: "Zugang der StA endgültig löschen? Nachrichten, Vorschläge und Anfragen bleiben in den Akten erhalten.",
    };
    if (!fragen[d.aktion] || !confirm(fragen[d.aktion])) return;
    await attempt(async () => {
      await staRpc("sta_zugang_aendern", { p_user: z.user_id, p_aktion: d.aktion });
      await fertig({ sperren: "Gesperrt", entsperren: "Entsperrt", loeschen: "Gelöscht" }[d.aktion]);
    });
  },
});
