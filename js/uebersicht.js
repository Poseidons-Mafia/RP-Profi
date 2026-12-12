// =============================================================
//  Wiwang Law – Heute (Startseite)
//  Erst handeln, dann lesen: oben der Notruf (falls offen), links
//  „Braucht dich“ – alles, was auf eine Handlung wartet, nach
//  Dringlichkeit –, rechts die Lage, der Tag im Kalender, Akten im
//  Blick und das Team. Der zweite Reiter zeigt Aktivität & Statistik.
// =============================================================

const TABELLEN_NAMEN = {
  akten: "Akte", eintraege: "Verlaufseintrag", beteiligte: "Beteiligte/n", beweise: "Beweismittel",
  termine: "Termin", aufgaben: "Aufgabe", rechnungen: "Rechnung", mandanten: "Mandant", buchungen: "Buchung",
  sta_akten: "Freigabe für die StA", sta_unterlagen: "Unterlage für die StA", sta_vorschlaege: "Vorschlag (StA)",
};
const FELD_NAMEN = {
  status: "Status", prioritaet: "Priorität", title: "Titel", summary: "Sachverhalt", opponent: "Gegenpartei",
  zustaendig_id: "Zuständig", vorwuerfe: "Tatvorwürfe", in_haft: "Haft", haft_bis: "Haft bis", ergebnis: "Ergebnis",
  ergebnis_details: "Strafmaß", az_extern: "Az. extern", area: "Rechtsgebiet", typ: "Mandatsart", erledigt: "erledigt",
  beginn: "Zeitpunkt", text: "Text", titel: "Titel", summe: "Summe", positionen: "Leistungen", name: "Name",
  telefon: "Telefon", notizen: "Notizen", markierungen: "Markierungen", client: "Mandant", mandant_id: "Mandant",
  verantwortlich: "Verantwortlich", zustaendig: "Zuständig", faellig: "Fälligkeit", ort: "Ort", link: "Link",
  bezahlt_am: "Bezahlt am", wichtig: "wichtig", art: "Art", rolle: "Rolle", kontakt: "Kontakt",
  erwaehnt: "Erwähnungen",
};

function aenderungText(p) {
  const ch = p.aenderungen || {};
  const keys = Object.keys(ch).filter((k) => !["erledigt_am", "client", "mandant_id"].includes(k) || Object.keys(ch).length === 1);
  if (ch.status) return `Status: ${ch.status[0]} → ${ch.status[1]}`;
  if (ch.erledigt) return ch.erledigt[1] === "true" ? "als erledigt markiert" : "wieder geöffnet";
  if (ch.in_haft) return ch.in_haft[1] === "true" ? "Mandant in Haft vermerkt" : "Haft beendet";
  if (ch.ergebnis && ch.ergebnis[1]) return `Ergebnis: ${ch.ergebnis[1]}`;
  return keys.map((k) => FELD_NAMEN[k] || k).join(", ");
}

function protokollZeile(p, { akte = true } = {}) {
  const verb = { INSERT: "angelegt", UPDATE: "geändert", DELETE: "gelöscht" }[p.aktion] || p.aktion;
  const a = p.akte_id ? byId("akten", p.akte_id) : null;
  const detail = p.aktion === "UPDATE" ? aenderungText(p) : "";
  const was = TABELLEN_NAMEN[p.tabelle] || p.tabelle;
  return html`
    <li>
      <div class="when"><strong>${fmt.zeit(p.zeit)}</strong>${fmt.tag(p.zeit)}</div>
      <div class="grow">
        <div><strong>${personName(p.benutzer)}</strong> hat ${was} ${p.tabelle !== "akten" && p.info ? html`„${truncate(p.info, 70)}“ ` : ""}<span class="${p.aktion === "DELETE" ? "danger-text" : ""}">${verb}</span></div>
        <div class="meta">${joinHtml([
          detail || null,
          akte && a ? html`<a href="#/akten/${a.id}">${a.number} · ${truncate(a.title, 40)}</a>` : akte && p.tabelle === "akten" ? p.info : null,
        ])}</div>
      </div>
    </li>`;
}

