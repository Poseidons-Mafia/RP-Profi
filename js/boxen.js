// =============================================================
//  Wiwang Law – Glücksboxen ✦ (#/boxen, dazu /sammlung, /teekessel,
//  /orden, /gemeinsam, /grade, /konten)
//  Hier: Seite, Boxen, Bühne und Konten. Sammlung, Teekessel, Orden, Post,
//  Kanzleischatz und Grade: js/boxen-sonder.js · Zeichnungen: js/boxen-kisten.js
//  Regeln und Spielstand: js/kawaii-schatz.js · Katalog: js/kawaii-katalog*.js
//  Gestaltung: css/12-boxen.css, css/14-boxen-sonder.css
//
//  Zeitvertreib ohne echtes Geld. Die Box wackelt, springt auf, dann rattert
//  ein Band voller Belohnungen vorbei und bleibt beim Gewinn stehen.
//  Einige Boxen haben eigene Regeln: Themenkiste (Album aussuchen), Kiste des
//  Tages (jeden Wochentag eine andere Art), Lückenfüller (nur Fehlendes),
//  Tauschkiste (kostet Doppelte), Qual der Wahl (eins von dreien), Zeitkapsel
//  (vergraben und warten), Wundertüte (alles gleich wahrscheinlich).
//  Gewürfelt wird immer auf dem Server.
//  Menüpunkt nur im Kawaii-Modus; über die Suche („Glücksboxen“) immer.
// =============================================================

NAV.splice(Math.max(0, NAV.findIndex((n) => n.unten)), 0, {
  page: "boxen", label: "Glücksboxen", kurz: "Boxen", href: "#/boxen", gruppe: "Spaß", taste: "b",
  worte: "überraschungsbox lootbox sammlung designs sticker glitzer belohnungen kawaii teekessel unikat relikt orden pokal geschenk",
  zeigen: () => typeof kawaiiAn === "function" && kawaiiAn(),
});
NAV_ICON_PFADE.boxen = "M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C10.5 4 7 3.5 7 6s3 1 5 1zm0 0c1.5-3 5-3.5 5-1s-3 1-5 1z";
// Solange die Datenbank die neuen Regeln noch nicht kennt (Update 36), bleiben die neuen Reiter und Boxen verborgen
const bxNeu = () => !schatzDbBereit || schatzNeu();
BEREICH_REITER.boxen = [
  { id: "", label: "Boxen", worte: "überraschungsbox öffnen kiste truhe zeitkapsel wundertüte pandora tauschkiste doppelte lückenfüller" },
  { id: "sammlung", label: "Sammlung", worte: "alben ausrüsten designs mochi fell hut tapete mauszeiger begleiter effekte klänge melodie titel statistik" },
  { id: "teekessel", label: "Teekessel", zeigen: bxNeu, worte: "nigel brauen rezepte zutaten gebraut" },
  { id: "orden", label: "Orden", zeigen: bxNeu, worte: "aufgaben erfolge abzeichen medaille verdienen fortschritt" },
  { id: "gemeinsam", label: "Gemeinsam", zeigen: bxNeu, worte: "kanzleischatz unikat vitrine einzelstück baustein wanderpokal verschenken geschenk post" },
  { id: "grade", label: "Grade", zeigen: bxNeu, worte: "seltenheit flüchtig relikt verflucht lebendig gebraut kanzleischatz unikat wandelbar wanderpokal geschenk orden schillernd regeln" },
  { id: "konten", label: "Konten", recht: "glitzer_lesen", worte: "glitzer aufladen abziehen verwaltung accounts guthaben spielstand" },
];

const bx = { konten: { zeit: 0 }, laeuft: false, frisch: false, letzteBox: null };

const bxTon = (name) => { if (typeof kawaiiTon === "function") kawaiiTon(name, { trotzdem: typeof kawaiiToeneAn === "function" && kawaiiToeneAn() }); };
const bxBewegung = () => typeof animationenAn !== "function" || animationenAn();
const bxMochi = (text, dauer = 3200) => { if (typeof mochiSagt === "function" && typeof kawaiiAn === "function" && kawaiiAn()) mochiSagt(text, dauer); };
const bxSticker = (id) => { if (typeof kawaiiSticker === "function") kawaiiSticker(id); };
const bxZahl = (n) => String(n).replace(".", ",");
const bxWarten = (ms) => new Promise((r) => setTimeout(r, ms));
function bxMerken(schluessel, wert) {
  try { if (wert === undefined) return localStorage.getItem(schluessel) || ""; localStorage.setItem(schluessel, wert); } catch {}
  return "";
}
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

