// =============================================================
//  Wiwang Law – Einstellungen (#/einstellungen[/<reiter>])
//
//  Alles, was man einstellt, an einem Ort – unten in der Lackschiene:
//  • Persönlich: Profil, Darstellung (Hell/Dunkel/System), Charakter und
//    Anmeldung, Desktop-Hinweise, Nigel (eigene Einstellungen), Tastenkürzel
//  • Kanzlei: Kanzleidaten, Funktionen an/aus (Gerichtssaal, Ermittlungswand),
//    Komplettsicherung – ansehen dürfen alle, ändern mit
//    „Kanzlei-Einstellungen bearbeiten“
//  • Abläufe: Checklisten-Vorlagen für Akten
//  • Nigel: KI-Budget und Kanzlei-Vorgaben (nur „Nigel verwalten“)
//  Früher: Personal → Kanzlei & Daten bzw. Personal → Nigel.
// =============================================================

VIEWS.einstellungen = (route) => {
  const aktiv = aktiverReiter("einstellungen", route.id);
  const inhalt = { "": einstellungenPersoenlich, kanzlei: einstellungenKanzlei, ablaeufe: einstellungenAblaeufe, nigel: tabNigel }[aktiv.id] || einstellungenPersoenlich;
  return html`
    <div class="page einstellungen-seite">
      <div class="page-head"><div><h1>Einstellungen</h1>
        <p class="muted">${aktiv.id ? "Gilt für die ganze Kanzlei – ändern darf, wer das passende Recht hat." : "Gilt nur für dich bzw. deinen Charakter."}</p></div></div>
      ${reiterLeiste("einstellungen", aktiv)}
      ${inhalt()}
    </div>`;
};

// ---------- Persönlich ----------
const ANREDE_TEXT = { sir: "Herr (Nigel sagt „Sir“)", madam: "Frau (Nigel sagt „Madam“)", neutral: "Keine Anrede" };