// ---------- Globale Suche ----------
function globaleSuche(q) {
  const gruppen = [];
  const add = (titel, items) => items.length && gruppen.push({ titel, items: items.slice(0, 8), mehr: Math.max(0, items.length - 8) });
  if (darf("akten_lesen")) {
    add("Akten", state.akten.filter((a) => matches(q, a.number, a.title, mandantName(a), a.opponent, a.az_extern, a.summary,
      (a.vorwuerfe || []).map((v) => `${v.paragraph || ""} ${v.titel}`))).map((a) => ({
      href: `#/akten/${a.id}`, titel: `${a.number} · ${a.title}`, sub: `${mandantName(a)} · ${a.status}` })));
  }
  if (darf("mandanten_lesen")) {
    add("Mandanten", state.mandanten.filter((m) => matches(q, m.name, m.telefon, m.discord, m.notizen)).map((m) => ({
      href: `#/mandanten/${m.id}`, titel: m.name, sub: [m.telefon, m.discord].filter(Boolean).join(" · ") })));
  }
  if (darf("akten_lesen")) {
    add("Beteiligte", state.beteiligte.filter((b) => matches(q, b.name, b.kontakt, b.notiz)).map((b) => {
      const a = byId("akten", b.akte_id);
      return { href: `#/akten/${b.akte_id}/beteiligte`, titel: `${b.name} (${b.rolle})`, sub: a ? `${a.number} · ${a.title}` : "" };
    }));
    add("Verlauf", state.eintraege.filter((e) => matches(q, e.text)).map((e) => {
      const a = byId("akten", e.akte_id);
      return { href: `#/akten/${e.akte_id}/verlauf`, titel: truncate(e.text, 90), sub: `${a ? a.number : ""} · ${fmt.datum(e.created_at)} · ${eintragAutor(e)}` };
    }));
    add("Beweismittel", state.beweise.filter((b) => matches(q, b.titel, b.beschreibung, b.art)).map((b) => {
      const a = byId("akten", b.akte_id);
      return { href: `#/akten/${b.akte_id}/beweise`, titel: `${b.art}: ${b.titel}`, sub: a ? `${a.number} · ${a.title}` : "" };
    }));
  }
  // Kollegen: Die Personal-Liste sehen alle Mitglieder, also auch hier. Ausgeschiedene stehen hinten.
  add("Kollegen", team().filter((p) => matches(q, personName(p.user_id), p.personalnummer, p.telefon, p.discord, rangName(p)))
    .sort((a, b) => (a.status === "Ausgeschieden") - (b.status === "Ausgeschieden"))
    .map((p) => ({ href: `#/team/${p.user_id}`, titel: personName(p.user_id),
      sub: [rangName(p), p.status && p.status !== "Aktiv" ? p.status : null, p.personalnummer, p.telefon].filter(Boolean).join(" · ") })));
  if (darf("termine_lesen")) {
    add("Termine", state.termine.filter((t) => matches(q, t.titel, t.ort, t.notiz, t.art)).map((t) => ({
      href: t.akte_id ? `#/akten/${t.akte_id}/termine` : "#/kalender", titel: `${t.titel} (${t.art})`, sub: fmt.datumZeit(t.beginn) })));
    // Aufgaben (offene zuerst): führen in die Akte (Reiter „Termine & Aufgaben“) bzw. in den Kalender
    add("Aufgaben", state.aufgaben.filter((t) => matches(q, t.text)).sort((a, b) => a.erledigt - b.erledigt).map((t) => {
      const a = byId("akten", t.akte_id);
      return { href: a ? `#/akten/${a.id}/termine` : "#/kalender", titel: t.text,
        sub: [t.erledigt ? "erledigt" : t.faellig ? `fällig ${fmt.datum(t.faellig)}` : "offen", t.zustaendig ? personName(t.zustaendig) : null, a ? a.number : null].filter(Boolean).join(" · ") };
    }));
  }
  if (darf("rechnungen_lesen")) {
    add("Rechnungen", state.rechnungen.filter((r) => matches(q, r.nummer, r.empfaenger, r.betreff)).map((r) => ({
      href: r.akte_id ? `#/akten/${r.akte_id}/rechnungen` : "#/finanzen/rechnungen", titel: `${r.nummer} · ${r.empfaenger}`, sub: `${fmt.geld(r.summe)} · ${r.status}` })));
  }
  if (darf("gesetzbuch_lesen")) {
    add("Gesetze", state.paragraphen.filter((p) => matches(q, p.nummer, p.titel, p.text, (byId("gesetzbuecher", p.gesetzbuch_id) || {}).kuerzel)).map((p) => ({
      href: `#/gesetze/${p.gesetzbuch_id}/${p.id}`, titel: `${paragraphZitat(p)} ${p.titel || ""}`, sub: truncate(String(p.text || "").replace(/\s+/g, " "), 90) })));
    add("Strafkatalog", state.gesetze.filter((g) => matches(q, g.paragraph, g.titel, g.kategorie)).map((g) => ({
      href: "#/gesetzbuch", titel: `${g.paragraph || ""} ${g.titel}`, sub: ["haft", "geld"].map((e) => deliktStrafeText(deliktRahmen(g), e)).filter((t) => t !== "–").join(" · ") })));
  }
  return gruppen;
}