// ---------- Bilder ----------
const bxSwatch = (b) => `<span class="bx-swatch" style="--f1:${b.farben[0]};--f2:${b.farben[1]}"></span>`;
// Kombi-Sticker: zwei Emojis werden ein Motiv, z. B. Fuchs mit Waage – { mit: "⚖️", wo: "ecke" } im Katalog
const bxEmoji = (b) => (b.mit ? new SafeHtml(`<span class="bx-kombi wo-${b.wo || "ecke"}"><i>${esc(b.emoji)}</i><i>${esc(b.mit)}</i></span>`) : b.emoji);
// Einfaches Bild fürs Band (viele Kacheln auf einmal)
function bxKleinBild(b) {
  if (b.typ === "design") return new SafeHtml(bxSwatch(b));
  if (b.typ === "fell") return new SafeHtml(`<span class="bx-fellchen" style="--f1:${b.farben[0]};--f2:${b.farben[1]}">🐰</span>`);
  if (b.s === "lebendig" && !schatzBesitzt(b.id)) return "🥚";
  return bxEmoji(b);
}
// Richtiges Bild: Mochi mit Hut, Website in den Farben des Designs, Tapete, Tierchen …
function bxBild(b, { fertig = false } = {}) {
  if (!b) return "";
  if (b.typ === "design") return new SafeHtml(designBild(b));
  if (b.typ === "fell") return new SafeHtml(mochiBild({ fell: b }));
  if (b.typ === "hut") return new SafeHtml(mochiBild({ hut: b }));
  if (b.typ === "hals") return new SafeHtml(mochiBild({ hals: b }));
  if (b.typ === "muster" && b.m) {
    const s = Math.max(40, Math.min(b.k, 64));
    return new SafeHtml(`<span class="bx-tapete" style="background-image:${esc(tapeteUrl(b, "#ff6fb0", "#8f6bff", 0.85))};background-size:${s}px ${Math.round((s * (b.h || b.k)) / b.k)}px"></span>`);
  }
  if (b.typ === "zeiger") return new SafeHtml(`<span class="bx-zeigerbild">${zeigerSvg(b, false)}</span>`);
  if (b.typ === "himmel" && b.zeichen) return new SafeHtml(`<span class="bx-himmelbild">${b.zeichen.slice(0, 5).map((z, i) => `<i style="color:${(b.farben || ["#ff8cc6"])[i % (b.farben || [1]).length]}">${esc(z)}</i>`).join("")}</span>`);
  if (b.typ === "begleiter" && b.tier) return new SafeHtml(fertig || !schatzBesitzt(b.id) ? tierBild(b.tier, 2) : begleiterBild(b));
  if (b.typ === "freund") {
    const f = typeof KAWAII_FREUNDE === "object" && KAWAII_FREUNDE[b.id.replace(/^fr-/, "")];
    return f ? new SafeHtml(`<span class="bx-freundbild">${f.svg}</span>`) : b.emoji;
  }
  return bxEmoji(b);
}
// Bild, das sich mit jeder Scherbe bzw. jedem Baustein von unten füllt
function bxFuellBild(b, stand, ziel) {
  const p = Math.max(0, Math.min(100, Math.round((stand / Math.max(1, ziel)) * 100)));
  const bild = bxBild(b, { fertig: true });
  return html`<span class="bx-fuell" style="--p:${p}%"><span class="bx-fuell-leer">${bild}</span><span class="bx-fuell-voll">${bild}</span></span>`;
}
const bxPreis = (box, anzahl) => (anzahl === 5 ? Math.round(box.preis * 5 * 0.9) : box.preis);
const bxPreisText = (box, anzahl) => `${glitzerText(bxPreis(box, anzahl))} ${box.regel === "tausch" ? "Doppelte" : "✦"}`; // Tauschkiste: bezahlt wird mit Doppelten
const bxBezahlbar = (box, anzahl) => (box.regel === "tausch" ? schatzDoppelte() : schatz().glitzer) >= bxPreis(box, anzahl) && (!bxNurNeues(box) || schatzLuecken() >= anzahl);
const bxNurNeues = (box) => box.regel === "neu" || box.regel === "tausch";

// ---------- Seite ----------
const BX_REITER = {}; // Reiter → Inhalt; js/boxen-sonder.js trägt seine ein
function bxSeite(route) {
  if (!katalogBereit()) return bxAuspacken();
  const aktiv = aktiverReiter("boxen", route.id);
  const s = schatz();
  const titel = schatzTitel();
  const inhalt = BX_REITER[aktiv ? aktiv.id : ""] || bxTabBoxen;
  const tag = s.bonus_naechster || 1;
  const schmerz = schatzNeu() ? schatzSchmerzensgeld() : { betrag: 0 }, preis = schatzNeu() ? schatzPreisgeld() : { betrag: 0 };
  const dazu = [schmerz.betrag && `+${schmerz.betrag} ✦ Schmerzensgeld 💀`, preis.betrag && `+${preis.betrag} ✦ Preisgeld 🏆`].filter(Boolean).join(", ");
  return html`
    <div class="page bx-seite">
      <div class="page-head">
        <div><h1>Glücksboxen</h1>
          <p class="muted">Zeitvertreib ohne echtes Geld: Glitzer sammeln, Boxen öffnen, Alben füllen.</p></div>
        <div class="bx-konto">
          ${titel ? html`<span class="bx-titel ${schatzSchillert(schatzAusgeruestet("titel")) ? "schillert" : ""}" title="Dein Titel">${schatzSchillert(schatzAusgeruestet("titel")) ? "✨ " : ""}${titel}</span>` : ""}
          <div class="bx-glitzer" title="Dein Glitzer"><span class="bx-glitzer-zeichen" aria-hidden="true">✦</span><strong>${glitzerText(s.glitzer)}</strong><small>Glitzer</small></div>
        </div>
      </div>
      ${typeof kawaiiAn === "function" && !kawaiiAn() ? html`<div class="card bx-hinweis">
        <span aria-hidden="true">🐰</span><p><strong>Am schönsten im Kawaii-Modus.</strong> Designs, Mochi-Outfits, Effekte und Klänge wirken dort – und nur dort gibt es den Menüpunkt und Glitzer nebenbei.</p>
        <button class="btn primary" data-action="kawaii-waehlen" data-wert="an">Kawaii-Modus an ♡</button></div>` : ""}
      ${schatzTagesbonusOffen() ? html`<button type="button" class="bx-bonus" data-action="bx-bonus">
        <span class="bx-bonus-bild" aria-hidden="true">🎁</span>
        <span><strong>Tagesbonus abholen!</strong><small>Tag ${tag} von 7 · +${TAGESBONUS[tag - 1]} ✦${tag === 7 ? " + Gratis-Box" : ""}${dazu ? ` · dazu ${dazu}` : ""}</small></span>
        <span class="bx-bonus-pfeil" aria-hidden="true">→</span></button>` : schatzDbBereit ? html`<p class="bx-serie small muted">🔥 Tagesbonus-Serie: <strong>${s.bonus_serie || 0} ${(s.bonus_serie || 0) === 1 ? "Tag" : "Tage"}</strong> – morgen gibt’s den nächsten.</p>`
        : html`<p class="bx-serie small muted">Dein Spielstand wird geladen …</p>`}
      ${reiterLeiste("boxen", aktiv, bxZahlen())}
      ${inhalt(route)}
    </div>`;
}
// Außerhalb des Kawaii-Modus kommen die Sammelstücke erst jetzt (katalogHolen zeichnet die Seite danach neu)
function bxAuspacken() {
  if (!bx.katalogFehler) katalogHolen().catch((e) => { bx.katalogFehler = e.message; if (parseRoute().page === "boxen") render(); });
  return html`<div class="page bx-seite"><div class="page-head"><div><h1>Glücksboxen</h1>
    <p class="muted" role="status">${bx.katalogFehler || "Die Sammelstücke werden ausgepackt …"}</p></div></div>
    ${bx.katalogFehler ? html`<button type="button" class="btn primary" data-action="bx-auspacken">Noch einmal versuchen</button>` : ""}</div>`;
}
// Kleine Zahlen an den Reitern: Hier wartet etwas auf dich
function bxZahlen() {
  if (!schatzNeu()) return {};
  const s = schatz();
  const boxen = (s.wahl ? 1 : 0) + (bxKapselTage() >= 14 ? 1 : 0);
  const alben = typeof bxAlbenOffen === "function" ? bxAlbenOffen().length : 0;
  const warten = Object.values(s.geschenke).reduce((a, n) => a + n, 0);
  return { zahlen: { "": boxen, sammlung: alben, orden: schatzOrdenOffen().length, gemeinsam: s.post.length + warten },
    titel: { "": "Offene Wahl oder reife Zeitkapsel", sammlung: "Album-Belohnungen zum Abholen", orden: "Orden zum Abholen", gemeinsam: "Ungeöffnete Post und Geschenke zum Weitergeben" } };
}

// ---------- Reiter „Boxen“ ----------
const bxThema = () => { const t = bxMerken("wiwang-kawaii-thema"); return ALBUM_NACH_ID.has(t) && bxThemen().some((a) => a.id === t) ? t : (bxThemen()[0] || {}).id; };
const bxThemen = () => ALBEN.filter((a) => BELOHNUNGEN.some((b) => b.thema === a.id && b.s === "gewoehnlich"));
function bxKapselTage() { const k = schatz().kapsel; return k ? (Date.now() - new Date(k).getTime()) / 864e5 : -1; }

function bxMischung(box) {
  const teile = SELTENHEITEN.filter((x) => box.chancen[x.id]);
  return html`<div class="bx-mix" role="img" aria-label="${teile.map((x) => `${x.name} ${bxZahl(box.chancen[x.id])} %`).join(", ")}">${teile.map((x) => html`<span class="s-${x.id}" style="width:${box.chancen[x.id]}%" title="${x.name} ${bxZahl(box.chancen[x.id])} %"></span>`)}</div>
    <details class="bx-mix-mehr"><summary>Was ist drin?</summary>
      <ul class="bx-chancen">${teile.map((x) => html`<li class="s-${x.id}"><span>${x.zeichen ? `${x.zeichen} ` : ""}${x.name}</span><b>${bxZahl(box.chancen[x.id])} %</b></li>`)}
        <li class="s-schillernd"><span>✨ schillert</span><b>${bxZahl(box.schiller)} %</b></li></ul></details>`;
}
// Zeile mit dem aktuellen Stand – je Box eine andere
function bxBoxStand(box) {
  const s = schatz();
  const alle = (g) => BELOHNUNGEN.filter((b) => b.s === g);
  if (box.id === "fahndung") {
    const da = alle("fluechtig").filter((b) => istUnterwegs(b.zeit));
    const neu = da.filter((b) => !schatzBesitzt(b.id));
    return html`<a class="bx-stand s-fluechtig" href="#/boxen/grade">🚨 <b>${da.length}</b> gerade unterwegs${neu.length ? html`, <b>${neu.length}</b> fehlen dir` : ""}</a>`;
  }
  if (box.id === "asservat") {
    const n = Object.keys(s.scherben).length;
    return html`<a class="bx-stand s-relikt" href="#/boxen/grade">🏺 ${n ? html`<b>${n}</b> ${n === 1 ? "Relikt" : "Relikte"} angefangen` : "Noch keine Scherben"}</a>`;
  }
  if (box.id === "pandora") {
    const g = schatzSchmerzensgeld();
    return html`<a class="bx-stand s-verflucht" href="#/boxen/grade">💀 ${g.getragen ? html`Du trägst <b>${g.getragen}</b>: ${g.betrag} ✦ am Tag` : "Tragen bringt 30 ✦ am Tag"}</a>`;
  }
  if (box.id === "nest") {
    const klein = Object.values(s.wachstum).filter((w) => w < 100).length;
    return html`<a class="bx-stand s-lebendig" href="#/boxen/grade">🥚 ${klein ? html`<b>${klein}</b> wachsen mit jeder Box` : "Wächst mit jeder Box"}</a>`;
  }
  if (box.id === "tresor") {
    const p = bxProjekte()[0];
    return p ? html`<a class="bx-stand s-kanzlei" href="#/boxen/gemeinsam">🤝 ${p.b.emoji} <b>${p.stand}/${p.ziel}</b> Bausteine</a>` : html`<span class="bx-stand s-kanzlei">🤝 Alles vollendet!</span>`;
  }
  if (box.id === "verwandlung") {
    const l = alle("wandelbar"), n = l.filter((b) => schatzBesitzt(b.id)).length;
    return html`<a class="bx-stand s-wandelbar" href="#/boxen/grade">🎭 ${n ? html`<b>${n} von ${l.length}</b> verwandeln sich für dich` : html`<b>${l.length}</b> Verwandlungskünstler warten`}</a>`;
  }
  if (box.id === "pokal") {
    const p = Object.values(s.pokale), meine = p.filter((x) => x.ich).length, frei = alle("wander").length - p.length;
    return html`<a class="bx-stand s-wander" href="#/boxen/gemeinsam">🏆 <b>${meine}</b> bei dir, <b>${p.length - meine}</b> zum Erobern, <b>${frei}</b> frei</a>`;
  }
  if (box.id === "paeckchen") {
    const warten = Object.values(s.geschenke).reduce((a, n) => a + n, 0), n = s.stats.verschenkt || 0;
    return html`<a class="bx-stand s-geschenk" href="#/boxen/gemeinsam">🎁 ${warten ? html`<b>${warten}</b> ${warten === 1 ? "wartet" : "warten"} aufs Verschenken` : n ? html`<b>${n}</b> schon verschenkt` : "Verschenken bringt 60 ✦"}</a>`;
  }
  if (box.regel === "tag") {
    const i = schatzWochentag();
    return html`<span class="bx-stand s-ungewoehnlich">📅 Heute <b>${box.tage[i]}</b>: ${aufzaehlen(box.typen[i].map((t) => SCHATZ_TYPEN[t].name))}</span>`;
  }
  if (box.regel === "neu") { const n = schatzLuecken(); return html`<span class="bx-stand s-ungewoehnlich">🧩 ${n ? html`Dir fehlen noch <b>${glitzerText(n)}</b> Stücke` : "Dir fehlt nichts mehr!"}</span>`; }
  if (box.regel === "tausch") { const n = schatzDoppelte(); return html`<span class="bx-stand s-ungewoehnlich">♻️ Du hast <b>${glitzerText(n)}</b> ${n === 1 ? "Doppeltes" : "Doppelte"}</span>`; }
  if (box.id === "prisma") return html`<span class="bx-stand s-schillernd">✨ <b>${Object.keys(s.schillernd).length}</b> Stücke schillern schon</span>`;
  if (box.id === "kosmos") {
    const frei = alle("unikat").filter((b) => !s.unikate[b.id]).length;
    return html`<a class="bx-stand s-unikat" href="#/boxen/gemeinsam">💎 ${frei ? html`<b>${frei}</b> Unikate noch zu haben` : "Alle Unikate vergeben"}</a>`;
  }
  return "";
}
// Offene Gemeinschafts-Projekte in der Reihenfolge des Servers (nur die ersten drei nehmen Bausteine an)
function bxProjekte() {
  return Object.entries(schatz().kanzlei).filter(([, k]) => !k.fertig).map(([id, k]) => ({ b: belohnung(id), ...k })).filter((p) => p.b)
    .sort((a, b) => a.sort - b.sort || (a.b.id < b.b.id ? -1 : 1));
}

function bxKnoepfe(box) {
  const s = schatz();
  const gutscheine = s.gutscheine[box.id] || 0;
  if (box.regel === "wahl" && s.wahl) return html`<button class="btn primary" data-action="bx-wahl-weiter">Weiter aussuchen …</button>`;
  if (box.regel === "kapsel") {
    const tage = bxKapselTage();
    if (tage < 0) return html`<button class="btn primary" data-action="bx-kapsel" ${s.glitzer < box.preis ? "disabled" : ""}>Vergraben · ${glitzerText(box.preis)} ✦</button>`;
    const stufe = KAPSEL_STUFEN.filter((k) => tage >= k.tage).pop();
    return stufe ? html`<button class="btn ${tage >= 14 ? "primary" : ""}" data-action="bx-kapsel">Ausgraben: ${stufe.text}</button>` : html`<button class="btn" disabled>Noch zu früh</button>`;
  }
  return html`
    ${gutscheine ? html`<button class="btn primary bx-gratis" data-action="bx-oeffnen" data-box="${box.id}" data-anzahl="1" data-gratis="1">🎟️ Gratis öffnen (${gutscheine})</button>` : ""}
    <button class="btn ${gutscheine ? "" : "primary"}" data-action="bx-oeffnen" data-box="${box.id}" data-anzahl="1" ${bxBezahlbar(box, 1) ? "" : "disabled"}>${box.regel === "tausch" ? "Tauschen" : "Öffnen"} · ${bxPreisText(box, 1)}</button>
    ${box.regel === "wahl" ? "" : html`<button class="btn" data-action="bx-oeffnen" data-box="${box.id}" data-anzahl="5" ${bxBezahlbar(box, 5) ? "" : "disabled"} title="10 % Rabatt">5× · ${bxPreisText(box, 5)}</button>`}`;
}
function bxKapselUhr() {
  const tage = bxKapselTage();
  const text = (t) => (t < 1 ? dauerText(Math.floor(t * 1440)) : `${Math.floor(t)} ${Math.floor(t) === 1 ? "Tag" : "Tage"}`);
  const naechste = KAPSEL_STUFEN.find((k) => tage < k.tage);
  return html`<ol class="bx-kapsel-uhr">${KAPSEL_STUFEN.map((k) => html`<li class="${tage >= k.tage ? "da" : ""}"><b>${k.tage} ${k.tage === 1 ? "Tag" : "Tage"}</b><span>${k.text}</span></li>`)}</ol>
    ${tage < 0 ? "" : html`<p class="small muted">Vergraben seit ${bxPunkt(text(tage))}${naechste ? ` Noch ${dauerText(Math.ceil((naechste.tage - tage) * 1440))} bis: ${naechste.text}.` : " Besser wird’s nicht – ausgraben!"}</p>`}`;
}
function bxKarte(box) {
  const s = schatz();
  const vergraben = box.regel === "kapsel" && s.kapsel;
  return html`<section class="card bx-box-karte box-${box.id}">
    <div class="bx-box-bild">${vergraben ? bxKapselBeet(bxKapselTage()) : bxKiste(box.id)}</div>
    <h3>${box.name}</h3>
    <p class="small muted">${box.text}</p>
    ${schatzNeu() ? bxBoxStand(box) : ""}
    ${box.regel === "thema" ? html`<label class="bx-thema"><select data-change="bx-thema" aria-label="Album aussuchen">${bxThemen().map((a) => {
      const teile = BELOHNUNGEN.filter((b) => b.thema === a.id && imAlbum(b));
      return html`<option value="${a.id}" ${a.id === bxThema() ? "selected" : ""}>${a.emoji} ${a.name} (${teile.filter((b) => schatzBesitzt(b.id)).length}/${teile.length})</option>`;
    })}</select></label>` : ""}
    ${box.regel === "kapsel" ? bxKapselUhr() : ""}
    ${bxNeu() ? bxMischung(box) : ""}
    <div class="bx-box-knoepfe">${bxKnoepfe(box)}</div>
  </section>`;
}

function bxTabBoxen() {
  const s = schatz();
  const bisGarantie = Math.max(1, 40 - (s.mitleid || 0));
  const neu = bxNeu();
  return html`
    ${neu ? "" : html`<div class="card bx-hinweis"><span aria-hidden="true">📦</span><p><strong>Neue Boxen sind unterwegs.</strong> Siebzehn weitere Boxen, elf Sondergrade und über fünftausend neue Stücke werden gerade freigeschaltet. Bis dahin gelten die gewohnten vier Boxen.</p></div>`}
    ${BOX_GRUPPEN.map((g) => {
      const boxen = BOXEN.filter((b) => b.gruppe === g.id && (neu || BOXEN_ALT.includes(b.id)));
      return boxen.length ? html`<div class="bx-gruppe-kopf"><h2>${g.name}</h2><p class="muted">${g.text}</p></div>
        <div class="bx-boxen ${boxen.length % 4 === 1 ? "drei" : boxen.length === 4 ? "vier" : ""}">${boxen.map(bxKarte)}</div>` : "";
    })}
    <section class="card bx-garantie">
      <div class="card-head"><h2>Glücksgarantie</h2><span class="small muted">Spätestens der 40. Fund ist etwas Legendäres.</span></div>
      <div class="bx-balken"><span style="width:${Math.round(((s.mitleid || 0) / 40) * 100)}%"></span></div>
      <p class="small muted" style="margin:6px 0 0">Noch höchstens <strong>${bisGarantie}</strong> ${bisGarantie === 1 ? "Fund" : "Funde"} bis zur garantierten Legendär-Belohnung. Doppelte Funde gibt es als Glitzer zurück.</p>
    </section>
    <section class="card bx-verdienen">
      <h2>So sammelst du Glitzer ✦</h2>
      <ul class="bx-liste">
        <li><b>🎁 Tagesbonus</b> jeden Tag – Serie bis Tag 7 (+500 ✦ und eine Gratis-Box, jede Woche eine andere)</li>
        ${neu ? html`<li><b>📔 Alben</b> füllen: Belohnungen bei 25, 50, 75 und 100 %</li>
        <li><b>🎁 Verschenken</b>: +60 ✦ für jedes Geschenk, das du weitergibst</li>
        <li><b>🏆 Preisgeld</b>: 40 ✦ am Tag für jeden Wanderpokal, der bei dir steht · <b>💀 Schmerzensgeld</b>: 30 ✦ am Tag für jedes verfluchte Teil, das du trägst</li>` : ""}
        <li><b>💛 Glücksherzen</b> fangen (+25 ✦), <b>Sticker</b> freischalten (+40 ✦)</li>
        <li><b>🐰 Mochi</b> streicheln und füttern, <b>Freunde</b> anklicken</li>
        <li><b>📁 Arbeiten</b>: Seitenwechsel, etwas anlegen (+15 ✦), Rechnung bezahlt (+20 ✦), Nigel fertig (+5 ✦) – im Kawaii-Modus, bis 400 ✦ am Tag</li>
      </ul>
    </section>`;
}
BX_REITER[""] = bxTabBoxen;

// ---------- Konten (Recht „glitzer_lesen“ / „glitzer_schreiben“) ----------
async function bxKontenLaden(neu = false) {
  const k = bx.konten;
  if (k.laedt || (!neu && k.zeit && Date.now() - k.zeit < 30000)) return;
  k.laedt = true;
  const [a, b] = await Promise.all([
    db.from("kawaii_schatz").select("user_id, glitzer, besitz, stats, aktualisiert"),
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
    const d = r || {};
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
BX_REITER.konten = bxTabKonten;

VIEWS.boxen = (route) => { bx.frisch = true; return bxSeite(route); };
// Dauerhaft: Während eine Box aufgeht, zeichnen Live-Updates die Seite nicht neu
VIEWS.boxen.dauerhaft = true;
VIEWS.boxen.aktualisieren = (route) => {
  if (bx.frisch) { bx.frisch = false; return; }
  if (bx.laeuft) return;
  // Nicht mitten im Tippen oder Aussuchen dazwischenfunken
  const aktiv = document.activeElement;
  if (aktiv && aktiv.closest("#main") && aktiv.matches("input, select")) return;
  $("main").innerHTML = String(bxSeite(route));
};
RENDER_HOOKS.push((route) => {
  if (route.page !== "boxen" || !schatzDbBereit || schatz().willkommen || bx.willkommenLaeuft) return;
  bx.willkommenLaeuft = true;
  schatzWillkommen().then((neu) => {
    if (!neu) return;
    toast("Willkommen! Dein Startgeschenk: 500 ✦ und eine Holzkiste gratis 🎁");
    bxMochi("Willkommen in den Glücksboxen! Viel Glück! 🍀", 4200);
    render();
  }).catch((e) => console.warn(e)).finally(() => { bx.willkommenLaeuft = false; });
});

// ---------- Bühne: Box öffnen ----------
function bxBuehne(box, anzahl, kiste = bxKiste(box.id)) {
  const el = document.createElement("div");
  el.className = `bx-buehne box-${box.id}${anzahl > 1 ? " mehrere" : ""}`;
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", `${box.name} wird geöffnet`);
  el.innerHTML = `<div class="bx-buehne-strahlen" aria-hidden="true"></div>
    <div class="bx-buehne-inhalt">
      <div class="bx-buehne-kiste">${kiste}</div>
      <div class="bx-rollen" aria-hidden="true"></div>
      <div class="bx-ergebnis" aria-live="polite"></div>
      <div class="bx-buehne-knoepfe"><button type="button" class="btn bx-weiter" data-action="bx-ueberspringen">Überspringen ⏩</button></div>
    </div>`;
  document.body.append(el);
  document.body.classList.add("bx-offen");
  el.querySelector(".bx-weiter").focus({ preventScroll: true });
  return el;
}
function bxBuehneWeg() {
  const el = document.querySelector(".bx-buehne");
  if (el) el.remove();
  document.body.classList.remove("bx-offen");
}
function bxBuehneZu() {
  const el = document.querySelector(".bx-buehne");
  if (!el || bx.laeuft) return;
  el.classList.add("zu");
  document.body.classList.remove("bx-offen");
  setTimeout(() => el.remove(), 260);
  render();
}

function bxBand(box, gewinn, kachel, thema) {
  const ziel = 46;
  const teile = Array.from({ length: 54 }, (_, i) => (i === ziel ? gewinn : schatzFueller(box.id, thema)));
  const band = document.createElement("div");
  band.className = "bx-band";
  band.style.setProperty("--kachel", kachel + "px");
  band.innerHTML = String(html`${teile.map((b, i) => html`<div class="bx-band-teil s-${b.s} ${i === ziel ? "ziel" : ""}"><span class="bx-band-bild">${bxKleinBild(b)}</span><span class="bx-band-name">${b.name}</span></div>`)}`);
  return { band, ziel };
}
async function bxRollen(buehne, box, gewinne, thema) {
  const rollen = buehne.querySelector(".bx-rollen");
  const mehrere = gewinne.length > 1;
  const kachel = mehrere ? (innerWidth < 600 ? 74 : 96) : (innerWidth < 600 ? 104 : 136);
  const laeufe = gewinne.map((g, i) => {
    const fenster = document.createElement("div");
    fenster.className = "bx-fenster";
    const { band, ziel } = bxBand(box, g, kachel, thema);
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
// Die Box wackelt, dann springt der Deckel auf
async function bxAufmachen(buehne) {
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
}
// Antwort des Servers → Stücke aus dem Katalog (unbekannte Kennung = Seite ist älter als die Datenbank)
const bxErgebnisse = (antwort) => (antwort.ergebnisse || []).map((e) => ({ ...e, b: belohnung(e.id) || { id: e.id, typ: "sticker", s: "gewoehnlich", emoji: "🎁", name: "Ganz neues Stück", text: "Seite neu laden, dann siehst du es." } }));

async function bxOeffnen(boxId, anzahl, gratis) {
  if (bx.laeuft) return;
  const box = boxNachId(boxId);
  if (!box) return;
  anzahl = anzahl === 5 && !gratis && box.regel !== "wahl" ? 5 : 1;
  const thema = box.regel === "thema" ? bxThema() : "";
  bx.laeuft = true;
  let antwort;
  // Der Server zieht ab, würfelt und schreibt gut – hier wird nur noch gezeigt, was herauskam
  try { antwort = await schatzRpc("kawaii_box", { p_box: boxId, p_anzahl: anzahl, p_gratis: !!gratis, ...(thema ? { p_thema: thema } : {}) }); }
  catch (e) { bx.laeuft = false; toast(e.message, "error"); return; }
  bx.letzteBox = { id: boxId, anzahl };
  const buehne = bxBuehne(box, anzahl);
  if (antwort.wahl) {
    try { await bxAufmachen(buehne); } catch (e) { console.error(e); }
    bx.laeuft = false;
    return bxWahlZeigen(buehne, antwort.wahl);
  }
  const ergebnisse = bxErgebnisse(antwort);
  try {
    await bxAufmachen(buehne);
    buehne.classList.add("rollt");
    await bxRollen(buehne, box, ergebnisse.map((e) => e.b), thema);
  } catch (e) { console.error(e); }
  bx.laeuft = false;
  bxEnthuellen(buehne, ergebnisse, box);
}

// ---------- Qual der Wahl: eins von dreien ----------
function bxWahlZeigen(buehne, ids) {
  buehne.classList.add("offen", "waehlt");
  const teile = ids.map(belohnung).filter(Boolean);
  if (!teile.length) { bxBuehneZu(); return; }
  buehne.dataset.selten = teile.reduce((m, b) => (SELTEN_RANG[b.s] > SELTEN_RANG[m.s] ? b : m), teile[0]).s;
  buehne.querySelector(".bx-ergebnis").innerHTML = String(html`<h2 class="bx-wahl-titel">Such dir eins aus!</h2>
    <div class="bx-funde">${teile.map((b) => html`<div class="bx-fund s-${b.s}" data-wahl="${b.id}">
      <span class="bx-fund-selten">${seltenheit(b.s).name}</span>
      <span class="bx-fund-bild">${bxBild(b, { fertig: true })}</span>
      <strong class="bx-fund-name">${b.name}</strong>
      <span class="bx-fund-typ">${SCHATZ_TYPEN[b.typ].einzeln}</span>
      <span class="bx-fund-status">${schatzBesitzt(b.id) ? `Hast du schon (+${seltenheit(b.s).rueck} ✦)` : "Fehlt dir noch!"}</span>
      ${b.text ? html`<small>${b.text}</small>` : ""}
      <button type="button" class="btn small primary" data-action="bx-waehlen" data-id="${b.id}">Das nehm ich!</button>
    </div>`)}</div>`);
  buehne.querySelector(".bx-buehne-knoepfe").innerHTML = `<button type="button" class="btn" data-action="bx-buehne-zu">Später entscheiden</button>`;
  bxTon("enthuell_selten");
  bxMochi(kwAus(["Uff. Alle drei sind toll!", "Ich könnte mich NIE entscheiden …", "Qual der Wahl, sag ich doch! 🤔"]), 3400);
}
async function bxWaehlen(id) {
  const buehne = document.querySelector(".bx-buehne");
  if (bx.laeuft || !buehne) return;
  bx.laeuft = true;
  let antwort;
  try { antwort = await schatzRpc("kawaii_waehlen", { p_id: id }); }
  catch (e) { bx.laeuft = false; toast(e.message, "error"); return; }
  buehne.querySelectorAll("[data-wahl]").forEach((k) => k.classList.add(k.dataset.wahl === id ? "genommen" : "verpufft"));
  bxTon("fangen");
  await bxWarten(bxBewegung() ? 750 : 0);
  bx.laeuft = false;
  buehne.classList.remove("waehlt");
  bx.letzteBox = { id: "wahl", anzahl: 1 };
  bxEnthuellen(buehne, bxErgebnisse(antwort), boxNachId("wahl"));
  bxSticker("qualwahl");
}

// ---------- Zeitkapsel ----------
async function bxKapsel() {
  if (bx.laeuft) return;
  bx.laeuft = true;
  const tageVorher = bxKapselTage();
  let antwort;
  try { antwort = await schatzRpc("kawaii_kapsel"); }
  catch (e) { bx.laeuft = false; toast(e.message, "error"); return; }
  if (antwort.vergraben) {
    bx.laeuft = false;
    bxTon("schaufel");
    toast("Vergraben! Frühestens morgen darfst du nachsehen – besser wird es mit jeder Woche. ⏳");
    bxMochi("Gut verbuddelt! Nicht heimlich gucken! 🌱", 3600);
    return render();
  }
  const box = boxNachId("kapsel");
  const ergebnisse = bxErgebnisse(antwort);
  bx.letzteBox = { id: "kapsel", anzahl: 1 };
  const buehne = bxBuehne(box, ergebnisse.length, bxKapselBeet(tageVorher));
  try {
    if (bxBewegung()) {
      buehne.classList.add("graebt");
      bxTon("schaufel");
      await bxWarten(buehne.dataset.skip ? 0 : 1300);
      buehne.classList.remove("graebt");
    }
    buehne.querySelector(".bx-buehne-kiste").innerHTML = String(bxKiste("kapsel"));
    await bxAufmachen(buehne);
  } catch (e) { console.error(e); }
  bx.laeuft = false;
  bxEnthuellen(buehne, ergebnisse, box);
  if ((antwort.tage || 0) >= 14) bxSticker("geduld");
}

// ---------- Enthüllen ----------
function bxFundStatus(e) {
  if (e.b.typ === "glitzer") return `+${glitzerText(e.glitzer)} ✦`;
  switch (e.art) {
    case "unikat": return "Einzigartig! Hast nur du.";
    case "scherbe": return `Scherbe ${e.stand} von ${e.ziel}`;
    case "ganz": return "Zusammengesetzt!";
    case "baustein": return `Baustein ${e.stand} von ${e.ziel} · +${e.glitzer} ✦`;
    case "vollendet": return `Vollendet! Jetzt haben es alle · +${e.glitzer} ✦`;
    case "futter": return `Futter! Wachstum ${e.stand} von 100`;
    case "ei": return "NEU! Ein Ei …";
    case "pokal": return "Der Pokal steht jetzt bei dir!";
    case "erobert": return e.vorher ? `Erobert! Vorher bei ${personName(e.vorher, "jemand anderem")}` : "Erobert! Er stand woanders";
    case "geschenk": return "Zum Verschenken!";
    case "trost": return `+${glitzerText(e.glitzer)} ✦ Trostpreis`;
    case "bekommen": return e.neu ? "NEU! Ein Geschenk für dich" : `Hattest du schon · +${glitzerText(e.rueck)} ✦`;
    case "orden": return "Verliehen!";
    default: return e.neu ? "NEU!" : e.rueck ? `Doppelt · +${glitzerText(e.rueck)} ✦ zurück` : "Doppelt";
  }
}
function bxFundHinweis(e) {
  if (e.art === "ei") return "Mach es zum Begleiter, dann wächst es dreimal so schnell.";
  if (e.art === "scherbe") return e.ziel - e.stand === 1 ? "Nur noch eine Scherbe!" : `Noch ${e.ziel - e.stand} Scherben.`;
  if (e.art === "pokal" || e.art === "erobert") return "Bringt 40 ✦ Preisgeld am Tag, bis ihn dir jemand abnimmt.";
  if (e.art === "geschenk") return "Behalten darfst du es nicht. Wer soll sich freuen?";
  if (e.art === "trost") return `${e.nigel || !e.von ? "Jemand" : personName(e.von, "Jemand")} hat dir den Pokal abgenommen. Hol ihn dir zurück!`;
  if (e.art === "bekommen") return html`„${GRUESSE[e.gruss] || GRUESSE[0]}“ <b>– ${e.nigel ? "Nigel" : personName(e.von, "jemand aus der Kanzlei")}</b>`;
  if (e.art === "orden") return aufgabeText(e.b);
  if (e.neu && e.b.s === "wandelbar") return `${WANDEL[e.b.wandel].text}. Schau morgen noch mal hin!`;
  if (e.neu && e.b.s === "verflucht") return "Trägst du es, gibt’s 30 ✦ Schmerzensgeld am Tag.";
  if (e.neu && e.b.s === "fluechtig") return `Geschnappt! ${zeitText(e.b.zeit)}.`;
  if (e.neu && e.b.typ === "freund") return "Läuft ab jetzt mit vorbei!";
  return e.b.text || "";
}
function bxFundKarte(e) {
  const t = SCHATZ_TYPEN[e.b.typ];
  const halb = e.art === "scherbe" || e.art === "baustein";
  const anlegbar = t.ausruestbar && !halb && schatzBesitzt(e.b.id);
  const an = anlegbar && schatzAusgeruestet(e.b.typ) === e.b.id;
  const bild = halb ? bxFuellBild(e.b, e.stand, e.ziel) : e.art === "ei" ? new SafeHtml(tierBild(e.b.tier, 0)) : bxBild(e.b);
  return html`<div class="bx-fund s-${e.b.s} ${e.neu || e.art ? "neu" : ""} ${e.schillernd ? "schillert" : ""} ${e.art ? `art-${e.art}` : ""}">
    <span class="bx-fund-selten">${seltenheit(e.b.s).name}</span>
    ${e.schillernd ? html`<span class="bx-fund-schiller">✨ Schillernd!</span>` : ""}
    <span class="bx-fund-bild">${bild}</span>
    <strong class="bx-fund-name">${e.b.name}</strong>
    <span class="bx-fund-typ">${t.einzeln}</span>
    <span class="bx-fund-status">${bxFundStatus(e)}</span>
    ${halb ? html`<span class="bx-fund-balken"><i style="width:${Math.round((e.stand / e.ziel) * 100)}%"></i></span>` : ""}
    ${bxFundHinweis(e) ? html`<small>${bxFundHinweis(e)}</small>` : ""}
    ${anlegbar ? html`<button type="button" class="btn small ${an ? "" : "primary"}" data-action="bx-ausruesten" data-id="${e.b.id}">${an ? "Angelegt ✓" : "Anlegen"}</button>` : ""}
    ${e.art === "geschenk" ? html`<button type="button" class="btn small primary" data-action="bx-verschenken" data-id="${e.b.id}">Verschenken …</button>` : ""}
  </div>`;
}

// Feier je nach Grad: Konfetti, Mochis Spruch
const BX_FEIER = {
  unikat: () => { bxKonfetti(170, null, ["#ffffff", "#ffe7a0", "#ffd36b", "#cfe8ff"]); bxKonfetti(40, ["💎", "✦", "✧"]); if (typeof kawaiiParty === "function") kawaiiParty(6); return ["EIN UNIKAT?! Das gibt es nur EIN Mal … und es gehört DIR! 💎", 5600]; },
  mythisch: () => { bxKonfetti(150, null, ["#ff3d6e", "#ff9f43", "#ffd93d", "#3ddc97", "#3d9dff", "#a35cff"]); bxKonfetti(40, ["🌈", "✦", "★", "♥"]); if (typeof kawaiiParty === "function") kawaiiParty(6); return ["MYTHISCH?! Ich fall gleich um! (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧", 5000]; },
  legendaer: () => { bxKonfetti(110, null, ["#ffd36b", "#ffb703", "#fff3b0", "#ffe7a0"]); bxKonfetti(25, ["🪙", "✦", "★"]); return ["LEGENDÄR! Du Glückspilz! 👑✨", 4500]; },
  gebraut: () => { bxKonfetti(70, null, ["#7fb069", "#d4a373", "#ffe8c2", "#ff8cc6"]); bxKonfetti(20, ["🫖", "🍃", "♨️"]); return ["Nigel hat es geschafft! Also … DU hast es geschafft! 🫖", 4200]; },
  episch: () => { bxKonfetti(60, null, ["#9b51ff", "#c3a6ff", "#ff8cc6"]); return ["Episch! Ooooh ✧", 3000]; },
  fluechtig: () => { bxKonfetti(30, ["🚨", "👣", "💨"]); bxKonfetti(30, null, ["#ff4d5e", "#4d9dff", "#ffffff"]); return [["Geschnappt! Auf frischer Tat ertappt 🚨", "Hab dich! Handschellen? Zu kitschig. Schleifchen? Ja!", "Stehen bleiben, Kanzlei! 👣"], 3600]; },
  relikt: (e) => (e.art === "scherbe" ? ["Eine Scherbe! Die heb ich gut auf 🏺", 3000] : (bxKonfetti(70, null, ["#e8875c", "#ffd36b", "#fff3e0"]), bxKonfetti(20, ["🏺", "✨"]), ["Alle Scherben beisammen – es ist wieder GANZ! 🏺✨", 4400])),
  lebendig: (e) => (bxKonfetti(28, ["🌱", "♥", "🐾"]), e.art === "futter" ? ["Happa happa! Das wächst ja wie verrückt 🌱", 3200] : ["Pssst … es wackelt! Ein Ei! 🥚💕", 3800]),
  kanzlei: (e) => { if (e.art === "vollendet") { bxKonfetti(150); bxKonfetti(40, ["🤝", "🎉", "★"]); if (typeof kawaiiParty === "function") kawaiiParty(6); return ["VOLLENDET! Jetzt hat es die GANZE Kanzlei! 🎉🤝", 5200]; } bxKonfetti(24, ["🤝", "🧱", "♥"]); return ["Ein Baustein für uns alle! Teamwork ♡", 3200]; },
  verflucht: () => { bxKonfetti(26, ["💀", "👻", "🕸️"], ["#8dff9f", "#5a3380"]); return [["Oh nein. OH NEIN. 💀", "Das … ziehst du aber nicht an, oder? ODER?", "Nimm’s mit Humor – und mit Schmerzensgeld 💸"], 3600]; },
  wandelbar: () => { bxKonfetti(34, ["🎭", "🎩", "✨"]); bxKonfetti(30, null, ["#e0568f", "#ffd36b", "#5a3380", "#7ee0c3"]); return [["Hä? War das eben nicht noch was anderes? 🎭", "Simsalabim! Morgen sieht es schon anders aus!", "Nicht blinzeln, sonst verwandelt es sich!"], 3600]; },
  wander: (e) => { if (e.art === "trost") return ["Kopf hoch! Den holen wir uns ZURÜCK! 🏆", 3600]; bxKonfetti(110, null, ["#ffd36b", "#ffb703", "#fff3b0", "#c0392b"]); bxKonfetti(24, ["🏆", "🎺", "★"]); return e.art === "erobert" ? ["EROBERT! Der Pokal zieht um – zu DIR! 🏆🎺", 4600] : ["Der Wanderpokal gehört dir! Also … vorerst! 🏆", 4400]; },
  geschenk: (e) => { bxKonfetti(34, ["🎁", "🎀", "♥"]); return e.art === "bekommen" ? ["Ein Geschenk nur für DICH! Ohhh ♡", 3800] : [["Das ist nicht für dich! Für wen denn? 🎁", "Geben macht glücklich. Und bringt 60 ✦!", "Uiii, wen überraschen wir damit?"], 3600]; },
  orden: () => { bxKonfetti(80, null, ["#ffd36b", "#c0392b", "#fff3b0", "#3d86ff"]); bxKonfetti(18, ["🎖️", "★"]); return [["Stillhalten … ich steck ihn dir an! 🎖️", "Verdient! Aber sowas von verdient! 🎖️", "Nigel hat sogar kurz gelächelt! Also fast."], 4200]; },
  selten: () => { bxKonfetti(24, ["✦", "★"], ["#3d86ff", "#9cc7ff"]); return [["Selten! Nicht schlecht ♡", "Oh, was Blaues! ✦"], 2600]; },
};
const bxWucht = (e) => SELTEN_RANG[e.b.s] + (e.schillernd ? 0.6 : 0) + (e.art === "vollendet" || e.art === "ganz" ? 1.6 : e.art === "scherbe" || e.art === "futter" || e.art === "baustein" ? -0.5 : 0);

// box fehlt, wenn keine Kiste aufging: Post oder ein verliehener Orden
function bxEnthuellen(buehne, ergebnisse, box = null) {
  buehne.classList.add("fertig");
  const beste = ergebnisse.reduce((m, e) => (bxWucht(e) > bxWucht(m) ? e : m), ergebnisse[0]);
  const st = beste.b.s;
  const s = schatz();
  buehne.dataset.selten = st;
  buehne.classList.toggle("glanz", ergebnisse.some((e) => e.schillernd));
  buehne.querySelector(".bx-ergebnis").innerHTML = String(html`<div class="bx-funde">${ergebnisse.map(bxFundKarte)}</div>`);
  buehne.querySelector(".bx-buehne-knoepfe").innerHTML = String(html`
    ${box ? html`<button type="button" class="btn primary" data-action="bx-nochmal" ${bxBezahlbar(box, bx.letzteBox.anzahl) ? "" : "disabled"}>${box.regel === "kapsel" ? "Wieder vergraben" : "Nochmal"} · ${bxPreisText(box, bx.letzteBox.anzahl)}</button>`
      : beste.b.s !== "orden" && s.post.length ? html`<button type="button" class="btn primary" data-action="bx-post" data-nr="${s.post[0].nr}">Nächstes öffnen (${s.post.length})</button>` : ""}
    <button type="button" class="btn" data-action="bx-buehne-zu">Fertig</button>`);
  buehne.querySelector("[data-action='bx-buehne-zu']").focus({ preventScroll: true });

  bxTon(beste.art === "scherbe" ? "scherbe" : beste.art === "trost" ? "kaching" : "enthuell_" + st);
  if (ergebnisse.some((e) => e.schillernd)) setTimeout(() => { bxTon("schillern"); bxKonfetti(26, ["✨", "✦"], ["#ff9ad5", "#9cf0ff", "#fff59a", "#b58cff"]); }, 420);
  const feier = BX_FEIER[st] ? BX_FEIER[st](beste) : Math.random() < 0.4 ? [["Nächstes Mal wird’s was Großes! 🍀", "Hübsch! ♡", "Sammeln macht Spaß ✿"], 2400] : null;
  if (feier) bxMochi(Array.isArray(feier[0]) ? kwAus(feier[0]) : feier[0], feier[1]);
  if (typeof mochiStimmung === "function") mochiStimmung(SELTEN_RANG[st] >= SELTEN_RANG.episch ? "froh" : "", 2400);

  // Sticker für Erfolge
  if (box) bxSticker("erstebox");
  if (box && box.regel === "tausch") bxSticker("tauschrausch");
  if ((s.stats.boxen || 0) >= 50) bxSticker("boxsammler");
  for (const e of ergebnisse) {
    if (e.b.s === "mythisch") bxSticker("mythfund");
    if (e.b.s === "fluechtig") bxSticker("steckbrief");
    if (e.art === "ganz") bxSticker("scherben");
    if (e.b.s === "kanzlei") bxSticker("teamgeist");
    if (e.art === "unikat") bxSticker("einzelstueck");
    if (e.b.s === "wandelbar") bxSticker("verwandelt");
    if (e.art === "pokal" || e.art === "erobert") bxSticker("pokalheld");
    if (e.art === "orden") bxSticker("ordentlich");
    if (e.schillernd) bxSticker("funkel");
  }
}

// ---------- Ausprobieren: beim Anlegen gleich zeigen bzw. vorspielen ----------
function bxAbspielen(b) {
  const ac = typeof kwKontext === "function" && kawaiiToeneAn() ? kwKontext() : null;
  if (!ac) { toast("Die Kawaii-Töne sind aus. Einschalten: Einstellungen → Darstellung.", "error"); return false; }
  if (b.typ === "klick") return kawaiiKlick(ac, b.id);
  if (b.typ === "melodie" && b.noten) { melodieSpielen(ac, b); return true; }
  return false;
}
function bxVorschau(b, el) {
  if (!b) return;
  const r = el && el.isConnected ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const an = Object.values(schatz().aus).includes(b.id);
  const klang = b.typ === "klick" || b.typ === "melodie";
  if (!klang || !an || (typeof kawaiiToeneAn === "function" && !kawaiiToeneAn()) || !bxAbspielen(b)) bxTon("haken");
  if (typeof kawaiiFunken === "function" && typeof kawaiiAn === "function" && kawaiiAn()) {
    kawaiiFunken(x, y, b.typ === "effekt" && b.zeichen ? { anzahl: 14, zeichen: b.zeichen, farben: b.farben, weite: 70 } : { anzahl: 10, weite: 60 });
  }
  if (!an) return bxMochi("Zurück zum Standard ♡", 2200);
  if (["fell", "hut", "hals"].includes(b.typ) && typeof mochiHuepf === "function") mochiHuepf();
  if (b.typ === "begleiter" && typeof begleiterSagt === "function") setTimeout(() => begleiterSagt(kwAus(wachstumVon(b.id) >= 15 ? b.sagt || ["Hallo! ♡"] : ["*wackel*", "*klopf klopf*"])), 500);
  const satz = {
    design: `Neues Design: ${b.name}! Gefällt’s dir? ✿`, muster: "Frisch tapeziert! 🧩", himmel: "Schau mal nach oben! ☁️", zeiger: "Beweg mal die Maus! 🖱️",
    fell: "Wie seh ich aus? ♡", hut: "Steht mir der? ♡", hals: "Schick, oder? 🎀", titel: `Sehr erfreut, ${b.name}!`, spruch: b.sprueche && kwAus(b.sprueche),
  }[b.typ];
  if (b.s === "verflucht" && b.typ !== "spruch") bxMochi(kwAus(["Oje. Aber es zahlt sich aus: 30 ✦ am Tag 💸", "Das ist … mutig. 💀", "Ab morgen gibt’s dafür Schmerzensgeld!"]), 3400);
  else if (satz) bxMochi(satz, 3000);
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
        if (alle || d.user === state.me.id) schatzLaden();
        bxKontenLaden(true);
      },
    });
  },
  "bx-oeffnen": (d) => bxOeffnen(d.box, Number(d.anzahl) || 1, d.gratis === "1"),
  "bx-kapsel": () => bxKapsel(),
  "bx-waehlen": (d) => bxWaehlen(d.id),
  "bx-wahl-weiter": () => { if (!bx.laeuft && schatz().wahl) { bx.letzteBox = { id: "wahl", anzahl: 1 }; bxWahlZeigen(bxBuehne(boxNachId("wahl"), 1), schatz().wahl); } },
  "bx-nochmal": () => {
    if (bx.laeuft || !bx.letzteBox) return;
    bxBuehneWeg();
    if (bx.letzteBox.id === "kapsel") bxKapsel(); else bxOeffnen(bx.letzteBox.id, bx.letzteBox.anzahl, false);
  },
  "bx-ueberspringen": () => {
    const el = document.querySelector(".bx-buehne");
    if (!el) return;
    el.dataset.skip = "1";
    (el._animationen || []).forEach((a) => { try { a.finish(); } catch {} });
  },
  "bx-buehne-zu": () => bxBuehneZu(),
  "bx-auspacken": () => { bx.katalogFehler = ""; render(); },
  "bx-bonus": async () => {
    let b;
    try { b = await schatzTagesbonus(); } catch (e) { toast(e.message, "error"); return render(); }
    if (!b) return;
    bxTon("enthuell_selten");
    bxKonfetti(60, null);
    bxKonfetti(20, ["🎁", "✦", ...(b.schmerzensgeld ? ["💀"] : []), ...(b.preisgeld ? ["🏆"] : [])]);
    const box = b.gutschein && boxNachId(b.gutschein);
    toast(`Tagesbonus Tag ${b.tag}: +${b.glitzer} ✦${b.schmerzensgeld ? `, ${b.schmerzensgeld} ✦ Schmerzensgeld` : ""}${b.preisgeld ? `, ${b.preisgeld} ✦ Preisgeld` : ""}${box ? `, dazu ein Gutschein: ${box.name}!` : ""} (Serie: ${b.serie})`);
    bxMochi(b.schmerzensgeld ? "Schmerzensgeld ist auch Geld! 💸" : b.preisgeld ? "Preisgeld! Der Pokal glänzt gleich doppelt! 🏆" : b.serie > 1 ? `${b.serie} Tage am Stück! Du bist toll ♡` : "Schön, dass du da bist! ✦", 3200);
    if (b.schmerzensgeld) bxSticker("autsch");
    if ((b.serie || 0) >= 7) bxSticker("glueckstag");
    render();
  },
  "bx-ausruesten": async (d, el) => {
    const b = belohnung(d.id);
    try { if (!(await schatzAusruesten(d.id))) return; } catch (e) { toast(e.message, "error"); return; }
    const buehne = el && el.closest(".bx-buehne");
    if (buehne) {
      buehne.querySelectorAll('[data-action="bx-ausruesten"]').forEach((k) => {
        const x = belohnung(k.dataset.id);
        if (!x || x.typ !== b.typ) return;
        const aktiv = schatzAusgeruestet(x.typ) === x.id;
        k.textContent = aktiv ? "Angelegt ✓" : "Anlegen";
        k.classList.toggle("primary", !aktiv);
      });
    }
    bxVorschau(b, el);
    if (buehne) return;
    if (typeof bxDetailNeu === "function") bxDetailNeu(b.id);
    render();
  },
  "bx-ablegen": async (d) => {
    try { await schatzAblegen(d.typ); } catch (e) { toast(e.message, "error"); return; }
    bxTon("pop");
    render();
  },
});
CHANGES["bx-thema"] = (el) => { bxMerken("wiwang-kawaii-thema", el.value); };

// Esc schließt die Bühne
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.querySelector(".bx-buehne") && !document.querySelector("dialog[open]")) {
    if (bx.laeuft) ACTIONS["bx-ueberspringen"]();
    else bxBuehneZu();
  }
});