function einstellungenPersoenlich() {
  const p = myProfile() || {};
  const k = state.konto;
  const gewaehlt = typeof themeGewaehlt === "function" ? themeGewaehlt() : null;
  const design = (wert, label) => html`<button type="button" class="seg-tab ${(gewaehlt || "system") === wert ? "active" : ""}" aria-pressed="${(gewaehlt || "system") === wert}"
    data-action="design-waehlen" data-design="${wert}">${label}</button>`;
  const hinweise = !("Notification" in window) ? "nicht verfügbar" : Notification.permission === "granted" ? "an" : Notification.permission === "denied" ? "im Browser blockiert" : "aus";
  return html`
    <div class="grid-2 einstellungen-raster">
      <section class="card">
        <div class="card-head"><h2>Mein Profil</h2><button class="btn small" data-action="profil-bearbeiten">Bearbeiten</button></div>
        <div class="einst-person">${avatar(state.me.id, { gross: true, punkt: false })}
          <div><strong>${myName()}</strong><div class="small muted">${joinHtml([rangName(p) || (state.isAdmin ? "Admin" : "Mitglied"), state.isAdmin && rangName(p) ? "Admin" : null].filter(Boolean))}</div></div></div>
        <dl class="facts">
          <div><dt>Anzeigename</dt><dd>${p.anzeigename || html`<span class="muted">noch nicht festgelegt</span>`}</dd></div>
          <div><dt>Telefon</dt><dd>${p.telefon || "–"}</dd></div>
          <div><dt>Anrede</dt><dd>${ANREDE_TEXT[p.anrede || "sir"] || "–"}</dd></div>
          ${p.discord !== undefined ? html`<div><dt>Discord</dt><dd>${p.discord || "–"}</dd></div>` : ""}
        </dl>
        <p class="small muted" style="margin:0">Name und Rang erscheinen im Verlauf, auf Rechnungen und unter Dokumenten.
          ${profileOf(state.me.id) ? html`Status, Eintritt und Vermerke stehen in deiner <a href="#/team/${state.me.id}">Personalakte</a>.` : ""}</p>
      </section>

      <section class="card">
        <h2 style="margin-top:0">Darstellung</h2>
        <div class="seg-tabs" role="group" aria-label="Design">${design("light", "Hell")}${design("dark", "Dunkel")}${design("system", "Wie das System")}</div>
        <p class="small muted">„Wie das System“ folgt der Einstellung von Handy oder Computer (z. B. abends automatisch dunkel). Gilt für diesen Browser.</p>
        ${kawaiiWahl()}
        ${animationenWahl()}
        <h3 class="section-title">Hinweise auf dem Desktop</h3>
        <p class="small" style="margin:0 0 8px">Meldungen (Benachrichtigungen, Termin-Erinnerungen, „Nigel ist fertig“) auch dann, wenn der Tab im Hintergrund ist:
          <strong>${hinweise}</strong>.</p>
        ${"Notification" in window && Notification.permission === "default" ? html`<button class="btn small" data-action="desktop-hinweise">Erlauben</button>` : ""}
        ${"Notification" in window && Notification.permission === "denied" ? html`<p class="small muted" style="margin:0">Freigeben über das Schloss-Symbol neben der Adresse im Browser.</p>` : ""}
      </section>

      <section class="card">
        <h2 style="margin-top:0">Charakter & Anmeldung</h2>
        ${k && k.art === "charakter" ? html`
          <p class="small muted">Jeder Charakter hat eigenen Rang, eigene Rechte, Aufgaben, Benachrichtigungen und Nigel-Chats.
            Hier wechselst du den Charakter, beantragst einen neuen oder legst ein Passwort für die Anmeldung ohne Discord fest.</p>
`
        : k && k.art === "mitglied" ? html`
          <p class="small muted">Dein Konto ist noch nicht mit Discord verknüpft. Danach kannst du mehrere Charaktere haben und zwischen ihnen wechseln.</p>` : ""}
        <div class="actions-row">
          ${k && k.art === "charakter" ? html`<button class="btn" data-action="charakter-menue">${navIcon("wechseln")}<span>Charaktere verwalten</span></button>`
          : k && k.art === "mitglied" ? html`<button class="btn" data-action="charakter-menue">Mit Discord verknüpfen …</button>` : ""}
          <button class="btn danger" data-action="logout">${navIcon("abmelden")}<span>Abmelden</span></button></div>
      </section>

      <section class="card">
        <h2 style="margin-top:0">Schneller ans Ziel</h2>
        <dl class="kuerzel-liste kompakt">
          <div><dt><kbd>/</kbd> <kbd>Strg</kbd><kbd>K</kbd></dt><dd>Suchen und „Gehe zu“: jede Akte, jeder Mandant, jede Seite</dd></div>
          <div><dt><kbd>G</kbd> dann <kbd>A</kbd></dt><dd>Zu einem Bereich springen (A Akten, M Mandanten, K Kalender …)</dd></div>
          <div><dt><kbd>N</kbd></dt><dd>Neue Akte</dd></div>
          <div><dt><kbd>K</kbd></dt><dd>Nigel-Handy</dd></div>
        </dl>
        <div class="actions-row einst-knoepfe"><button class="btn small" data-action="tastenkuerzel">Alle Tastenkürzel</button>
          ${darf("ki_sehen") ? html`<button class="btn small" data-action="nigel-einstellungen" title="Antwortlänge, Gründlichkeit, Senden mit Enter …">Meine Nigel-Einstellungen</button>` : ""}</div>
      </section>
    </div>`;
}

// ---------- Kanzlei ----------
function einstellungenKanzlei() {
  const st = state.settings;
  return html`
    <div class="grid-2 einstellungen-raster">
      <section class="card">
        <div class="card-head"><h2>Kanzleidaten</h2>
          ${darf("einstellungen") ? html`<button class="btn small" data-action="einstellungen-bearbeiten">Bearbeiten</button>` : ""}</div>
        <dl class="facts">
          <div><dt>Kanzlei</dt><dd>${st.kanzlei}</dd></div>
          <div><dt>Ort</dt><dd>${st.ort}</dd></div>
          <div><dt>Telefon</dt><dd>${st.telefon || "–"}</dd></div>
          <div><dt>Währung</dt><dd>${st.waehrung}</dd></div>
          <div><dt>Haft-Einheit</dt><dd>${st.haft_einheit}</dd></div>
          <div><dt>Zahlungsziel</dt><dd>${st.zahlungsziel_tage} Tage</dd></div>
          <div><dt>Liegen geblieben nach</dt><dd>${st.liegezeit_tage} Tagen</dd></div>
        </dl>
        <p class="small muted" style="margin:0">Rechnungstext: „${truncate(st.rechnung_einleitung, 120)}“ · Gebührenkatalog: <a href="#/finanzen/gebuehren">Finanzen → Gebührenkatalog</a></p>
      </section>
      ${funktionenKarte()}
      <section class="card">
        <h2 style="margin-top:0">Daten sichern</h2>
        <p class="muted">Lädt alle Daten, die du sehen darfst, als Datei herunter.</p>
        <button class="btn" data-action="export-alles">Komplettsicherung herunterladen</button>
      </section>
    </div>`;
}

