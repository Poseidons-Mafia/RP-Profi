// =============================================================
//  Wiwang Law – Portale (#/portale[/<reiter>])
//
//  Die Kanzlei betreibt zwei Portale für Außenstehende. Alles, was über
//  sie hereinkommt, und wer hineinkommt, steht hier an einem Ort:
//  • Übersicht: beide Portale auf einen Blick, was auf Freigabe wartet,
//    alle Fremdzugänge in einer Tabelle mit Suche und Filter
//  • Mandantenportal: Anliegen (Notruf, Rückruf, neue Angelegenheit),
//    Portal-Anträge, Bewertungen und alle Portal-Zugänge
//    (Recht „Mandanten lesen“, bearbeiten mit „Mandanten bearbeiten“)
//  • Staatsanwaltschaft: Handlungsbedarf, Anfragen, freigegebene Akten
//    und der gemeinsame StA-Zugang (sehen mit „Staatsanwaltschaft lesen“,
//    Zugang verwalten mit „Personal bearbeiten“)
//  Früher: „Zugänge“ (#/zugaenge…) und Mandanten → Mandantenportal
//  (#/mandanten/portal) – alte Links leitet parseRoute() hierher um.
//  Die Konten der Kanzlei-Mitglieder stehen unter Team → Konten (js/team.js).
// =============================================================

ui.zugaenge = { q: "", filter: "alle" };

// Beim Start (und nach Änderungen) alles laden, was die Seite und die Zähler brauchen
function zugaengeLaden() {
  if (darf("mandanten_lesen") && ui.portalZugaenge === null && typeof ladePortalZugaenge === "function") ladePortalZugaenge();
  if (typeof staBereit === "function" && staBereit() && (darf("sta_lesen") || darf("personal_verwalten")) && ui.staZugaenge === null) ladeStaZugaenge();
  if (state.isAdmin && ui.konten === null && typeof ladeKonten === "function") ladeKonten();
}

// Registrierungen von Kanzlei-Charakteren, die auf den Admin warten (stehen unter Team → Konten)
const kanzleiAntraege = () => (state.isAdmin && typeof kontenOffen === "function" ? kontenOffen().filter(({ c }) => c.art !== "mandant") : []);
// Anträge auf das Mandantenportal (stehen unter Portale → Mandantenportal)
const mandantenAntraege = () => (darf("mandanten_lesen") && typeof portalAntraege === "function" ? portalAntraege() : []);
// Was im Mandantenportal auf die Kanzlei wartet: offene Anliegen und Anträge
const mandantenportalOffen = () => (darf("mandanten_lesen")
  ? (typeof offeneAnliegen === "function" ? offeneAnliegen().filter((x) => x.status === "offen").length : 0) + mandantenAntraege().length : 0);

// Alle Fremdzugänge (Mandanten + StA) als einheitliche Zeilen
function fremdzugaenge() {
  const zeilen = [];
  if (darf("mandanten_lesen")) {
    for (const z of (typeof portalZugaenge === "function" ? portalZugaenge() : []).filter((x) => x.status === "frei" || x.status === "gesperrt")) {
      const m = z.mandant_id && byId("mandanten", z.mandant_id);
      zeilen.push({
        art: "mandant", name: z.name, gesperrt: z.status === "gesperrt" || z.person_status === "gesperrt",
        zuletzt: z.zuletzt_aktiv, seit: z.freigegeben_am || z.created_at,
        gehoert: m ? html`<a href="#/mandanten/${m.id}">${m.name}</a>` : html`<span class="muted">keinem Kartei-Eintrag</span>`,
        anmeldung: discordZeile(z), status: zugangStatusBadge(z), href: "#/portale/mandanten",
        suche: [z.name, m && m.name, z.discord_name, z.discord_benutzer],
      });
    }
  }
  if (darf("sta_lesen") || darf("personal_verwalten")) {
    for (const z of ui.staZugaenge || []) {
      zeilen.push({
        art: "sta", name: z.name, gesperrt: z.gesperrt, zuletzt: z.zuletzt_aktiv, seit: z.created_at,
        gehoert: html`<span>Behörde · gemeinsamer Zugang</span>`,
        anmeldung: z.email ? html`<span class="mono small">${z.email}</span>` : html`<span class="small muted">E-Mail und Passwort</span>`,
        status: z.gesperrt ? html`<span class="badge alert">gesperrt</span>` : html`<span class="badge ok">aktiv</span>`,
        href: "#/portale/sta", suche: [z.name, z.email, "Staatsanwaltschaft"],
      });
    }
  }
  return zeilen.sort((a, b) => new Date(b.zuletzt || 0) - new Date(a.zuletzt || 0));
}

