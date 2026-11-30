// =============================================================
//  Wiwang Law – Portal der Staatsanwaltschaft (Update 22)
//
//  Meldet sich der gemeinsame Zugang der StA an (E-Mail + Passwort),
//  sieht er statt des Aktensystems nur dieses Portal. Alle Daten kommen
//  aus EINER Datenbank-Funktion (sta_daten): nur Akten, die die Kanzlei
//  freigegeben hat, und darin nur Eckdaten, Tatvorwürfe, gemeinsame
//  Termine, die Nachrichten, den Verhandlungsstand und einzeln
//  freigegebene Unterlagen (Inhalt erst beim Öffnen – protokolliert).
//
//  Geteilter Zugang: Jede Person gibt ihren Namen an (bleibt im Browser
//  gespeichert); er steht an Nachrichten, Vorschlägen und Anfragen.
//
//  Adressen: #/ Übersicht · #/akten · #/akte/<id>[/nachrichten|/verhandlung|
//            /unterlagen|/termine] · #/termine · #/anfragen
//  Aktionen heißen „stap-…“ (die Kanzlei-Seite nutzt „sta-…“ mit Rechten).
//  Nigel: abgespecktes iFruit-Handy (js/assistent.js, kiStaModus) – nur Fragen
//  zu den freigegebenen Akten, über die kostenlose Gemini-API (Update 23).
// =============================================================

const sta = {
  aktiv: false,
  daten: null,
  gesehen: null,      // vorheriger Besuch (für „neu“)
  hinweise: [],       // Benachrichtigungen des StA-Zugangs
  kanal: null,
  timer: null,
  entwurf: {},        // Nachrichten-Entwürfe je Akte
  filter: "bedarf",   // Aktenliste: bedarf | laufend | alle
  q: "",
  gelesenGemeldet: new Set(),
  renderOffen: false,
};

const STAP_NAV = [
  { page: "", label: "Übersicht", icon: "uebersicht" },
  { page: "akten", label: "Akten", icon: "akten" },
  { page: "termine", label: "Termine", icon: "kalender" },
  { page: "anfragen", label: "Anfragen", icon: "hilfe" },
];
const STAP_ANFRAGE = {
  termin: { kurz: "Terminanfrage", titel: "📅 Termin anfragen" },
  kontakt: { kurz: "Kontaktanfrage", titel: "✉️ Kontakt / Anfrage an die Kanzlei" },
};
const STAP_STATUS = { offen: "eingegangen", angenommen: "in Bearbeitung", erledigt: "erledigt", abgelehnt: "abgelehnt" };
const STAP_VORSCHLAG = { offen: "offen", angenommen: "angenommen", abgelehnt: "abgelehnt", zurueckgezogen: "zurückgezogen", ersetzt: "ersetzt" };

// ---------- Wer schreibt? (geteilter Zugang) ----------
const STAP_NAME_KEY = "wiwang-sta-name";
let stapNameSpeicher = "";
function stapName() {
  try { return localStorage.getItem(STAP_NAME_KEY) || stapNameSpeicher; } catch { return stapNameSpeicher; }
}
function stapNameSetzen(name) {
  stapNameSpeicher = name;
  try { localStorage.setItem(STAP_NAME_KEY, name); } catch {}
}
function stapNameKnopf() {
  const el = $("sta-name");
  if (!el) return;
  const n = stapName();
  el.textContent = n || "Name angeben";
  el.title = n ? `Sie schreiben als „${n}“ – ändern` : "Bitte geben Sie Ihren Namen an";
  el.classList.toggle("gold", !n);
}
// Name abfragen; danach (falls angegeben) weiter()
function stapNameFragen(weiter) {
  openForm({
    title: "Wer arbeitet gerade im Portal?",
    intro: html`Alle Staatsanwältinnen und Staatsanwälte nutzen denselben Zugang. Damit die Kanzlei weiß, mit wem sie es zu tun hat,
      steht Ihr Name an jeder Nachricht, jedem Vorschlag und jeder Anfrage. Er wird nur in diesem Browser gespeichert.`,
    fields: [{ name: "name", label: "Ihr Name", required: true, placeholder: "z. B. StA Müller" }],
    values: { name: stapName() },
    submitLabel: "Speichern",
    onSubmit: (v) => {
      const n = (v.name || "").replace(/\s+/g, " ").trim().slice(0, 60);
      if (n.length < 2) throw new Error("Bitte einen Namen mit mindestens 2 Zeichen angeben");
      stapNameSetzen(n);
      stapNameKnopf();
      stapRender();
      if (weiter) setTimeout(weiter, 0);
    },
  });
}
const stapMitName = (weiter) => (stapName() ? weiter() : stapNameFragen(weiter));

// ---------- Start / Laden ----------
async function staPortalStarten(konto) {
  sta.aktiv = true;
  showScreen("loading");
  if (konto && konto.sta && konto.sta.aktiv === false) {
    $("loading-text").textContent = "Dieser Zugang der Staatsanwaltschaft ist gesperrt. Bitte wenden Sie sich an die Kanzlei.";
    setTimeout(() => db.auth.signOut(), 5000);
    return;
  }
  $("loading-text").textContent = "Portal der Staatsanwaltschaft wird geladen …";
  try {
    const { data: vorher, error } = await db.rpc("sta_besuch");
    if (error) throw error;
    sta.gesehen = vorher;
    await stapLaden();
  } catch (e) {
    console.error(e);
    if (isMissingSchema(e)) { showScreen("update"); return; }
    $("loading-text").textContent = "Das Portal der Staatsanwaltschaft konnte nicht geladen werden: " + errorText(e);
    return;
  }
  stapLive();
  showScreen("portal", "sta");
  stapNameKnopf();
  stapRender();
  if (!stapName()) setTimeout(() => stapNameFragen(), 400);
}

async function stapLaden() {
  const [{ data, error }, hinweise] = await Promise.all([
    db.rpc("sta_daten"),
    db.from("benachrichtigungen").select("*").order("zeit", { ascending: false }).limit(60),
  ]);
  if (error) throw error;
  sta.daten = data;
  sta.hinweise = hinweise.error ? [] : hinweise.data;
  const k = data.kanzlei || {};
  state.settings = { ...DEFAULT_SETTINGS };
  for (const [key, val] of Object.entries(k)) if (val !== null && val !== undefined && val !== "") state.settings[key] = val;
}

// Neu laden, ohne beim Tippen zu stören (Eingabefeld bleibt, gezeichnet wird beim Verlassen)
async function stapNeuLaden() {
  try { await stapLaden(); } catch (e) { console.warn(e); return; }
  const fokus = document.activeElement;
  if (fokus && $("portal").contains(fokus) && fokus.matches("input, textarea, select")) { sta.renderOffen = true; stapNavRender(); return; }
  stapRender();
}
$("portal").addEventListener("focusout", () => {
  if (!sta.aktiv || !sta.renderOffen) return;
  setTimeout(() => {
    const f = document.activeElement;
    if (f && $("portal").contains(f) && f.matches("input, textarea, select")) return;
    sta.renderOffen = false;
    stapRender();
  }, 150);
});