// Kawaii-Modus (js/kawaii.js) – gilt für diesen Browser
function kawaiiWahl() {
  if (typeof kawaiiAn !== "function") return "";
  const an = kawaiiAn();
  const toene = kawaiiToeneAn();
  const knopf = (aktion, aktiv, wert, label) => html`<button type="button" class="seg-tab ${aktiv === wert ? "active" : ""}" aria-pressed="${aktiv === wert}"
    data-action="${aktion}" data-wert="${wert}">${label}</button>`;
  return html`
    <h3 class="section-title">Kawaii-Modus</h3>
    <div class="seg-tabs" role="group" aria-label="Kawaii-Modus">${knopf("kawaii-waehlen", an ? "an" : "aus", "aus", "Aus")}${knopf("kawaii-waehlen", an ? "an" : "aus", "an", "An ♡")}</div>
    <p class="small muted">Pastellfarben, runde Schrift, Herzchen, Glitzer und das Maskottchen Mochi – mit Hell und Dunkel.
      Dokumente und Ausdrucke bleiben seriös. Gilt für diesen Browser.</p>
    ${an ? html`
      <div class="seg-tabs" role="group" aria-label="Süße Töne">${knopf("kawaii-toene", toene ? "an" : "aus", "aus", "Töne aus")}${knopf("kawaii-toene", toene ? "an" : "aus", "an", "Süße Töne ♪")}</div>
      ${toene ? html`
        <div class="seg-tabs" role="group" aria-label="Lautstärke" style="margin-top:8px">${["leise", "mittel", "laut"].map((w) => knopf("kawaii-laut", kawaiiLautstaerke(), w, { leise: "Leise", mittel: "Mittel", laut: "Laut" }[w]))}</div>
        <button type="button" class="btn small" data-action="kawaii-probe" style="margin-top:8px">♪ Probehören</button>` : ""}
      <p class="small muted">Plopp beim Klicken, Glöckchen beim Seitenwechsel, Boing bei Reitern, Tasten-Ticks beim Tippen, Blubb bei Fenstern,
        Bling bei Meldungen, Ding-Dong wenn Nigel fertig ist, Mochi quietscht und kichert – und noch viel mehr.</p>
      <a class="btn primary" href="#/boxen" style="margin:6px 0 4px">🎁 Zu den Glücksboxen – Designs, Mochi-Outfits und mehr freischalten</a>
      ${typeof kawaiiStickerAlbum === "function" ? kawaiiStickerAlbum() : ""}` : ""}`;
}

// Animationen an/aus (js/animationen.js) – gilt für diesen Browser
function animationenWahl() {
  const aus = document.documentElement.getAttribute("data-animationen") === "aus";
  const system = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const knopf = (wert, label) => html`<button type="button" class="seg-tab ${(aus ? "aus" : "an") === wert ? "active" : ""}" aria-pressed="${(aus ? "aus" : "an") === wert}"
    data-action="animationen-waehlen" data-wert="${wert}">${label}</button>`;
  return html`
    <h3 class="section-title">Animationen</h3>
    <div class="seg-tabs" role="group" aria-label="Animationen">${knopf("an", "An")}${knopf("aus", "Aus")}</div>
    <p class="small muted">Kurze, ruhige Übergänge: Menüs und Fenster blenden schnell ein, Knöpfe geben beim Drücken nach. Im Kawaii-Modus verspielt mit Federn, Herzchen, Glitzer und Mochis Hüpfern.
      ${system ? "Dein Gerät wünscht weniger Bewegung – deshalb bleiben die Animationen hier ohnehin aus." : "Gilt für diesen Browser."}</p>`;
}

// ---------- Abläufe ----------
function einstellungenAblaeufe() {
  return ablaeufeKarte();
}

// ---------- Aktionen ----------
Object.assign(ACTIONS, {
  "design-waehlen": (d) => {
    document.documentElement.classList.add("theme-wechsel");
    if (d.design === "system") {
      try { localStorage.removeItem(THEME_KEY); } catch {}
      themeSetzen(themeSystem());
    } else themeSetzen(d.design === "dark" ? "dark" : "light", { merken: true });
    requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove("theme-wechsel")));
    render();
  },
  "desktop-hinweise": async () => {
    if (!("Notification" in window)) return;
    try { await Notification.requestPermission(); } catch {}
    render();
  },
  // Persönliche Nigel-Einstellungen stehen in Nigels Arbeitsbereich (Zahnrad) – dorthin springen
  "nigel-einstellungen": () => {
    go("nigel");
    setTimeout(() => { if (ACTIONS["nw-tab"]) ACTIONS["nw-tab"]({ tab: "einstellungen" }); }, 60);
  },
});