VIEWS.portale = (route) => {
  zugaengeLaden();
  const aktiv = aktiverReiter("portale", route.id);
  const nSta = typeof staNavZahl === "function" ? staNavZahl() : 0;
  const nMandant = mandantenportalOffen();
  const inhalt = { "": portaleUebersicht, mandanten: portaleMandanten, sta: portaleSta }[aktiv ? aktiv.id : ""] || portaleUebersicht;
  return html`
    <div class="page portale-seite">
      <div class="page-head"><div><h1>Portale</h1>
        <p class="muted">Mandantenportal und Portal der Staatsanwaltschaft – was dort hereinkommt und wer Zugang hat.</p></div></div>
      ${reiterLeiste("portale", aktiv, {
        zahlen: { mandanten: nMandant, sta: nSta },
        titel: { mandanten: "offene Anliegen und Anträge – stehen auch unter „Zu erledigen“", sta: "die Staatsanwaltschaft wartet auf eine Antwort" },
      })}
      ${inhalt()}
    </div>`;
};

// ---------- Übersicht ----------
function portaleUebersicht() {
  const mAntraege = mandantenAntraege();
  const alle = fremdzugaenge();
  const staListe = ui.staZugaenge;
  const sta = staListe && staListe[0];
  const zeigtMandant = darf("mandanten_lesen");
  const zeigtSta = bereichReiter("portale").some((r) => r.id === "sta");
  const f = ui.zugaenge;
  const liste = alle
    .filter((z) => f.filter === "alle" || (f.filter === "gesperrt" ? z.gesperrt : z.art === f.filter))
    .filter((z) => matches(f.q, ...z.suche));
  const chip = (k, l, n) => html`<button type="button" class="filter-chip ${f.filter === k ? "active" : ""}" aria-pressed="${f.filter === k}" data-action="zugaenge-filter" data-filter="${k}">${l}${n !== undefined ? html` <span class="muted">${n}</span>` : ""}</button>`;
  const gesperrt = alle.filter((z) => z.gesperrt).length;
  const anliegen = typeof offeneAnliegen === "function" ? offeneAnliegen().filter((x) => x.status === "offen").length : 0;
  const bewertungen = state.portal_bewertungen || [];
  const schnitt = bewertungen.length ? bewertungen.reduce((s, b) => s + b.sterne, 0) / bewertungen.length : 0;
  const staBedarf = typeof staAktenMitBedarf === "function" ? staAktenMitBedarf().length : 0;
  const staAnfragen = state.sta_anfragen.filter((x) => x.status === "offen").length;
  const staFrei = state.sta_akten.filter((f2) => { const a = byId("akten", f2.akte_id); return a && a.status !== "Geschlossen"; }).length;
  return html`
    <div class="portal-paar">
      ${zeigtMandant ? html`<section class="card portal-karte">
        <div class="card-head"><h2>${navIcon("mandanten")} Mandantenportal</h2><a class="btn small" href="#/portale/mandanten">Öffnen</a></div>
        <div class="kpi-reihe" role="list">
          <div role="listitem">${kpiKachel({ label: "Offene Anliegen", n: anliegen, ton: "warning", href: "#/portale/mandanten", hinweis: "Notruf, Rückruf, neue Angelegenheit", ruhigText: "Nichts offen" })}</div>
          <div role="listitem">${kpiKachel({ label: "Warten auf Freigabe", n: mAntraege.length, ton: "warning", href: "#/portale/mandanten", hinweis: "Portal-Anträge", ruhigText: "Keine Anträge" })}</div>
        </div>
        <p class="small muted">${joinHtml([anzahl(alle.filter((z) => z.art === "mandant" && !z.gesperrt).length, "aktiver Zugang", "aktive Zugänge"),
          bewertungen.length ? html`Ø ${fmt.zahl(Math.round(schnitt * 10) / 10)} Sterne aus ${anzahl(bewertungen.length, "Bewertung", "Bewertungen")}` : "noch keine Bewertungen"])}</p>
      </section>` : ""}
      ${zeigtSta ? html`<section class="card portal-karte">
        <div class="card-head"><h2>${navIcon("sta")} Staatsanwaltschaft</h2><a class="btn small" href="#/portale/sta">Öffnen</a></div>
        ${darf("sta_lesen") ? html`<div class="kpi-reihe" role="list">
          <div role="listitem">${kpiKachel({ label: "Akten mit Handlungsbedarf", n: staBedarf, ton: "danger", href: "#/portale/sta", hinweis: "StA wartet auf Antwort", ruhigText: "Nichts offen" })}</div>
          <div role="listitem">${kpiKachel({ label: "Offene Anfragen", n: staAnfragen, ton: "warning", href: "#/portale/sta", hinweis: "Termin- und Kontaktanfragen", ruhigText: "Keine Anfragen" })}</div>
        </div>` : ""}
        <p class="small muted">${joinHtml([darf("sta_lesen") ? anzahl(staFrei, "laufende Akte freigegeben", "laufende Akten freigegeben") : null,
          staListe === null ? "Zugang wird geladen …" : sta ? (sta.gesperrt ? "Zugang gesperrt" : `Zugang aktiv${sta.zuletzt_aktiv ? `, zuletzt angemeldet ${fmt.relativ(sta.zuletzt_aktiv)}` : ""}`) : "noch kein Zugang"].filter(Boolean))}</p>
      </section>` : ""}
    </div>

    ${mAntraege.length || (zeigtSta && staListe && !sta && darf("personal_verwalten")) ? html`<section class="card">
      <div class="card-head"><h2>Wartet auf Freigabe</h2><span class="muted small">${anzahl(mAntraege.length, "Antrag", "Anträge")}</span></div>
      <ul class="rows">
        ${mAntraege.map((z) => html`<li><div class="grow">
            <div class="title">${z.name} <span class="badge mandant">Mandantenportal</span></div>
            <div class="meta">${joinHtml([html`Discord ${z.discord_name || "–"}${z.discord_benutzer ? ` (@${z.discord_benutzer})` : ""}`,
              z.vorschlag && byId("mandanten", z.vorschlag) ? html`passt zu <a href="#/mandanten/${z.vorschlag}">${byId("mandanten", z.vorschlag).name}</a>` : "nicht in der Kartei",
              `beantragt ${fmt.relativ(z.created_at)}`, z.notiz ? `„${truncate(z.notiz, 80)}“` : null].filter(Boolean))}</div></div>
          <div class="tools nowrap"><button class="btn small primary" data-action="zugang-freigeben" data-id="${z.id}">Freigeben</button>
            <button class="btn small danger" data-action="zugang-aktion" data-aktion="ablehnen" data-id="${z.id}">Ablehnen</button></div></li>`)}
        ${zeigtSta && staListe && !sta && darf("personal_verwalten") ? html`<li><div class="grow">
            <div class="title">Staatsanwaltschaft <span class="badge sta">StA</span></div>
            <div class="meta">Noch kein Zugang eingerichtet – ohne ihn kann die StA das Portal nicht nutzen.</div></div>
          <div class="tools nowrap"><button class="btn small primary" data-action="sta-zugang-neu">Zugang anlegen</button></div></li>` : ""}
      </ul>
    </section>` : ""}

    <section class="card">
      <div class="card-head"><h2>Alle Zugänge</h2><span class="muted small">Mandanten und Staatsanwaltschaft</span></div>
      <div class="crm-filterleiste">
        <div class="search"><input type="search" id="zugaenge-q" data-search data-input="zugaenge-q" value="${f.q}" placeholder="Name, Discord, E-Mail …" aria-label="Zugänge durchsuchen"></div>
        <div class="filter-chips" role="group" aria-label="Filter">
          ${chip("alle", "Alle", alle.length)}${zeigtMandant ? chip("mandant", "Mandanten", alle.filter((z) => z.art === "mandant").length) : ""}
          ${zeigtSta ? chip("sta", "Staatsanwaltschaft", alle.filter((z) => z.art === "sta").length) : ""}${chip("gesperrt", "Gesperrt", gesperrt)}
        </div>
      </div>
      ${liste.length ? html`<div class="table-wrap"><table class="table zugaenge-tabelle">
        <thead><tr><th>Name</th><th>Art</th><th>Gehört zu</th><th>Anmeldung</th><th>Status</th><th>Zuletzt aktiv</th><th></th></tr></thead>
        <tbody>${liste.map((z) => html`<tr>
          <td><strong>${z.name}</strong></td>
          <td>${z.art === "sta" ? html`<span class="badge sta">Staatsanwaltschaft</span>` : html`<span class="badge mandant">Mandant</span>`}</td>
          <td>${z.gehoert}</td>
          <td>${z.anmeldung}</td>
          <td>${z.status}</td>
          <td class="nowrap small">${z.zuletzt ? fmt.relativ(z.zuletzt) : "noch nie"}</td>
          <td class="right"><a class="btn small" href="${z.href}">Verwalten</a></td>
        </tr>`)}</tbody></table></div>`
        : html`<p class="empty">${alle.length ? "Nichts gefunden." : "Noch keine Zugänge."}</p>`}
      <p class="small muted">Die Konten der Kanzlei-Mitglieder (Discord und Charaktere) stehen ${state.isAdmin ? html`unter <a href="#/team/konten">Team → Konten</a>` : "beim Admin unter Team → Konten"}.</p>
    </section>`;
}

