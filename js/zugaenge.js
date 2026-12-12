// =============================================================
//  Wiwang Law – Zugänge (zentrale Kontoverwaltung)
//
//  Alle Zugänge zur Website an einem Ort (#/zugaenge[/<reiter>]):
//  • Übersicht: was auf Freigabe wartet + alle Fremdzugänge (Mandanten
//    und Staatsanwaltschaft) in einer Tabelle mit Suche und Filter
//  • Mandanten: Portal-Anträge und Portal-Zugänge (Recht „Mandanten lesen“,
//    freigeben/sperren mit „Mandanten bearbeiten“)
//  • Staatsanwaltschaft: die Arbeit mit der StA (Handlungsbedarf, Anfragen,
//    freigegebene Akten – früher eigener Menüpunkt „StA-Portal“) und der
//    gemeinsame StA-Zugang (sehen mit „Staatsanwaltschaft lesen“, verwalten
//    mit „Personal bearbeiten“)
//  • Kanzlei-Konten: Discord-Konten und Charaktere der Mitglieder (nur Admin,
//    früher Personal → Accounts)
//  Anliegen und Bewertungen der Mandanten bleiben unter Mandanten → Mandantenportal.
// =============================================================

ui.zugaenge = { q: "", filter: "alle" };

const ZUGAENGE_REITER = [
  { key: "", label: "Übersicht", zeigen: () => true },
  { key: "mandanten", label: "Mandanten", zeigen: () => darf("mandanten_lesen") },
  { key: "sta", label: "Staatsanwaltschaft", zeigen: () => typeof staBereit === "function" && staBereit() && (darf("sta_lesen") || darf("personal_verwalten")) },
  { key: "kanzlei", label: "Kanzlei-Konten", zeigen: () => state.isAdmin },
];
const zugaengeReiter = () => ZUGAENGE_REITER.filter((r) => r.zeigen());

// Beim Start (und nach Änderungen) alles laden, was die Seite und der Zähler im Menü brauchen
function zugaengeLaden() {
  if (darf("mandanten_lesen") && ui.portalZugaenge === null && typeof ladePortalZugaenge === "function") ladePortalZugaenge();
  if (typeof staBereit === "function" && staBereit() && (darf("sta_lesen") || darf("personal_verwalten")) && ui.staZugaenge === null) ladeStaZugaenge();
  if (state.isAdmin && ui.konten === null && typeof ladeKonten === "function") ladeKonten();
}

// Registrierungen von Kanzlei-Charakteren, die auf den Admin warten (Mandanten-Anträge zählen bei den Mandanten)
const kanzleiAntraege = () => (state.isAdmin && typeof kontenOffen === "function" ? kontenOffen().filter(({ c }) => c.art !== "mandant") : []);
const mandantenAntraege = () => (darf("mandanten_lesen") && typeof portalAntraege === "function" ? portalAntraege() : []);

function zugaengeNavZahl() {
  return mandantenAntraege().length + kanzleiAntraege().length;
}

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
        anmeldung: discordZeile(z), status: zugangStatusBadge(z), href: "#/zugaenge/mandanten",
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
        href: "#/zugaenge/sta", suche: [z.name, z.email, "Staatsanwaltschaft"],
      });
    }
  }
  return zeilen.sort((a, b) => new Date(b.zuletzt || 0) - new Date(a.zuletzt || 0));
}

VIEWS.zugaenge = (route) => {
  zugaengeLaden();
  const reiter = zugaengeReiter();
  const aktiv = reiter.find((r) => r.key === (route.id || "")) || reiter[0];
  const nMandant = mandantenAntraege().length;
  const nKanzlei = kanzleiAntraege().length;
  const nSta = typeof staNavZahl === "function" ? staNavZahl() : 0;
  const zahl = { "": nMandant + nKanzlei, mandanten: nMandant, sta: nSta, kanzlei: nKanzlei };
  const zahlTitel = { sta: "die Staatsanwaltschaft wartet auf eine Antwort" };
  const inhalt = { "": zugaengeUebersicht, mandanten: zugaengeMandanten, sta: zugaengeSta, kanzlei: zugaengeKanzlei }[aktiv.key];
  return html`
    <div class="page zugaenge-seite">
      <div class="page-head"><div><h1>Zugänge</h1>
        <p class="muted">Wer sich auf der Website anmelden kann – Mandanten, Staatsanwaltschaft und die Konten der Kanzlei – und die Zusammenarbeit mit der StA.</p></div></div>
      <nav class="seg-tabs gross zugaenge-reiter" aria-label="Zugänge">
        ${reiter.map((r) => html`<a class="seg-tab ${r === aktiv ? "active" : ""}" href="#/zugaenge${r.key ? "/" + r.key : ""}"${r === aktiv ? html` aria-current="page"` : ""}>
          ${r.label}${zahl[r.key] ? html`<span class="seg-n" title="${zahlTitel[r.key] || "wartet auf Freigabe"} – steht auch oben unter „Zu erledigen“">${zahl[r.key]}</span>` : ""}</a>`)}
      </nav>
      ${inhalt()}
    </div>`;
};