function stapLive() {
  staStoppen(true);
  sta.kanal = db.channel("wiwang-sta")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "benachrichtigungen" }, (p) => {
      if (!p.new || p.new.user_id !== state.me.id) return;
      toast(truncate(p.new.text, 160));
      stapNeuLaden();
    })
    .subscribe();
  // Manches kommt ohne Benachrichtigung (gelesen, zurückgezogen, Frist) – jede Minute nachsehen
  sta.timer = setInterval(() => {
    if (sta.aktiv && document.visibilityState === "visible" && !document.querySelector("dialog[open]")) stapNeuLaden();
  }, 60000);
}

function staStoppen(nurKanal) {
  if (sta.kanal && db) db.removeChannel(sta.kanal);
  sta.kanal = null;
  clearInterval(sta.timer);
  sta.timer = null;
  if (nurKanal) return;
  sta.aktiv = false;
  sta.daten = null;
  sta.gelesenGemeldet.clear();
  if (typeof kiAktualisieren === "function") kiAktualisieren(); // Nigel-Handy ausblenden
}

document.addEventListener("visibilitychange", () => {
  if (sta.aktiv && sta.daten && document.visibilityState === "visible") stapNeuLaden();
});
window.addEventListener("hashchange", () => {
  if (!sta.aktiv || !sta.daten) return;
  sta.renderOffen = false;
  stapRender();
  window.scrollTo(0, 0);
});

// ---------- Hilfen ----------
function stapRoute() {
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
  return { page: parts[0] || "", id: parts[1] || null, sub: parts[2] || "" };
}
const stapAkten = () => (sta.daten && sta.daten.akten) || [];
const stapAkte = (id) => stapAkten().find((a) => a.id === id);
const stapAnfragen = () => (sta.daten && sta.daten.anfragen) || [];
const stapNeu = (zeit) => !!(sta.gesehen && zeit && new Date(zeit) > new Date(sta.gesehen));
const stapUnterlagenKanzlei = (a) => (a.unterlagen || []).filter((u) => !u.von_sta);
const stapOffenerVorschlag = (a) => (a.vorschlaege || []).find((v) => v.status === "offen");

function stapTermine(a, { kommend = true } = {}) {
  const jetzt = startOfDay();
  return (a.termine || []).filter((t) => (kommend ? !t.erledigt && new Date(t.beginn) >= jetzt : t.erledigt || new Date(t.beginn) < jetzt));
}
function stapAlleTermine() {
  return stapAkten().flatMap((a) => stapTermine(a).map((t) => ({ ...t, akte: a }))).sort((x, y) => new Date(x.beginn) - new Date(y.beginn));
}

// Was wartet in einer Akte auf die StA? (rot = Handlungsbedarf, sonst Hinweis)
function stapBedarf(a) {
  const out = [];
  const neu = (a.nachrichten || []).filter((n) => !n.von_sta && !n.gelesen_am).length;
  if (neu) out.push({ text: `${anzahl(neu, "neue Nachricht", "neue Nachrichten")} der Kanzlei`, href: `#/akte/${a.id}/nachrichten`, rot: true });
  const v = stapOffenerVorschlag(a);
  if (v && !v.von_sta) out.push({ text: "Vorschlag der Verteidigung wartet auf Ihre Antwort", href: `#/akte/${a.id}/verhandlung`, rot: true });
  const ungeoeffnet = stapUnterlagenKanzlei(a).filter((u) => !u.abgerufen);
  if (ungeoeffnet.length) {
    const bald = ungeoeffnet.some((u) => u.gueltig_bis && new Date(u.gueltig_bis) - Date.now() < 86400000);
    out.push({ text: `${anzahl(ungeoeffnet.length, "neue Unterlage", "neue Unterlagen")}${bald ? " – bald nicht mehr verfügbar" : ""}`, href: `#/akte/${a.id}/unterlagen`, rot: true });
  }
  if (v && v.von_sta) out.push({ text: "Ihr Vorschlag wartet auf die Verteidigung", href: `#/akte/${a.id}/verhandlung` });
  const bald = stapTermine(a).find((t) => sameDay(t.beginn, new Date()) || sameDay(t.beginn, addDays(new Date(), 1)));
  if (bald) out.push({ text: `${fmt.tag(bald.beginn)}, ${fmt.zeit(bald.beginn)}: ${bald.titel}`, href: `#/akte/${a.id}/termine` });
  return out;
}
const stapHatBedarf = (a) => stapBedarf(a).some((b) => b.rot);

function stapVerfasser(x) {
  return x.von_sta ? html`<strong>${x.verfasser || "Staatsanwaltschaft"}</strong>` : html`<strong>${x.verfasser || "Kanzlei"}</strong> <span class="badge gold">Verteidigung</span>`;
}
function stapZahlen(v) {
  return joinHtml([v.haft ? html`Haft <strong>${fmt.haft(v.haft)}</strong>` : null,
    v.geldstrafe ? html`Geldstrafe <strong>${fmt.geld(v.geldstrafe)}</strong>` : null].filter(Boolean)) || html`<span class="muted">ohne Strafmaß</span>`;
}
function stapVorschlagBadge(v) {
  const ton = { offen: "gold", angenommen: "ok", abgelehnt: "alert", zurueckgezogen: "geschlossen", ersetzt: "geschlossen" }[v.status] || "";
  return html`<span class="badge ${ton}">${STAP_VORSCHLAG[v.status] || v.status}</span>`;
}

// ---------- Zeichnen ----------
function stapRender() {
  if (!sta.aktiv || !sta.daten) return;
  const route = stapRoute();
  stapNavRender();
  const views = { "": stapUebersicht, akten: stapAktenSeite, akte: stapAkteDetail, termine: stapTermineSeite, anfragen: stapAnfragenSeite };
  const view = views[route.page] || stapUebersicht;
  const main = $("portal");
  const fokus = document.activeElement && main.contains(document.activeElement) ? document.activeElement.id : null;
  try {
    main.innerHTML = String(view(route));
  } catch (e) {
    console.error(e);
    main.innerHTML = String(html`<div class="page"><div class="card empty-state"><h2>Hier ist etwas schiefgelaufen</h2><p>${e.message}</p><a class="btn" href="#/">Zur Übersicht</a></div></div>`);
  }
  if (fokus && document.getElementById(fokus)) document.getElementById(fokus).focus({ preventScroll: true });
  const chatEnde = main.querySelector(".sta-chat-ende");
  if (chatEnde && !fokus) requestAnimationFrame(() => chatEnde.scrollIntoView({ block: "end" }));
  document.title = `Portal der Staatsanwaltschaft – ${state.settings.kanzlei || "Wiwang Law"}`;
  // Nachrichten der Kanzlei gelten als gelesen, sobald der Reiter offen ist
  if (route.page === "akte" && route.sub === "nachrichten") stapGelesenMelden(stapAkte(route.id));
  // Nigel (abgespecktes iFruit-Handy)
  if (typeof kiAktualisieren === "function") kiAktualisieren();
}

async function stapGelesenMelden(a) {
  if (!a || sta.gelesenGemeldet.has(a.id)) return;
  const ungelesen = (a.nachrichten || []).filter((n) => !n.von_sta && !n.gelesen_am);
  if (!ungelesen.length) return;
  sta.gelesenGemeldet.add(a.id);
  const { error } = await db.rpc("sta_gelesen", { p_akte: a.id });
  sta.gelesenGemeldet.delete(a.id);
  if (error) { console.warn(error); return; }
  const jetzt = new Date().toISOString();
  ungelesen.forEach((n) => (n.gelesen_am = jetzt));
  stapNeuLaden();
}

