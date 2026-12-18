// =============================================================
//  Wiwang Law – Auf dem Laufenden bleiben
//
//  Zwei klar getrennte Signale im Aktensystem:
//
//  1. Rote Zahl im Menü = „neu für dich“
//     Zählt nur, was andere (Kolleg:innen, Mandanten, StA) seit deinem
//     letzten Besuch in diesem Bereich hinzugefügt haben. Sobald du den
//     Bereich öffnest, ist die Zahl weg. Wer alle roten Zahlen einmal
//     anklickt, ist auf dem aktuellen Stand.
//     Wann du einen Bereich zuletzt angesehen hast, merkt sich der Browser
//     (pro Konto). Beim allerersten Mal gilt „jetzt“ – es startet also
//     niemand mit einer Flut alter Zahlen.
//
//  2. „Zu erledigen“ (Knopf oben neben der Glocke)
//     Alles, was auf eine Handlung wartet (überfällige Fristen, Anträge,
//     StA wartet auf Antwort, Pinnwand bestätigen, überfällige Rechnungen …),
//     steht dort als Liste – jeweils mit einem Satz, was zu tun ist, und
//     wenn möglich gleich mit dem passenden Knopf. Ein Punkt verschwindet
//     erst, wenn er erledigt ist, nicht durchs Anschauen.
// =============================================================

// ---------- 1. Neu seit dem letzten Besuch ----------
const GESEHEN_PREFIX = "wiwang-gesehen-";
let gesehenStand = null; // { bereich: ISO-Zeit } für das angemeldete Konto
let gesehenFuer = null;

function gesehenLaden() {
  if (!state.me) return {};
  if (gesehenStand && gesehenFuer === state.me.id) return gesehenStand;
  gesehenFuer = state.me.id;
  try { gesehenStand = JSON.parse(localStorage.getItem(GESEHEN_PREFIX + state.me.id) || "{}") || {}; } catch { gesehenStand = {}; }
  return gesehenStand;
}

function gesehenSpeichern() {
  if (!state.me || !gesehenStand) return;
  try { localStorage.setItem(GESEHEN_PREFIX + state.me.id, JSON.stringify(gesehenStand)); } catch {}
}

// Zeitpunkt, ab dem etwas in diesem Bereich als neu gilt
function gesehenSeit(bereich) {
  const g = gesehenLaden();
  if (!g[bereich]) { g[bereich] = new Date().toISOString(); gesehenSpeichern(); }
  return new Date(g[bereich]);
}

function gesehenMarkieren(bereich) {
  const g = gesehenLaden();
  g[bereich] = new Date().toISOString();
  gesehenSpeichern();
}

const vonAnderen = (x) => !isMe(x.created_by);
const staDa = () => typeof staBereit === "function" && staBereit() && darf("sta_lesen");

// Was in welchem Bereich als „neu“ zählt: Liste von { zeit } – nur Dinge, die andere angelegt haben
const NEU_QUELLEN = {
  uebersicht: () => state.pinnwand.filter((b) => vonAnderen(b) && (typeof pinnwandAktuell !== "function" || pinnwandAktuell(b)))
    .map((b) => b.created_at),
  kalender: () => (darf("termine_lesen") ? state.termine.filter((t) => vonAnderen(t) && !t.erledigt).map((t) => t.created_at) : []),
  akten: () => {
    if (!darf("akten_lesen")) return [];
    const zeiten = [
      ...state.akten.filter(vonAnderen).map((a) => a.created_at),
      // Nachrichten von Mandanten über das Portal
      ...state.eintraege.filter((e) => e.mandant_id).map((e) => e.created_at),
    ];
    if (staDa()) {
      zeiten.push(...state.sta_nachrichten.filter((n) => n.von_sta).map((n) => n.created_at));
      zeiten.push(...state.sta_vorschlaege.filter((v) => v.von_sta).map((v) => v.created_at));
      zeiten.push(...state.sta_unterlagen.filter((u) => u.von_sta).map((u) => u.created_at));
      zeiten.push(...state.sta_anfragen.filter((x) => x.akte_id).map((x) => x.created_at));
    }
    return zeiten;
  },
  mandanten: () => (darf("mandanten_lesen") ? state.mandanten.filter(vonAnderen).map((m) => m.created_at) : []),
  // Portale: Anliegen und Anträge aus dem Mandantenportal, Anfragen der StA ohne Akte
  portale: () => [
    ...(darf("mandanten_lesen") && typeof portalAnliegen === "function" ? portalAnliegen().map((x) => x.created_at) : []),
    ...(typeof mandantenAntraege === "function" ? mandantenAntraege().map((z) => z.created_at) : []),
    ...(staDa() ? state.sta_anfragen.filter((x) => !x.akte_id).map((x) => x.created_at) : []),
  ],
  // Team: neue Registrierungen und Charaktere der Kanzlei (nur Admin, freigeben unter Team → Konten)
  team: () => (typeof kanzleiAntraege === "function" ? kanzleiAntraege().map(({ c }) => c.created_at) : []),
  finanzen: () => (darf("rechnungen_lesen") ? state.rechnungen.filter((r) => r.zahlung_gemeldet_am).map((r) => r.zahlung_gemeldet_am) : []),
};

