// =============================================================
//  Wiwang Law – Glücksboxen ✦ (#/boxen, #/boxen/rad, /automat, /sammlung)
//  Logik der Belohnungen: js/kawaii-schatz.js · Gestaltung: css/12-boxen.css
//
//  Zeitvertreib ohne echtes Geld. Vier Boxen (Holz, Bonbon, Sternen,
//  Mythos): Die Box wackelt, springt auf, dann rattert ein Band voller
//  Belohnungen vorbei und bleibt beim Gewinn stehen. 5× öffnen mit Rabatt.
//  Dazu Glücksrad (1× am Tag gratis), Spielautomat und die Sammlung zum
//  Ausrüsten von Designs, Mochi-Fell und -Hüten, Effekten, Klängen, Titeln.
//  Menüpunkt nur im Kawaii-Modus; über die Suche („Glücksboxen“) immer.
// =============================================================

NAV.splice(Math.max(0, NAV.findIndex((n) => n.unten)), 0, {
  page: "boxen", label: "Glücksboxen", kurz: "Boxen", href: "#/boxen", gruppe: "Spaß", taste: "b",
  worte: "überraschungsbox lootbox gamble glücksspiel glücksrad spielautomat slots sammlung designs sticker glitzer belohnungen kawaii",
  zeigen: () => typeof kawaiiAn === "function" && kawaiiAn(),
});
NAV_ICON_PFADE.boxen = "M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C10.5 4 7 3.5 7 6s3 1 5 1zm0 0c1.5-3 5-3.5 5-1s-3 1-5 1z";
BEREICH_REITER.boxen = [
  { id: "", label: "Boxen", worte: "überraschungsbox öffnen kiste truhe" },
  { id: "rad", label: "Glücksrad", kurz: "Rad", worte: "drehen gratis täglich" },
  { id: "automat", label: "Spielautomat", kurz: "Automat", worte: "slots einarmiger bandit einsatz" },
  { id: "sammlung", label: "Sammlung", worte: "ausrüsten designs mochi fell hut effekte klänge titel statistik" },
  { id: "konten", label: "Konten", recht: "glitzer_lesen", worte: "glitzer aufladen abziehen verwaltung accounts guthaben spielstand" },
];

const bx = { konten: { zeit: 0 }, laeuft: false, frisch: false, einsatz: 25, radWinkel: 0, letzteBox: null, automatText: "" };

const bxTon = (name) => { if (typeof kawaiiTon === "function") kawaiiTon(name, { trotzdem: typeof kawaiiToeneAn === "function" && kawaiiToeneAn() }); };
const bxBewegung = () => typeof animationenAn !== "function" || animationenAn();
const bxMochi = (text, dauer = 3200) => { if (typeof mochiSagt === "function" && typeof kawaiiAn === "function" && kawaiiAn()) mochiSagt(text, dauer); };
function bxKonfetti(anzahl = 60, zeichen = null, farben = null) {
  if (!bxBewegung()) return;
  farben = farben || ["#ff8cc6", "#b69cff", "#7ee0c3", "#ffd36b", "#9cc7ff", "#ff6fb0"];
  for (let i = 0; i < anzahl; i++) {
    const k = document.createElement("span");
    k.className = "kw-konfetti bx-ueber" + (zeichen ? " text" : "");
    k.setAttribute("aria-hidden", "true");
    if (zeichen) { k.textContent = kwAus(zeichen); k.style.setProperty("--s", Math.round(kwZufall(14, 28)) + "px"); }
    k.style.setProperty("--x", kwZufall(0, 100).toFixed(1) + "vw");
    k.style.setProperty("--dx", kwZufall(-90, 90).toFixed(0) + "px");
    k.style.setProperty("--r", kwZufall(-900, 900).toFixed(0) + "deg");
    k.style.setProperty("--t", kwZufall(2.4, 4.4).toFixed(2) + "s");
    k.style.setProperty("--c", kwAus(farben));
    k.style.animationDelay = kwZufall(0, 0.7).toFixed(2) + "s";
    document.body.append(k);
    k.addEventListener("animationend", () => k.remove(), { once: true });
  }
}
const bxWarten = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Bausteine ----------
function bxKiste(id) {
  return new SafeHtml(`<svg class="bx-kiste kiste-${id}" viewBox="0 0 120 112" aria-hidden="true">
    <ellipse class="bx-k-schatten" cx="60" cy="106" rx="44" ry="5"/>
    <g class="bx-k-unten">
      <rect class="bx-k-koerper" x="14" y="50" width="92" height="52" rx="9"/>
      <g class="bx-k-deko">
        <path class="d-holz" d="M20 64h28M72 64h28M20 78h28M72 78h28M20 92h28M72 92h28"/>
        <path class="d-bonbon" d="M20 58l14 40M34 52l14 46M78 52l14 46M92 52l10 30"/>
        <path class="d-sterne" d="M30 70l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM90 82l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6zM84 60l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/>
        <g class="d-mythos"><circle cx="30" cy="76" r="5"/><circle cx="90" cy="76" r="5"/><circle cx="30" cy="76" r="2" fill="#fff"/><circle cx="90" cy="76" r="2" fill="#fff"/></g>
      </g>
      <rect class="bx-k-band" x="53" y="50" width="14" height="52"/>
    </g>
    <g class="bx-k-deckel-g">
      <rect class="bx-k-deckel" x="9" y="30" width="102" height="24" rx="9"/>
      <rect class="bx-k-band" x="53" y="30" width="14" height="24"/>
      <path class="bx-k-schleife" d="M60 30c-6-10-18-12-18-5s10 7 18 5zm0 0c6-10 18-12 18-5s-10 7-18 5z"/>
    </g>
    <path class="bx-k-schloss" d="M60 62s-6-3.6-6-7.4a3.2 3.2 0 0 1 6-1.6 3.2 3.2 0 0 1 6 1.6c0 3.8-6 7.4-6 7.4z"/>
    <path class="bx-k-glanz" d="M20 36h22" stroke-linecap="round"/>
  </svg>`);
}
function bxTeilBild(b) {
  if (b.typ === "design") return new SafeHtml(`<span class="bx-swatch" style="--f1:${b.farben[0]};--f2:${b.farben[1]}"></span>`);
  if (b.typ === "fell") return new SafeHtml(`<span class="bx-fellchen" style="--f1:${b.farben[0]};--f2:${b.farben[1]}">🐰</span>`);
  return b.emoji;
}
const bxPreis = (box, anzahl) => (anzahl === 5 ? Math.round(box.preis * 5 * 0.9) : box.preis);