// ---------- Statistik ----------
function balken(rows, color = "") {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return html`<div class="bars">${rows.map((r) => html`
    <div class="bar-row"><span>${r.label}</span><span class="bar"><span class="${r.color || color}" style="width:${Math.round((r.n / max) * 100)}%"></span></span><span class="n">${r.text ?? r.n}</span></div>`)}</div>`;
}

function statistik() {
  const A = darf("akten_lesen"), R = darf("rechnungen_lesen");
  if (!A && !R) return "";
  const akten = state.akten;
  const mitErgebnis = akten.filter((a) => a.ergebnis);
  const erfolge = mitErgebnis.filter((a) => ERFOLGE.includes(a.ergebnis)).length;
  const ergebnisRows = OPTIONEN.ergebnis.map((e) => ({ label: e, n: mitErgebnis.filter((a) => a.ergebnis === e).length, color: ERFOLGE.includes(e) ? "green" : "red" })).filter((r) => r.n);
  const gebiete = OPTIONEN.rechtsgebiet.map((g) => ({ label: g, n: akten.filter((a) => a.area === g).length, color: `rg ${rgKlasse(g)}` })).filter((r) => r.n);
  const anwalt = team().map((p) => {
    const umsatz = state.rechnungen.filter((r) => r.status === "Bezahlt" && r.unterzeichner === p.user_id).reduce((t, r) => t + (Number(r.summe) || 0), 0);
    return { label: personName(p.user_id), n: akten.filter((a) => a.zustaendig_id === p.user_id && a.status !== "Geschlossen").length, umsatz };
  });
  const umsatzMonate = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
    const key = ymd(d).slice(0, 7);
    const n = state.rechnungen.filter((r) => r.status === "Bezahlt" && String(r.bezahlt_am || r.datum).startsWith(key)).reduce((t, r) => t + (Number(r.summe) || 0), 0);
    umsatzMonate.push({ label: MONATE[d.getMonth()].slice(0, 3) + " " + String(d.getFullYear()).slice(2), n, text: fmt.geld(n) });
  }
  return html`
    <div class="statistik-raster">
      ${A ? html`<div class="card">
        <h3 class="section-title">Ergebnisse${mitErgebnis.length ? ` – Erfolgsquote ${Math.round((erfolge / mitErgebnis.length) * 100)} %` : ""}</h3>
        ${ergebnisRows.length ? balken(ergebnisRows) : html`<p class="empty">Noch keine abgeschlossenen Fälle mit Ergebnis.</p>`}
      </div>` : ""}
      ${R ? html`<div class="card">
        <h3 class="section-title">Umsatz (bezahlte Rechnungen)</h3>
        ${balken(umsatzMonate, "green")}
      </div>` : ""}
      ${A ? html`<div class="card">
        <h3 class="section-title">Akten nach Rechtsgebiet</h3>
        ${gebiete.length ? balken(gebiete) : html`<p class="empty">Noch keine Akten.</p>`}
      </div>
      <div class="card">
        <h3 class="section-title">Team – aktive Akten${R ? " & Umsatz" : ""}</h3>
        ${anwalt.length ? balken(anwalt.map((x) => ({ label: x.label, n: x.n, text: R ? `${x.n} · ${fmt.geld(x.umsatz)}` : String(x.n) })), "tinte") : ""}
      </div>` : ""}
    </div>`;
}

// ---------- Seite ----------
// Zwei Reiter: „Mein Tag“ (Standard) und „Kanzlei & Statistik“.
const DASH_KEY = "wiwang-dash-reiter";
const HEUTE_WER_KEY = "wiwang-heute-wer";
ui.dash = {
  reiter: (() => { try { return localStorage.getItem(DASH_KEY) === "kanzlei" ? "kanzlei" : "arbeitstag"; } catch { return "arbeitstag"; } })(),
  wer: (() => { try { return localStorage.getItem(HEUTE_WER_KEY) === "team" ? "team" : "ich"; } catch { return "ich"; } })(),
};