// ---------- Übersicht ----------
function zugaengeUebersicht() {
  const mAntraege = mandantenAntraege();
  const kAntraege = kanzleiAntraege();
  const alle = fremdzugaenge();
  const staListe = ui.staZugaenge;
  const sta = staListe && staListe[0];
  const zeigtSta = ZUGAENGE_REITER.find((r) => r.key === "sta").zeigen();
  const f = ui.zugaenge;
  const liste = alle
    .filter((z) => f.filter === "alle" || (f.filter === "gesperrt" ? z.gesperrt : z.art === f.filter))
    .filter((z) => matches(f.q, ...z.suche));
  const chip = (k, l, n) => html`<button type="button" class="filter-chip ${f.filter === k ? "active" : ""}" aria-pressed="${f.filter === k}" data-action="zugaenge-filter" data-filter="${k}">${l}${n !== undefined ? html` <span class="muted">${n}</span>` : ""}</button>`;
  const mandantAktiv = alle.filter((z) => z.art === "mandant" && !z.gesperrt).length;
  const gesperrt = alle.filter((z) => z.gesperrt).length;
  return html`
    <div class="kpi-reihe" role="list">
      <div role="listitem">${kpiKachel({ label: "Warten auf Freigabe", n: mAntraege.length + kAntraege.length, ton: "warning", href: "#/zugaenge",
        hinweis: joinHtml([mAntraege.length ? anzahl(mAntraege.length, "Mandant", "Mandanten") : null, kAntraege.length ? `${kAntraege.length} Kanzlei` : null].filter(Boolean)), ruhigText: "Keine offenen Anträge" })}</div>
      ${darf("mandanten_lesen") ? html`<div role="listitem">${kpiKachel({ label: "Mandanten im Portal", n: mandantAktiv, ton: "info", href: "#/zugaenge/mandanten", hinweis: "aktive Zugänge", ruhigText: "Noch kein Mandant im Portal" })}</div>` : ""}
      ${zeigtSta ? html`<a class="kpi-kachel ${sta ? (sta.gesperrt ? "aktiv danger" : "aktiv info") : "aktiv warning"}" href="#/zugaenge/sta" role="listitem">
        <span class="kpi-label">Staatsanwaltschaft</span>
        <span class="kpi-wert kpi-wert-text">${staListe === null ? "…" : sta ? (sta.gesperrt ? "gesperrt" : "aktiv") : "kein Zugang"}</span>
        <span class="kpi-hinweis">${sta ? (sta.zuletzt_aktiv ? `zuletzt angemeldet ${fmt.relativ(sta.zuletzt_aktiv)}` : "noch nie angemeldet") : "Zugang anlegen"}</span></a>` : ""}
      <div role="listitem">${kpiKachel({ label: "Gesperrte Fremdzugänge", n: gesperrt, ton: "danger", href: "#/zugaenge", aktion: 'data-action="zugaenge-filter" data-filter="gesperrt"', hinweis: "kein Zugriff mehr", ruhigText: "Nichts gesperrt" })}</div>
    </div>

    <section class="card">
      <div class="card-head"><h2>Wartet auf Freigabe</h2><span class="muted small">${anzahl(mAntraege.length + kAntraege.length, "Antrag", "Anträge")}</span></div>
      ${mAntraege.length || kAntraege.length || (zeigtSta && staListe && !sta && darf("personal_verwalten")) ? html`<ul class="rows">
        ${mAntraege.map((z) => html`<li><div class="grow">
            <div class="title">${z.name} <span class="badge mandant">Mandantenportal</span></div>
            <div class="meta">${joinHtml([html`Discord ${z.discord_name || "–"}${z.discord_benutzer ? ` (@${z.discord_benutzer})` : ""}`,
              z.vorschlag && byId("mandanten", z.vorschlag) ? html`passt zu <a href="#/mandanten/${z.vorschlag}">${byId("mandanten", z.vorschlag).name}</a>` : "nicht in der Kartei",
              `beantragt ${fmt.relativ(z.created_at)}`, z.notiz ? `„${truncate(z.notiz, 80)}“` : null].filter(Boolean))}</div></div>
          <div class="tools nowrap"><button class="btn small primary" data-action="zugang-freigeben" data-id="${z.id}">Freigeben</button>
            <button class="btn small danger" data-action="zugang-aktion" data-aktion="ablehnen" data-id="${z.id}">Ablehnen</button></div></li>`)}
        ${kAntraege.map(({ p, c, erste }) => html`<li><div class="grow">
            <div class="title">${c.name} <span class="badge gold">${erste ? "Registrierung Kanzlei" : "Weiterer Charakter"}</span>
              ${p.server_mitglied ? "" : html`<span class="badge alert">nicht auf dem Server</span>`}</div>
            <div class="meta">${joinHtml([html`Discord ${p.discord_name || "–"}${p.discord_benutzer ? ` (@${p.discord_benutzer})` : ""}`, `beantragt ${fmt.relativ(c.created_at)}`])}</div></div>
          <div class="tools nowrap"><button class="btn small primary" data-action="konto-freigeben" data-id="${c.id}">Freigeben</button>
            <button class="btn small danger" data-action="konto-ablehnen" data-id="${c.id}">Ablehnen</button></div></li>`)}
        ${zeigtSta && staListe && !sta && darf("personal_verwalten") ? html`<li><div class="grow">
            <div class="title">Staatsanwaltschaft <span class="badge sta">StA</span></div>
            <div class="meta">Noch kein Zugang eingerichtet – ohne ihn kann die StA das Portal nicht nutzen.</div></div>
          <div class="tools nowrap"><button class="btn small primary" data-action="sta-zugang-neu">Zugang anlegen</button></div></li>` : ""}
      </ul>` : html`<p class="empty">Nichts offen – alle Anträge sind bearbeitet.</p>`}
    </section>

    <section class="card">
      <div class="card-head"><h2>Alle Fremdzugänge</h2><span class="muted small">Mandanten und Staatsanwaltschaft</span></div>
      <div class="crm-filterleiste">
        <div class="search"><input type="search" id="zugaenge-q" data-search data-input="zugaenge-q" value="${f.q}" placeholder="Name, Discord, E-Mail …" aria-label="Zugänge durchsuchen"></div>
        <div class="filter-chips" role="group" aria-label="Filter">
          ${chip("alle", "Alle", alle.length)}${darf("mandanten_lesen") ? chip("mandant", "Mandanten", alle.filter((z) => z.art === "mandant").length) : ""}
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
        : html`<p class="empty">${alle.length ? "Nichts gefunden." : "Noch keine Fremdzugänge."}</p>`}
      <p class="small muted">Die Konten der Kanzlei-Mitglieder stehen ${state.isAdmin ? html`unter <a href="#/zugaenge/kanzlei">Kanzlei-Konten</a>` : "beim Admin unter Kanzlei-Konten"}; Rang und Rechte unter Personal.</p>
    </section>`;
}