let zuletztGesehenSeite = null;
function neuZahlen(route) {
  if (!state.me) return {};
  const seite = route && (VIEWS[route.page] ? route.page : "uebersicht");
  // Die Pinnwand steht auf der Übersicht im Reiter „Mein Arbeitstag“
  const sichtbar = seite !== "uebersicht" || !ui.dash || ui.dash.reiter === "arbeitstag";
  const key = `${state.me.id}:${seite}:${sichtbar ? 1 : 0}`;
  if (seite && NEU_QUELLEN[seite] && sichtbar && key !== zuletztGesehenSeite) {
    zuletztGesehenSeite = key;
    gesehenMarkieren(seite);
  }
  const out = {};
  for (const [bereich, quelle] of Object.entries(NEU_QUELLEN)) {
    let n = 0;
    try {
      const seit = gesehenSeit(bereich);
      n = quelle().filter((z) => z && new Date(z) > seit).length;
    } catch (e) { console.warn(e); }
    if (n) out[bereich] = n;
  }
  return out;
}

const neuTitel = (n) => `${n} neu seit deinem letzten Besuch – verschwindet, sobald du den Bereich öffnest`;

// ---------- 2. Zu erledigen ----------
function erledigenPunkte() {
  if (!state.me) return [];
  const punkte = [];
  const add = (p) => punkte.push(p);
  const anliegenRecht = darf("akten_schreiben") || darf("mandanten_schreiben");

  // Notrufe und Anliegen aus dem Mandantenportal
  if (typeof offeneAnliegen === "function" && darf("mandanten_lesen")) {
    for (const x of offeneAnliegen().filter((y) => y.status === "offen")) {
      const notruf = x.art === "notruf";
      add({
        gruppe: notruf ? "Notfall" : "Mandanten warten auf Antwort", ton: notruf ? "danger" : "warning",
        titel: html`${notruf ? "🚨 Notruf: " : ""}<strong>${anliegenVonText(x) || "Mandant"}</strong> – ${notruf ? "festgenommen" : (typeof ANLIEGEN_ART !== "undefined" && ANLIEGEN_ART[x.art]?.label) || "Anliegen"}`,
        tun: notruf ? "Sofort übernehmen und dich beim Mandanten melden." : "Übernehmen, damit der Mandant sieht, dass sich jemand kümmert.",
        zeit: x.created_at, href: "#/portale/mandanten",
        knopf: anliegenRecht ? html`<button type="button" class="btn small ${notruf ? "danger" : "primary"}" data-action="anliegen-status" data-id="${x.id}" data-status="angenommen">Übernehmen</button>` : "",
      });
    }
  }

  // Staatsanwaltschaft wartet
  if (staDa() && typeof staAktenMitBedarf === "function") {
    for (const { akte, id, bedarf } of staAktenMitBedarf()) {
      add({
        gruppe: "Staatsanwaltschaft wartet", ton: "warning",
        titel: html`<strong>${akte ? akte.number : "Akte"}</strong>${akte ? ` · ${truncate(akte.title, 40)}` : ""}`,
        tun: `${bedarf.filter((b) => b.rot).map((b) => b.text).join(" · ")} – im Reiter „Staatsanwaltschaft“ antworten.`,
        href: `#/akten/${id}/sta`,
      });
    }
    for (const x of state.sta_anfragen.filter((y) => y.status === "offen" && !y.akte_id)) {
      add({
        gruppe: "Staatsanwaltschaft wartet", ton: "warning",
        titel: html`<strong>${(typeof STA_ANFRAGE_ART !== "undefined" && STA_ANFRAGE_ART[x.art]) || "Anfrage"}</strong> der StA`,
        tun: "Annehmen oder ablehnen und einer Akte zuordnen.", zeit: x.created_at, href: "#/portale/sta",
      });
    }
  }

  // Überfällige Fristen und Wiedervorlagen (alle – im Team darf keine liegen bleiben)
  if (darf("termine_lesen")) {
    for (const t of state.termine.filter(terminUeberfaellig).sort((a, b) => new Date(a.beginn) - new Date(b.beginn))) {
      const a = t.akte_id && byId("akten", t.akte_id);
      const wer = t.verantwortlich ? personName(t.verantwortlich) : a && a.zustaendig_id ? personName(a.zustaendig_id) : "";
      add({
        gruppe: "Überfällige Fristen & Aufgaben", ton: "danger",
        titel: String(t.titel || "").toLowerCase().startsWith(String(t.art).toLowerCase()) ? html`<strong>${t.titel}</strong>` : html`<strong>${t.art}:</strong> ${t.titel}`,
        tun: joinHtml([`Fällig: ${fmt.tag(t.beginn)}, ${fmt.zeit(t.beginn)} Uhr`, a ? a.number : null,
          wer ? (istMeinTermin(t) ? "deine" : `zuständig: ${wer}`) : null].filter(Boolean)),
        nachsatz: "Erledigt? Abhaken – sonst neuen Termin setzen.",
        href: a ? `#/akten/${a.id}/termine` : "#/kalender",
        haken: html`<label class="check-hit" title="Erledigt"><input type="checkbox" aria-label="Erledigt" data-change="termin-erledigt" data-id="${t.id}"></label>`,
      });
    }
    for (const t of state.aufgaben.filter((x) => aufgabeUeberfaellig(x) && (x.zustaendig === state.me.id || (!x.zustaendig && isMe(x.created_by))))) {
      const a = t.akte_id && byId("akten", t.akte_id);
      add({
        gruppe: "Überfällige Fristen & Aufgaben", ton: "danger",
        titel: html`<strong>Aufgabe:</strong> ${truncate(t.text, 80)}`,
        tun: joinHtml([`Fällig: ${fmt.tag(t.faellig)}`, a ? a.number : null]),
        nachsatz: "Erledigt? Abhaken.",
        href: a ? `#/akten/${a.id}/termine` : "#/",
        haken: html`<label class="check-hit" title="Erledigt"><input type="checkbox" aria-label="Erledigt" data-change="aufgabe-erledigt" data-id="${t.id}"></label>`,
      });
    }
  }

  // Anträge auf Zugang
  if (typeof mandantenAntraege === "function") {
    for (const z of mandantenAntraege()) {
      add({ gruppe: "Freigaben", ton: "warning", titel: html`Zugangsantrag von <strong>${z.name}</strong> (Mandant)`,
        tun: "Einem Mandanten in der Kartei zuordnen und freigeben – oder ablehnen.", zeit: z.created_at, href: "#/portale/mandanten" });
    }
  }
  if (typeof kanzleiAntraege === "function") {
    for (const { p, c } of kanzleiAntraege()) {
      add({ gruppe: "Freigaben", ton: "warning", titel: html`Neuer Charakter <strong>${c.name || p.discord_name || "?"}</strong> (Kanzlei)`,
        tun: "Freigeben oder ablehnen.", zeit: c.created_at, href: "#/team/konten" });
    }
  }

  // Pinnwand: Beiträge, die eine Bestätigung verlangen
  if (typeof pinnwandOffen === "function") {
    for (const b of pinnwandOffen()) {
      add({ gruppe: "Pinnwand", ton: "info", titel: html`<strong>${b.titel}</strong>`,
        tun: "Lesen und bestätigen, dass du es verstanden hast.", zeit: b.created_at, href: "#/pinnwand" });
    }
  }

  // Rechnungen: überfällig oder Zahlung vom Mandanten gemeldet
  if (darf("rechnungen_lesen")) {
    const darfR = darf("rechnungen_schreiben");
    for (const r of state.rechnungen.filter((x) => x.status === "Offen" && (x.zahlung_gemeldet_am || rechnungUeberfaellig(x)))) {
      const gemeldet = !!r.zahlung_gemeldet_am;
      add({
        gruppe: "Rechnungen", ton: gemeldet ? "info" : "warning",
        titel: html`<strong>${r.nummer}</strong> · ${r.empfaenger} · ${fmt.geld(r.summe)}`,
        tun: gemeldet ? `Mandant meldet: bezahlt (${fmt.datum(r.zahlung_gemeldet_am)}). Eingang prüfen und als bezahlt markieren.`
          : "Überfällig – Zahlungserinnerung schicken oder als bezahlt markieren.",
        href: r.akte_id ? `#/akten/${r.akte_id}/rechnungen` : "#/finanzen/rechnungen",
        knopf: html`${darfR ? html`<button type="button" class="btn small gold" data-action="rechnung-bezahlt" data-id="${r.id}">Bezahlt</button>` : ""}
          ${!gemeldet ? html`<button type="button" class="btn small" data-action="rechnung-erinnerung" data-id="${r.id}">Erinnerung</button>` : ""}`,
      });
    }
  }
  return punkte;
}

