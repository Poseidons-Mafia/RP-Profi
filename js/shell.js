// =============================================================
//  Wiwang Law – App-Shell
//  - Kopfzeile: Brotkrumen (Gruppe / Bereich / Reiter bzw. Akte – anklickbar),
//    Such- & Befehlsleiste mit „Gehe zu“ (jede Seite, jeder Reiter) und
//    „Zuletzt geöffnet“, „+ Neu“-Menü
//  - Ich-Menü am Charakter (unten in der Lackschiene bzw. „Mehr“ auf dem Handy):
//    Charakter wechseln, Profil, Personalakte, Einstellungen, Design, Abmelden
//  - Online-Liste (Avatar-Stapel in der Kopfzeile)
//  - Tastenkürzel „G, dann Buchstabe“ springt in einen Bereich
//  Aufklappmenüs nutzen die native Popover-API (popover="auto"):
//  Klick daneben oder Esc schließt sie von selbst.
// =============================================================

const POPOVER_API = typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype;
const SHELL_ICON = {
  wechseln: "M7 4v16M4 7l3-3 3 3M17 20V4M14 17l3 3 3-3",
  suche: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20.5 20.5 16 16",
  plus: "M12 5v14M5 12h14",
  paragraph: "M14.5 5.5A3 3 0 0 0 9 7c0 3 6 3 6 6.5a2.5 2.5 0 0 1-1.5 2.3M9.5 18.5A3 3 0 0 0 15 17c0-3-6-3-6-6.5a2.5 2.5 0 0 1 1.5-2.3",
  tastatur: "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM7 9h.01M11 9h.01M15 9h.01M7 13h.01M17 13h.01M9 16h6",
  pfeil: "M5 12h14M13 6l6 6-6 6",
  haken: "M5 12.5l4.5 4.5L19 7.5",
};
function shellIcon(name, cls = "nav-icon") {
  return new SafeHtml(`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${SHELL_ICON[name] || NAV_ICON_PFADE[name] || ""}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
}

// ---------- Popover: öffnen, am Auslöser ausrichten, schließen ----------
let popAusloeser = null;
// Wer hat zuletzt ein Popover ausgelöst? (für die Ausrichtung)
document.addEventListener("pointerdown", (e) => { const t = e.target.closest("[popovertarget]"); if (t) popAusloeser = t; }, true);
document.addEventListener("keydown", (e) => { const t = e.target.closest && e.target.closest("[popovertarget]"); if (t) popAusloeser = t; }, true);

function popAusrichten(pop, anker) {
  if (!anker) return;
  const r = anker.getBoundingClientRect();
  const breite = pop.offsetWidth || 280;
  const hoehe = pop.offsetHeight || 200;
  const vw = window.innerWidth, vh = window.innerHeight;
  // Lackschiene: Menü öffnet rechts daneben, unten bündig mit dem Auslöser
  // Die Öffnen-Animation wächst aus dem Auslöser heraus (transform-origin relativ zum Menü)
  const ursprung = (left, top) => {
    const x = Math.max(0, Math.min(breite, r.left + r.width / 2 - left));
    const y = Math.max(0, Math.min(hoehe, r.top + r.height / 2 - top));
    pop.style.transformOrigin = `${Math.round(x)}px ${Math.round(y)}px`;
  };
  if (anker.closest(".sidebar")) {
    const left = Math.round(r.right + 10);
    const top = Math.round(Math.max(8, Math.min(r.bottom - hoehe, vh - hoehe - 8)));
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    ursprung(left, top);
    return;
  }
  // rechtsbündig, wenn der Auslöser in der rechten Hälfte sitzt (Kopfzeile), sonst linksbündig
  let left = r.left + r.width / 2 > vw / 2 ? r.right - breite : r.left;
  left = Math.max(8, Math.min(left, vw - breite - 8));
  let top = r.bottom + 6;
  if (top + hoehe > vh - 8 && r.top - hoehe - 6 > 8) top = r.top - hoehe - 6; // passt unten nicht: nach oben öffnen
  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(Math.max(8, top))}px`;
  ursprung(left, Math.max(8, top));
}

function popoverEinrichten(pop, fuellen) {
  const ausloeser = () => document.querySelectorAll(`[popovertarget="${pop.id}"]`);
  if (POPOVER_API) {
    pop.addEventListener("beforetoggle", (e) => {
      const offen = e.newState === "open";
      if (offen) fuellen(pop);
      ausloeser().forEach((b) => b.setAttribute("aria-expanded", offen ? "true" : "false"));
    });
    pop.addEventListener("toggle", (e) => { if (e.newState === "open") popAusrichten(pop, popAusloeser); });
  } else {
    // Ältere Browser: einfach ein-/ausblenden
    pop.hidden = true;
    document.addEventListener("click", (e) => {
      const t = e.target.closest(`[popovertarget="${pop.id}"]`);
      if (t) {
        e.preventDefault();
        if (pop.hidden) { fuellen(pop); pop.hidden = false; pop.classList.add("offen"); popAusrichten(pop, t); }
        else { pop.hidden = true; pop.classList.remove("offen"); }
      } else if (!pop.hidden && !pop.contains(e.target)) { pop.hidden = true; pop.classList.remove("offen"); }
    });
  }
  // Aktion im Menü gewählt → Menü zu
  pop.addEventListener("click", (e) => {
    if (!e.target.closest("[data-action], a[href]")) return;
    popSchliessen(pop);
    if (!$("nav-sheet").hidden) navSheet(false);
  });
  window.addEventListener("resize", () => popSchliessen(pop));
  window.addEventListener("hashchange", () => popSchliessen(pop));
}

function popSchliessen(pop) {
  if (POPOVER_API) { if (pop.matches(":popover-open")) pop.hidePopover(); }
  else { pop.hidden = true; pop.classList.remove("offen"); }
}

// ---------- Charakter-Switcher ----------
// Monogramm des aktiven RP-Charakters (Goldring) + Name + Rang + ⇅. Öffnet das Konto-Menü.
// In der Lackschiene steht nur das Monogramm, im „Mehr“-Menü (Handy) auch Name und Rang.
function charakterSwitcher({ imSheet = false } = {}) {
  const p = myProfile();
  const rang = (p && rangName(p)) || (state.isAdmin ? "Admin" : "Mitglied");
  const name = myName() || "Mein Konto";
  return html`<button type="button" class="char-switch ${imSheet ? "im-sheet" : ""}" popovertarget="char-pop" aria-haspopup="menu" aria-expanded="false"
      title="${name} – Charakter wechseln, Profil, Abmelden">
    <span class="char-marke-wrap"><span class="char-monogramm" aria-hidden="true">${initialen(name)}</span><span class="char-wechsel-badge" aria-hidden="true">⇅</span></span>
    <span class="char-text">
      <strong class="char-name">${name}</strong>
      <span class="char-rang">${rang}</span>
    </span>
    ${shellIcon("wechseln", "char-pfeil")}
  </button>`;
}

function charakterPopoverInhalt() {
  const k = state.konto;
  const mitCharakteren = k && k.art === "charakter" && Array.isArray(k.charaktere);
  const p = typeof kontoPerson === "function" ? kontoPerson() : null;
  const andere = mitCharakteren ? k.charaktere.filter((c) => !c.aktiv && c.id !== (state.me && state.me.id)) : [];
  const zeile = (c) => {
    const geht = typeof erreichbar === "function" ? erreichbar(c, p) : c.status === "frei";
    return html`<button type="button" role="menuitem" class="pop-zeile" ${geht ? html`data-action="charakter-wechseln" data-id="${c.id}"` : "disabled"}>
      <span class="avatar" style="background:var(--nigel-bg);color:var(--nigel-accent)">${initialen(c.name)}</span>
      <span class="pop-text"><strong>${c.name}</strong><small>${c.art === "mandant" ? "Mandantenportal" : c.rang || (c.status === "frei" ? "noch kein Rang" : c.status === "wartet" ? "wartet auf Freigabe" : c.status)}</small></span>
      ${geht ? shellIcon("pfeil", "pop-pfeil") : ""}
    </button>`;
  };
  const prof = myProfile();
  const ziel = themeAktuell() === "dark" ? "Helles Design" : "Dunkles Design";
  return html`
    <div class="pop-kopf">
      ${avatar(state.me && state.me.id, { gross: true, punkt: false })}
      <span class="pop-text"><strong>${myName()}</strong><small>${(prof && rangName(prof)) || ""}${state.isAdmin ? " · Admin" : ""}</small></span>
    </div>
    ${mitCharakteren ? html`
      <div class="pop-titel">Charakter wechseln</div>
      ${andere.length ? andere.map(zeile) : html`<p class="pop-leer">Keine weiteren Charaktere.</p>`}
      <button type="button" role="menuitem" class="pop-zeile ruhig" data-action="charakter-menue">${shellIcon("plus")}<span>Charaktere verwalten …</span></button>`
    : k && k.art === "mitglied" ? html`
      <button type="button" role="menuitem" class="pop-zeile" data-action="charakter-menue">${shellIcon("wechseln")}<span>Mit Discord verknüpfen …</span></button>` : ""}
    <hr>
    <button type="button" role="menuitem" class="pop-zeile" data-action="profil-bearbeiten">${shellIcon("profil")}<span>Mein Profil</span></button>
    ${prof ? html`<a role="menuitem" class="pop-zeile" href="#/team/${state.me.id}">${shellIcon("team")}<span>Meine Personalakte</span></a>` : ""}
    <a role="menuitem" class="pop-zeile" href="#/einstellungen">${shellIcon("einstellungen")}<span>Einstellungen</span><kbd class="pop-kbd">G E</kbd></a>
    <button type="button" role="menuitem" class="pop-zeile" data-action="theme-umschalten">${themeIcon()}<span class="theme-label">${ziel}</span></button>
    ${typeof kawaiiZeile === "function" ? kawaiiZeile("pop-zeile") : ""}
    <button type="button" role="menuitem" class="pop-zeile" data-action="tastenkuerzel">${shellIcon("tastatur")}<span>Tastenkürzel</span><kbd class="pop-kbd">?</kbd></button>
    <hr>
    <button type="button" role="menuitem" class="pop-zeile danger" data-action="logout">${shellIcon("abmelden")}<span>Abmelden</span></button>`;
}

popoverEinrichten($("char-pop"), (pop) => {
  pop.innerHTML = String(charakterPopoverInhalt());
  // Liste aktuell halten (neue Freigaben), ohne das Öffnen zu verzögern
  if (typeof kontoLaden === "function" && state.konto && state.konto.art === "charakter" && !ui.kontoFrisch) {
    ui.kontoFrisch = true;
    kontoLaden().then(() => { if (POPOVER_API ? pop.matches(":popover-open") : !pop.hidden) pop.innerHTML = String(charakterPopoverInhalt()); }, () => {});
    setTimeout(() => { ui.kontoFrisch = false; }, 30000);
  }
});

// ---------- Online-Liste ----------
function onlineAndere() {
  if (!state.me) return [];
  return [...state.online.keys()].filter((id) => id !== state.me.id && profileOf(id))
    .sort((a, b) => (onlineStatus(a) === "weg") - (onlineStatus(b) === "weg") || personName(a).localeCompare(personName(b), "de"));
}

popoverEinrichten($("online-pop"), (pop) => {
  const ids = onlineAndere();
  pop.innerHTML = String(html`
    <div class="pop-titel">Gerade online (${ids.length})</div>
    ${ids.map((id) => {
      const o = state.online.get(id);
      const akte = o ? [...o.akten].map((x) => byId("akten", x)).filter(Boolean)[0] : null;
      return html`<a class="pop-zeile" href="#/team/${id}">
        ${avatar(id)}
        <span class="pop-text"><strong>${personName(id)}</strong>
          <small>${onlineStatus(id) === "weg" ? "im Hintergrund" : akte ? html`in ${akte.number}` : "online"}</small></span></a>`;
    })}
    <hr>
    <a class="pop-zeile ruhig" href="#/team-heute">${shellIcon("mandanten")}<span>Team heute ansehen</span></a>`);
});

// ---------- Brotkrumen in der Kopfzeile ----------
// Gruppe / Bereich / Reiter oder Datensatz – Bereich und Reiter sind Links (eine Ebene zurück mit einem Klick)
function brotkrumenDetail(route) {
  if (!route.id) return null;
  const p = route.page;
  if (p === "akten") { const a = byId("akten", route.id); return a ? { text: html`<span class="mono">${a.number}</span>` } : null; }
  if (p === "mandanten") { const m = byId("mandanten", route.id); return m ? { text: m.name } : null; }
  if (p === "gesetze") { const b = byId("gesetzbuecher", route.id); return b ? { text: b.kuerzel } : null; }
  if (p === "team" && profileOf(route.id)) return { text: personName(route.id), vor: { text: "Mitglieder", href: "#/team" } };
  if (p === "finanzen" && typeof FINANZ_TABS !== "undefined") {
    const t = FINANZ_TABS.find((x) => x.key === route.id);
    return t ? { text: t.label, vor: { text: t.gruppe, href: `#/finanzen/${FINANZ_TABS.find((x) => x.gruppe === t.gruppe).key}` } } : null;
  }
  if (BEREICH_REITER[p]) { const r = aktiverReiter(p, route.id); return r && r.id ? { text: r.label } : null; }
  return null;
}

function kopfKontext(route) {
  const el = $("kopf-kontext");
  if (!el) return;
  const n = NAV.find((x) => x.page === route.page) || NAV[0];
  const detail = brotkrumenDetail(route);
  const sep = html`<span class="crumb-sep" aria-hidden="true">/</span>`;
  el.innerHTML = String(html`
    ${n.unten ? "" : html`<span class="crumb-gruppe">${n.gruppe}</span>${sep}`}
    ${detail ? html`<a class="crumb" href="${n.href}">${n.label}</a>${sep}
        ${detail.vor ? html`<a class="crumb" href="${detail.vor.href}">${detail.vor.text}</a>${sep}` : ""}
        <span class="crumb aktuell" aria-current="page">${detail.text}</span>`
      : html`<span class="crumb aktuell" aria-current="page">${n.label}</span>`}`);
}

// ---------- Such- & Befehlsleiste ----------
const cmd = { q: "", i: 0, items: [] };

function cmdAktionen() {
  const liste = [
    { titel: "Neue Akte anlegen", sub: "Leere Akte mit Aktenzeichen", kbd: "N", icon: "plus", recht: AKTIONS_RECHTE["akte-neu"], los: () => ACTIONS["akte-neu"]({}) },
    { titel: "Akte aus Material erstellen", sub: "Discord-Ticket oder Polizeiakte einfügen – Nigel baut die Akte", icon: "nigel", recht: "akten_schreiben", recht2: "ki_assistent", los: () => ACTIONS["akte-aus-material"]({}) },
    // Nur bei Suche (z. B. „termin“, „rechnung“, „neu“) – die Liste ohne Eingabe bleibt kurz.
    // In einer Akte bzw. beim Mandanten wird die Akte/der Mandant gleich vorausgewählt.
    { titel: "Neuen Termin anlegen", sub: "Verhandlung, Frist, Gespräch …", icon: "kalender", recht: AKTIONS_RECHTE["termin-neu"], nurBeiSuche: true,
      los: () => ACTIONS["termin-neu"]({ akte: cmdAkteId() }) },
    { titel: "Neue Aufgabe anlegen", sub: "Für dich oder jemanden im Team", icon: "dokument", recht: "termine_schreiben", nurBeiSuche: true,
      los: () => ACTIONS["aufgabe-neu"]({ akte: cmdAkteId() }) },
    { titel: "Neuen Mandanten anlegen", sub: "In die Mandantenkartei", icon: "mandanten", recht: AKTIONS_RECHTE["mandant-neu"], nurBeiSuche: true,
      los: () => ACTIONS["mandant-neu"]({}) },
    { titel: "Neue Rechnung schreiben", sub: "Im Briefkopf der Kanzlei", icon: "rechnung", recht: AKTIONS_RECHTE["rechnung-neu"], nurBeiSuche: true,
      los: () => ACTIONS["rechnung-neu"]({ akte: cmdAkteId(), mandant: cmdMandantId() }) },
    { titel: "§ Paragraph nachschlagen", sub: "Gesetzestexte durchsuchen", icon: "paragraph", recht: SEITEN_RECHTE.gesetze, los: () => { go("gesetze"); setTimeout(() => { const s = document.querySelector("#main [data-search]"); if (s) s.focus(); }, 60); } },
    { titel: "Strafkatalog öffnen", sub: "Delikte, Geldstrafe, Haft", icon: "gesetzbuch", recht: SEITEN_RECHTE.gesetzbuch, los: () => go("gesetzbuch") },
    { titel: "Kalender öffnen", sub: "Termine, Fristen, Aufgaben", icon: "kalender", recht: SEITEN_RECHTE.kalender, los: () => go("kalender") },
    { titel: "Nigel fragen", sub: "KI-Butler – auch mit K", kbd: "K", icon: "nigel", recht: "ki_assistent", los: () => { if (ACTIONS["ki-oeffnen"]) ACTIONS["ki-oeffnen"]({}); else go("nigel"); } },
    { titel: "Tastenkürzel anzeigen", sub: "Alle Abkürzungen auf einen Blick", kbd: "?", icon: "tastatur", los: () => tastenkuerzelZeigen() },
    { titel: "Design umschalten", sub: "Hell / Dunkel", icon: "einstellungen", los: () => ACTIONS["theme-umschalten"]() },
    { titel: "Kawaii-Modus ♡", sub: "An / aus – Pastell, Herzchen und Mochi", icon: "herz", los: () => ACTIONS["kawaii-umschalten"]({}) },
    { titel: "Glücksboxen ✦", sub: "Überraschungsboxen, Glücksrad, Spielautomat, Designs", icon: "boxen", los: () => go("boxen") },
    { titel: "Mein Profil bearbeiten", sub: "Anzeigename, Telefon, Anrede", icon: "profil", nurBeiSuche: true, los: () => ACTIONS["profil-bearbeiten"]({}) },
    { titel: "Charakter wechseln", sub: "Charaktere verwalten", icon: "wechseln", nurBeiSuche: true, los: () => ACTIONS["charakter-menue"]({}) },
  ];
  return liste.filter((a) => erlaubt(a.recht) && (!a.recht2 || erlaubt(a.recht2)));
}
// Akte bzw. Mandant der gerade offenen Seite (für „Neuer Termin“/„Neue Rechnung“ aus der Suchleiste)
function cmdAkteId() { const r = parseRoute(); return r.page === "akten" && r.id && byId("akten", r.id) ? r.id : null; }
function cmdMandantId() {
  const r = parseRoute();
  if (r.page === "mandanten" && r.id && byId("mandanten", r.id)) return r.id;
  const a = cmdAkteId() && byId("akten", cmdAkteId());
  return a && a.mandant_id ? a.mandant_id : null;
}

// ---------- „Gehe zu“: jede Seite und jeder Reiter (nach Rechten) ----------
function cmdSeiten() {
  const liste = [];
  const sichtbar = NAV.filter((n) => erlaubt(SEITEN_RECHTE[n.page]) && VIEWS[n.page]);
  for (const n of sichtbar) {
    liste.push({ titel: n.label, sub: n.unten ? "Bereich" : `Bereich · ${n.gruppe}`, href: n.href, icon: n.page, worte: n.worte, kbd: n.taste ? `G ${n.taste.toUpperCase()}` : "" });
    for (const r of bereichReiter(n.page).filter((x) => x.id)) {
      liste.push({ titel: `${n.label} → ${r.label}`, sub: "Reiter", href: `${n.page === "uebersicht" ? "#/heute" : n.href}/${r.id}`, icon: n.page, worte: `${r.worte || ""} ${n.worte || ""}` });
    }
    if (n.page === "einstellungen") liste.push({ titel: "Einstellungen → Persönlich", sub: "Profil, Darstellung, Charakter", href: n.href, icon: n.page, worte: BEREICH_REITER.einstellungen[0].worte });
    if (n.page === "team") liste.push({ titel: "Team → Mitglieder", sub: "Reiter", href: n.href, icon: n.page, worte: BEREICH_REITER.team[0].worte });
  }
  if (sichtbar.some((n) => n.page === "finanzen") && typeof finanzTabs === "function") {
    for (const t of finanzTabs()) liste.push({ titel: `Finanzen → ${t.label}`, sub: t.gruppe, href: `#/finanzen/${t.key}`, icon: "finanzen", worte: `${t.gruppe} ${t.key === "bilanz" ? "guv gewinn verlust" : ""}` });
  }
  const ich = profileOf(state.me && state.me.id);
  if (ich) liste.push({ titel: "Meine Personalakte", sub: "Team", href: `#/team/${state.me.id}`, icon: "team", worte: "ich mein personal vermerke urlaub übergabe" });
  liste.push(
    { titel: "Pinnwand", sub: "Heute · Ankündigungen und Dienstanweisungen", href: "#/pinnwand", icon: "uebersicht", worte: "ankündigung dienstanweisung lesebestätigung schwarzes brett" },
    { titel: "Team heute", sub: "Heute · wer ist da, wer hat was", href: "#/team-heute", icon: "uebersicht", worte: "online urlaub arbeitslast" },
    { titel: "Leitfaden „Abhandlung einer Straftat“", sub: "Öffentliche Anleitung (eigene Seite)", extern: "leitfaden/straftat.html?v=104", icon: "leitfaden", worte: "anleitung ablauf festnahme straftat" },
  );
  return liste;
}

// ---------- Zuletzt geöffnet (je Konto im Browser gemerkt) ----------
const VERLAUF_PREFIX = "wiwang-zuletzt-";
const VERLAUF_MAX = 12;
function verlaufLaden() {
  if (!state.me) return [];
  try { return JSON.parse(localStorage.getItem(VERLAUF_PREFIX + state.me.id) || "[]") || []; } catch { return []; }
}
// Adresse auf ihren Kern kürzen: Akte statt Akte/Reiter, Wand und Gerichtssaal zählen als die Akte
function verlaufSchluessel(route) {
  if (["akten", "wand", "gerichtssaal"].includes(route.page)) return route.id ? `#/akten/${route.id}` : "#/akten";
  if (route.page === "uebersicht") return route.id ? `#/heute/${route.id}` : null; // „Heute“ ist ohnehin ein Klick entfernt
  if (!VIEWS[route.page]) return null;
  return `#/${route.page}${route.id ? `/${route.id}` : ""}`;
}
let verlaufZuletzt = null;
RENDER_HOOKS.push((route) => {
  if (!state.me || document.body.classList.contains("im-portal")) return;
  const key = verlaufSchluessel(route);
  if (!key || key === verlaufZuletzt) return;
  verlaufZuletzt = key;
  const liste = [{ h: key, t: Date.now() }, ...verlaufLaden().filter((x) => x.h !== key)].slice(0, VERLAUF_MAX);
  try { localStorage.setItem(VERLAUF_PREFIX + state.me.id, JSON.stringify(liste)); } catch {}
});
// Was hinter einer gemerkten Adresse steckt (null, wenn es sie nicht mehr gibt oder sie nicht erlaubt ist)
function verlaufZiel(h) {
  const [page, id] = h.replace(/^#\//, "").split("/");
  const seite = SEITEN_ALIAS[page] || page;
  if (!erlaubt(SEITEN_RECHTE[seite]) || !VIEWS[seite]) return null;
  if (seite === "akten" && id) {
    const a = byId("akten", id);
    return a ? { titel: `${a.number} · ${a.title}`, sub: `Akte · ${mandantName(a)} · ${a.status}`, icon: "akten" } : null;
  }
  if (seite === "mandanten" && id) { const m = byId("mandanten", id); return m ? { titel: m.name, sub: "Mandant", icon: "mandanten" } : null; }
  if (seite === "gesetze" && id) { const b = byId("gesetzbuecher", id); return b ? { titel: `${b.kuerzel} – ${b.titel}`, sub: "Gesetzbuch", icon: "gesetze" } : null; }
  if (seite === "team" && id && profileOf(id)) return { titel: personName(id), sub: "Personalakte", icon: "team" };
  const n = NAV.find((x) => x.page === seite);
  if (!n) return null;
  const detail = brotkrumenDetail({ page: seite, id: id || null });
  if (id && !detail) return null;
  return { titel: detail ? `${n.label} → ${typeof detail.text === "string" ? detail.text : n.label}` : n.label, sub: "Seite", icon: seite };
}
function verlaufEintraege(max = 6) {
  const jetzt = verlaufSchluessel(parseRoute());
  return verlaufLaden().filter((x) => x.h !== jetzt)
    .map((x) => { const z = verlaufZiel(x.h); return z ? { ...z, href: x.h, gruppe: "Zuletzt geöffnet" } : null; })
    .filter(Boolean).slice(0, max);
}

function cmdEintraege(q) {
  const aktionen = cmdAktionen().filter((a) => (q || !a.nurBeiSuche) && matches(q, a.titel, a.sub)).map((a) => ({ ...a, gruppe: "Schnellaktionen" }));
  if (!q) {
    const zuletzt = verlaufEintraege();
    // Noch nichts geöffnet (neuer Browser): die zuletzt aktiven Akten der Kanzlei
    const aktiv = !zuletzt.length && darf("akten_lesen") ? [...state.akten].filter((a) => a.status !== "Geschlossen")
      .sort((a, b) => zuletztAktiv(b) - zuletztAktiv(a)).slice(0, 5)
      .map((a) => ({ gruppe: "Zuletzt aktive Akten", titel: `${a.number} · ${a.title}`, sub: `${mandantName(a)} · ${a.status}`, href: `#/akten/${a.id}`, icon: "akten" })) : [];
    return [...zuletzt, ...aktiv, ...aktionen];
  }
  const seiten = cmdSeiten().filter((x) => matches(q, x.titel, x.sub, x.worte)).slice(0, 6).map((x) => ({ ...x, gruppe: "Gehe zu" }));
  const treffer = typeof globaleSuche === "function" ? globaleSuche(q) : [];
  const icons = { Akten: "akten", Mandanten: "mandanten", Beteiligte: "mandanten", Kollegen: "team", Verlauf: "dokument", Beweismittel: "dokument", Termine: "kalender", Aufgaben: "kalender", Rechnungen: "rechnung", Gesetze: "gesetze", Strafkatalog: "gesetzbuch" };
  return [...seiten, ...aktionen, ...treffer.flatMap((g) => g.items.map((i) => ({ gruppe: g.titel, titel: i.titel, sub: i.sub, href: i.href, icon: icons[g.titel] || "dokument" })))];
}

function cmdZeichnen() {
  const liste = $("cmd-liste");
  if (!liste) return;
  cmd.items = cmdEintraege(cmd.q.trim());
  cmd.i = Math.min(cmd.i, Math.max(0, cmd.items.length - 1));
  let gruppe = null;
  liste.innerHTML = String(cmd.items.length ? html`${cmd.items.map((it, i) => {
    const kopf = it.gruppe !== gruppe ? html`<div class="cmd-gruppe" role="presentation">${it.gruppe}</div>` : "";
    gruppe = it.gruppe;
    return html`${kopf}<div class="cmd-item ${i === cmd.i ? "aktiv" : ""}" role="option" id="cmd-i-${i}" aria-selected="${i === cmd.i}" data-i="${i}">
      ${shellIcon(it.icon)}<span class="cmd-item-text"><strong>${it.titel}</strong>${it.sub ? html`<small>${it.sub}</small>` : ""}</span>
      ${it.kbd ? html`<kbd>${it.kbd}</kbd>` : ""}</div>`;
  })}` : html`<p class="cmd-leer">Nichts gefunden für „${cmd.q}“.</p>`);
  const inp = $("cmd-q");
  if (inp) inp.setAttribute("aria-activedescendant", cmd.items.length ? `cmd-i-${cmd.i}` : "");
  const aktiv = liste.querySelector(".cmd-item.aktiv");
  if (aktiv) aktiv.scrollIntoView({ block: "nearest" });
}

function cmdAusfuehren(i) {
  const it = cmd.items[i];
  if (!it) return;
  $("cmd-dialog").close();
  if (it.extern) location.href = it.extern;
  else if (it.href) { if (location.hash === it.href) render(); else location.hash = it.href; }
  else if (it.los) it.los();
}

function cmdOeffnen(start = "") {
  if (!state.loaded) return;
  const dlg = $("cmd-dialog");
  cmd.q = start;
  cmd.i = 0;
  dlg.innerHTML = String(html`
    <div class="cmd-kopf">
      ${shellIcon("suche")}
      <input id="cmd-q" type="search" value="${start}" placeholder="Akte, Mandant, Paragraph, Seite … oder Befehl" autocomplete="off" spellcheck="false"
        role="combobox" aria-expanded="true" aria-controls="cmd-liste" aria-label="Suchen oder Befehl">
      <button type="button" class="btn ghost small cmd-zu" data-close aria-label="Schließen"><kbd>Esc</kbd></button>
    </div>
    <div class="cmd-liste" id="cmd-liste" role="listbox" aria-label="Ergebnisse"></div>
    <div class="cmd-fuss"><span><kbd>↑</kbd><kbd>↓</kbd> auswählen</span><span><kbd>Enter</kbd> öffnen</span><span><kbd>Esc</kbd> schließen</span></div>`);
  dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
  if (!dlg.open) dlg.showModal();
  cmdZeichnen();
  const inp = $("cmd-q");
  inp.focus();
  const cmdZeichnenDebounced = debounce(cmdZeichnen, 90);
  inp.addEventListener("input", () => { cmd.q = inp.value; cmd.i = 0; cmdZeichnenDebounced(); });
  inp.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!cmd.items.length) return;
      cmd.i = (cmd.i + (e.key === "ArrowDown" ? 1 : -1) + cmd.items.length) % cmd.items.length;
      cmdZeichnen();
    } else if (e.key === "Enter") {
      e.preventDefault();
      cmdAusfuehren(cmd.i);
    }
  });
}