// ---------- Mandantenportal: Anliegen, Anträge, Bewertungen, Zugänge ----------
function portaleMandanten() {
  if (ui.portalZugaenge === null) ladePortalZugaenge();
  return html`
    ${anliegenKarte()}
    ${portalAntraegeKarte()}
    ${bewertungenKarte()}
    ${portalZugaengeKarte()}
    <p class="small muted">Welche Akten ein Mandant zusätzlich sieht (Mitmandant, Vertreter …): in der Akte unter Beteiligte → Mandantenportal.
      Was er in einer Akte sieht: alles, was ihr im Verlauf oder bei den Beweisen „für Mandant sichtbar“ macht.</p>`;
}

// ---------- Staatsanwaltschaft: Arbeit mit der StA (nur mit „Staatsanwaltschaft lesen“) und der gemeinsame Zugang ----------
function portaleSta() {
  if (ui.staZugaenge === null) ladeStaZugaenge();
  return html`
    ${darf("sta_lesen") ? staArbeit() : ""}
    ${staZugangKarte()}
    <section class="card">
      <h2>Was dieser Zugang darf</h2>
      ${staSichtbarkeitsListe()}
      <p class="small muted">Freigaben, Nachrichten, Unterlagen und den Verhandlungsstand einer Akte bearbeitet ihr in der Akte im Reiter „Staatsanwaltschaft“.</p>
    </section>
    ${staErklaerung()}`;
}

Object.assign(ACTIONS, {
  "zugaenge-filter": (d) => {
    ui.zugaenge.filter = d.filter || "alle";
    const r = parseRoute();
    if (r.page !== "portale" || r.id) go("portale"); else render();
  },
});
INPUTS["zugaenge-q"] = (el) => { ui.zugaenge.q = el.value; scheduleRender(); };