// ---------- Knopf und Liste oben rechts ----------
const erledigenKnopf = document.createElement("button");
erledigenKnopf.type = "button";
erledigenKnopf.id = "btn-erledigen";
erledigenKnopf.className = "btn ghost erledigen-knopf";
erledigenKnopf.dataset.action = "erledigen";
erledigenKnopf.setAttribute("aria-expanded", "false");
erledigenKnopf.hidden = true;
{
  const glocke = $("btn-glocke");
  if (glocke) glocke.before(erledigenKnopf);
}

const erledigenPanel = document.createElement("aside");
erledigenPanel.className = "glocke-panel erledigen-panel pop";
erledigenPanel.id = "erledigen-panel";
erledigenPanel.setAttribute("aria-label", "Zu erledigen");
const ERLEDIGEN_POPOVER = "showPopover" in erledigenPanel;
if (ERLEDIGEN_POPOVER) erledigenPanel.popover = "auto"; else erledigenPanel.hidden = true;
document.body.append(erledigenPanel);
const erledigenOffen = () => (ERLEDIGEN_POPOVER ? erledigenPanel.matches(":popover-open") : !erledigenPanel.hidden);
let erledigenWarOffen = false;
erledigenPanel.addEventListener("toggle", (e) => erledigenKnopf.setAttribute("aria-expanded", e.newState === "open" ? "true" : "false"));