$("cmd-dialog").addEventListener("click", (e) => {
  const it = e.target.closest(".cmd-item");
  if (it) return cmdAusfuehren(Number(it.dataset.i));
  if (e.target === e.currentTarget) e.currentTarget.close(); // Klick auf den Hintergrund
});
$("cmd-dialog").addEventListener("mousemove", (e) => {
  const it = e.target.closest(".cmd-item");
  if (it && Number(it.dataset.i) !== cmd.i) { cmd.i = Number(it.dataset.i); $("cmd-dialog").querySelectorAll(".cmd-item").forEach((x) => x.classList.toggle("aktiv", x === it)); }
});

function tastenkuerzelZeigen() {
  const gruppen = [
    ["Überall", [
      ["/", "Suchen: Suchfeld der Seite – sonst Such- & Befehlsleiste"], ["Strg K", "Such- & Befehlsleiste öffnen"],
      ["N", "Neue Akte anlegen"], ["B", "Benachrichtigungen öffnen/schließen"], ["K", "Nigel (iFruit-Handy) öffnen/schließen"],
      ["Strg Enter", "Im Textfeld: Formular absenden bzw. speichern"], ["Esc", "Dialog, Menü oder Handy schließen"], ["?", "Diese Übersicht"],
    ]],
    ["Gehe zu (erst G, dann der Buchstabe)", NAV.filter((n) => n.taste && erlaubt(SEITEN_RECHTE[n.page]) && VIEWS[n.page] && (!n.zeigen || n.zeigen()))
      .map((n) => [`G ${n.taste.toUpperCase()}`, n.label])],
    ["In einer Akte", [
      ["[", "Aktenliste ein-/ausblenden"], ["Strg Enter", "Sachverhalt speichern (beim Bearbeiten)"],
    ]],
    ["Im Kalender", [
      ["← →", "Vorige bzw. nächste Woche (Monat)"], ["T", "Zu heute springen"],
    ]],
    ["Ermittlungswand", [
      ["+ -", "Hinein- und herauszoomen"], ["0", "Ganze Wand einpassen"], ["Entf", "Gewählte Karte oder Faden abnehmen"],
    ]],
  ];
  openDialog({
    title: "Tastenkürzel",
    body: html`${gruppen.map(([titel, zeilen]) => html`<h3 class="kuerzel-titel">${titel}</h3>
      <dl class="kuerzel-liste ${zeilen.length > 6 && titel.startsWith("Gehe") ? "spalten" : ""}">${zeilen.map(([k, t]) => html`<div><dt>${k.split(" ").map((x) => html`<kbd>${x}</kbd>`)}</dt><dd>${t}</dd></div>`)}</dl>`)}`,
  });
}