function dashDaten() {
  const now = new Date();
  const today = startOfDay();
  const offeneAkten = state.akten.filter((a) => a.status !== "Geschlossen");
  return {
    now,
    today,
    offeneAkten,
    ueberfaellig: state.termine.filter(terminUeberfaellig).sort((a, b) => new Date(a.beginn) - new Date(b.beginn)),
    naechste: state.termine.filter((t) => !t.erledigt && new Date(t.beginn) >= today && new Date(t.beginn) < addDays(today, 8))
      .sort((a, b) => new Date(a.beginn) - new Date(b.beginn)),
    inHaft: state.akten.filter((a) => a.in_haft && a.status !== "Geschlossen")
      .sort((a, b) => new Date(a.haft_bis || "9999") - new Date(b.haft_bis || "9999")),
    meineAufgaben: state.aufgaben.filter((t) => !t.erledigt && (t.zustaendig === state.me.id || (!t.zustaendig && isMe(t.created_by)))).sort(sortAufgaben),
    dringend: offeneAkten.filter((a) => (a.prioritaet === "Dringend" || a.prioritaet === "Hoch") && !a.in_haft)
      .sort((a, b) => (a.prioritaet === "Dringend" ? -1 : 1) - (b.prioritaet === "Dringend" ? -1 : 1)),
    liegen: offeneAkten.filter(liegenGeblieben)
      .sort((a, b) => (b.zustaendig_id === state.me.id) - (a.zustaendig_id === state.me.id) || zuletztAktiv(a) - zuletztAktiv(b)),
  };
}

// ---------- Notruf: volle Breite, signalrot – nur solange einer offen ist ----------
function notrufSlot() {
  const liste = typeof offeneNotrufe === "function" ? offeneNotrufe() : [];
  if (!liste.length) return "";
  const darfUebernehmen = darf("akten_schreiben") || darf("mandanten_schreiben");
  return html`<section class="notruf-slot" role="alert" aria-label="Offener Notruf">
    <div class="notruf-symbol" aria-hidden="true">${heuteIcon("sirene")}</div>
    <ul class="notruf-liste">${liste.map((x) => html`<li>
      <div class="notruf-inhalt">
        <strong class="notruf-titel">Notruf von ${anliegenVonText(x) || "einem Mandanten"}: „Ich wurde festgenommen“</strong>
        <p>${x.erreichbar ? `${x.erreichbar}, gemeldet` : "Gemeldet"} ${fmt.relativ(x.created_at).replace(/\.$/, "")}. Noch hat niemand übernommen.${x.text ? html` <span class="notruf-text">„${truncate(x.text, 160)}“</span>` : ""}</p>
      </div>
      <div class="notruf-aktionen">
        <a class="btn notruf-link" href="#/mandanten/portal">Details</a>
        ${darfUebernehmen ? html`<button type="button" class="btn notruf-btn" data-action="anliegen-status" data-id="${x.id}" data-status="angenommen">Notruf übernehmen</button>` : ""}
      </div>
    </li>`)}</ul>
  </section>`;
}