function erledigenZeichnen(punkte = erledigenPunkte()) {
  const gruppen = [...new Set(punkte.map((p) => p.gruppe))];
  erledigenPanel.innerHTML = String(html`
    <div class="gp-head ep-head">
      <strong>Zu erledigen</strong>
      <span class="ep-erklaerung">Was auf eine Handlung wartet. Ein Punkt verschwindet erst, wenn er erledigt ist – nicht durchs Anschauen.</span>
    </div>
    <div class="gp-list">
      ${punkte.length ? gruppen.map((g) => html`
        <div class="ep-gruppe">${g} <span class="ep-anzahl">${punkte.filter((p) => p.gruppe === g).length}</span></div>
        ${punkte.filter((p) => p.gruppe === g).map((p) => html`
          <div class="ep-punkt ton-${p.ton}">
            ${p.haken || ""}
            <div class="ep-text">
              <a href="${p.href}" class="ep-titel" data-action="erledigen-oeffnen" data-href="${p.href}">${p.titel}</a>
              <span class="ep-tun">${p.tun}${p.nachsatz ? html` · ${p.nachsatz}` : ""}${p.zeit ? html` <span class="gp-zeit">${fmt.relativ(p.zeit)}</span>` : ""}</span>
            </div>
            ${p.knopf ? html`<div class="ep-knoepfe">${p.knopf}</div>` : ""}
          </div>`)}`)
      : html`<p class="empty center" style="padding:24px 12px">✓ Alles erledigt.<br><span class="small">Hier erscheint, was auf eine Handlung von dir oder dem Team wartet.</span></p>`}
    </div>`);
  if (typeof rechteAnwenden === "function") rechteAnwenden(erledigenPanel);
}