Object.assign(ACTIONS, {
  "cmd-oeffnen": () => cmdOeffnen(),
  "tastenkuerzel": () => tastenkuerzelZeigen(),
});

// Strg/⌘ + K öffnet die Befehlsleiste überall (auch aus Eingabefeldern)
document.addEventListener("keydown", (e) => {
  if (!state.loaded || !(e.ctrlKey || e.metaKey) || e.altKey || e.key.toLowerCase() !== "k") return;
  if (document.body.classList.contains("im-portal")) return;
  e.preventDefault();
  const dlg = $("cmd-dialog");
  if (dlg.open) dlg.close(); else { closeDialogs(); cmdOeffnen(); }
});

// ---------- „+ Neu“ in der Kopfleiste: alles Anlegbare an einer Stelle ----------
// In einer Akte bzw. bei einem Mandanten geht der Bezug gleich mit (Termin zur Akte, Rechnung an den Mandanten …).
const NEU_MIT_AKTE = ["termin-neu", "aufgabe-neu", "rechnung-neu"];
function neuPopInhalt() {
  const akteId = cmdAkteId();
  const mandantId = cmdMandantId();
  const akte = akteId && byId("akten", akteId);
  const mandant = mandantId && byId("mandanten", mandantId);
  const bezug = (p) => {
    if (akte && NEU_MIT_AKTE.includes(p.action)) return { akte: akte.id, mandant: p.action === "rechnung-neu" ? mandantId : null, text: `zur Akte ${akte.number}` };
    if (!akte && mandant && p.action === "rechnung-neu") return { mandant: mandant.id, text: `an ${mandant.name}` };
    if (!akte && mandant && p.action === "akte-neu") return { mandant: mandant.id, text: `für ${mandant.name}` };
    return null;
  };
  return html`<div class="pop-titel">Neu anlegen</div>
    ${schnellNeuPunkte().map((p) => {
      const b = bezug(p);
      return html`<button type="button" role="menuitem" class="pop-zeile" data-action="${p.action}"${b && b.akte ? html` data-akte="${b.akte}"` : ""}${b && b.mandant ? html` data-mandant="${b.mandant}"` : ""}>
        ${navIcon(p.icon)}<span class="pop-text"><strong>${p.titel}</strong><small>${b ? b.text : p.sub}</small></span>
        ${p.action === "akte-neu" ? html`<kbd class="pop-kbd">N</kbd>` : ""}</button>`;
    })}`;
}
if ($("neu-pop")) popoverEinrichten($("neu-pop"), (pop) => { pop.innerHTML = String(neuPopInhalt()); });
// Knopf nur zeigen, wenn es etwas anzulegen gibt
RENDER_HOOKS.push(() => { const b = $("neu-btn"); if (b) b.hidden = !schnellNeuPunkte().length; });