// Kleine Symbole für „Braucht dich“ und die Zeitleiste
const HEUTE_ICON = {
  sirene: "M6 18v-6a6 6 0 0 1 12 0v6M4 18h16v3H4zM12 2.5v2M4.5 5.5l1.4 1.4M19.5 5.5l-1.4 1.4",
  sanduhr: "M7 3h10M7 21h10M8 3c0 4 4 6 4 9s-4 5-4 9M16 3c0 4-4 6-4 9s4 5 4 9",
  sta: "M3 9.5 12 4l9 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20.5h18",
  mandanten: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5",
  schluessel: "M14.5 14a5 5 0 1 0-4.6-3L3 17.9V21h3.1v-2h2v-2h2l1.6-1.6A5 5 0 0 0 14.5 14zM16 8h.01",
  pin: "M9 4h6l-1 6 3 3H7l3-3zM12 13v8",
  rechnung: "M6 3h9l4 4v14H6zM15 3v4h4M9 11h7M9 15h7M9 19h4",
  aufgabe: "M5 12.5l4.5 4.5L19 7.5",
  akte: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  schloss: "M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  kalender: "M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10h16M8 2.5v3M16 2.5v3",
};
function heuteIcon(name) {
  return new SafeHtml(`<svg class="nav-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${HEUTE_ICON[name] || ""}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
}

// Akte zu einem Link wie #/akten/<id>/… (für den farbigen Aktenrücken)
function akteAusLink(href) {
  const m = /^#\/akten\/([^/]+)/.exec(href || "");
  return m ? byId("akten", decodeURIComponent(m[1])) : null;
}

// ---------- „Braucht dich“ ----------
// Quelle 1: „Zu erledigen“ (js/stand.js) – was auf eine Handlung wartet (ohne Notruf: der steht oben).
// Quelle 2: eigene Aufgaben und Fristen, die heute oder in den nächsten 7 Tagen fällig werden.
// Quelle 3: liegen gebliebene Akten.
// „Für mich“ zeigt bei Quelle 2 und 3 nur das Eigene, „Ganzes Team“ alles.
const GRUPPE_ICON = {
  "Mandanten warten auf Antwort": "mandanten", "Staatsanwaltschaft wartet": "sta", "Überfällige Fristen & Aufgaben": "sanduhr",
  Freigaben: "schluessel", Pinnwand: "pin", Rechnungen: "rechnung",
};
const JETZT_GRUPPEN = ["Mandanten warten auf Antwort", "Staatsanwaltschaft wartet", "Überfällige Fristen & Aufgaben"];

function brauchtDichPunkte(d) {
  const team = ui.dash.wer === "team";
  const jetzt = [], heute = [], woche = [], liegen = [];
  const T = darf("termine_lesen"), A = darf("akten_lesen");
  for (const p of (typeof erledigenPunkte === "function" ? erledigenPunkte() : [])) {
    if (p.gruppe === "Notfall") continue;
    const punkt = { ...p, icon: GRUPPE_ICON[p.gruppe] || "aufgabe", akte: akteAusLink(p.href), wann: p.zeit ? fmt.relativ(p.zeit) : "", wannRot: p.ton === "danger" };
    (JETZT_GRUPPEN.includes(p.gruppe) ? jetzt : heute).push(punkt);
  }
  if (T) {
    const morgen = addDays(d.today, 1), inSieben = addDays(d.today, 8);
    const aufgaben = state.aufgaben.filter((t) => {
      if (t.erledigt || !t.faellig) return false;
      const meine = t.zustaendig === state.me.id || (!t.zustaendig && isMe(t.created_by));
      if (!team && !meine) return false;
      if (meine && aufgabeUeberfaellig(t)) return false; // eigene Überfällige stehen bereits über erledigenPunkte() oben
      const dF = parseDate(t.faellig);
      return dF && dF < inSieben;
    }).sort(sortAufgaben);
    for (const t of aufgaben) {
      const a = byId("akten", t.akte_id);
      const ueber = aufgabeUeberfaellig(t);
      const istHeute = ueber || parseDate(t.faellig) < morgen;
      (ueber ? jetzt : istHeute ? heute : woche).push({
        ton: ueber ? "danger" : "neutral", icon: "aufgabe", akte: a, wannRot: ueber,
        titel: html`${t.text}`,
        tun: joinHtml([a ? html`<span class="az">${a.number}</span> ${mandantName(a)}` : null,
          team && t.zustaendig && t.zustaendig !== state.me.id ? personName(t.zustaendig) : null, ueber ? "Überfällige Aufgabe" : "Aufgabe"].filter(Boolean)),
        href: a ? `#/akten/${a.id}/termine` : "#/kalender",
        wann: ueber ? fmt.tag(t.faellig) : istHeute ? "heute" : fmt.tag(t.faellig),
        haken: html`<label class="check-hit" title="Erledigt"><input type="checkbox" aria-label="Erledigt: ${t.text}" data-change="aufgabe-erledigt" data-id="${t.id}"></label>`,
      });
    }
    const fristen = state.termine.filter((t) => !t.erledigt && ["Frist", "Wiedervorlage"].includes(t.art) && !terminUeberfaellig(t)
      && new Date(t.beginn) < inSieben && (team || istMeinTermin(t)))
      .sort((a, b) => new Date(a.beginn) - new Date(b.beginn));
    for (const t of fristen) {
      const a = byId("akten", t.akte_id);
      const istHeute = new Date(t.beginn) < morgen;
      const knapp = new Date(t.beginn) < addDays(d.today, 2);
      (istHeute || knapp ? jetzt : woche).push({
        ton: knapp ? "warning" : "neutral", icon: "sanduhr", akte: a,
        titel: html`${t.titel}`,
        tun: joinHtml([a ? html`<span class="az">${a.number}</span> ${mandantName(a)}` : null, t.art].filter(Boolean)),
        href: a ? `#/akten/${a.id}/termine` : "#/kalender",
        wann: `${fmt.tag(t.beginn)} ${fmt.zeit(t.beginn)}`, wannRot: knapp,
        knopf: a && t.art === "Frist" && darf("akten_lesen") ? html`<button type="button" class="btn small" data-action="dokument-waehlen" data-id="${a.id}">Dokument erzeugen</button>` : "",
      });
    }
  }
  if (A) {
    for (const a of d.liegen.filter((x) => team || x.zustaendig_id === state.me.id || !x.zustaendig_id)) {
      liegen.push({
        ton: "neutral", icon: "akte", akte: a,
        titel: html`<span class="az">${a.number}</span> ${a.title}`,
        tun: joinHtml([mandantName(a), html`seit ${liegtSeitTagen(a)} Tagen ohne Eintrag`, team ? html`zuständig: ${personName(a.zustaendig_id, "niemand")}` : null].filter(Boolean)),
        href: `#/akten/${a.id}`,
        knopf: html`<button type="button" class="btn small" data-action="wiedervorlage" data-id="${a.id}">Wiedervorlage</button>`,
      });
    }
  }
  return [
    { titel: "Jetzt", punkte: jetzt },
    { titel: "Heute", punkte: heute },
    { titel: "Diese Woche", punkte: woche },
    { titel: "Liegen geblieben", punkte: liegen, hinweis: `ohne Eintrag seit ${state.settings.liegezeit_tage} Tagen und ohne Termin` },
  ].filter((g) => g.punkte.length);
}