// ---------- Reiter ----------
function zugaengeMandanten() {
  return html`
    ${portalAntraegeKarte()}
    ${portalZugaengeKarte()}
    <p class="small muted">Anliegen und Bewertungen aus dem Portal: <a href="#/mandanten/portal">Mandanten → Mandantenportal</a>.
      Welche Akten ein Mandant zusätzlich sieht: in der Akte unter Beteiligte → Mandantenportal.</p>`;
}

// Arbeit mit der StA (nur mit „Staatsanwaltschaft lesen“) und darunter der gemeinsame Zugang
function zugaengeSta() {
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

function zugaengeKanzlei() {
  return html`
    <p class="small muted" style="margin-top:0">Discord-Konten der Mitglieder mit ihren Charakteren – freigeben, sperren, Admin-Rechte.
      Rang und Rechte eines Charakters vergebt ihr unter <a href="#/team">Personal</a>.</p>
    ${tabKonten()}`;
}

Object.assign(ACTIONS, {
  "zugaenge-filter": (d) => {
    ui.zugaenge.filter = d.filter || "alle";
    if (parseRoute().page !== "zugaenge" || parseRoute().id) go("zugaenge"); else render();
  },
});
INPUTS["zugaenge-q"] = (el) => { ui.zugaenge.q = el.value; scheduleRender(); };