// ---------- Seite ----------
function bxSeite(route) {
  const aktiv = aktiverReiter("boxen", route.id);
  const s = schatz();
  const titel = schatzTitel();
  const inhalt = { "": bxTabBoxen, rad: bxTabRad, automat: bxTabAutomat, sammlung: bxTabSammlung, konten: bxTabKonten }[aktiv ? aktiv.id : ""] || bxTabBoxen;
  return html`
    <div class="page bx-seite">
      <div class="page-head">
        <div><h1>Glücksboxen</h1>
          <p class="muted">Zeitvertreib ohne echtes Geld: Glitzer sammeln, Boxen öffnen, Designs und Überraschungen freischalten.</p></div>
        <div class="bx-konto">
          ${titel ? html`<span class="bx-titel" title="Dein Titel">${titel}</span>` : ""}
          <div class="bx-glitzer" title="Dein Glitzer"><span class="bx-glitzer-zeichen" aria-hidden="true">✦</span><strong>${glitzerText(s.glitzer)}</strong><small>Glitzer</small></div>
        </div>
      </div>
      ${typeof kawaiiAn === "function" && !kawaiiAn() ? html`<div class="card bx-hinweis">
        <span aria-hidden="true">🐰</span><p><strong>Am schönsten im Kawaii-Modus.</strong> Designs, Mochi-Outfits, Effekte und Klänge wirken dort – und nur dort gibt es den Menüpunkt und Glitzer nebenbei.</p>
        <button class="btn primary" data-action="kawaii-waehlen" data-wert="an">Kawaii-Modus an ♡</button></div>` : ""}
      ${schatzTagesbonusOffen() ? html`<button type="button" class="bx-bonus" data-action="bx-bonus">
        <span class="bx-bonus-bild" aria-hidden="true">🎁</span>
        <span><strong>Tagesbonus abholen!</strong><small>Tag ${((s.tag.letzter === schatzGestern() ? (s.tag.serie || 0) : 0) % 7) + 1} von 7 · +${TAGESBONUS[(s.tag.letzter === schatzGestern() ? (s.tag.serie || 0) : 0) % 7]} ✦${((s.tag.letzter === schatzGestern() ? (s.tag.serie || 0) : 0) % 7) === 6 ? " + Gratis-Box" : ""}</small></span>
        <span class="bx-bonus-pfeil" aria-hidden="true">→</span></button>` : html`<p class="bx-serie small muted">🔥 Tagesbonus-Serie: <strong>${s.tag.serie || 0} ${(s.tag.serie || 0) === 1 ? "Tag" : "Tage"}</strong> – morgen gibt's den nächsten.</p>`}
      ${reiterLeiste("boxen", aktiv)}
      ${inhalt()}
    </div>`;
}

function bxTabBoxen() {
  const s = schatz();
  const bisGarantie = Math.max(1, 40 - (s.mitleid || 0));
  return html`
    <div class="bx-boxen">
      ${BOXEN.map((box) => {
        const gutscheine = s.gutscheine[box.id] || 0;
        return html`<section class="card bx-box-karte box-${box.id}">
          <div class="bx-box-bild">${bxKiste(box.id)}</div>
          <h2>${box.name}</h2>
          <p class="small muted">${box.text}</p>
          <ul class="bx-chancen">${SELTENHEITEN.filter((x) => box.chancen[x.id]).map((x) => html`<li class="s-${x.id}"><span>${x.name}</span><b>${String(box.chancen[x.id]).replace(".", ",")} %</b></li>`)}</ul>
          <div class="bx-box-knoepfe">
            ${gutscheine ? html`<button class="btn primary bx-gratis" data-action="bx-oeffnen" data-box="${box.id}" data-anzahl="1" data-gratis="1">🎟️ Gratis öffnen (${gutscheine})</button>` : ""}
            <button class="btn ${gutscheine ? "" : "primary"}" data-action="bx-oeffnen" data-box="${box.id}" data-anzahl="1" ${s.glitzer < box.preis ? "disabled" : ""}>Öffnen · ${glitzerText(box.preis)} ✦</button>
            <button class="btn" data-action="bx-oeffnen" data-box="${box.id}" data-anzahl="5" ${s.glitzer < bxPreis(box, 5) ? "disabled" : ""} title="10 % Rabatt">5× · ${glitzerText(bxPreis(box, 5))} ✦</button>
          </div>
        </section>`;
      })}
    </div>
    <section class="card bx-garantie">
      <div class="card-head"><h2>Glücksgarantie</h2><span class="small muted">Spätestens nach 40 Boxen ist etwas Legendäres dabei.</span></div>
      <div class="bx-balken"><span style="width:${Math.round(((s.mitleid || 0) / 40) * 100)}%"></span></div>
      <p class="small muted" style="margin:6px 0 0">Noch höchstens <strong>${bisGarantie}</strong> ${bisGarantie === 1 ? "Box" : "Boxen"} bis zur garantierten Legendär-Belohnung. Doppelte Funde gibt es als Glitzer zurück.</p>
    </section>
    <section class="card bx-verdienen">
      <h2>So sammelst du Glitzer ✦</h2>
      <ul class="bx-liste">
        <li><b>🎁 Tagesbonus</b> jeden Tag – Serie bis Tag 7 (+500 ✦ und eine Gratis-Box)</li>
        <li><b>🎡 Glücksrad</b> einmal am Tag gratis drehen</li>
        <li><b>💛 Glücksherzen</b> fangen (+25 ✦), <b>Sticker</b> freischalten (+40 ✦)</li>
        <li><b>🐰 Mochi</b> streicheln und füttern, <b>Freunde</b> anklicken</li>
        <li><b>📁 Arbeiten</b>: Seitenwechsel, etwas anlegen (+15 ✦), Rechnung bezahlt (+20 ✦), Nigel fertig (+5 ✦) – im Kawaii-Modus, bis 400 ✦ am Tag</li>
        <li><b>🎰 Spielautomat</b> – mit etwas Glück</li>
      </ul>
    </section>`;
}

const RAD_FELDER = [
  { text: "25 ✦", glitzer: 25, w: 24, farbe: "#ffd6ea" },
  { text: "🎁 Holz", gutschein: "holz", w: 12, farbe: "#e8dcff" },
  { text: "50 ✦", glitzer: 50, w: 22, farbe: "#d4f5ea" },
  { text: "250 ✦", glitzer: 250, w: 8, farbe: "#fff0c2" },
  { text: "75 ✦", glitzer: 75, w: 14, farbe: "#ffd6ea" },
  { text: "🍬 Bonbon", gutschein: "bonbon", w: 5, farbe: "#e8dcff" },
  { text: "100 ✦", glitzer: 100, w: 14, farbe: "#d4f5ea" },
  { text: "💰 1000", glitzer: 1000, w: 1, farbe: "#ffd36b", jackpot: true },
];
const RAD_PREIS = 60;
function bxRadSvg() {
  const cx = 160, cy = 160, r = 150;
  const p = (grad, rr = r) => { const a = (grad * Math.PI) / 180; return `${(cx + rr * Math.sin(a)).toFixed(2)} ${(cy - rr * Math.cos(a)).toFixed(2)}`; };
  const felder = RAD_FELDER.map((f, i) => {
    const a0 = i * 45 - 22.5, a1 = i * 45 + 22.5;
    return `<path d="M${cx} ${cy}L${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}Z" fill="${f.farbe}" stroke="#fff" stroke-width="3"/>
      <text transform="rotate(${i * 45} ${cx} ${cy})" x="${cx}" y="${cy - r * 0.66}" text-anchor="middle" dominant-baseline="middle" class="${f.jackpot ? "jackpot" : ""}">${f.text}</text>`;
  }).join("");
  const lichter = Array.from({ length: 16 }, (_, i) => `<circle class="bx-rad-licht" cx="${p(i * 22.5, r + 6).split(" ")[0]}" cy="${p(i * 22.5, r + 6).split(" ")[1]}" r="4" style="animation-delay:${(i % 2) * 0.4}s"/>`).join("");
  return new SafeHtml(`<svg class="bx-rad" viewBox="0 0 320 340" aria-hidden="true">
    <circle cx="${cx}" cy="${cy}" r="${r + 10}" class="bx-rad-rand"/>${lichter}
    <g class="bx-rad-scheibe" style="transform:rotate(${bx.radWinkel}deg)">${felder}</g>
    <circle cx="${cx}" cy="${cy}" r="24" class="bx-rad-mitte"/><text x="${cx}" y="${cy + 1}" text-anchor="middle" dominant-baseline="middle" class="bx-rad-herz">♥</text>
    <path class="bx-rad-zeiger" d="M160 30l-14-26h28z"/>
  </svg>`);
}
function bxTabRad() {
  const s = schatz();
  const gratis = s.tag.rad !== schatzHeute();
  return html`
    <section class="card bx-rad-karte">
      <div class="bx-rad-buehne">${bxRadSvg()}</div>
      <div class="bx-rad-seite">
        <h2>Glücksrad</h2>
        <p class="muted">Einmal am Tag gratis drehen. Danach kostet jede Drehung ${RAD_PREIS} ✦.</p>
        <button class="btn primary gross" data-action="bx-rad" ${!gratis && s.glitzer < RAD_PREIS ? "disabled" : ""}>${gratis ? "🎡 Gratis drehen!" : `🎡 Drehen · ${RAD_PREIS} ✦`}</button>
        <p class="bx-rad-text" aria-live="polite">${bx.radText || ""}</p>
        <ul class="bx-liste small"><li>Glitzer von 25 bis 250 ✦</li><li>Gutscheine für eine Holzkiste oder Bonbon-Box</li><li><b>Jackpot: 1000 ✦</b></li></ul>
      </div>
    </section>`;
}

const AUTOMAT = [
  { z: "🥕", w: 30, x3: 3 }, { z: "🍓", w: 25, x3: 5 }, { z: "💗", w: 20, x3: 8 }, { z: "⭐", w: 12, x3: 15 },
  { z: "🎀", w: 8, x3: 25 }, { z: "💎", w: 4, x3: 50 }, { z: "🐰", w: 1, x3: 150 },
];
const AUTOMAT_EINSAETZE = [10, 25, 50, 100];
function bxSymbol() {
  let r = Math.random() * AUTOMAT.reduce((a, b) => a + b.w, 0);
  for (const s of AUTOMAT) { if ((r -= s.w) <= 0) return s.z; }
  return AUTOMAT[0].z;
}
function bxTabAutomat() {
  const s = schatz();
  if (!AUTOMAT_EINSAETZE.includes(bx.einsatz)) bx.einsatz = 25;
  const walze = (i) => html`<div class="bx-walze" data-walze="${i}"><div class="bx-walze-band">${["🍓", (bx.letzteWalzen || ["🐰", "🐰", "🐰"])[i], "⭐"].map((z) => html`<span>${z}</span>`)}</div></div>`;
  return html`
    <section class="card bx-automat-karte">
      <div class="bx-automat">
        <div class="bx-automat-kopf">✦ MOCHI-SLOTS ✦</div>
        <div class="bx-walzen">${walze(0)}${walze(1)}${walze(2)}<div class="bx-gewinnlinie" aria-hidden="true"></div></div>
        <p class="bx-automat-text" aria-live="polite">${bx.automatText || "Viel Glück! 🍀"}</p>
        <div class="bx-automat-unten">
          <div class="seg-tabs" role="group" aria-label="Einsatz">${AUTOMAT_EINSAETZE.map((e) => html`<button type="button" class="seg-tab ${bx.einsatz === e ? "active" : ""}" aria-pressed="${bx.einsatz === e}" data-action="bx-einsatz" data-wert="${e}" ${s.glitzer < e ? "disabled" : ""}>${e} ✦</button>`)}</div>
          <button class="btn primary gross bx-hebel" data-action="bx-hebel" ${s.glitzer < bx.einsatz ? "disabled" : ""}>Hebel ziehen!</button>
        </div>
      </div>
      <div class="bx-gewinntabelle">
        <h2>Gewinne</h2>
        <table class="bx-tabelle"><tbody>
          ${[...AUTOMAT].reverse().map((a) => html`<tr><td>${a.z}${a.z}${a.z}</td><td>${a.x3}×</td></tr>`)}
          <tr><td>🐰🐰 + ?</td><td>10×</td></tr>
          <tr><td class="text">zwei gleiche</td><td>1,5×</td></tr>
        </tbody></table>
        <p class="small muted">Gewinn = Einsatz × Faktor. Gespielt: ${s.stats.slots || 0} · gewonnen: ${glitzerText(s.stats.slotsGewinn || 0)} ✦</p>
      </div>
    </section>`;
}

function bxTabSammlung() {
  const s = schatz();
  const zaehlbar = BELOHNUNGEN.filter((b) => b.typ !== "glitzer");
  const hat = zaehlbar.filter((b) => schatzBesitzt(b.id)).length;
  const prozent = Math.round((hat / zaehlbar.length) * 100);
  const bester = belohnung(s.stats.bester);
  const gruppe = (typ) => {
    const t = SCHATZ_TYPEN[typ];
    const liste = BELOHNUNGEN.filter((b) => b.typ === typ).sort((a, b) => SELTEN_RANG[a.s] - SELTEN_RANG[b.s]);
    const an = schatzAusgeruestet(typ);
    return html`<section class="card bx-gruppe">
      <div class="card-head"><h2>${t.name}</h2><span class="small muted">${liste.filter((b) => schatzBesitzt(b.id)).length}/${liste.length}${t.ausruestbar ? " · anklicken zum Ausrüsten" : ""}</span></div>
      <div class="bx-teile">
        ${t.ausruestbar ? html`<button type="button" class="bx-teil standard ${an ? "" : "an"}" data-action="bx-ablegen" data-typ="${typ}"><span class="bx-teil-bild">${typ === "design" ? "🌸" : "○"}</span><span class="bx-teil-name">Standard</span></button>` : ""}
        ${liste.map((b) => {
          const da = schatzBesitzt(b.id);
          const st = seltenheit(b.s);
          return html`<button type="button" class="bx-teil s-${b.s} ${da ? "hat" : "fehlt"} ${an === b.id ? "an" : ""}" data-action="bx-teil" data-id="${b.id}" title="${da ? `${b.name} · ${st.name}` : `??? · ${st.name}`}">
            <span class="bx-teil-bild">${da ? bxTeilBild(b) : "?"}</span>
            <span class="bx-teil-name">${da ? b.name : "???"}</span>
            <span class="bx-teil-selten">${st.name}</span>
            ${da && s.besitz[b.id] > 1 ? html`<span class="bx-teil-anzahl">×${s.besitz[b.id]}</span>` : ""}
            ${an === b.id ? html`<span class="bx-teil-an">✓</span>` : ""}
          </button>`;
        })}
      </div></section>`;
  };
  return html`
    <section class="card bx-fortschritt">
      <div class="card-head"><h2>Sammlung</h2><strong>${hat}/${zaehlbar.length} · ${prozent} %</strong></div>
      <div class="bx-balken"><span style="width:${prozent}%"></span></div>
      <dl class="bx-stats">
        <div><dt>Boxen geöffnet</dt><dd>${glitzerText(s.stats.boxen || 0)}</dd></div>
        <div><dt>Bester Fund</dt><dd>${bester ? html`${bester.emoji} ${bester.name}` : "–"}</dd></div>
        <div><dt>Legendär / Mythisch</dt><dd>${s.stats.legendaer || 0} / ${s.stats.mythisch || 0}</dd></div>
        <div><dt>Glitzer verdient</dt><dd>${glitzerText(s.stats.verdient || 0)} ✦</dd></div>
        <div><dt>Glitzer ausgegeben</dt><dd>${glitzerText(s.stats.ausgegeben || 0)} ✦</dd></div>
        <div><dt>Glücksrad gedreht</dt><dd>${s.stats.rad || 0}</dd></div>
      </dl>
    </section>
    ${["design", "fell", "hut", "effekt", "klick", "titel", "freund", "sticker"].map(gruppe)}`;
}

// ---------- Konten (Recht „glitzer_lesen“ / „glitzer_schreiben“) ----------
async function bxKontenLaden(neu = false) {
  const k = bx.konten;
  if (k.laedt || (!neu && k.zeit && Date.now() - k.zeit < 30000)) return;
  k.laedt = true;
  const [a, b] = await Promise.all([
    db.from("kawaii_schatz").select("user_id, glitzer, daten, aktualisiert"),
    db.from("kawaii_glitzer_buchungen").select("*").order("erstellt", { ascending: false }).limit(300),
  ]);
  bx.konten = { zeit: Date.now(), fehler: (a.error || b.error) ? (a.error || b.error).message : "", schatz: a.data || [], buchungen: b.data || [] };
  if (parseRoute().page === "boxen" && !bx.laeuft) render();
}
function bxTabKonten() {
  const k = bx.konten;
  if (!k.zeit && !k.laedt) setTimeout(() => bxKontenLaden(), 0);
  if (!k.zeit) return html`<section class="card"><div class="loading"><span class="spinner"></span><p>Konten werden geladen …</p></div></section>`;
  if (k.fehler) return html`<section class="card"><h2>Konnte nicht laden</h2><p>${k.fehler}</p><p class="muted">Ist Datenbank-Update 31 eingespielt?</p></section>`;
  const schreiben = erlaubt("glitzer_schreiben");
  const stand = new Map(k.schatz.map((r) => [r.user_id, r]));
  const offen = {};
  k.buchungen.filter((b) => !b.abgeholt).forEach((b) => { offen[b.user_id] = (offen[b.user_id] || 0) + b.betrag; });
  const ids = [...new Set([...state.profiles.filter((p) => p.status !== "Ausgeschieden").map((p) => p.user_id), ...stand.keys()])];
  const zeilen = ids.map((id) => {
    const r = stand.get(id);
    const d = (r && r.daten) || {};
    const besitz = Object.keys(d.besitz || {}).filter((x) => belohnung(x) && belohnung(x).typ !== "glitzer").length;
    return { id, name: personName(id, "Account ohne Profil"), rang: profileOf(id) ? rangName(profileOf(id)) : "", glitzer: r ? r.glitzer : null,
      boxen: (d.stats && d.stats.boxen) || 0, besitz, bester: belohnung(d.stats && d.stats.bester), zeit: r && r.aktualisiert, offen: offen[id] || 0 };
  }).sort((x, y) => (y.glitzer ?? -1) - (x.glitzer ?? -1) || x.name.localeCompare(y.name));
  const summe = zeilen.reduce((a, z) => a + (z.glitzer || 0), 0);
  const zaehlbar = BELOHNUNGEN.filter((b) => b.typ !== "glitzer").length;
  return html`
    <section class="card">
      <div class="card-head"><h2>Glitzer je Account</h2>
        <div class="page-actions">
          <button class="btn small" data-action="bx-konten-neu">Aktualisieren</button>
          ${schreiben ? html`<button class="btn small primary" data-action="bx-aufladen" data-user="">✦ Allen aufladen …</button>` : ""}
        </div></div>
      <p class="small muted">Insgesamt ${glitzerText(summe)} ✦ bei ${zeilen.filter((z) => z.glitzer !== null).length} Accounts mit Spielstand.
        Aufladungen holt die Website beim nächsten Besuch des Accounts ab (spätestens nach einer Minute) – bis dahin stehen sie unter „offen“.</p>
      <div class="table-wrap"><table class="rows bx-konten">
        <thead><tr><th>Account</th><th class="num">Glitzer</th><th class="num">Offen</th><th class="num">Boxen</th><th>Sammlung</th><th>Bester Fund</th><th>Zuletzt</th>${schreiben ? html`<th></th>` : ""}</tr></thead>
        <tbody>${zeilen.map((z) => html`<tr>
          <td><strong>${z.name}</strong>${z.rang ? html`<div class="small muted">${z.rang}</div>` : ""}</td>
          <td class="num"><strong>${z.glitzer === null ? html`<span class="muted">–</span>` : `${glitzerText(z.glitzer)} ✦`}</strong></td>
          <td class="num">${z.offen ? html`<span class="${z.offen > 0 ? "bx-plus-text" : "bx-minus-text"}">${z.offen > 0 ? "+" : ""}${glitzerText(z.offen)} ✦</span>` : ""}</td>
          <td class="num">${z.boxen}</td>
          <td>${z.glitzer === null ? "" : `${z.besitz}/${zaehlbar}`}</td>
          <td>${z.bester ? html`${z.bester.emoji} ${z.bester.name}` : ""}</td>
          <td class="small muted">${z.zeit ? fmt.datumZeit(z.zeit) : "noch nie gespielt"}</td>
          ${schreiben ? html`<td><button class="btn small" data-action="bx-aufladen" data-user="${z.id}">Aufladen</button></td>` : ""}
        </tr>`)}</tbody>
      </table></div>
    </section>
    <section class="card">
      <h2>Letzte Aufladungen</h2>
      ${k.buchungen.length ? html`<div class="table-wrap"><table class="rows">
        <thead><tr><th>Wann</th><th>Für</th><th class="num">Glitzer</th><th>Grund</th><th>Von</th><th>Status</th></tr></thead>
        <tbody>${k.buchungen.slice(0, 50).map((b) => html`<tr>
          <td class="small">${fmt.datumZeit(b.erstellt)}</td><td>${personName(b.user_id, "Account")}</td>
          <td class="num"><strong class="${b.betrag > 0 ? "bx-plus-text" : "bx-minus-text"}">${b.betrag > 0 ? "+" : ""}${glitzerText(b.betrag)} ✦</strong></td>
          <td>${b.grund || html`<span class="muted">–</span>`}</td><td>${b.von ? personName(b.von) : "–"}</td>
          <td class="small">${b.abgeholt ? `abgeholt ${fmt.datumZeit(b.abgeholt)}` : html`<span class="badge">offen</span>`}</td>
        </tr>`)}</tbody></table></div>` : html`<p class="muted">Noch keine Aufladungen.</p>`}
    </section>`;
}

VIEWS.boxen = (route) => { bx.frisch = true; return bxSeite(route); };
// Dauerhaft: Während Rad oder Automat laufen, zeichnen Live-Updates die Seite nicht neu
VIEWS.boxen.dauerhaft = true;
VIEWS.boxen.aktualisieren = (route) => {
  if (bx.frisch) { bx.frisch = false; return; }
  if (bx.laeuft) return;
  $("main").innerHTML = String(bxSeite(route));
};
RENDER_HOOKS.push((route) => {
  if (route.page !== "boxen") return;
  if (schatzWillkommen()) {
    setTimeout(() => {
      toast("Willkommen! Dein Startgeschenk: 500 ✦ und eine Holzkiste gratis 🎁");
      bxMochi("Willkommen in den Glücksboxen! Viel Glück! 🍀", 4200);
      render();
    }, 300);
  }
});

// ---------- Box öffnen ----------
function bxBuehne(box, anzahl) {
  const el = document.createElement("div");
  el.className = `bx-buehne box-${box.id}${anzahl > 1 ? " mehrere" : ""}`;
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", `${box.name} wird geöffnet`);
  el.innerHTML = `<div class="bx-buehne-strahlen" aria-hidden="true"></div>
    <div class="bx-buehne-inhalt">
      <div class="bx-buehne-kiste"></div>
      <div class="bx-rollen" aria-hidden="true"></div>
      <div class="bx-ergebnis" aria-live="polite"></div>
      <div class="bx-buehne-knoepfe"><button type="button" class="btn bx-weiter" data-action="bx-ueberspringen">Überspringen ⏩</button></div>
    </div>`;
  el.querySelector(".bx-buehne-kiste").innerHTML = String(bxKiste(box.id));
  document.body.append(el);
  document.body.classList.add("bx-offen");
  el.querySelector(".bx-weiter").focus({ preventScroll: true });
  return el;
}
function bxBuehneZu() {
  const el = document.querySelector(".bx-buehne");
  if (!el || bx.laeuft) return;
  el.classList.add("zu");
  document.body.classList.remove("bx-offen");
  setTimeout(() => el.remove(), 260);
  render();
}

function bxBand(box, gewinn, kachel) {
  const ziel = 46;
  const teile = Array.from({ length: 54 }, (_, i) => (i === ziel ? gewinn : schatzFueller(box.id)));
  const band = document.createElement("div");
  band.className = "bx-band";
  band.style.setProperty("--kachel", kachel + "px");
  band.innerHTML = teile.map((b, i) => `<div class="bx-band-teil s-${b.s}${i === ziel ? " ziel" : ""}"><span class="bx-band-bild">${b.typ === "design" ? `<span class="bx-swatch" style="--f1:${b.farben[0]};--f2:${b.farben[1]}"></span>` : b.emoji}</span><span class="bx-band-name"></span></div>`).join("");
  band.querySelectorAll(".bx-band-name").forEach((n, i) => { n.textContent = teile[i].name; });
  return { band, ziel };
}

async function bxRollen(buehne, box, gewinne) {
  const rollen = buehne.querySelector(".bx-rollen");
  const mehrere = gewinne.length > 1;
  const kachel = mehrere ? (innerWidth < 600 ? 74 : 96) : (innerWidth < 600 ? 104 : 136);
  const laeufe = gewinne.map((g, i) => {
    const fenster = document.createElement("div");
    fenster.className = "bx-fenster";
    const { band, ziel } = bxBand(box, g, kachel);
    fenster.append(band);
    rollen.append(fenster);
    return { fenster, band, ziel, i };
  });
  rollen.insertAdjacentHTML("beforeend", `<div class="bx-markierung"></div>`);
  await bxWarten(30);
  const animationen = laeufe.map(({ fenster, band, ziel, i }) => {
    const breite = fenster.clientWidth;
    const versatz = kwZufall(-kachel * 0.36, kachel * 0.36);
    const weg = ziel * kachel + kachel / 2 - breite / 2 + versatz;
    const dauer = bxBewegung() && !buehne.dataset.skip ? (mehrere ? 4200 + i * 420 : 5800) : 500;
    return band.animate([{ transform: "translateX(0)" }, { transform: `translateX(${-weg}px)` }],
      { duration: dauer, easing: "cubic-bezier(0.1, 0.75, 0.16, 1)", fill: "forwards" });
  });
  buehne._animationen = animationen;
  // Rattern, wenn ein Teil die Markierung passiert
  const erstes = laeufe[0];
  let letzter = -1;
  let laeuft = true;
  const tick = () => {
    if (!laeuft) return;
    const x = new DOMMatrixReadOnly(getComputedStyle(erstes.band).transform).m41;
    const idx = Math.floor((-x + erstes.fenster.clientWidth / 2) / kachel);
    if (idx !== letzter) { letzter = idx; bxTon("ratter"); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  // Einzeln stoppen
  animationen.forEach((a, i) => a.finished.then(() => { bxTon("stopp"); laeufe[i].fenster.classList.add("steht"); laeufe[i].band.children[laeufe[i].ziel].classList.add("gewinner"); }).catch(() => {}));
  await Promise.all(animationen.map((a) => a.finished.catch(() => {})));
  laeuft = false;
  await bxWarten(350);
}

async function bxOeffnen(boxId, anzahl, gratis) {
  if (bx.laeuft) return;
  const box = BOXEN.find((b) => b.id === boxId);
  if (!box) return;
  const s = schatz();
  anzahl = anzahl === 5 ? 5 : 1;
  if (gratis) {
    if (!(s.gutscheine[boxId] > 0)) return;
    s.gutscheine[boxId] -= 1;
    anzahl = 1;
    schatzSpeichern();
  } else if (!schatzAusgeben(bxPreis(box, anzahl))) {
    toast(`Dir fehlen noch ${glitzerText(bxPreis(box, anzahl) - s.glitzer)} ✦ – sammel noch ein bisschen Glitzer!`, "error");
    return;
  }
  bx.laeuft = true;
  bx.letzteBox = { id: boxId, anzahl };
  const gewinne = Array.from({ length: anzahl }, () => schatzZiehen(boxId));
  s.stats.boxen = (s.stats.boxen || 0) + anzahl;
  // Sofort gutschreiben – nichts geht verloren, auch wenn man die Seite schließt
  const ergebnisse = gewinne.map((b) => ({ b, ...schatzGeben(b) }));
  schatzSpeichern();

  const buehne = bxBuehne(box, anzahl);
  try {
    // 1. Box wackelt, 2. Deckel springt auf
    if (bxBewegung()) {
      buehne.classList.add("wackelt");
      bxTon("trommel");
      bxTon("rumpeln");
      await bxWarten(buehne.dataset.skip ? 0 : 1100);
      buehne.classList.remove("wackelt");
      buehne.classList.add("offen");
      bxTon("deckel");
      await bxWarten(buehne.dataset.skip ? 0 : 650);
    } else buehne.classList.add("offen");
    buehne.classList.add("rollt");
    // 3. Das Band rattert
    await bxRollen(buehne, box, gewinne);
  } catch (e) { console.error(e); }
  bx.laeuft = false;
  bxEnthuellen(buehne, ergebnisse, box);
}

function bxEnthuellen(buehne, ergebnisse, box) {
  buehne.classList.add("fertig");
  const beste = ergebnisse.reduce((m, e) => (SELTEN_RANG[e.b.s] > SELTEN_RANG[m.b.s] ? e : m), ergebnisse[0]);
  const st = beste.b.s;
  buehne.dataset.selten = st;
  const karten = ergebnisse.map((e) => {
    const t = SCHATZ_TYPEN[e.b.typ];
    const status = e.b.typ === "glitzer" ? `+${glitzerText(e.glitzer)} ✦` : e.neu ? "NEU!" : `Doppelt · +${e.rueck} ✦ zurück`;
    const ausruestbar = t.ausruestbar && schatzBesitzt(e.b.id);
    const an = ausruestbar && schatzAusgeruestet(e.b.typ) === e.b.id;
    return `<div class="bx-fund s-${e.b.s}${e.neu ? " neu" : ""}">
      <span class="bx-fund-selten">${seltenheit(e.b.s).name}</span>
      <span class="bx-fund-bild">${e.b.typ === "design" ? `<span class="bx-swatch" style="--f1:${e.b.farben[0]};--f2:${e.b.farben[1]}"></span>` : e.b.typ === "fell" ? `<span class="bx-fellchen" style="--f1:${e.b.farben[0]};--f2:${e.b.farben[1]}">🐰</span>` : e.b.emoji}</span>
      <strong class="bx-fund-name"></strong>
      <span class="bx-fund-typ">${t.einzeln}</span>
      <span class="bx-fund-status">${status}</span>
      ${ausruestbar ? `<button type="button" class="btn small ${an ? "" : "primary"}" data-action="bx-ausruesten" data-id="${e.b.id}">${an ? "Ausgerüstet ✓" : "Ausrüsten"}</button>` : ""}
      ${e.b.typ === "freund" && e.neu ? `<small>Läuft ab jetzt mit vorbei!</small>` : ""}
    </div>`;
  }).join("");
  const erg = buehne.querySelector(".bx-ergebnis");
  erg.innerHTML = `<div class="bx-funde">${karten}</div>`;
  erg.querySelectorAll(".bx-fund-name").forEach((n, i) => { n.textContent = ergebnisse[i].b.name; });
  const s = schatz();
  const nochmalPreis = bxPreis(box, bx.letzteBox.anzahl);
  buehne.querySelector(".bx-buehne-knoepfe").innerHTML = `
    <button type="button" class="btn primary" data-action="bx-nochmal" ${s.glitzer < nochmalPreis ? "disabled" : ""}>Nochmal · ${glitzerText(nochmalPreis)} ✦</button>
    <button type="button" class="btn" data-action="bx-buehne-zu">Fertig</button>`;
  buehne.querySelector("[data-action='bx-buehne-zu']").focus({ preventScroll: true });

  // Feier je nach Seltenheit
  bxTon("enthuell_" + st);
  if (st === "mythisch") {
    bxKonfetti(150, null, ["#ff3d6e", "#ff9f43", "#ffd93d", "#3ddc97", "#3d9dff", "#a35cff"]);
    bxKonfetti(40, ["🌈", "✦", "★", "♥"]);
    if (typeof kawaiiParty === "function") kawaiiParty(6);
    bxMochi("MYTHISCH?! Ich fall gleich um! (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧", 5000);
  } else if (st === "legendaer") {
    bxKonfetti(110, null, ["#ffd36b", "#ffb703", "#fff3b0", "#ffe7a0"]);
    bxKonfetti(25, ["🪙", "✦", "★"]);
    bxMochi("LEGENDÄR! Du Glückspilz! 👑✨", 4500);
  } else if (st === "episch") {
    bxKonfetti(60, null, ["#9b51ff", "#c3a6ff", "#ff8cc6"]);
    bxMochi("Episch! Ooooh ✧", 3000);
  } else if (st === "selten") {
    bxKonfetti(24, ["✦", "★"], ["#3d86ff", "#9cc7ff"]);
    bxMochi(kwAus(["Selten! Nicht schlecht ♡", "Oh, was Blaues! ✦"]), 2600);
  } else if (Math.random() < 0.4) bxMochi(kwAus(["Nächstes Mal wird's was Großes! 🍀", "Hübsch! ♡", "Sammeln macht Spaß ✿"]), 2400);
  if (typeof mochiStimmung === "function") mochiStimmung(SELTEN_RANG[st] >= SELTEN_RANG.episch ? "froh" : "", 2400);

  // Sticker für Erfolge
  if (typeof kawaiiSticker === "function") {
    kawaiiSticker("erstebox");
    if ((s.stats.boxen || 0) >= 50) kawaiiSticker("boxsammler");
    if (ergebnisse.some((e) => e.b.s === "mythisch")) kawaiiSticker("mythfund");
  }
}

// ---------- Glücksrad ----------
async function bxRadDrehen() {
  if (bx.laeuft) return;
  const s = schatz();
  const gratis = s.tag.rad !== schatzHeute();
  if (!gratis && !schatzAusgeben(RAD_PREIS)) { toast("Nicht genug Glitzer für eine Drehung.", "error"); return; }
  if (gratis) { s.tag.rad = schatzHeute(); schatzSpeichern(); }
  s.stats.rad = (s.stats.rad || 0) + 1;
  schatzSpeichern();
  const scheibe = document.querySelector(".bx-rad-scheibe");
  const knopf = document.querySelector("[data-action='bx-rad']");
  if (!scheibe) return;
  bx.laeuft = true;
  if (knopf) knopf.disabled = true;
  let r = Math.random() * RAD_FELDER.reduce((a, f) => a + f.w, 0);
  let idx = 0;
  for (let i = 0; i < RAD_FELDER.length; i++) { if ((r -= RAD_FELDER[i].w) <= 0) { idx = i; break; } }
  const start = bx.radWinkel;
  const rest = (((-idx * 45 - start) % 360) + 360) % 360;
  const ende = start + 360 * 6 + rest + kwZufall(-16, 16);
  const dauer = bxBewegung() ? 5200 : 400;
  bxTon("hebel");
  const anim = scheibe.animate([{ transform: `rotate(${start}deg)` }, { transform: `rotate(${ende}deg)` }],
    { duration: dauer, easing: "cubic-bezier(0.15, 0.85, 0.15, 1)", fill: "forwards" });
  let letztes = -1;
  let dreht = true;
  const zeiger = document.querySelector(".bx-rad-zeiger");
  const tick = () => {
    if (!dreht) return;
    const m = new DOMMatrixReadOnly(getComputedStyle(scheibe).transform);
    const winkel = (Math.atan2(m.b, m.a) * 180) / Math.PI;
    const feld = Math.round(((((-winkel) % 360) + 360) % 360) / 45) % 8;
    if (feld !== letztes) {
      letztes = feld;
      bxTon("klack");
      if (zeiger) { zeiger.classList.remove("wippt"); void zeiger.getBoundingClientRect(); zeiger.classList.add("wippt"); }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  await anim.finished.catch(() => {});
  dreht = false;
  bx.radWinkel = ende % 360;
  bx.laeuft = false;
  const f = RAD_FELDER[idx];
  if (f.glitzer) { kawaiiGlitzer(f.glitzer); bx.radText = f.jackpot ? "💰 JACKPOT! +1000 ✦" : `Gewonnen: +${f.glitzer} ✦`; }
  else { s.gutscheine[f.gutschein] = (s.gutscheine[f.gutschein] || 0) + 1; schatzSpeichern(); bx.radText = `Gewonnen: ein Gutschein für die ${BOXEN.find((b) => b.id === f.gutschein).name}! 🎟️`; }
  if (f.jackpot) {
    bxTon("jackpot");
    bxKonfetti(130, null, ["#ffd36b", "#ffb703", "#ff8cc6"]);
    bxKonfetti(30, ["🪙", "💰", "✦"]);
    if (typeof kawaiiSticker === "function") kawaiiSticker("jackpot");
    bxMochi("JACKPOT!!! 💰💰💰", 4500);
  } else {
    bxTon(f.gutschein ? "enthuell_selten" : "enthuell_ungewoehnlich");
    bxKonfetti(30);
  }
  render();
}

// ---------- Spielautomat ----------
async function bxAutomat() {
  if (bx.laeuft) return;
  const s = schatz();
  const einsatz = bx.einsatz;
  if (!schatzAusgeben(einsatz)) { toast("Nicht genug Glitzer für diesen Einsatz.", "error"); return; }
  bx.laeuft = true;
  s.stats.slots = (s.stats.slots || 0) + 1;
  const ergebnis = [bxSymbol(), bxSymbol(), bxSymbol()];
  const walzen = [...document.querySelectorAll(".bx-walze")];
  const hebel = document.querySelector(".bx-hebel");
  if (hebel) { hebel.disabled = true; hebel.classList.add("gezogen"); }
  document.querySelector(".bx-automat-text").textContent = "Dreht … 🎰";
  bxTon("hebel");
  const hoehe = walzen[0] ? walzen[0].querySelector("span").offsetHeight : 64;
  const schnell = !bxBewegung();
  const rattern = setInterval(() => bxTon("ratter"), 75);
  const stopps = walzen.map((w, i) => {
    const band = w.querySelector(".bx-walze-band");
    const n = 24 + i * 6;
    const symbole = Array.from({ length: n }, () => bxSymbol());
    symbole[n - 2] = ergebnis[i];
    band.innerHTML = symbole.map((z) => `<span>${z}</span>`).join("");
    const weg = (n - 3) * hoehe;
    const a = band.animate([{ transform: "translateY(0)" }, { transform: `translateY(${-weg}px)` }],
      { duration: schnell ? 300 + i * 100 : 1300 + i * 520, easing: "cubic-bezier(0.25, 0.1, 0.2, 1.08)", fill: "forwards" });
    return a.finished.then(() => { bxTon("stopp"); w.classList.add("steht"); }).catch(() => {});
  });
  await Promise.all(stopps);
  clearInterval(rattern);
  bx.letzteWalzen = ergebnis;
  // Auswertung
  const zaehl = {};
  ergebnis.forEach((z) => { zaehl[z] = (zaehl[z] || 0) + 1; });
  let faktor = 0;
  const drei = Object.keys(zaehl).find((z) => zaehl[z] === 3);
  if (drei) faktor = AUTOMAT.find((a) => a.z === drei).x3;
  else if (zaehl["🐰"] === 2) faktor = 10;
  else if (Object.values(zaehl).includes(2)) faktor = 1.5;
  const gewinn = Math.floor(einsatz * faktor);
  if (gewinn > 0) {
    kawaiiGlitzer(gewinn);
    s.stats.slotsGewinn = (s.stats.slotsGewinn || 0) + gewinn;
    schatzSpeichern();
  }
  bx.laeuft = false;
  if (drei === "🐰") {
    bx.automatText = `🐰🐰🐰 MOCHI-JACKPOT! +${glitzerText(gewinn)} ✦`;
    bxTon("jackpot");
    bxKonfetti(150);
    bxKonfetti(40, ["🐰", "🥕", "✦", "♥"]);
    if (typeof kawaiiParty === "function") kawaiiParty(8);
    if (typeof kawaiiSticker === "function") kawaiiSticker("jackpot");
    bxMochi("Das bin ja ICH! Dreimal! JACKPOT! 🐰✨", 4500);
  } else if (faktor >= 8) {
    bx.automatText = `${ergebnis.join("")} Großer Gewinn! +${glitzerText(gewinn)} ✦`;
    bxTon("enthuell_legendaer");
    bxKonfetti(70, ["🪙", "✦", "★"]);
  } else if (gewinn > 0) {
    bx.automatText = `${ergebnis.join("")} Gewonnen: +${glitzerText(gewinn)} ✦`;
    bxTon("kaching");
    bxKonfetti(18, ["🪙", "✦"]);
  } else {
    bx.automatText = `${ergebnis.join("")} Leider nichts – nochmal? 🍀`;
    bxTon("niete");
  }
  render();
}

// ---------- Aktionen ----------
Object.assign(ACTIONS, {
  "bx-konten-neu": () => bxKontenLaden(true),
  "bx-aufladen": (d) => {
    const alle = !d.user;
    const name = alle ? "alle aktiven Accounts" : personName(d.user, "diesen Account");
    openForm({
      title: alle ? "Allen Glitzer aufladen" : `Glitzer für ${name}`,
      intro: alle ? "Jeder Account mit Profil (nicht ausgeschieden) bekommt den Betrag. Negativ = abziehen." : "Negativer Betrag = abziehen (das Guthaben fällt nie unter 0).",
      fields: [
        { name: "betrag", label: "Glitzer ✦", type: "number", required: true, half: true, default: 500, help: "z. B. 500 oder -200" },
        { name: "grund", label: "Grund (sieht der Account)", half: true, placeholder: "z. B. Mitarbeiter*in des Monats" },
      ],
      submitLabel: alle ? "Allen aufladen" : "Aufladen",
      onSubmit: async (v) => {
        const betrag = Math.round(Number(v.betrag));
        if (!betrag) throw new Error("Bitte einen Betrag ungleich 0 eingeben.");
        const { data, error } = await db.rpc("kawaii_aufladen", { p_user: alle ? null : d.user, p_betrag: betrag, p_grund: v.grund || "" });
        if (error) throw error;
        toast(alle ? `${glitzerText(betrag)} ✦ für ${data} Accounts gebucht` : `${glitzerText(betrag)} ✦ für ${name} gebucht`);
        if (alle || d.user === state.me.id) schatzAbholen();
        bxKontenLaden(true);
      },
    });
  },
  "bx-oeffnen": (d) => bxOeffnen(d.box, Number(d.anzahl) || 1, d.gratis === "1"),
  "bx-nochmal": () => {
    if (bx.laeuft || !bx.letzteBox) return;
    const el = document.querySelector(".bx-buehne");
    if (el) el.remove();
    document.body.classList.remove("bx-offen");
    bxOeffnen(bx.letzteBox.id, bx.letzteBox.anzahl, false);
  },
  "bx-ueberspringen": () => {
    const el = document.querySelector(".bx-buehne");
    if (!el) return;
    el.dataset.skip = "1";
    (el._animationen || []).forEach((a) => { try { a.finish(); } catch {} });
  },
  "bx-buehne-zu": () => bxBuehneZu(),
  "bx-bonus": () => {
    const b = schatzTagesbonus();
    if (!b) return;
    bxTon("enthuell_selten");
    bxKonfetti(60, null);
    bxKonfetti(20, ["🎁", "✦"]);
    toast(`Tagesbonus Tag ${b.tag}: +${b.glitzer} ✦${b.gutschein ? ` und ein Gutschein für die ${BOXEN.find((x) => x.id === b.gutschein).name}!` : ""} (Serie: ${b.serie})`);
    bxMochi(b.serie > 1 ? `${b.serie} Tage am Stück! Du bist toll ♡` : "Schön, dass du da bist! ✦", 3200);
    render();
  },
  "bx-rad": () => bxRadDrehen(),
  "bx-einsatz": (d) => { bx.einsatz = Number(d.wert) || 25; render(); },
  "bx-hebel": () => bxAutomat(),
  "bx-ausruesten": (d, el) => {
    if (!schatzAusruesten(d.id)) return;
    const an = Object.values(schatz().aus).includes(d.id);
    if (el && el.closest(".bx-buehne")) { el.textContent = an ? "Ausgerüstet ✓" : "Ausrüsten"; el.classList.toggle("primary", !an); }
    bxVorschau(belohnung(d.id), el);
    if (!el || !el.closest(".bx-buehne")) render();
  },
  "bx-ablegen": (d) => {
    const s = schatz();
    s.aus[d.typ] = "";
    schatzSpeichern();
    schatzAnwenden();
    bxTon("pop");
    render();
  },
  "bx-teil": (d, el) => {
    const b = belohnung(d.id);
    if (!b) return;
    if (!schatzBesitzt(b.id)) { bxTon("hm"); bxMochi(`Das gibt's in den Boxen – Seltenheit: ${seltenheit(b.s).name} ✦`, 2800); return; }
    if (SCHATZ_TYPEN[b.typ].ausruestbar) return ACTIONS["bx-ausruesten"](d, el);
    if (b.typ === "freund" && typeof kawaiiFreund === "function") {
      kawaiiFreund(b.id === "fr-frosti" ? "frosti" : "glitzerhuf", { rueckwaerts: false });
      bxTon("pop");
    } else bxVorschau(b, el);
  },
});