// ---------- Tastenkürzel „G, dann Buchstabe“: zu jedem Bereich springen ----------
// G H Heute · G A Akten · G M Mandanten · G K Kalender · G G Gesetze · G S Strafkatalog · G N Nigel
// G F Finanzen · G T Team · G P Portale · G E Einstellungen. Nach G erscheint kurz eine Übersicht.
const gSprung = { aktiv: false, timer: null };
function gSprungEnde() {
  gSprung.aktiv = false;
  clearTimeout(gSprung.timer);
  const h = $("g-hinweis");
  if (h) h.remove();
}
function gSprungZiele() {
  return NAV.filter((n) => n.taste && erlaubt(SEITEN_RECHTE[n.page]) && VIEWS[n.page] && (!n.zeigen || n.zeigen()));
}
function gSprungStart() {
  gSprung.aktiv = true;
  clearTimeout(gSprung.timer);
  gSprung.timer = setTimeout(gSprungEnde, 1800);
  let h = $("g-hinweis");
  if (!h) { h = document.createElement("div"); h.id = "g-hinweis"; h.className = "g-hinweis"; h.setAttribute("role", "status"); document.body.appendChild(h); }
  h.innerHTML = String(html`<strong>Gehe zu …</strong>
    <span class="g-ziele">${gSprungZiele().map((n) => html`<span><kbd>${n.taste.toUpperCase()}</kbd>${n.label}</span>`)}</span>`);
}
document.addEventListener("keydown", (e) => {
  if (!state.loaded || !document.body.classList.contains("in-app") || document.body.classList.contains("im-portal")) return;
  if (e.metaKey || e.ctrlKey || e.altKey) { if (gSprung.aktiv) gSprungEnde(); return; }
  if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
  if (document.querySelector("dialog[open]")) return;
  const taste = (e.key || "").toLowerCase();
  if (gSprung.aktiv) {
    if (["shift", "capslock"].includes(taste)) return;
    e.preventDefault();
    e.stopImmediatePropagation(); // nicht zusätzlich N, K, B, T … auslösen
    gSprungEnde();
    const ziel = gSprungZiele().find((n) => n.taste === taste);
    if (ziel) { if (location.hash === ziel.href || (ziel.href === "#/" && !location.hash)) render(); else location.hash = ziel.href; }
    return;
  }
  if (taste === "g" && !e.shiftKey && !e.repeat) {
    e.preventDefault();
    e.stopImmediatePropagation();
    gSprungStart();
  }
}, true);
window.addEventListener("blur", () => { if (gSprung.aktiv) gSprungEnde(); });