function brauchtDichZeile(p) {
  const rg = p.akte ? rgKlasse(p.akte.area) : "";
  return html`<li class="bd-zeile ton-${p.ton || "neutral"}">
    <span class="bd-ruecken ${rg}" ${p.akte ? html`title="${p.akte.area || "Akte"}"` : ""}></span>
    ${p.haken ? html`<span class="bd-typ bd-haken">${p.haken}</span>` : html`<span class="bd-typ">${heuteIcon(p.icon)}</span>`}
    <div class="bd-was">
      <a class="bd-titel" href="${p.href}" data-action="erledigen-oeffnen" data-href="${p.href}">${p.titel}</a>
      <div class="bd-tun">${p.tun}${p.nachsatz ? html` <span class="bd-nachsatz">${p.nachsatz}</span>` : ""}</div>
    </div>
    <span class="bd-wann ${p.wannRot ? "rot" : ""}">${p.wann || ""}</span>
    <div class="bd-knoepfe">${p.knopf || ""}</div>
  </li>`;
}

function brauchtDich(d) {
  const gruppen = brauchtDichPunkte(d);
  const n = gruppen.reduce((t, g) => t + g.punkte.length, 0);
  const team = ui.dash.wer === "team";
  return html`<section class="card braucht-dich" aria-label="Braucht dich">
    <div class="card-head">
      <h2>Braucht dich</h2><span class="zaehler-gross" aria-label="${n} Punkte">${n}</span>
      <div class="seg-tabs" role="tablist" aria-label="Wessen Punkte">
        <button type="button" role="tab" class="seg-tab ${team ? "" : "active"}" aria-selected="${!team}" data-action="heute-wer" data-wer="ich">Für mich</button>
        <button type="button" role="tab" class="seg-tab ${team ? "active" : ""}" aria-selected="${team}" data-action="heute-wer" data-wer="team">Ganzes Team</button>
      </div>
    </div>
    ${gruppen.length ? gruppen.map((g) => html`
      <div class="bd-stufe"><span>${g.titel}</span>${g.hinweis ? html`<small>${g.hinweis}</small>` : ""}</div>
      <ul class="bd-liste">${g.punkte.map(brauchtDichZeile)}</ul>`)
    : html`<div class="bd-leer">${heuteIcon("aufgabe")}<div><strong>Nichts offen.</strong><p>Hier erscheint, was auf eine Handlung wartet: Fristen, Antworten an die StA, Anliegen von Mandanten, eigene Aufgaben.</p></div></div>`}
    ${darf("termine_schreiben") ? html`<div class="bd-notiz">${aufgabeSchnellForm(null, { klappbar: true })}</div>` : ""}
  </section>`;
}

// ---------- Rechte Spalte ----------
function lageKachel(n, label, href, { rot = false, aktion = "" } = {}) {
  return html`<a class="lage-kachel ${rot && n ? "rot" : ""}" href="${href}" ${aktion ? new SafeHtml(aktion) : ""}><b>${n}</b><span>${label}</span></a>`;
}

function lage(d) {
  const A = darf("akten_lesen"), T = darf("termine_lesen"), R = darf("rechnungen_lesen");
  const inSieben = addDays(d.today, 8);
  const fristen = state.termine.filter((t) => !t.erledigt && t.art === "Frist" && new Date(t.beginn) < inSieben).length;
  const kacheln = [
    A && lageKachel(d.offeneAkten.length, d.offeneAkten.length === 1 ? "laufende Akte" : "laufende Akten", "#/akten", { aktion: 'data-action="akten-zeigen" data-status="aktiv"' }),
    A && lageKachel(d.inHaft.length, d.inHaft.length === 1 ? "Mandant in Haft" : "Mandanten in Haft", "#/akten", { rot: true, aktion: 'data-action="akten-zeigen" data-status="haft"' }),
    T && lageKachel(fristen, fristen === 1 ? "Frist bis nächste Woche" : "Fristen bis nächste Woche", "#/kalender"),
    R ? lageKachel(fmt.geld(offeneRechnungSumme(state.rechnungen)), "offen in Rechnungen", "#/finanzen/rechnungen")
      : T && lageKachel(d.meineAufgaben.length, "offene Aufgaben", "#/kalender"),
  ].filter(Boolean);
  return kacheln.length ? html`<nav class="lage" aria-label="Lage der Kanzlei">${kacheln}</nav>` : "";
}