function erledigenOeffnen() {
  erledigenZeichnen();
  if (ERLEDIGEN_POPOVER) erledigenPanel.showPopover(); else erledigenPanel.hidden = false;
  const r = erledigenKnopf.getBoundingClientRect();
  erledigenPanel.style.top = `${Math.round(r.bottom + 8)}px`;
  erledigenKnopf.setAttribute("aria-expanded", "true");
}

function erledigenSchliessen() {
  if (!erledigenOffen()) return;
  if (ERLEDIGEN_POPOVER) erledigenPanel.hidePopover(); else erledigenPanel.hidden = true;
  erledigenKnopf.setAttribute("aria-expanded", "false");
}

document.addEventListener("pointerdown", (e) => { if (e.target.closest("#btn-erledigen")) erledigenWarOffen = erledigenOffen(); }, true);
document.addEventListener("click", (e) => {
  if (ERLEDIGEN_POPOVER || erledigenPanel.hidden) return;
  if (erledigenPanel.contains(e.target) || e.target.closest("#btn-erledigen")) return;
  erledigenSchliessen();
});
window.addEventListener("hashchange", erledigenSchliessen);
window.addEventListener("resize", erledigenSchliessen);

Object.assign(ACTIONS, {
  erledigen: () => {
    if (erledigenWarOffen) { erledigenWarOffen = false; return erledigenSchliessen(); }
    return erledigenOffen() ? erledigenSchliessen() : erledigenOeffnen();
  },
  "erledigen-oeffnen": (d) => {
    erledigenSchliessen();
    if (location.hash === d.href) render(); else location.hash = d.href;
  },
});

// Nach jedem Neuzeichnen: Knopf mit Anzahl (bernsteinfarben, nicht rot) und offene Liste auffrischen
RENDER_HOOKS.push(() => {
  if (!state.me || document.body.classList.contains("im-portal")) { erledigenKnopf.hidden = true; return; }
  const punkte = erledigenPunkte();
  const n = punkte.length;
  const dringend = punkte.some((p) => p.ton === "danger");
  erledigenKnopf.hidden = !n && !erledigenOffen();
  erledigenKnopf.classList.toggle("dringend", dringend);
  erledigenKnopf.title = n ? `Zu erledigen: ${n} ${n === 1 ? "Punkt wartet" : "Punkte warten"} auf eine Handlung` : "Alles erledigt";
  erledigenKnopf.setAttribute("aria-label", erledigenKnopf.title);
  erledigenKnopf.innerHTML = String(html`
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5h11M9 12h11M9 17.5h11M3.8 6.5l1.4 1.4 2.3-2.6M3.8 12l1.4 1.4 2.3-2.6M3.8 17.5l1.4 1.4 2.3-2.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <span class="lang">Zu erledigen</span>${n ? html`<span class="erledigen-zahl">${n > 99 ? "99+" : n}</span>` : ""}`);
  if (erledigenOffen()) erledigenZeichnen(punkte);
});