function stapNavRender() {
  if (!sta.daten) return;
  const route = stapRoute();
  const seite = route.page === "akte" ? "akten" : route.page;
  const bedarf = stapAkten().filter(stapHatBedarf).length;
  const offen = stapAnfragen().filter((x) => x.status === "offen" || x.status === "angenommen").length;
  const heute = stapAlleTermine().filter((t) => sameDay(t.beginn, new Date())).length;
  const badges = { akten: bedarf, anfragen: offen, termine: heute };
  const rot = { akten: bedarf > 0 };
  const badge = (n) => (badges[n.page] ? html`<span class="nav-badge ${rot[n.page] ? "dringend" : ""}">${badges[n.page]}</span>` : "");
  const link = (n) => html`<a href="#/${n.page}" title="${n.label}" class="nav-item ${seite === n.page ? "active" : ""}"${seite === n.page ? html` aria-current="page"` : ""}>
    ${navIcon(n.icon)}<span class="nav-label">${n.label}</span>${badge(n)}</a>`;
  $("portal-nav").innerHTML = String(html`<div class="nav-group">${STAP_NAV.map(link)}</div>`);
  const sheetOffen = document.body.classList.contains("nav-sheet-offen");
  $("tabbar").innerHTML = String(html`${STAP_NAV.map(link)}
    <button type="button" class="nav-item ${sheetOffen ? "active" : ""}" data-action="nav-sheet" aria-haspopup="dialog" aria-expanded="${sheetOffen}">
      ${navIcon("mehr")}<span class="nav-label">Mehr</span></button>`);
  $("nav-sheet-inhalt").innerHTML = String(html`
    <h3 class="nav-sheet-titel">Portal der Staatsanwaltschaft</h3>
    <div class="nav-kacheln">${STAP_NAV.map((n) => html`<a href="#/${n.page}" class="nav-kachel ${seite === n.page ? "active" : ""}">${navIcon(n.icon)}<span class="nav-label">${n.label}</span>${badge(n)}</a>`)}</div>
    <h3 class="nav-sheet-titel">Konto & Darstellung</h3>
    <div class="sheet-liste">
      <button type="button" class="sheet-zeile" data-action="stap-name">${navIcon("profil")}<span>${stapName() ? `Sie schreiben als „${stapName()}“` : "Name angeben"}</span></button>
      <button type="button" class="sheet-zeile" data-action="theme-umschalten">${themeIcon()}<span class="theme-label">Design umschalten</span></button>
      <a class="sheet-zeile" href="leitfaden/straftat.html?v=74">${navIcon("leitfaden")}<span>Leitfaden „Abhandlung einer Straftat“</span></a>
      <button type="button" class="sheet-zeile danger" data-action="logout">${navIcon("abmelden")}<span>Abmelden</span></button>
    </div>`);
  if (typeof themeKnoepfe === "function") themeKnoepfe();
}

function stapSchnell() {
  return html`<div class="portal-schnell sta-schnell">
    <button type="button" class="portal-kachel" data-action="stap-anfrage" data-art="termin">
      <span class="icon" aria-hidden="true">📅</span><span><strong>Termin anfragen</strong><small>Gespräch, Vernehmung oder Verhandlungstermin abstimmen</small></span></button>
    <button type="button" class="portal-kachel" data-action="stap-anfrage" data-art="kontakt">
      <span class="icon" aria-hidden="true">✉️</span><span><strong>Kontakt / Anfrage</strong><small>Neue Sache, Rückruf oder allgemeine Frage an die Kanzlei</small></span></button>
  </div>`;
}