function tagesablauf(d) {
  if (!darf("termine_lesen")) return "";
  const heute = state.termine.filter((t) => sameDay(t.beginn, d.now) && (istMeinTermin(t) || !t.verantwortlich) && !["Frist", "Wiedervorlage"].includes(t.art))
    .sort((a, b) => new Date(a.beginn) - new Date(b.beginn));
  const jetzt = d.now.getTime();
  let linie = false;
  const zeilen = [];
  for (const t of heute) {
    const vorbei = new Date(t.beginn).getTime() + 60 * 60000 < jetzt;
    if (!linie && new Date(t.beginn).getTime() > jetzt) {
      zeilen.push(html`<li class="zl-jetzt" aria-label="Jetzt, ${fmt.zeit(d.now)} Uhr"><span>${fmt.zeit(d.now)}</span></li>`);
      linie = true;
    }
    const a = byId("akten", t.akte_id);
    const bald = !vorbei && new Date(t.beginn).getTime() - jetzt < 60 * 60000 && new Date(t.beginn).getTime() >= jetzt;
    zeilen.push(html`<li class="zl-punkt ${vorbei || t.erledigt ? "vorbei" : ""}" data-live="termine:${t.id}">
      <span class="zl-zeit">${fmt.zeit(t.beginn)}</span>
      <div class="zl-text">
        <a href="${a ? `#/akten/${a.id}/termine` : "#/kalender"}" class="zl-titel">${t.titel}${bald ? html` <span class="badge gold">${fmt.bis(t.beginn)}</span>` : ""}</a>
        <span class="zl-meta">${joinHtml([t.art !== t.titel ? t.art : null, t.ort, a ? mandantName(a) : null].filter(Boolean))}</span>
      </div>
    </li>`);
  }
  if (!linie && heute.length) zeilen.push(html`<li class="zl-jetzt" aria-label="Jetzt"><span>${fmt.zeit(d.now)}</span></li>`);
  const naechster = !heute.some((t) => new Date(t.beginn).getTime() >= jetzt)
    ? state.termine.filter((t) => !t.erledigt && new Date(t.beginn) >= addDays(d.today, 1) && (istMeinTermin(t) || !t.verantwortlich))
      .sort((a, b) => new Date(a.beginn) - new Date(b.beginn))[0] : null;
  return html`<section class="heute-abschnitt" aria-label="Heute im Kalender">
    <div class="abschnitt-kopf"><h2>Heute im Kalender</h2><span class="muted">${heute.length ? anzahl(heute.length, "Termin", "Termine") : "keine Termine"}</span>
      <a class="link-btn klein" href="#/kalender">Kalender</a></div>
    ${heute.length ? html`<ol class="zeitleiste">${zeilen}</ol>` : ""}
    ${naechster ? html`<p class="zl-naechster">Als Nächstes: <a href="#/kalender"><strong>${fmt.tag(naechster.beginn)}, ${fmt.zeit(naechster.beginn)}</strong> ${naechster.titel}</a></p>` : ""}
  </section>`;
}

function aktenImBlick(d) {
  if (!darf("akten_lesen")) return "";
  const liste = [...d.inHaft, ...d.dringend].slice(0, 6);
  if (!liste.length) return "";
  return html`<section class="heute-abschnitt" aria-label="Akten im Blick">
    <div class="abschnitt-kopf"><h2>Akten im Blick</h2><span class="muted">in Haft und dringend</span></div>
    <ul class="blick-liste">${liste.map((a) => html`<li><a href="#/akten/${a.id}" class="blick-zeile" data-live="akten:${a.id}">
      <span class="bd-ruecken ${rgKlasse(a.area)}"></span>
      <span class="blick-text"><strong>${mandantName(a)}</strong><small><span class="az">${a.number}</span> ${truncate(a.title, 38)}</small></span>
      <span class="blick-status">${a.in_haft ? html`<span class="badge haft">In Haft</span>${a.haft_bis ? html`<small>Ende ${fmt.bis(a.haft_bis)}</small>` : ""}` : prioBadge(a.prioritaet)}</span>
    </a></li>`)}</ul>
  </section>`;
}

VIEWS.uebersicht = () => {
  const d = dashDaten();
  const profil = myProfile();
  const stunde = d.now.getHours();
  // Nachts (bis 5 Uhr) noch „Guten Abend“ – wie bei Nigel (js/assistent.js)
  const gruss = stunde < 5 ? "Guten Abend" : stunde < 11 ? "Guten Morgen" : stunde < 18 ? "Guten Tag" : "Guten Abend";
  // Sprungmarken (#/pinnwand, #/team-heute) liegen im ersten Reiter
  if (ui.anker === "pinnwand" || ui.anker === "team-heute") ui.dash.reiter = "arbeitstag";
  const reiter = ui.dash.reiter;
  const datum = d.now.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });

  return html`
    <div class="page heute">
      <div class="page-head">
        <div><h1>Heute</h1>
          <p>${gruss}${profil && rufName(profil) ? `, ${rufName(profil)}` : ""}. ${datum}.</p></div>
        <div class="seg-tabs gross" role="tablist" aria-label="Heute">
          <button type="button" role="tab" class="seg-tab ${reiter === "arbeitstag" ? "active" : ""}" aria-selected="${reiter === "arbeitstag"}" data-action="dash-tab" data-tab="arbeitstag">Mein Tag</button>
          <button type="button" role="tab" class="seg-tab ${reiter === "kanzlei" ? "active" : ""}" aria-selected="${reiter === "kanzlei"}" data-action="dash-tab" data-tab="kanzlei"><span class="tab-lang">Kanzlei & Statistik</span><span class="tab-kurz">Kanzlei</span></button>
        </div>
      </div>

      ${profil && !profil.anzeigename ? html`
        <div class="box info">Lege deinen <strong>Anzeigenamen</strong> fest – er erscheint im Verlauf, auf Rechnungen und in Dokumenten.
          <div class="actions-row"><button class="btn small gold" data-action="profil-bearbeiten">Profil ausfüllen</button></div></div>` : ""}

      ${reiter === "arbeitstag" ? html`
        ${notrufSlot()}
        <div class="heute-raster">
          <div class="heute-haupt">
            ${brauchtDich(d)}
            ${pinnwandKarte()}
          </div>
          <aside class="heute-seite" aria-label="Lage, Kalender und Team">
            ${lage(d)}
            ${tagesablauf(d)}
            ${aktenImBlick(d)}
            ${teamHeute()}
          </aside>
        </div>` : html`
        <div class="heute-raster kanzlei">
          <section class="card">
            <div class="card-head"><h2>Letzte Aktivitäten im Team</h2><span class="live-hinweis"><span class="live-punkt"></span>live</span></div>
            ${state.protokoll.length ? html`<ul class="rows">${state.protokoll.slice(0, 30).map((p) => protokollZeile(p))}</ul>` : html`<p class="empty">Noch keine Aktivitäten.</p>`}
          </section>
          <div>${statistik()}</div>
        </div>`}
    </div>`;
};

// Kennzahl-Kachel (auch im StA-Portal der Kanzlei und unter Zugänge): 0 = ruhig mit Häkchen, > 0 = farbiger Akzent + Direktfilter
function kpiKachel({ label, n, ton, href, aktion, hinweis, ruhigText = "Alles im Griff" }) {
  const aktiv = n > 0;
  return html`<a class="kpi-kachel ${aktiv ? `aktiv ${ton}` : "ruhig"}" href="${href}" ${aktion ? new SafeHtml(aktion) : ""}>
    <span class="kpi-label">${label}</span>
    <span class="kpi-wert">${n}</span>
    <span class="kpi-hinweis">${aktiv ? hinweis : html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${ruhigText}`}</span>
  </a>`;
}

Object.assign(ACTIONS, {
  "dash-tab": (d) => {
    ui.dash.reiter = d.tab === "kanzlei" ? "kanzlei" : "arbeitstag";
    try { localStorage.setItem(DASH_KEY, ui.dash.reiter); } catch {}
    if (parseRoute().page !== "uebersicht") go(""); else render();
  },
  "heute-wer": (d) => {
    ui.dash.wer = d.wer === "team" ? "team" : "ich";
    try { localStorage.setItem(HEUTE_WER_KEY, ui.dash.wer); } catch {}
    render();
  },
});

function sucheErgebnisse(q) {
  const gruppen = globaleSuche(q);
  if (!gruppen.length) return html`<div class="card"><p class="empty">Nichts gefunden für „${q}“.</p></div>`;
  return html`<div class="card">${gruppen.map((g) => html`
    <div class="search-group">
      <h3>${g.titel}</h3>
      ${g.items.map((i) => html`<a class="search-hit" href="${i.href}"><strong>${i.titel}</strong>${i.sub ? html`<span class="sub">${i.sub}</span>` : ""}</a>`)}
      ${g.mehr ? html`<p class="muted small">… und ${g.mehr} weitere</p>` : ""}
    </div>`)}</div>`;
}

INPUTS["global-q"] = (el) => { ui.globalQ = el.value; scheduleRender(); };

Object.assign(ACTIONS, {
  "akten-zeigen": (d) => {
    ui.akten.status = d.status || "aktiv";
    ui.akten.meine = d.meine === "1";
    ui.akten.q = "";
    go("akten");
  },
});