// Kleine Vorschau beim Ausrüsten
function bxVorschau(b, el) {
  if (!b) return;
  const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  if (b.typ === "klick" && typeof KAWAII_KLICK === "object" && KAWAII_KLICK[b.id.replace(/^kl-/, "")]) {
    const ac = typeof kwKontext === "function" && kawaiiToeneAn() ? kwKontext() : null;
    if (ac) KAWAII_KLICK[b.id.replace(/^kl-/, "")](ac);
  } else bxTon("haken");
  if (typeof kawaiiFunken === "function" && typeof kawaiiAn === "function" && kawaiiAn()) {
    kawaiiFunken(x, y, b.zeichen ? { anzahl: 14, zeichen: b.zeichen, farben: b.farben, weite: 70 } : { anzahl: 10, weite: 60 });
  }
  if (b.typ === "design") bxMochi(Object.values(schatz().aus).includes(b.id) ? `Neues Design: ${b.name}! Gefällt's dir? ✿` : "Zurück zum Standard ♡", 2800);
  if ((b.typ === "fell" || b.typ === "hut") && typeof mochiHuepf === "function") { mochiHuepf(); bxMochi("Wie seh ich aus? ♡", 2400); }
}

// Esc schließt die Bühne
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.querySelector(".bx-buehne")) {
    if (bx.laeuft) ACTIONS["bx-ueberspringen"]();
    else bxBuehneZu();
  }
});
