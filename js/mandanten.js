// =============================================================
//  Wiwang Law – Mandantenkartei
// =============================================================

function mandantAkten(m) {
  return state.akten.filter((a) => a.mandant_id === m.id);
}

function markierungBadges(m) {
  return (m.markierungen || []).map((x) => html`<span class="badge ${["Zahlt schlecht", "Vorsicht"].includes(x) ? "alert" : x === "VIP" ? "vip" : x === KEIN_MANDAT ? "geschlossen" : "gold"}">${x}</span>`);
}

// Wo taucht die Person sonst auf? (Gegenpartei, Zeuge, …)
function auftritte(m) {
  const n = norm(m.name);
  const list = [];
  for (const a of state.akten) {
    if (a.mandant_id === m.id) continue;
    if (norm(a.opponent) === n) list.push({ akte: a, rolle: "Gegenpartei" });
  }
  for (const b of state.beteiligte) {
    if (norm(b.name) !== n) continue;
    const a = byId("akten", b.akte_id);
    if (a && a.mandant_id !== m.id) list.push({ akte: a, rolle: b.rolle });
  }
  return list;
}

function mandantFields() {
  return [
    { name: "name", label: "Name", required: true, half: true },
    { name: "telefon", label: "Telefon (ingame)", half: true, placeholder: "z. B. 555-0123" },
    { name: "discord", label: "Discord", third: true },
    { name: "geburtsdatum", label: "Geburtsdatum", third: true, placeholder: "TT.MM.JJJJ" },
    { name: "adresse", label: "Adresse", third: true },
    { name: "markierungen", label: "Markierungen", type: "checks", options: OPTIONEN.markierung },
    { name: "notizen", label: "Notizen", type: "textarea", rows: 4, placeholder: "Wichtiges zur Person: Zahlungsmoral, Gang-Zugehörigkeit, Absprachen …" },
  ];
}

function openMandantForm(m) {
  openForm({
    title: m ? `${m.name} bearbeiten` : "Neuer Mandant",
    fields: mandantFields(),
    values: m || { markierungen: [] },
    onSubmit: async (v) => {
      const doppelt = findMandantByName(v.name);
      if (doppelt && (!m || doppelt.id !== m.id)) throw new Error(`„${doppelt.name}“ gibt es schon in der Kartei.`);
      if (m) {
        await updateRow("mandanten", m.id, v);
        if (v.name !== m.name && mandantAkten(m).length) {
          // Namen auch in den Akten aktualisieren (für Suche & Dokumente)
          const { data, error } = await db.from("akten").update({ client: v.name }).eq("mandant_id", m.id).select();
          if (error) throw error;
          data.forEach((r) => upsertLocal("akten", r));
        }
        toast("Mandant gespeichert");
      } else {
        const created = await insertRow("mandanten", v);
        go(`mandanten/${created.id}`);
        toast(`${created.name} angelegt`);
      }
    },
    onDelete: m ? async () => {
      const n = mandantAkten(m).length;
      if (!confirm(`${m.name} aus der Kartei löschen?${n ? `\n\nDie ${n} Akte(n) bleiben erhalten, sind dann aber nicht mehr mit der Kartei verknüpft.` : ""}`)) return false;
      await deleteRow("mandanten", m.id);
      go("mandanten");
    } : null,
  });
}

// ---------- Bausteine der CRM-Kartei ----------
// Freigegebener Portal-Zugang (oder wartender Antrag) eines Mandanten
function mandantZugang(m) {
  const z = portalZugaengeVon(m.id);
  return z.find((x) => x.status === "frei" && x.person_status !== "gesperrt") || z.find((x) => x.status === "wartet") || null;
}