// ---------- Übersicht ----------
function stapUebersicht() {
  const d = sta.daten;
  const akten = stapAkten();
  const mitBedarf = akten.filter(stapHatBedarf);
  const neueNachrichten = akten.reduce((s, a) => s + (a.nachrichten || []).filter((n) => !n.von_sta && !n.gelesen_am).length, 0);
  const vorschlaege = akten.filter((a) => { const v = stapOffenerVorschlag(a); return v && !v.von_sta; });
  const kommend = stapAlleTermine();
  const naechster = kommend[0];
  const hinweise = sta.hinweise.filter((h) => !h.gelesen).slice(0, 8);
  const anfragen = stapAnfragen().filter((x) => x.status === "offen" || x.status === "angenommen" || stapNeu(x.bearbeitet_am));
  const name = stapName();
  return html`
    <div class="page portal-seite">
      <div class="portal-kopf">
        <div><h1>Guten Tag${name ? `, ${name}` : ""}</h1>
          <p class="muted">${d.name} · Portal bei ${state.settings.kanzlei}</p></div>
        ${kanzleiKontakt()}
      </div>
      ${name ? "" : html`<div class="box info"><strong>Wer arbeitet gerade im Portal?</strong> Bitte geben Sie Ihren Namen an – er steht an Ihren Nachrichten und Vorschlägen.
        <div class="actions-row"><button type="button" class="btn small gold" data-action="stap-name">Name angeben</button></div></div>`}
      ${stapSchnell()}
      <div class="kpis">
        <a class="kpi ${mitBedarf.length ? "alert" : "ruhig"}" href="#/akten" data-action="stap-filter" data-f="bedarf"><span class="value">${mitBedarf.length}</span>
          <span class="label">${mitBedarf.length === 1 ? "Akte mit Handlungsbedarf" : "Akten mit Handlungsbedarf"}</span></a>
        <a class="kpi ${neueNachrichten ? "" : "ruhig"}" href="#/akten" data-action="stap-filter" data-f="bedarf"><span class="value">${neueNachrichten}</span>
          <span class="label">${neueNachrichten === 1 ? "Neue Nachricht" : "Neue Nachrichten"}</span></a>
        <a class="kpi ${vorschlaege.length ? "" : "ruhig"}" href="${vorschlaege.length === 1 ? `#/akte/${vorschlaege[0].id}/verhandlung` : "#/akten"}"><span class="value">${vorschlaege.length}</span>
          <span class="label">${vorschlaege.length === 1 ? "Vorschlag wartet auf Sie" : "Vorschläge warten auf Sie"}</span></a>
        <a class="kpi ${naechster ? (sameDay(naechster.beginn, new Date()) ? "alert" : "") : "ruhig"}" href="#/termine">
          <span class="value">${naechster ? html`${fmt.tag(naechster.beginn)} <small>${fmt.zeit(naechster.beginn)}</small>` : "–"}</span>
          <span class="label">${naechster ? `Nächster Termin: ${naechster.titel}` : "Keine Termine"}</span></a>
      </div>
      <div class="grid-2">
        <section class="card">
          <div class="card-head"><h2>Handlungsbedarf</h2>${hinweise.length ? html`<button type="button" class="link-btn small" data-action="stap-hinweise-gelesen">Hinweise als gelesen markieren</button>` : ""}</div>
          ${mitBedarf.length ? html`<ul class="rows sta-bedarf-liste">${mitBedarf.map((a) => html`<li><div class="grow">
              <div class="title"><a href="#/akte/${a.id}"><span class="case-number">${a.number}</span> ${a.title}</a></div>
              <ul class="sta-gruende">${stapBedarf(a).map((b) => html`<li class="${b.rot ? "rot" : ""}"><a href="${b.href}">${b.text}</a></li>`)}</ul></div></li>`)}</ul>`
            : html`<p class="empty">${akten.length ? "Alles erledigt – in keiner Akte wartet etwas auf Sie." : "Die Kanzlei hat Ihnen noch keine Akte freigegeben."}</p>`}
          ${hinweise.length ? html`<div class="group-title">Neu für Sie</div>
            <ul class="rows">${hinweise.map((h) => html`<li class="portal-hinweis"><a class="grow" href="${h.link || "#/"}" data-action="stap-hinweis" data-id="${h.id}">
              <div class="title">${h.text}</div><div class="meta">${fmt.relativ(h.zeit)}</div></a></li>`)}</ul>` : ""}
        </section>
        <div class="stack">
          <section class="card">
            <div class="card-head"><h2>Akten</h2><a class="btn small" href="#/akten" data-action="stap-filter" data-f="alle">Alle (${akten.length})</a></div>
            ${akten.filter((a) => a.status !== "Geschlossen").length ? html`<ul class="portal-akten">${akten.filter((a) => a.status !== "Geschlossen").slice(0, 6).map(stapAkteKarte)}</ul>`
              : html`<p class="empty">${akten.length ? "Keine laufenden Akten." : "Noch keine Akten."}</p>`}
          </section>
          <section class="card">
            <div class="card-head"><h2>Nächste Termine</h2>${kommend.length ? html`<a class="btn small" href="#/termine">Alle</a>` : ""}</div>
            ${kommend.length ? html`<ul class="rows">${kommend.slice(0, 4).map((t) => stapTerminZeile(t, { akte: true }))}</ul>` : html`<p class="empty">Keine anstehenden Termine.</p>`}
          </section>
          ${anfragen.length ? html`<section class="card">
            <div class="card-head"><h2>Ihre Anfragen</h2><a class="btn small" href="#/anfragen">Alle</a></div>
            <ul class="rows">${anfragen.slice(0, 4).map(stapAnfrageZeile)}</ul></section>` : ""}
        </div>
      </div>
      <p class="small muted sta-fuss">Sie sehen nur Akten, die ${state.settings.kanzlei} für Sie freigegeben hat. ·
        <a href="leitfaden/straftat.html?v=74">Leitfaden „Abhandlung einer Straftat“</a></p>
    </div>`;
}

function stapAkteKarte(a) {
  const bedarf = stapBedarf(a).filter((b) => b.rot);
  const nt = stapTermine(a)[0];
  const v = stapOffenerVorschlag(a);
  return html`<li><a class="portal-akte ${bedarf.length ? "sta-bedarf-karte" : ""}" href="#/akte/${a.id}">
    <span class="portal-akte-kopf"><span class="case-number">${a.number}</span>
      <span class="badges">${a.in_haft ? html`<span class="badge haft">In Haft</span>` : ""}${portalStatusBadge(a.status)}
        ${bedarf.length ? html`<span class="badge alert" title="${bedarf.map((b) => b.text).join(" · ")}">Handlungsbedarf</span>` : ""}</span></span>
    <span class="title">${a.title}</span>
    <span class="meta">Beschuldigte/r: ${a.mandant || "–"} · Verteidigung: ${a.zustaendig || "–"}</span>
    ${a.az_extern ? html`<span class="meta">Az.: ${a.az_extern}</span>` : ""}
    ${nt ? html`<span class="meta">Nächster Termin: ${fmt.tag(nt.beginn)}, ${fmt.zeit(nt.beginn)} · ${nt.titel}</span>` : ""}
    ${v ? html`<span class="meta">Verhandlung: ${v.von_sta ? "Ihr Vorschlag" : html`<strong>Vorschlag der Verteidigung</strong>`} · ${stapZahlen(v)}</span>` : ""}
    ${a.ergebnis ? html`<span class="meta">Ergebnis: <strong>${a.ergebnis}</strong></span>` : ""}
  </a></li>`;
}

function stapTerminZeile(t, { akte = false } = {}) {
  return html`<li class="${t.erledigt ? "erledigt" : ""}">
    <div class="portal-termin-datum"><strong>${fmt.tag(t.beginn)}</strong><span>${fmt.zeit(t.beginn)}</span></div>
    <div class="grow"><div class="title">${t.titel} ${stapNeu(t.created_at) ? html`<span class="badge neu">Neu</span>` : ""}</div>
      <div class="meta">${t.art}${t.ort ? ` · ${t.ort}` : ""}${akte && t.akte ? html` · <a href="#/akte/${t.akte.id}">${t.akte.number}</a>` : ""}</div></div>
    ${!t.erledigt && new Date(t.beginn) >= startOfDay() ? html`<button type="button" class="icon-btn" data-action="stap-ics" data-id="${t.id}"
      title="In meinen Kalender übernehmen (.ics)" aria-label="In meinen Kalender übernehmen">📅</button>` : ""}
  </li>`;
}

function stapAnfrageZeile(x) {
  const a = x.akte_id && stapAkte(x.akte_id);
  const ton = { offen: "offen", angenommen: "gold", erledigt: "ok", abgelehnt: "geschlossen" }[x.status] || "";
  return html`<li><div class="grow">
    <div class="title">${STAP_ANFRAGE[x.art]?.kurz || x.art} <span class="badge ${ton}">${x.status === "angenommen" && x.bearbeiter ? `${x.bearbeiter} kümmert sich` : STAP_STATUS[x.status] || x.status}</span>
      ${stapNeu(x.bearbeitet_am) ? html`<span class="badge neu">Neu</span>` : ""}</div>
    <div class="pre small">${x.text}</div>
    <div class="meta">${joinHtml([fmt.datumZeit(x.created_at), x.verfasser,
      x.wunsch_beginn ? `Wunsch: ${fmt.datumZeit(x.wunsch_beginn)}${x.wunsch_ort ? ` · ${x.wunsch_ort}` : ""}` : null,
      a ? html`<a href="#/akte/${a.id}">${a.number}</a>` : null].filter(Boolean))}</div>
    ${x.termin_beginn ? html`<div class="small sta-termin-ok">📅 Termin bestätigt: <strong>${fmt.datumZeit(x.termin_beginn)}</strong>${x.termin_ort ? ` · ${x.termin_ort}` : ""}</div>` : ""}
    ${x.antwort ? html`<div class="portal-antwort"><strong>Antwort${x.bearbeiter ? ` von ${x.bearbeiter}` : ""}:</strong> ${multiline(x.antwort)}</div>` : ""}
  </div></li>`;
}

// ---------- Akten ----------
function stapAktenSeite() {
  const alle = stapAkten();
  const q = sta.q.trim();
  const filter = { bedarf: stapHatBedarf, laufend: (a) => a.status !== "Geschlossen", alle: () => true }[sta.filter] || (() => true);
  const liste = alle.filter(filter).filter((a) => matches(q, a.number, a.title, a.mandant, a.az_extern, a.zustaendig,
    (a.vorwuerfe || []).map((v) => `${v.paragraph || ""} ${v.titel}`)));
  const chip = (k, l, n) => html`<button type="button" class="seg-tab ${sta.filter === k ? "active" : ""}" aria-pressed="${sta.filter === k}" data-action="stap-filter" data-f="${k}">${l}<span class="seg-n ${k === "bedarf" && n ? "rot" : ""}">${n}</span></button>`;
  return html`
    <div class="page portal-seite">
      <div class="portal-kopf"><div><h1>Akten</h1>
        <p class="muted">Verfahren, die ${state.settings.kanzlei} für Sie freigegeben hat.</p></div>
        ${alle.length > 4 ? html`<div class="search"><input type="search" id="stap-q" data-input="stap-q" value="${sta.q}" placeholder="Aktenzeichen, Name, Vorwurf …"></div>` : ""}</div>
      <div class="seg-tabs" role="group" aria-label="Filter">${chip("bedarf", "Handlungsbedarf", alle.filter(stapHatBedarf).length)}${chip("laufend", "Laufend", alle.filter((a) => a.status !== "Geschlossen").length)}${chip("alle", "Alle", alle.length)}</div>
      ${liste.length ? html`<ul class="portal-akten breit">${liste.map(stapAkteKarte)}</ul>`
        : html`<div class="card empty-state"><p>${q ? "Nichts gefunden." : sta.filter === "bedarf" ? "Keine Akte mit Handlungsbedarf." : "Noch keine Akten."}</p></div>`}
    </div>`;
}

function stapAkteDetail(route) {
  const a = stapAkte(route.id);
  if (!a) return html`<div class="page portal-seite"><div class="card empty-state"><h2>Akte nicht gefunden</h2>
    <p>Diese Akte ist für Sie nicht (mehr) freigegeben.</p><a class="btn" href="#/akten">Zu den Akten</a></div></div>`;
  const ungelesen = (a.nachrichten || []).filter((n) => !n.von_sta && !n.gelesen_am).length;
  const v = stapOffenerVorschlag(a);
  const neueUnterlagen = stapUnterlagenKanzlei(a).filter((u) => !u.abgerufen).length;
  const reiter = [
    { key: "", label: "Überblick", body: stapAkteUeberblick },
    { key: "nachrichten", label: "Nachrichten", n: (a.nachrichten || []).length, neu: ungelesen, body: stapAkteNachrichten },
    { key: "verhandlung", label: "Verhandlung", neu: v && !v.von_sta ? 1 : 0, body: stapAkteVerhandlung },
    { key: "unterlagen", label: "Unterlagen", n: (a.unterlagen || []).length, neu: neueUnterlagen, body: stapAkteUnterlagen },
    { key: "termine", label: "Termine", n: stapTermine(a).length, body: stapAkteTermine },
  ];
  const tab = reiter.find((r) => r.key === route.sub) || reiter[0];
  return html`
    <div class="page portal-seite">
      <a class="back-link" href="#/akten">← Akten</a>
      <div class="detail-card">
        <div class="detail-head">
          <span class="case-number">${a.number}</span>
          <span class="badges">${a.in_haft ? html`<span class="badge haft">In Haft</span>` : ""}${portalStatusBadge(a.status)}</span>
          <h2>${a.title}</h2>
          <p class="muted small" style="margin:2px 0 0">Beschuldigte/r: <strong>${a.mandant || "–"}</strong> · Verteidigung: <strong>${a.zustaendig || "–"}</strong>${a.zustaendig_telefon ? html` · <a href="tel:${a.zustaendig_telefon}">${a.zustaendig_telefon}</a>` : ""}</p>
          <nav class="tabs" aria-label="Bereiche der Akte">
            ${reiter.map((r) => html`<a href="#/akte/${a.id}${r.key ? "/" + r.key : ""}" class="${r === tab ? "active" : ""}"${r === tab ? html` aria-current="page"` : ""}>
              ${r.label}${r.neu ? html`<span class="nav-badge dringend" title="wartet auf Sie">${r.neu}</span>` : r.n ? html`<span class="count">${r.n}</span>` : ""}</a>`)}
          </nav>
        </div>
        <div class="tab-body">${tab.body(a)}</div>
      </div>
    </div>`;
}

function stapAkteUeberblick(a) {
  const bedarf = stapBedarf(a);
  const rahmen = vorwurfStrafrahmen(a.vorwuerfe);
  const v = stapOffenerVorschlag(a);
  const einigung = [...(a.vorschlaege || [])].reverse().find((x) => x.status === "angenommen");
  return html`
    ${bedarf.length ? html`<div class="box ${bedarf.some((b) => b.rot) ? "warning" : "info"}"><strong>${bedarf.some((b) => b.rot) ? "Wartet auf Sie:" : "Hinweis:"}</strong>
      ${joinHtml(bedarf.map((b) => html`<a href="${b.href}">${b.text}</a>`))}</div>` : ""}
    ${a.in_haft ? html`<div class="box dark"><strong>Beschuldigte/r in Haft</strong>${a.haft_bis ? html` – voraussichtlich bis ${fmt.datumZeit(a.haft_bis)} (${fmt.bis(a.haft_bis)})` : ""}</div>` : ""}
    ${a.ergebnis ? html`<div class="box info"><strong>Ergebnis: ${a.ergebnis}</strong>${a.ergebnis_datum ? html` (${fmt.datum(a.ergebnis_datum)})` : ""}</div>` : ""}
    ${einigung && !v ? html`<div class="box ok"><strong>Einigung erzielt:</strong> ${stapZahlen(einigung)} – ${fmt.datum(einigung.beantwortet_am)}</div>` : ""}
    <dl class="facts">
      <div><dt>Aktenzeichen der Kanzlei</dt><dd class="mono">${a.number}</dd></div>
      <div><dt>Az. Polizei / StA / Gericht</dt><dd>${a.az_extern || "–"}</dd></div>
      <div><dt>Beschuldigte/r</dt><dd>${a.mandant || "–"}</dd></div>
      <div><dt>Verteidigung</dt><dd>${a.zustaendig || "–"}${a.zustaendig_telefon ? html` · <a href="tel:${a.zustaendig_telefon}">${a.zustaendig_telefon}</a>` : ""}</dd></div>
      <div><dt>Status</dt><dd>${a.status}</dd></div>
      <div><dt>Freigegeben seit</dt><dd>${fmt.datum(a.freigegeben_am)}</dd></div>
    </dl>
    <div class="actions-row">
      <a class="btn small primary" href="#/akte/${a.id}/nachrichten">Nachricht schreiben</a>
      <button type="button" class="btn small" data-action="stap-vorschlag-neu" data-id="${a.id}">${v && !v.von_sta ? "Gegenvorschlag" : "Vorschlag machen"}</button>
      <button type="button" class="btn small" data-action="stap-anfrage" data-art="termin" data-akte="${a.id}">📅 Termin anfragen</button>
      <button type="button" class="btn small" data-action="stap-unterlage-neu" data-id="${a.id}">Unterlage übermitteln</button>
    </div>
    ${(a.vorwuerfe || []).length ? html`
      <h3 class="section-title" style="margin-top:20px">Tatvorwürfe & Strafrahmen</h3>
      <div class="table-wrap"><table class="table">
        <thead><tr><th>Paragraph</th><th>Vorwurf</th><th>Anzahl</th><th class="num">Haft</th><th class="num">Geldstrafe</th></tr></thead>
        <tbody>${a.vorwuerfe.map((x) => { const r = vorwurfRahmen(x); return html`<tr><td class="nowrap">${x.paragraph || "–"}</td><td>${x.titel}</td><td>${x.anzahl || 1}</td>
          <td class="num">${vorwurfZeileText(r, x.anzahl, "haft")}</td><td class="num">${vorwurfZeileText(r, x.anzahl, "geld")}</td></tr>`; })}</tbody>
      </table></div>
      <div class="sum-bar"><span>Mögliche Bestrafung:</span>${rahmen.haft ? html`<span>Haft <strong>${spanneText(rahmen.haft, "haft")}</strong></span>` : ""}${rahmen.geld ? html`<span>Geldstrafe <strong>${spanneText(rahmen.geld, "geld")}</strong></span>` : ""}</div>
      <p class="small muted">Tatvorwürfe, wie sie die Verteidigung erfasst hat; Spanne vom Mindest- bis zum Höchstmaß laut Strafkatalog${rahmen.deckel ? ` (Gesamtstrafe höchstens ${fmt.haft(rahmen.deckel)})` : ""}.</p>`
      : html`<p class="small muted">Keine Tatvorwürfe erfasst.</p>`}`;
}

function stapAkteNachrichten(a) {
  const liste = a.nachrichten || [];
  const textId = `stap-text-${a.id}`;
  return html`
    <p class="small muted" style="margin-top:0">Nachrichten zwischen Ihnen und ${state.settings.kanzlei} zu dieser Akte. ${a.zustaendig ? `Zuständig: ${a.zustaendig}.` : ""}</p>
    ${liste.length ? html`<ul class="sta-chat">${liste.map((n) => html`
      <li class="${n.von_sta ? "eigene" : "fremd"}">
        <div class="head">${stapVerfasser(n)} · ${fmt.datumZeit(n.created_at)}
          ${!n.von_sta && stapNeu(n.created_at) ? html`<span class="badge neu">Neu</span>` : ""}
          ${n.von_sta ? html`<span class="sta-gelesen">${n.gelesen_am ? "✓✓ gelesen" : "✓ zugestellt"}</span>` : ""}</div>
        <p>${multiline(n.text)}</p></li>`)}</ul>`
      : html`<p class="empty">Noch keine Nachrichten.</p>`}
    <form class="sta-chat-form sta-chat-ende" data-submit="stap-nachricht" data-id="${a.id}">
      <textarea id="${textId}" name="text" rows="3" maxlength="4000" required data-input="stap-entwurf" data-id="${a.id}"
        placeholder="Ihre Nachricht an die Kanzlei …">${sta.entwurf[a.id] || ""}</textarea>
      <div class="actions-row"><span class="small muted">${stapName() ? `Sie schreiben als „${stapName()}“` : "Bitte zuerst Ihren Namen angeben"}</span><span class="spacer"></span>
        <button class="btn primary" type="submit">Senden</button></div>
    </form>`;
}

function stapAkteVerhandlung(a) {
  const liste = a.vorschlaege || [];
  const offen = stapOffenerVorschlag(a);
  const einigung = [...liste].reverse().find((x) => x.status === "angenommen");
  const verlauf = liste.filter((x) => x !== offen).reverse();
  const rahmen = (a.vorwuerfe || []).length ? vorwurfStrafrahmen(a.vorwuerfe) : null;
  return html`
    <p class="small muted" style="margin-top:0">Vorschläge für eine Einigung (z. B. Geständnis gegen ein bestimmtes Strafmaß). Ein neuer Vorschlag ersetzt den offenen.</p>
    ${einigung && !offen ? html`<div class="box ok"><strong>Einigung erzielt:</strong> ${stapZahlen(einigung)} – angenommen ${fmt.datumZeit(einigung.beantwortet_am)}${einigung.beantwortet_name ? ` von ${einigung.beantwortet_name}` : ""}
      <div class="pre small">${einigung.text}</div></div>` : ""}
    ${offen ? html`<div class="sta-vorschlag offen ${offen.von_sta ? "" : "von-gegenseite"}">
        <div class="head">${offen.von_sta ? "Ihr Vorschlag" : "Vorschlag der Verteidigung"} · ${stapVerfasser(offen)} · ${fmt.datumZeit(offen.created_at)} ${stapVorschlagBadge(offen)}</div>
        <div class="sta-vorschlag-zahlen">${stapZahlen(offen)}</div>
        <div class="pre">${offen.text}</div>
        <div class="actions-row">${offen.von_sta ? html`<span class="small muted">wartet auf die Verteidigung</span><span class="spacer"></span>
            <button class="btn small ghost" data-action="stap-vorschlag-antwort" data-id="${offen.id}" data-status="zurueckgezogen">Zurückziehen</button>
            <button class="btn small" data-action="stap-vorschlag-neu" data-id="${a.id}">Ändern</button>` : html`
            <button class="btn small primary" data-action="stap-vorschlag-antwort" data-id="${offen.id}" data-status="angenommen">Annehmen</button>
            <button class="btn small danger" data-action="stap-vorschlag-antwort" data-id="${offen.id}" data-status="abgelehnt">Ablehnen</button>
            <button class="btn small" data-action="stap-vorschlag-neu" data-id="${a.id}">Gegenvorschlag</button>`}</div>
      </div>` : html`<div class="actions-row"><button class="btn primary" data-action="stap-vorschlag-neu" data-id="${a.id}">Vorschlag machen</button></div>`}
    ${rahmen && rahmen.haft ? html`<p class="small muted">Zum Vergleich – Spanne laut Tatvorwürfen: Haft ${spanneText(rahmen.haft, "haft")}${rahmen.geld ? `, Geldstrafe ${spanneText(rahmen.geld, "geld")}` : ""}.</p>` : ""}
    ${verlauf.length ? html`<h3 class="section-title" style="margin-top:18px">Bisherige Vorschläge</h3>
      <ul class="rows">${verlauf.map((x) => html`<li><div class="grow">
        <div class="title">${x.von_sta ? "StA" : "Verteidigung"}: ${stapZahlen(x)} ${stapVorschlagBadge(x)}</div>
        <div class="pre small">${x.text}</div>
        <div class="meta">${x.verfasser || ""} · ${fmt.datumZeit(x.created_at)}${x.beantwortet_am ? ` · ${STAP_VORSCHLAG[x.status]} ${fmt.datumZeit(x.beantwortet_am)}${x.beantwortet_name ? ` von ${x.beantwortet_name}` : ""}` : ""}</div>
        ${x.antwort ? html`<div class="small"><strong>Antwort:</strong> ${x.antwort}</div>` : ""}</div></li>`)}</ul>` : ""}`;
}

function stapAkteUnterlagen(a) {
  const kanzlei = stapUnterlagenKanzlei(a);
  const eigene = (a.unterlagen || []).filter((u) => u.von_sta);
  return html`
    <p class="small muted" style="margin-top:0">Unterlagen, die die Verteidigung für Sie freigegeben hat. Das Öffnen wird mit Zeit und Ihrem Namen festgehalten.</p>
    ${kanzlei.length ? html`<ul class="rows">${kanzlei.map((u) => html`<li><div class="grow">
        <div class="title">${u.titel} <span class="badge gold">${u.art}</span>
          ${u.abgerufen ? "" : html`<span class="badge neu">Neu</span>`}</div>
        ${u.beschreibung ? html`<div class="small">${u.beschreibung}</div>` : ""}
        <div class="meta">${joinHtml([`freigegeben ${fmt.datumZeit(u.created_at)}${u.verfasser ? ` von ${u.verfasser}` : ""}`,
          u.gueltig_bis ? html`<strong>verfügbar bis ${fmt.datumZeit(u.gueltig_bis)}</strong> (${fmt.bis(u.gueltig_bis)})` : "unbefristet"])}</div></div>
        <button type="button" class="btn small primary" data-action="stap-unterlage-oeffnen" data-id="${u.id}">Öffnen</button></li>`)}</ul>`
      : html`<p class="empty">Noch keine Unterlagen freigegeben.</p>`}
    <div class="card-head" style="margin-top:18px"><h3 class="section-title" style="margin:0">Von Ihnen übermittelt</h3>
      <button type="button" class="btn small" data-action="stap-unterlage-neu" data-id="${a.id}">+ Unterlage übermitteln</button></div>
    ${eigene.length ? html`<ul class="rows">${eigene.map((u) => { const url = safeUrl(u.link); return html`<li><div class="grow">
        <div class="title">${url ? html`<a href="${url}" target="_blank" rel="noopener noreferrer">${u.titel} ↗</a>` : u.titel} <span class="badge gold">${u.art}</span>
          ${u.uebernommen ? html`<span class="badge ok">von der Kanzlei übernommen</span>` : ""}</div>
        ${u.beschreibung ? html`<div class="pre small">${u.beschreibung}</div>` : ""}
        <div class="meta">${u.verfasser || ""} · ${fmt.datumZeit(u.created_at)}</div></div></li>`; })}</ul>`
      : html`<p class="empty">Hier können Sie der Kanzlei z. B. die Ermittlungsakte oder die Anklageschrift als Link übermitteln.</p>`}`;
}

function stapAkteTermine(a) {
  const kommend = stapTermine(a).map((t) => ({ ...t, akte: a }));
  const vergangen = stapTermine(a, { kommend: false }).reverse().map((t) => ({ ...t, akte: a }));
  return html`
    <p class="small muted" style="margin-top:0">Gemeinsame Termine: Verhandlungen, Haftprüfungen, Vernehmungen und Termine mit der Verteidigung.</p>
    ${kommend.length ? html`<ul class="rows">${kommend.map((t) => stapTerminZeile(t))}</ul>` : html`<p class="empty">Keine anstehenden Termine.</p>`}
    <div class="actions-row"><button type="button" class="btn small" data-action="stap-anfrage" data-art="termin" data-akte="${a.id}">📅 Termin anfragen</button></div>
    ${vergangen.length ? html`<details class="portal-vergangen"><summary class="small muted">${anzahl(vergangen.length, "früherer Termin", "frühere Termine")}</summary>
      <ul class="rows">${vergangen.map((t) => stapTerminZeile(t))}</ul></details>` : ""}`;
}

// ---------- Termine & Anfragen ----------
function stapTermineSeite() {
  const kommend = stapAlleTermine();
  const tage = [];
  for (const t of kommend) {
    const key = startOfDay(new Date(t.beginn)).getTime();
    let g = tage.find((x) => x.key === key);
    if (!g) tage.push((g = { key, datum: t.beginn, termine: [] }));
    g.termine.push(t);
  }
  return html`
    <div class="page portal-seite">
      <div class="portal-kopf"><div><h1>Termine</h1>
        <p class="muted">Gemeinsame Termine in den freigegebenen Akten.</p></div>
        ${kommend.length ? html`<button type="button" class="btn" data-action="stap-ics" data-id="alle">📅 Alle in meinen Kalender (.ics)</button>` : ""}</div>
      ${kommend.length ? tage.map((g) => html`<section class="card"><h2 class="portal-tag">${fmt.tagLang(g.datum)}</h2>
          <ul class="rows">${g.termine.map((t) => stapTerminZeile(t, { akte: true }))}</ul></section>`)
        : html`<div class="card empty-state"><p>Keine anstehenden Termine.</p></div>`}
      <div class="actions-row"><button type="button" class="btn" data-action="stap-anfrage" data-art="termin">📅 Termin anfragen</button></div>
    </div>`;
}

function stapAnfragenSeite() {
  const liste = stapAnfragen();
  return html`
    <div class="page portal-seite">
      <div class="portal-kopf"><div><h1>Anfragen</h1>
        <p class="muted">Termine abstimmen oder die Kanzlei kontaktieren – Sie sehen hier den Stand und die Antwort.</p></div>
        ${kanzleiKontakt()}</div>
      ${stapSchnell()}
      <section class="card">
        <div class="card-head"><h2>Ihre Anfragen</h2><span class="muted small">letzte 120 Tage</span></div>
        ${liste.length ? html`<ul class="rows">${liste.map(stapAnfrageZeile)}</ul>` : html`<p class="empty">Noch keine Anfragen.</p>`}
      </section>
    </div>`;
}

// ---------- Eingaben ----------
INPUTS["stap-entwurf"] = (el) => { sta.entwurf[el.dataset.id] = el.value; };
INPUTS["stap-q"] = (el) => {
  const pos = el.selectionStart;
  sta.q = el.value;
  stapRender();
  const neu = $("stap-q");
  if (neu) { neu.focus(); try { neu.setSelectionRange(pos, pos); } catch {} }
};

SUBMITS["stap-nachricht"] = (form) => {
  const id = form.dataset.id;
  const text = form.elements.text.value.trim();
  if (!text) return;
  stapMitName(async () => {
    const button = form.querySelector('[type="submit"]');
    if (button) button.disabled = true;
    const ok = await attempt(async () => {
      const { error } = await db.rpc("sta_nachricht_senden", { p_akte: id, p_text: text, p_name: stapName() });
      if (error) throw error;
    }, "Nachricht gesendet");
    if (button) button.disabled = false;
    if (ok) {
      delete sta.entwurf[id];
      sta.renderOffen = false;
      if (document.activeElement) document.activeElement.blur();
      await stapNeuLaden();
    }
  });
};

async function stapAusfuehren(name, args, ok) {
  const { data, error } = await db.rpc(name, args);
  if (error) throw error;
  if (ok) toast(ok);
  await stapNeuLaden();
  return data;
}

// ---------- Aktionen ----------
Object.assign(ACTIONS, {
  "stap-name": () => stapNameFragen(),
  "stap-filter": (d, el, e) => {
    sta.filter = d.f || "alle";
    if (location.hash !== "#/akten") location.hash = "#/akten"; else stapRender();
  },
  "stap-hinweis": (d) => {
    const h = sta.hinweise.find((x) => x.id === d.id);
    if (h && !h.gelesen) {
      h.gelesen = true;
      db.from("benachrichtigungen").update({ gelesen: true }).eq("id", h.id).then(() => {});
    }
    const ziel = (h && h.link) || "#/";
    if (location.hash === ziel) stapRender(); else location.hash = ziel;
  },
  "stap-hinweise-gelesen": async () => {
    const ids = sta.hinweise.filter((h) => !h.gelesen).map((h) => h.id);
    sta.hinweise.forEach((h) => (h.gelesen = true));
    stapRender();
    if (ids.length) await attempt(async () => {
      const { error } = await db.from("benachrichtigungen").update({ gelesen: true }).in("id", ids);
      if (error) throw error;
    });
  },
  "stap-anfrage": (d) => stapMitName(() => {
    const art = d.art === "kontakt" ? "kontakt" : "termin";
    const akten = stapAkten().filter((a) => a.status !== "Geschlossen").map((a) => ({ value: a.id, label: `${a.number} · ${truncate(a.title, 50)}` }));
    openForm({
      title: STAP_ANFRAGE[art].titel,
      intro: art === "termin"
        ? "Schlagen Sie einen Termin vor – die Verteidigung bestätigt ihn oder meldet sich mit einem anderen Vorschlag. Bestätigte Termine erscheinen unter „Termine“."
        : "Ihre Anfrage geht an die Kanzlei. Den Stand und die Antwort sehen Sie unter „Anfragen“.",
      fields: [
        ...(akten.length ? [{ name: "akte", label: "Zu welcher Akte?", type: "select", options: akten, emptyLabel: art === "termin" ? "— allgemein / neue Sache —" : "— keine bestimmte Akte —" }] : []),
        { name: "text", label: art === "termin" ? "Worum geht es?" : "Ihr Anliegen", type: "textarea", rows: 4, required: true,
          placeholder: art === "termin" ? "z. B. Gespräch über eine Einigung, Vernehmung des Beschuldigten, Akteneinsicht …" : "z. B. Neue Sache gegen einen Ihrer Mandanten, bitte um Rückruf …" },
        ...(art === "termin" ? [
          { name: "wunsch", label: "Wunschtermin (optional)", type: "datetime", half: true },
          { name: "ort", label: "Ort (optional)", half: true, placeholder: "z. B. Mission Row PD, Gericht" },
        ] : []),
      ],
      values: { akte: d.akte || "" },
      submitLabel: "Senden",
      onSubmit: (v) => stapAusfuehren("sta_anfrage_senden", { p_art: art, p_akte: v.akte || null, p_text: v.text, p_wunsch: v.wunsch || null,
        p_ort: v.ort || null, p_name: stapName() }, "Gesendet – die Kanzlei meldet sich."),
    });
  }),
  "stap-vorschlag-neu": (d) => stapMitName(() => {
    const a = stapAkte(d.id);
    if (!a) return;
    const offen = stapOffenerVorschlag(a);
    openForm({
      title: offen && !offen.von_sta ? "Gegenvorschlag an die Verteidigung" : "Vorschlag an die Verteidigung",
      intro: html`${offen ? html`Ersetzt den offenen Vorschlag (${offen.von_sta ? "Ihren" : "der Verteidigung"}: ${stapZahlen(offen)}). ` : ""}Die Verteidigung wird benachrichtigt und kann annehmen, ablehnen oder einen Gegenvorschlag machen.`,
      fields: [
        { name: "haft", label: `Haft (${state.settings.haft_einheit || "HE"}, optional)`, type: "number", half: true },
        { name: "geldstrafe", label: "Geldstrafe (optional)", type: "money", half: true },
        { name: "text", label: "Bedingungen und Begründung", type: "textarea", rows: 5, required: true,
          placeholder: "z. B. Einstellung der Vorwürfe nach § … bei Geständnis zu § …; Auflagen …" },
      ],
      submitLabel: "Vorschlag senden",
      onSubmit: (v) => stapAusfuehren("sta_vorschlag_senden", { p_akte: a.id, p_haft: v.haft, p_geldstrafe: v.geldstrafe, p_text: v.text, p_name: stapName() }, "Vorschlag gesendet"),
    });
  }),
  "stap-vorschlag-antwort": (d) => stapMitName(() => {
    const v = stapAkten().flatMap((a) => a.vorschlaege || []).find((x) => x.id === d.id);
    if (!v) return;
    const titel = { angenommen: "Vorschlag annehmen", abgelehnt: "Vorschlag ablehnen", zurueckgezogen: "Vorschlag zurückziehen" }[d.status];
    openForm({
      title: titel,
      intro: html`${stapZahlen(v)} – „${truncate(v.text, 200)}“`,
      fields: [{ name: "antwort", label: "Nachricht an die Verteidigung (optional)", type: "textarea", rows: 3 }],
      submitLabel: { angenommen: "Annehmen", abgelehnt: "Ablehnen", zurueckgezogen: "Zurückziehen" }[d.status],
      onSubmit: (x) => stapAusfuehren("sta_vorschlag_beantworten", { p_id: v.id, p_status: d.status, p_antwort: x.antwort, p_name: stapName() },
        { angenommen: "Angenommen – die Verteidigung wird benachrichtigt", abgelehnt: "Abgelehnt", zurueckgezogen: "Zurückgezogen" }[d.status]),
    });
  }),
  "stap-unterlage-neu": (d) => stapMitName(() => {
    const a = stapAkte(d.id);
    if (!a) return;
    openForm({
      title: "Unterlage an die Verteidigung übermitteln",
      intro: "Zum Beispiel die Ermittlungsakte, die Anklageschrift oder ein Video – am besten als Link (Discord, Imgur, Google Drive …).",
      fields: [
        { name: "titel", label: "Bezeichnung", required: true, half: true, placeholder: "z. B. Ermittlungsakte LSPD" },
        { name: "art", label: "Art", type: "select", options: ["Dokument", "Anklageschrift", "Ermittlungsakte", "Foto", "Video", "Bodycam", "Zeugenaussage", "Sonstiges"], half: true, required: true },
        { name: "link", label: "Link", type: "url", placeholder: "https://…" },
        { name: "beschreibung", label: "Beschreibung", type: "textarea", rows: 3 },
      ],
      values: { art: "Dokument" },
      submitLabel: "Übermitteln",
      onSubmit: (v) => stapAusfuehren("sta_unterlage_uebermitteln", { p_akte: a.id, p_titel: v.titel, p_art: v.art, p_link: v.link, p_beschreibung: v.beschreibung, p_name: stapName() },
        "Übermittelt – die Verteidigung wird benachrichtigt"),
    });
  }),
  "stap-unterlage-oeffnen": (d) => stapMitName(async () => {
    const { data: u, error } = await db.rpc("sta_unterlage_abrufen", { p_id: d.id, p_name: stapName() });
    if (error) { toast(errorText(error), "error"); stapNeuLaden(); return; }
    const url = safeUrl(u.link);
    openDialog({
      id: "doc-dialog",
      wide: true,
      title: u.titel,
      body: html`<p class="small muted">${u.art} · freigegeben ${fmt.datumZeit(u.created_at)}${u.verfasser ? ` von ${u.verfasser}` : ""}${u.gueltig_bis ? html` · <strong>verfügbar bis ${fmt.datumZeit(u.gueltig_bis)}</strong>` : ""}</p>
        ${u.beschreibung ? html`<p>${multiline(u.beschreibung)}</p>` : ""}
        ${url ? html`<div class="actions-row"><a class="btn primary" href="${url}" target="_blank" rel="noopener noreferrer">Link öffnen ↗</a><span class="small muted mono">${truncate(url, 60)}</span></div>
          ${isImageUrl(url) ? html`<a href="${url}" target="_blank" rel="noopener noreferrer"><img class="sta-vorschau" src="${url}" alt="${u.titel}"></a>` : ""}` : ""}
        ${u.inhalt ? html`<div class="pre sta-text">${u.inhalt}</div>` : ""}
        <p class="small muted">Das Öffnen wurde für die Kanzlei festgehalten (${stapName()}, ${fmt.datumZeit(new Date())}).</p>`,
    });
    stapNeuLaden();
  }),
  "stap-ics": (d) => {
    const alle = stapAlleTermine();
    const termine = d.id === "alle" ? alle : alle.filter((t) => t.id === d.id);
    if (!termine.length) return;
    const name = termine.length === 1 ? `termin-${ymd(termine[0].beginn)}.ics` : "termine-staatsanwaltschaft.ics";
    downloadFile(name, portalIcs(termine), "text/calendar;charset=utf-8");
  },
});