// Runder Avatar: Discord-Bild (falls Portal-Zugang verknüpft), sonst Monogramm
function mandantAvatar(m, gr = 32) {
  const z = portalZugaengeVon(m.id).find((x) => x.avatar_url);
  if (z) return html`<img class="m-avatar" style="--gr:${gr}px" src="${z.avatar_url}" alt="" loading="lazy">`;
  let h = 0;
  for (const c of String(m.id || m.name)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const [bg, fg] = AVATAR_FARBEN[h % AVATAR_FARBEN.length];
  return html`<span class="m-avatar" style="--gr:${gr}px;background:${bg};color:${fg}" aria-hidden="true">${initialen(m.name)}</span>`;
}

function mandantPortalBadge(m) {
  const z = mandantZugang(m);
  if (!z) return html`<span class="portal-status kein">Kein Zugang</span>`;
  if (z.status === "wartet") return html`<span class="portal-status wartet">Antrag wartet</span>`;
  return html`<span class="portal-status aktiv" title="${z.zuletzt_aktiv ? `zuletzt im Portal ${fmt.datumZeit(z.zuletzt_aktiv)}` : "war noch nie im Portal"}">Aktiv${z.zuletzt_aktiv ? ` · ${fmt.relativ(z.zuletzt_aktiv)}` : ""}</span>`;
}

// ---------- Lebenslauf eines Mandats ----------
// Jeder Mandant landet automatisch in einer von drei Phasen – so bleibt die Kartei übersichtlich,
// auch wenn alte Mandanten wegfallen. Niemand wird gelöscht, Ehemalige liegen nur im eigenen Reiter.
//  • Aktiv:    laufende Akte, offene Rechnung, offenes Anliegen/Antrag – oder gerade erst angelegt
//  • Ruhend:   nichts Offenes, aber in den letzten 30 Tagen etwas passiert (oder Stammkunde/VIP)
//  • Ehemalig: lange nichts mehr passiert oder ausdrücklich „Kein Mandat mehr“
const MANDANT_RUHE_TAGE = 30;
const MANDANT_NEU_TAGE = 14;
const MANDANT_PHASEN = [
  ["aktiv", "Aktiv", "Laufende Akte, offene Rechnung oder offenes Anliegen"],
  ["ruhend", "Ruhend", `Nichts Offenes, aber in den letzten ${MANDANT_RUHE_TAGE} Tagen etwas passiert – oder Stammkunde/VIP`],
  ["ehemalig", "Ehemalig", `Mandat beendet oder seit über ${MANDANT_RUHE_TAGE} Tagen nichts mehr passiert`],
  ["alle", "Alle", "Die ganze Kartei"],
];
// Merkmale: frei kombinierbar (alle gewählten müssen zutreffen)
const MANDANT_MERKMALE = [
  ["wartet", "Wartet auf uns", (x) => x.wartet, "Offenes Anliegen aus dem Portal oder wartender Portal-Antrag"],
  ["rechnung", "Offene Rechnung", (x) => x.offen > 0],
  ["haft", "In Haft", (x) => x.haft],
  ["portal", "Im Portal", (x) => x.portal, "Hat einen freigegebenen Zugang zum Mandantenportal"],
  ["treu", "VIP / Stammkunde", (x) => x.treu],
  ["vorsicht", "Vorsicht", (x) => x.vorsicht, "Markiert mit „Vorsicht“ oder „Zahlt schlecht“"],
  ["kontakt", "Ohne Kontakt", (x) => !x.m.telefon && !x.m.discord, "Weder Telefon noch Discord eingetragen"],
];
const MANDANT_SORTIERUNG = [["zuletzt", "Zuletzt aktiv"], ["name", "Name A–Z"], ["offen", "Offener Betrag"], ["akten", "Meiste Akten"], ["neu", "Neu in der Kartei"]];
const KEIN_MANDAT = "Kein Mandat mehr";

// Ansicht (Reiter, Sortierung) im Browser merken
const MANDANTEN_ANSICHT_KEY = "wiwang-mandanten-ansicht";
(() => {
  try {
    const a = JSON.parse(localStorage.getItem(MANDANTEN_ANSICHT_KEY) || "{}");
    if (MANDANT_PHASEN.some(([k]) => k === a.phase)) ui.mandanten.phase = a.phase;
    if (MANDANT_SORTIERUNG.some(([k]) => k === a.sort)) ui.mandanten.sort = a.sort;
  } catch {}
  ui.mandanten.phase ||= "aktiv";
  ui.mandanten.sort ||= "zuletzt";
  ui.mandanten.merkmale ||= [];
})();
function mandantenAnsichtMerken() {
  try { localStorage.setItem(MANDANTEN_ANSICHT_KEY, JSON.stringify({ phase: ui.mandanten.phase, sort: ui.mandanten.sort })); } catch {}
}

const zeitVon = (v) => { const t = new Date(v).getTime(); return Number.isFinite(t) ? t : 0; };

// Lage aller Mandanten auf einmal berechnen (Akten, Rechnungen, Portal einmal durchgehen statt je Mandant)
function mandantenLagen() {
  const akten = new Map(), mit = new Map(), rech = new Map(), anliegen = new Set();
  const push = (map, k, v) => { if (!k) return; if (!map.has(k)) map.set(k, []); map.get(k).push(v); };
  for (const a of state.akten) push(akten, a.mandant_id, a);
  for (const x of state.akten_mandanten || []) { const a = byId("akten", x.akte_id); if (a) push(mit, x.mandant_id, a); }
  for (const r of state.rechnungen) push(rech, r.mandant_id, r);
  if (typeof offeneAnliegen === "function") for (const x of offeneAnliegen()) if (x.mandant_id) anliegen.add(x.mandant_id);
  const jetzt = Date.now();
  return state.mandanten.map((m) => {
    const eigene = akten.get(m.id) || [];
    const alle = [...eigene, ...(mit.get(m.id) || []).filter((a) => a.mandant_id !== m.id)];
    const laufend = alle.filter((a) => a.status !== "Geschlossen");
    const rechnungen = rech.get(m.id) || [];
    const offen = offeneRechnungSumme(rechnungen);
    const zugaenge = portalZugaengeVon(m.id);
    const portal = zugaenge.some((z) => z.status === "frei" && z.person_status !== "gesperrt");
    const wartet = anliegen.has(m.id) || zugaenge.some((z) => z.status === "wartet");
    const mark = m.markierungen || [];
    const zuletzt = Math.max(zeitVon(m.created_at), zeitVon(m.updated_at),
      ...alle.map((a) => zuletztAktiv(a).getTime()),
      ...rechnungen.map((r) => Math.max(zeitVon(r.created_at), zeitVon(r.updated_at))));
    const ruheTage = Math.floor((jetzt - zuletzt) / 86400000);
    const neu = jetzt - zeitVon(m.created_at) < MANDANT_NEU_TAGE * 86400000;
    const treu = mark.includes("VIP") || mark.includes("Stammkunde");
    const beendet = mark.includes(KEIN_MANDAT);
    let phase, grund;
    if (laufend.length) { phase = "aktiv"; grund = laufend.length === 1 ? "1 laufende Akte" : `${laufend.length} laufende Akten`; }
    else if (beendet) { phase = "ehemalig"; grund = "Mandat beendet"; }
    else if (wartet) { phase = "aktiv"; grund = "wartet auf uns"; }
    else if (offen > 0) { phase = "aktiv"; grund = "offene Rechnung"; }
    else if (neu && !alle.length) { phase = "aktiv"; grund = "neu in der Kartei"; }
    else if (ruheTage <= MANDANT_RUHE_TAGE) { phase = "ruhend"; grund = "nichts Offenes"; }
    else if (treu) { phase = "ruhend"; grund = mark.includes("VIP") ? "VIP – bleibt in der Kartei" : "Stammkunde – bleibt in der Kartei"; }
    else { phase = "ehemalig"; grund = `seit ${ruheTage} Tagen nichts mehr`; }
    return {
      m, phase, grund, zuletzt, ruheTage, neu, treu, beendet, portal, wartet, offen,
      akten: eigene, alleAkten: alle, aktiv: laufend.length,
      haft: laufend.some((a) => a.in_haft),
      vorsicht: mark.includes("Vorsicht") || mark.includes("Zahlt schlecht"),
    };
  });
}

function mandantLage(m) {
  return mandantenLagen().find((x) => x.m.id === m.id) || null;
}

function phasenBadge(x) {
  const label = { aktiv: "Aktiv", ruhend: "Ruhend", ehemalig: "Ehemalig" }[x.phase];
  return html`<span class="phase-badge ${x.phase}" title="${x.grund}">${label}</span>`;
}

// Zwischenüberschriften in der Liste (nach Zeit bzw. Anfangsbuchstabe)
function mandantGruppe(x, sort) {
  if (sort === "name") {
    const c = (x.m.name || "?").trim().charAt(0).toLocaleUpperCase("de");
    return /[A-ZÄÖÜ]/.test(c) ? c.replace("Ä", "A").replace("Ö", "O").replace("Ü", "U") : "#";
  }
  if (sort === "zuletzt") {
    if (x.ruheTage < 1) return "Heute";
    if (x.ruheTage < 7) return "Diese Woche";
    if (x.ruheTage <= MANDANT_RUHE_TAGE) return `Letzte ${MANDANT_RUHE_TAGE} Tage`;
    if (x.ruheTage <= 90) return "Vor 1–3 Monaten";
    return "Länger her";
  }
  return null;
}

function mandantenZaehler() {
  return offeneAnliegen().filter((x) => x.status === "offen").length;
}

// Kopf mit Umschalter „Mandantenkartei | Mandantenportal“
function mandantenKopf(reiter, lagen = null) {
  const n = mandantenZaehler();
  const z = (k) => lagen.filter((x) => x.phase === k).length;
  const unterzeile = reiter === "portal" ? "Anliegen und Bewertungen aus dem Mandantenportal"
    : lagen ? `${z("aktiv")} aktiv, ${z("ruhend")} ruhend, ${z("ehemalig")} ehemalig – ${anzahl(lagen.length, "Eintrag", "Einträge")} in der Kartei.`
    : "Kartei aller Personen, die wir vertreten";
  return html`<div class="page-head mandanten-kopf">
    <div><h1>Mandanten</h1><p class="muted">${unterzeile}</p></div>
    <div class="mandanten-kopf-rechts">
      <nav class="seg-tabs gross" aria-label="Mandanten">
        <a class="seg-tab ${reiter === "kartei" ? "active" : ""}" href="#/mandanten" ${reiter === "kartei" ? new SafeHtml('aria-current="page"') : ""}>Mandantenkartei</a>
        <a class="seg-tab ${reiter === "portal" ? "active" : ""}" href="#/mandanten/portal" ${reiter === "portal" ? new SafeHtml('aria-current="page"') : ""}>Mandantenportal${n ? html`<span class="seg-n" title="offene Anliegen und Notrufe – stehen auch oben unter „Zu erledigen“">${n}</span>` : ""}</a>
      </nav>
      ${reiter === "kartei" ? html`<button class="btn primary" data-action="mandant-neu">${navIcon("plus")}<span>Neuer Mandant</span></button>` : ""}
    </div>
  </div>`;
}

function mandantenListe() {
  const f = ui.mandanten;
  const phase = f.phase;
  const alleLagen = mandantenLagen();
  const zahl = (k) => (k === "alle" ? alleLagen.length : alleLagen.filter((x) => x.phase === k).length);
  const inPhase = alleLagen.filter((x) => phase === "alle" || x.phase === phase);
  const merkmale = MANDANT_MERKMALE.filter(([k]) => f.merkmale.includes(k));
  const passtMerkmale = (x) => merkmale.every(([, , test]) => test(x));
  const passtSuche = (x) => matches(f.q, x.m.name, x.m.telefon, x.m.discord, x.m.adresse, x.m.notizen, x.m.markierungen);
  const list = inPhase.filter((x) => passtMerkmale(x) && passtSuche(x));
  const nachName = (a, b) => a.m.name.localeCompare(b.m.name, "de");
  const sortierer = {
    zuletzt: (a, b) => b.zuletzt - a.zuletzt || nachName(a, b),
    name: nachName,
    offen: (a, b) => b.offen - a.offen || b.zuletzt - a.zuletzt,
    akten: (a, b) => b.aktiv - a.aktiv || b.alleAkten.length - a.alleAkten.length || nachName(a, b),
    neu: (a, b) => zeitVon(b.m.created_at) - zeitVon(a.m.created_at),
  }[f.sort] || nachName;
  list.sort(sortierer);
  // Suche: Treffer in anderen Reitern nennen, damit niemand „verschwunden“ wirkt
  const woanders = f.q && phase !== "alle"
    ? MANDANT_PHASEN.filter(([k]) => k !== "alle" && k !== phase)
      .map(([k, l]) => [k, l, alleLagen.filter((x) => x.phase === k && passtMerkmale(x) && passtSuche(x)).length])
      .filter(([, , n]) => n)
    : [];
  // Merkmal-Chips nur zeigen, wenn sie im Reiter überhaupt jemanden treffen (oder gerade gewählt sind)
  const sichtbareMerkmale = MANDANT_MERKMALE
    .map(([k, l, test, tip]) => [k, l, inPhase.filter(test).length, tip])
    .filter(([k, , n]) => n || f.merkmale.includes(k));
  const offenSumme = inPhase.reduce((s, x) => s + x.offen, 0);

  const kontakt = (m) => [
    m.telefon ? html`<span class="kontakt-zeile">${m.telefon}</span>` : "",
    m.discord ? html`<span class="kontakt-zeile muted">@${String(m.discord).replace(/^@/, "")}</span>` : "",
  ];
  const aktenText = (x) => x.alleAkten.length
    ? html`<span class="tabular-nums">${x.aktiv ? html`<strong>${x.aktiv} laufend</strong> · ` : ""}${x.alleAkten.length} gesamt</span>`
    : html`<span class="muted">keine Akten</span>`;
  const zuletztText = (x) => html`<span class="crm-zuletzt"><span>${fmt.relativ(new Date(x.zuletzt))}</span><span class="muted small">${x.grund}</span></span>`;
  const badges = (x) => html`${phase === "alle" ? phasenBadge(x) : ""}${markierungBadges(x.m)}${x.haft ? html`<span class="badge haft">In Haft</span>` : ""}${x.neu ? html`<span class="badge blue">Neu</span>` : ""}`;
  // Gruppenköpfe einstreuen
  const gruppiert = [];
  let letzte = null;
  for (const x of list) {
    const g = list.length > 6 ? mandantGruppe(x, f.sort) : null;
    if (g && g !== letzte) { gruppiert.push({ gruppe: g, n: list.filter((y) => mandantGruppe(y, f.sort) === g).length }); letzte = g; }
    gruppiert.push(x);
  }

  return html`
    ${mandantenKopf("kartei", alleLagen)}
    <div class="crm-phasen">
      <div class="chips crm-phasen-chips" role="group" aria-label="Mandanten nach Phase">
        ${MANDANT_PHASEN.map(([k, l, tip]) => html`<button type="button" class="chip ${phase === k ? "active" : ""} phase-${k}" aria-pressed="${phase === k}"
          data-action="mandanten-phase" data-phase="${k}" title="${tip}">${k !== "alle" ? html`<span class="phase-punkt ${k}" aria-hidden="true"></span>` : ""}${l} <span class="chip-n">${zahl(k)}</span></button>`)}
      </div>
      <div class="crm-phasen-rechts">
        ${offenSumme > 0 ? html`<span class="small muted">Offen: <span class="offen-betrag">${fmt.geld(offenSumme)}</span></span>` : ""}
        <select id="mandanten-sort" data-change="mandanten-sort" aria-label="Sortierung" title="Sortierung">
          ${MANDANT_SORTIERUNG.map(([k, l]) => html`<option value="${k}" ${f.sort === k ? "selected" : ""}>${l}</option>`)}
        </select>
      </div>
    </div>
    <div class="crm-filterleiste">
      <div class="search"><input type="search" id="mandanten-q" data-search data-input="mandanten-q" value="${f.q}" placeholder="Name, Telefon, Discord, Notiz …" aria-label="Mandanten durchsuchen" autocomplete="off"></div>
      ${sichtbareMerkmale.length ? html`<div class="filter-chips" role="group" aria-label="Merkmale (kombinierbar)">
        ${sichtbareMerkmale.map(([k, l, n, tip]) => html`<button type="button" class="filter-chip ${f.merkmale.includes(k) ? "active" : ""} ${k === "wartet" || k === "haft" ? "rot" : ""}"
          aria-pressed="${f.merkmale.includes(k)}" data-action="mandanten-merkmal" data-merkmal="${k}" title="${tip || ""}">${l} <span class="chip-n">${n}</span></button>`)}
      </div>` : ""}
      ${f.merkmale.length || f.q ? html`<button type="button" class="link-btn small" data-action="mandanten-zuruecksetzen">Filter zurücksetzen</button>` : ""}
      <span class="list-count">${anzahl(list.length, "Mandant", "Mandanten")}</span>
    </div>
    ${list.length ? html`
      <div class="card crm-karte phase-${phase}">
        <table class="table crm-tabelle">
          <thead><tr><th>Mandant</th><th>Kontakt</th><th>Mandantenportal</th><th>Akten</th><th>Zuletzt</th><th class="right">Offen</th></tr></thead>
          <tbody>${gruppiert.map((x) => x.gruppe ? html`<tr class="crm-gruppe"><th colspan="6" scope="colgroup">${x.gruppe} <span class="muted">${x.n}</span></th></tr>`
            : html`<tr class="clickable ${x.phase === "ehemalig" ? "crm-ehemalig" : ""}" data-action="goto" data-to="mandanten/${x.m.id}" data-live="mandanten:${x.m.id}">
            <td><div class="crm-person">${mandantAvatar(x.m)}<div class="crm-name"><a href="#/mandanten/${x.m.id}">${x.m.name}</a>
              <span class="badges">${badges(x)}</span></div></div></td>
            <td class="crm-kontakt">${kontakt(x.m)}</td>
            <td>${mandantPortalBadge(x.m)}</td>
            <td class="nowrap">${aktenText(x)}</td>
            <td>${zuletztText(x)}</td>
            <td class="right tabular-nums">${x.offen > 0 ? html`<span class="offen-betrag">${fmt.geld(x.offen)}</span>` : ""}</td>
          </tr>`)}</tbody>
        </table>
        <ul class="crm-karten">${gruppiert.map((x) => x.gruppe ? html`<li class="crm-gruppe">${x.gruppe} <span class="muted">${x.n}</span></li>`
          : html`<li class="${x.phase === "ehemalig" ? "crm-ehemalig" : ""}"><a class="crm-kachel" href="#/mandanten/${x.m.id}">
          ${mandantAvatar(x.m, 40)}
          <span class="crm-kachel-inhalt">
            <span class="crm-name"><strong>${x.m.name}</strong><span class="badges">${badges(x)}</span></span>
            ${x.m.telefon || x.m.discord ? html`<span class="crm-kontakt">${kontakt(x.m)}</span>` : ""}
            <span class="crm-kachel-fuss">${mandantPortalBadge(x.m)}<span class="small">${aktenText(x)}</span>${x.offen > 0 ? html`<span class="offen-betrag">${fmt.geld(x.offen)} offen</span>` : ""}</span>
            <span class="small muted">${fmt.relativ(new Date(x.zuletzt))} · ${x.grund}</span>
          </span>
        </a></li>`)}</ul>
      </div>`
      : html`<div class="card empty-state"><h2>${f.q || f.merkmale.length ? "Keine Treffer" : { aktiv: "Gerade keine aktiven Mandanten", ruhend: "Niemand ruht gerade", ehemalig: "Noch keine Ehemaligen" }[phase] || "Keine Mandanten"}</h2>
        <p>${!state.mandanten.length ? "Neue Mandanten entstehen auch automatisch beim Anlegen einer Akte."
          : f.q || f.merkmale.length ? "Suche oder Filter ändern."
          : phase === "ehemalig" ? `Hierher rutschen Mandanten automatisch, wenn ${MANDANT_RUHE_TAGE} Tage lang nichts passiert ist – oder per „Mandat beenden“ im Dossier.` : "Ein Blick in die anderen Reiter lohnt sich."}</p></div>`}
    ${woanders.length ? html`<p class="crm-woanders small muted">Auch gefunden: ${joinHtml(woanders.map(([k, l, n]) => html`<button type="button" class="link-btn small" data-action="mandanten-phase" data-phase="${k}">${n} unter „${l}“</button>`))}</p>` : ""}`;
}

VIEWS.mandanten = (route) => {
  if (ui.portalZugaenge === null) ladePortalZugaenge();
  const m = route.id && route.id !== "portal" ? byId("mandanten", route.id) : null;
  return html`
    <div class="page mandanten-seite">
      ${route.id === "portal" ? html`${mandantenKopf("portal")}${portalZugaengeSeite()}`
        : route.id ? m ? mandantDetail(m)
          : html`<a class="zurueck-link" href="#/mandanten">← Alle Mandanten</a><div class="card empty-state"><h2>Mandant nicht gefunden</h2><a class="btn" href="#/mandanten">Zur Kartei</a></div>`
        : mandantenListe()}
    </div>`;
};

// Pill mit Klick-zum-Kopieren
function kopierPill(label, wert, anzeige = wert) {
  return html`<button type="button" class="kontakt-pill" data-action="wert-kopieren" data-wert="${wert}" title="${label} kopieren"><span class="muted">${label}:</span> ${anzeige}</button>`;
}

function mandantDetail(m) {
  const akten = mandantAkten(m).sort((a, b) => (b.number || "").localeCompare(a.number || ""));
  const rechnungen = state.rechnungen.filter((r) => r.mandant_id === m.id).sort((a, b) => (b.nummer || "").localeCompare(a.nummer || ""));
  const offen = offeneRechnungSumme(rechnungen);
  const termine = state.termine.filter((t) => !t.erledigt && new Date(t.beginn) >= startOfDay() && akten.some((a) => a.id === t.akte_id))
    .sort((a, b) => new Date(a.beginn) - new Date(b.beginn));
  const ergebnisse = akten.filter((a) => a.ergebnis);
  const auftr = auftritte(m);
  const erste = akten.length ? akten.reduce((x, a) => (new Date(a.created_at) < new Date(x.created_at) ? a : x)) : null;
  const seit = erste ? erste.created_at : m.created_at;
  const fehlt = !m.telefon || !m.discord || !m.geburtsdatum || !m.adresse;
  const lage = mandantLage(m);
  const beendet = (m.markierungen || []).includes(KEIN_MANDAT);

  return html`
    <a class="zurueck-link" href="#/mandanten">← Alle Mandanten</a>
    <header class="card dossier-kopf" data-live="mandanten:${m.id}">
      ${mandantAvatar(m, 48)}
      <div class="dossier-titel">
        <div class="dossier-name-zeile"><h1>${m.name}</h1><span class="badges">${lage ? phasenBadge(lage) : ""}${markierungBadges(m)}</span></div>
        <div class="kontakt-leiste">
          ${m.discord ? kopierPill("Discord", String(m.discord).replace(/^@/, "")) : ""}
          ${m.telefon ? kopierPill("Telefon", m.telefon) : ""}
          ${m.geburtsdatum ? kopierPill("Geboren", m.geburtsdatum) : ""}
          ${m.adresse ? kopierPill("Adresse", m.adresse) : ""}
          ${seit ? html`<span class="kontakt-pill statisch"><span class="muted">Mandant seit</span> ${fmt.datum(seit)}</span>` : ""}
          ${lage ? html`<span class="kontakt-pill statisch" title="${lage.grund}"><span class="muted">Zuletzt aktiv</span> ${fmt.relativ(new Date(lage.zuletzt))}</span>` : ""}
          ${fehlt ? html`<button type="button" class="link-btn small kontakt-ergaenzen" data-action="mandant-bearbeiten" data-id="${m.id}">+ Kontaktdaten ergänzen</button>` : ""}
        </div>
      </div>
      <div class="dossier-aktionen">
        <button class="btn" data-action="akte-neu" data-mandant="${m.name}">+ Neue Akte</button>
        ${darf("rechnungen") ? html`<button class="btn" data-action="rechnung-neu" data-mandant="${m.id}">+ Rechnung</button>` : ""}
        <button class="btn" data-action="mandant-bearbeiten" data-id="${m.id}">Bearbeiten</button>
        ${darf("mandanten_schreiben") ? beendet
          ? html`<button class="btn ghost" data-action="mandat-aufnehmen" data-id="${m.id}" title="Markierung „Kein Mandat mehr“ entfernen">Wieder aufnehmen</button>`
          : html`<button class="btn ghost" data-action="mandat-beenden" data-id="${m.id}" title="Markiert „Kein Mandat mehr“ – der Mandant wandert in der Kartei unter „Ehemalig“ (nichts wird gelöscht)">Mandat beenden</button>` : ""}
      </div>
    </header>
    ${beendet && lage && lage.aktiv ? html`<div class="box info dossier-hinweis">Als „Kein Mandat mehr“ markiert, hat aber wieder eine laufende Akte – deshalb steht ${m.name} unter „Aktiv“.
      ${darf("mandanten_schreiben") ? html`<button type="button" class="link-btn" data-action="mandat-aufnehmen" data-id="${m.id}">Markierung entfernen</button>` : ""}</div>` : ""}
    ${offen ? html`<div class="box warning dossier-hinweis"><strong>Offene Rechnungen: ${fmt.geld(offen)}</strong></div>` : ""}
    ${auftr.length ? html`<div class="box warning dossier-hinweis"><strong>Achtung – taucht auch in anderen Akten auf:</strong>
      <ul>${auftr.map((x) => html`<li>${x.rolle} in <a href="#/akten/${x.akte.id}">${x.akte.number} · ${x.akte.title}</a> (Mandant: ${mandantName(x.akte)})</li>`)}</ul></div>` : ""}

    <div class="dossier-raster">
      <div class="dossier-spalte">
        <section class="card">
          <div class="card-head"><h2>Akten</h2><span class="muted small">${akten.length} gesamt · ${akten.filter((a) => a.status !== "Geschlossen").length} aktiv</span></div>
          ${akten.length ? html`<div class="table-wrap"><table class="table dossier-akten">
            <thead><tr><th>Az.</th><th>Betreff</th><th>Status</th><th>Ergebnis</th><th>Zuständig</th></tr></thead>
            <tbody>${akten.map((a) => html`<tr class="clickable" data-action="goto" data-to="akten/${a.id}">
              <td class="nowrap"><a class="mono" href="#/akten/${a.id}">${a.number}</a></td>
              <td>${a.title} ${haftBadge(a)}</td>
              <td>${statusBadge(a.status)}</td>
              <td>${a.ergebnis || ""}</td>
              <td>${personName(a.zustaendig_id, a.lawyer || "")}</td></tr>`)}</tbody></table></div>`
            : html`<p class="empty">Noch keine Akten.</p>`}
        </section>
        ${termine.length ? html`<section class="card">
          <div class="card-head"><h2>Anstehende Termine</h2></div>
          <ul class="rows">${termine.map((t) => terminRow(t, { mandant: false, checkNurFrist: true }))}</ul>
        </section>` : ""}
        ${ergebnisse.length ? html`<section class="card">
          <div class="card-head"><h2>Frühere Ergebnisse</h2></div>
          <ul class="rows">${ergebnisse.map((a) => html`<li><div class="grow"><div class="title">${a.ergebnis}${a.ergebnis_datum ? html` <span class="muted small">(${fmt.datum(a.ergebnis_datum)})</span>` : ""}</div>
            <div class="meta">${akteChip(a, a.title)}${a.ergebnis_details ? ` – ${a.ergebnis_details}` : ""}</div></div></li>`)}</ul>
        </section>` : ""}
      </div>
      <div class="dossier-spalte">
        ${mandantPortalBlock(m)}
        <section class="card">
          <div class="card-head"><h2>Rechnungen</h2>${offen ? html`<span class="offen-betrag small">${fmt.geld(offen)} offen</span>` : ""}</div>
          ${rechnungen.length ? html`<ul class="rows dossier-rechnungen">${rechnungen.map((r) => {
            const a = byId("akten", r.akte_id);
            return html`<li data-live="rechnungen:${r.id}">
              <div class="grow">
                <div class="title"><span class="mono">${r.nummer}</span>${r.betreff ? html` · ${truncate(r.betreff, 40)}` : ""}</div>
                <div class="meta">${joinHtml([fmt.datum(r.datum), a ? akteChip(a, "") : null, rechnungStatusBadge(r)])}</div>
              </div>
              <div class="dossier-betrag tabular-nums ${r.status === "Offen" ? "offen-betrag" : ""}">${fmt.geld(r.summe)}</div>
              <div class="tools">
                <button class="icon-btn" data-action="rechnung-drucken" data-id="${r.id}" title="Drucken / PDF" aria-label="Rechnung drucken">⎙</button>
                ${r.status === "Offen" && darf("rechnungen") ? html`<button class="btn small gold" data-action="rechnung-bezahlt" data-id="${r.id}" title="Als bezahlt markieren">Bezahlt</button>` : ""}
                ${darf("rechnungen") ? html`<button class="icon-btn" data-action="rechnung-bearbeiten" data-id="${r.id}" title="Bearbeiten" aria-label="Rechnung bearbeiten">✎</button>` : ""}
              </div>
            </li>`;
          })}</ul>` : html`<p class="empty">Noch keine Rechnungen.</p>`}
        </section>
        ${m.notizen ? html`<section class="card">
          <div class="card-head"><h2>Notizen</h2><button class="link-btn small" data-action="mandant-bearbeiten" data-id="${m.id}">ändern</button></div>
          <p class="pre dossier-notiz">${m.notizen}</p>
        </section>` : ""}
      </div>
    </div>`;
}

const mandantenRenderDebounced = debounce(() => scheduleRender(), 140);
CHANGES["mandanten-sort"] = (el) => { ui.mandanten.sort = el.value; mandantenAnsichtMerken(); render(); };

// „Mandat beenden“ setzt die Markierung „Kein Mandat mehr“ (→ Ehemalig), „Wieder aufnehmen“ nimmt sie weg
async function mandatUmschalten(id, beenden) {
  const m = byId("mandanten", id);
  if (!m) return;
  const mark = (m.markierungen || []).filter((x) => x !== KEIN_MANDAT);
  if (beenden) mark.push(KEIN_MANDAT);
  await attempt(() => updateRow("mandanten", m.id, { markierungen: mark }),
    beenden ? `${m.name} ist jetzt unter „Ehemalig“` : `${m.name} ist wieder in der laufenden Kartei`);
}

INPUTS["mandanten-q"] = (el) => { ui.mandanten.q = el.value; mandantenRenderDebounced(); };

Object.assign(ACTIONS, {
  "mandant-neu": () => openMandantForm(null),
  "mandant-bearbeiten": (d) => { const m = byId("mandanten", d.id); if (m) openMandantForm(m); },
  goto: (d) => go(d.to),
  "mandanten-phase": (d) => { ui.mandanten.phase = d.phase; mandantenAnsichtMerken(); render(); },
  "mandanten-merkmal": (d) => {
    const set = new Set(ui.mandanten.merkmale);
    set.has(d.merkmal) ? set.delete(d.merkmal) : set.add(d.merkmal);
    ui.mandanten.merkmale = [...set];
    render();
  },
  "mandanten-zuruecksetzen": () => { ui.mandanten.merkmale = []; ui.mandanten.q = ""; render(); },
  "mandat-beenden": (d) => mandatUmschalten(d.id, true),
  "mandat-aufnehmen": (d) => mandatUmschalten(d.id, false),
  "wert-kopieren": async (d) => { toast((await copyText(d.wert)) ? `„${d.wert}“ kopiert` : d.wert); },
});
