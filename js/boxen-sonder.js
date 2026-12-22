// =============================================================
//  Wiwang Law – Glücksboxen ✦: Sammlung, Teekessel, Orden, Gemeinsam, Grade
//  Rahmen, Boxen und Bühne: js/boxen.js · Gestaltung: css/14-boxen-sonder.css
//
//  Sammlung   Alben | Arten | Grade, jedes Stück mit eigener Karte;
//             Fehlendes ist nur als Schatten zu sehen (mit Hinweis, wo es steckt)
//  Teekessel  zwei Sticker aufbrühen und Nigels Rezepte herausfinden
//  Orden      Aufgaben mit Fortschritt; geschafft = abholen
//  Gemeinsam  Post, Geschenke zum Weitergeben, Kanzleischatz (alle füllen
//             denselben Topf), Wanderpokale und Unikat-Vitrine
//  Grade      was jeder Grad bedeutet – mit dem eigenen Stand
// =============================================================

Object.assign(bx, { filter: "alle", suche: "", liste: [], kessel: { a: "", b: "", antwort: null, suche: "" } });
BX_REITER.sammlung = (route) => bxTabSammlung(route);
BX_REITER.teekessel = () => bxTabKessel();
BX_REITER.orden = () => bxTabOrden();
BX_REITER.gemeinsam = () => bxTabGemeinsam();
BX_REITER.grade = () => bxTabGrade();

const bxArt = (b) => SCHATZ_TYPEN[b.typ];
const bxNachGrad = (a, b) => SELTEN_FOLGE[a.s] - SELTEN_FOLGE[b.s];
const bxSammelbar = () => BELOHNUNGEN.filter((b) => b.typ !== "glitzer");
const bxKannSchillern = (b) => imAlbum(b) && b.s !== "orden";
const bxPunkt = (text) => (text.endsWith(".") ? text : `${text}.`); // „1 Std.“ bekommt keinen zweiten Punkt
const bxAnzahl = (n, eins, viele) => `${glitzerText(n)} ${n === 1 ? eins : viele}`;
const bxBalken = (prozent, klasse = "") => html`<div class="bx-balken ${klasse}"><span style="width:${Math.max(0, Math.min(100, prozent))}%"></span></div>`;

// ---------- Alben ----------
function bxAlbumStand(id) {
  const alle = BELOHNUNGEN.filter((b) => b.thema === id && b.typ !== "glitzer"), zaehlt = alle.filter(imAlbum);
  const teile = zaehlt.length ? zaehlt : alle; // Gemeinschaftswerk und Vitrine: nur Anzeige, keine Belohnung
  const hat = teile.filter((b) => schatzBesitzt(b.id)).length;
  const stufe = teile.length ? Math.floor(((hat / teile.length) * 100) / 25) : 0;
  const geholt = Number(schatz().alben[id]) || 0;
  return { hat, alle: teile.length, prozent: teile.length ? (hat / teile.length) * 100 : 0, stufe, geholt, offen: schatzNeu() && zaehlt.length > 0 && stufe > geholt };
}
const bxAlbenOffen = () => ALBEN.filter((a) => bxAlbumStand(a.id).offen);

// Diese Stücke kennt man mit Namen, auch ohne sie zu haben
const bxBekannt = (b) => schatzBesitzt(b.id) || ["unikat", "kanzlei", "wander", "orden"].includes(b.s) || !!schatz().scherben[b.id] || !!schatz().geschenke[b.id];

// ---------- Kachel ----------
// zusatz: was unter dem Namen steht („grad“, „art“ oder „album“)
function bxKachel(b, zusatz = "grad") {
  const s = schatz();
  const da = schatzBesitzt(b.id), st = seltenheit(b.s), t = bxArt(b);
  const an = t.ausruestbar && schatzAusgeruestet(b.typ) === b.id;
  const scherben = !da && b.s === "relikt" ? s.scherben[b.id] || 0 : 0;
  const topf = b.s === "kanzlei" && !da ? s.kanzlei[b.id] : null;
  const unten = zusatz === "art" ? t.einzeln : zusatz === "album" ? (ALBUM_NACH_ID.get(b.thema) || {}).name || st.name : st.name;
  const bild = scherben ? bxFuellBild(b, scherben, b.teile) : topf ? bxFuellBild(b, topf.stand, topf.ziel) : bxBild(b);
  return html`<div class="bx-teil s-${b.s} ${da ? "hat" : scherben || topf ? "halb" : "fehlt"} ${an ? "an" : ""} ${da && schatzSchillert(b.id) ? "schillert" : ""}">
    <button type="button" class="bx-teil-knopf" data-action="bx-teil" data-id="${b.id}" title="${bxDetailTitel(b)} · ${st.name}">
      <span class="bx-teil-bild">${bild}</span>
      <span class="bx-teil-name">${bxDetailTitel(b)}</span>
      <span class="bx-teil-selten">${unten}</span>
    </button>
    ${da && s.besitz[b.id] > 1 ? html`<span class="bx-teil-anzahl" title="${s.besitz[b.id]}× gefunden">×${s.besitz[b.id]}</span>` : scherben ? html`<span class="bx-teil-anzahl">${scherben}/${b.teile}</span>` : topf ? html`<span class="bx-teil-anzahl">${topf.stand}/${topf.ziel}</span>` : ""}
    ${da && t.ausruestbar ? html`<button type="button" class="bx-teil-anlegen" data-action="bx-ausruesten" data-id="${b.id}" aria-pressed="${an}">${an ? "Angelegt ✓" : "Anlegen"}</button>` : ""}
  </div>`;
}

// ---------- Reiter „Sammlung“ ----------
// #/boxen/sammlung (Alben) · /arten · /grade · /album-kueche · /art-hut · /grad-relikt
function bxTabSammlung(route) {
  const sub = (route && route.sub) || "";
  const trenner = sub.indexOf("-");
  const was = trenner > 0 ? sub.slice(0, trenner) : sub, id = trenner > 0 ? sub.slice(trenner + 1) : "";
  if (was === "album" && ALBUM_NACH_ID.has(id)) return bxListeAlbum(id);
  if (was === "art" && SCHATZ_TYPEN[id] && id !== "glitzer") return bxListeArt(id);
  if (was === "grad" && (SELTEN_NACH_ID.has(id) || id === "schillernd")) return bxListeGrad(id);
  const ansicht = was === "arten" || was === "grade" ? was : "alben";
  const reiter = (z, label) => html`<a class="seg-tab ${ansicht === z ? "active" : ""}" href="#/boxen/sammlung${z === "alben" ? "" : `/${z}`}"${ansicht === z ? html` aria-current="page"` : ""}>${label}</a>`;
  return html`
    ${bxGarderobe()}
    <div class="bx-leiste">
      <nav class="seg-tabs" aria-label="Sammlung ordnen">${reiter("alben", "Alben")}${reiter("arten", "Arten")}${reiter("grade", "Grade")}</nav>
      <input type="search" data-input="bx-suche" value="${bx.suche}" placeholder="In deiner Sammlung suchen …" aria-label="In deiner Sammlung suchen">
    </div>
    <div id="bx-treffer">${bx.suche ? bxTreffer() : ansicht === "arten" ? bxUebersichtArten() : ansicht === "grade" ? bxUebersichtGrade() : bxUebersichtAlben()}</div>
    ${bxStatistik()}`;
}
function bxTreffer() {
  const wort = norm(bx.suche);
  const liste = bxSammelbar().filter((b) => schatzBesitzt(b.id) && norm(`${b.name} ${b.text} ${bxArt(b).einzeln} ${seltenheit(b.s).name} ${(ALBUM_NACH_ID.get(b.thema) || {}).name || ""}`).includes(wort)).sort(bxNachGrad);
  bx.liste = liste.map((b) => b.id);
  return html`<section class="card bx-gruppe"><div class="card-head"><h2>${bxAnzahl(liste.length, "Treffer", "Treffer")}</h2><span class="small muted">nur Stücke, die du schon hast</span></div>
    ${liste.length ? html`<div class="bx-teile">${liste.slice(0, 200).map((b) => bxKachel(b, "art"))}</div>` : html`<p class="muted">Nichts gefunden. Vielleicht steckt es noch in einer Box?</p>`}</section>`;
}
// Was gerade angelegt ist – und wie Mochi damit aussieht
function bxGarderobe() {
  const teile = (typ) => belohnung(schatzAusgeruestet(typ));
  const alle = bxSammelbar();
  const hat = alle.filter((b) => schatzBesitzt(b.id)).length;
  const prozent = alle.length ? (hat / alle.length) * 100 : 0;
  const begleiter = teile("begleiter");
  return html`<section class="card bx-garderobe">
    <div class="bx-garderobe-bild ${["fell", "hut", "hals"].some((t) => schatzSchillert(schatzAusgeruestet(t))) ? "schillert" : ""}">${new SafeHtml(mochiBild({ fell: teile("fell"), hut: teile("hut"), hals: teile("hals") }))}
      ${begleiter ? html`<span class="bx-garderobe-begleiter">${bxBild(begleiter)}</span>` : ""}</div>
    <div class="bx-garderobe-rest">
      <div class="card-head"><h2>Angelegt</h2><strong>${glitzerText(hat)}/${glitzerText(alle.length)} gesammelt</strong></div>
      ${bxBalken(prozent)}
      <div class="bx-plaetze">${Object.entries(SCHATZ_TYPEN).filter(([, t]) => t.ausruestbar).map(([typ, t]) => {
        const b = teile(typ);
        return html`<a class="bx-platz ${b ? `voll s-${b.s}` : ""}" href="#/boxen/sammlung/art-${typ}"><span aria-hidden="true">${b ? b.emoji : t.zeichen}</span><span><small>${t.einzeln}</small><b>${b ? b.name : "Standard"}</b></span></a>`;
      })}</div>
    </div></section>`;
}
function bxOrdner({ href, bild, name, text, hat, alle, klasse = "", unten = "" }) {
  const voll = alle > 0 && hat >= alle;
  return html`<div class="card bx-ordner ${klasse} ${voll ? "voll" : ""}"><a class="bx-ordner-link" href="${href}">
      <span class="bx-ordner-bild" aria-hidden="true">${bild}</span>
      <span class="bx-ordner-text"><b>${name}</b><small>${text}</small></span>
      <span class="bx-ordner-zahl">${voll ? "✓ " : ""}${hat}/${alle}</span></a>
      ${bxBalken(alle ? (hat / alle) * 100 : 0)}${unten}</div>`;
}
function bxUebersichtAlben() {
  const offen = bxAlbenOffen().length;
  return html`${offen > 1 ? html`<button type="button" class="btn primary bx-alle-holen" data-action="bx-alben-alle">🎁 Alle ${offen} Album-Belohnungen abholen</button>` : ""}<div class="bx-ordner-raster">${ALBEN.map((a) => {
    const st = bxAlbumStand(a.id);
    return bxOrdner({ href: `#/boxen/sammlung/album-${a.id}`, bild: a.emoji, name: a.name, text: a.text, hat: st.hat, alle: st.alle,
      unten: st.offen ? bxAlbumKnopf(a.id, st) : "" });
  })}</div>`;
}
function bxAlbumKnopf(id, st) {
  const glitzer = ALBUM_STUFEN.slice(st.geholt, st.stufe).reduce((a, x) => a + x.glitzer, 0);
  return html`<button type="button" class="btn small primary bx-album-holen" data-action="bx-album" data-id="${id}">🎁 Belohnung abholen: +${glitzerText(glitzer)} ✦${st.stufe === 4 ? " + Kosmos-Truhe" : ""}</button>`;
}
function bxUebersichtArten() {
  return html`<div class="bx-ordner-raster">${Object.entries(SCHATZ_TYPEN).filter(([typ]) => typ !== "glitzer").map(([typ, t]) => {
    const teile = BELOHNUNGEN.filter((b) => b.typ === typ);
    return bxOrdner({ href: `#/boxen/sammlung/art-${typ}`, bild: t.zeichen, name: t.name, text: t.wirkung, hat: teile.filter((b) => schatzBesitzt(b.id)).length, alle: teile.length });
  })}</div>`;
}
function bxUebersichtGrade() {
  const schillernd = Object.keys(schatz().schillernd).length;
  return html`<div class="bx-ordner-raster">${SELTENHEITEN.map((g) => {
    const teile = BELOHNUNGEN.filter((b) => b.s === g.id && b.typ !== "glitzer");
    return bxOrdner({ href: `#/boxen/sammlung/grad-${g.id}`, bild: g.zeichen || "★", klasse: `s-${g.id}`, name: g.name, text: g.kurz || `Leiter, Stufe ${g.rang} von 6 · doppelt +${glitzerText(g.rueck)} ✦`, hat: teile.filter((b) => schatzBesitzt(b.id)).length, alle: teile.length });
  })}${bxOrdner({ href: "#/boxen/sammlung/grad-schillernd", bild: "✨", klasse: "s-schillernd", name: "Schillernd", text: SCHILLERND.kurz, hat: schillernd, alle: bxSammelbar().filter(bxKannSchillern).length })}</div>`;
}
function bxStatistik() {
  const s = schatz(), bester = belohnung(s.stats.bester);
  const zeile = (name, wert) => html`<div><dt>${name}</dt><dd>${wert}</dd></div>`;
  return html`<section class="card bx-gruppe"><h2>Statistik</h2><dl class="bx-stats">
    ${zeile("Funde aus Boxen", glitzerText(s.stats.boxen || 0))}
    ${zeile("Bester Fund", bester ? html`${bester.emoji} ${bester.name}` : "–")}
    ${zeile("Legendär / Mythisch / Unikat", `${s.stats.legendaer || 0} / ${s.stats.mythisch || 0} / ${s.stats.unikat || 0}`)}
    ${schatzNeu() ? html`${zeile("Schillernd gefunden", glitzerText(s.stats.schillernd || 0))}${zeile("Bausteine beigesteuert", glitzerText(s.stats.bausteine || 0))}${zeile("Teekessel: Versuche / Rezepte", `${glitzerText(s.stats.aufguesse || 0)} / ${glitzerText(s.stats.gebraut || 0)}`)}${zeile("Schmerzensgeld", `${glitzerText(s.stats.schmerzensgeld || 0)} ✦`)}${zeile("Verschenkt / bekommen", `${glitzerText(s.stats.verschenkt || 0)} / ${glitzerText(s.stats.bekommen || 0)}`)}${zeile("Pokale erobert", glitzerText(s.stats.pokale || 0))}${zeile("Doppelte eingetauscht", glitzerText(s.stats.getauscht || 0))}` : ""}
    ${zeile("Glitzer verdient", `${glitzerText(s.stats.verdient || 0)} ✦`)}
    ${zeile("Glitzer ausgegeben", `${glitzerText(s.stats.ausgegeben || 0)} ✦`)}
  </dl></section>`;
}

// ---------- Eine Liste (Album, Art oder Grad) ----------
const BX_GRUPPE_MAX = 60; // Mehr zeigt eine Gruppe erst auf Knopfdruck, sonst wird „Sticker“ endlos lang und zäh
bx.ganz = new Set(); // Gruppen, die ganz offen sind
function bxListe({ zurueck, bild, titel, text, klasse = "", teile, gruppen, zusatz, oben = "" }) {
  const hat = teile.filter((b) => schatzBesitzt(b.id)).length;
  const zeigt = (b) => bx.filter === "alle" || (bx.filter === "hat") === schatzBesitzt(b.id);
  const sichtbar = gruppen.map((g, i) => {
    let liste = g.teile.filter(zeigt);
    const lang = liste.length > BX_GRUPPE_MAX * 1.25, key = `${location.hash} ${i}`;
    if (lang) liste = [...liste.filter((b) => schatzBesitzt(b.id)), ...liste.filter((b) => !schatzBesitzt(b.id))]; // Vorhandenes zuerst
    return { ...g, teile: liste, key, max: lang && !bx.ganz.has(key) ? BX_GRUPPE_MAX : liste.length };
  }).filter((g) => g.teile.length);
  bx.liste = sichtbar.flatMap((g) => g.teile.map((b) => b.id));
  const knopf = (wert, label) => html`<button type="button" class="seg-tab ${bx.filter === wert ? "active" : ""}" aria-pressed="${bx.filter === wert}" data-action="bx-filter" data-wert="${wert}">${label}</button>`;
  return html`
    <section class="card bx-listenkopf ${klasse}">
      <a class="bx-zurueck" href="${zurueck.href}">← ${zurueck.label}</a>
      <div class="bx-listenkopf-zeile"><span class="bx-ordner-bild" aria-hidden="true">${bild}</span><div><h2>${titel}</h2><p class="muted">${text}</p></div><strong>${hat}/${teile.length}</strong></div>
      ${bxBalken(teile.length ? (hat / teile.length) * 100 : 0)}${oben}
      <div class="seg-tabs bx-filter" role="group" aria-label="Anzeigen">${knopf("alle", "Alle")}${knopf("hat", `Hab ich (${hat})`)}${knopf("fehlt", `Fehlt (${teile.length - hat})`)}</div>
    </section>
    ${sichtbar.length ? sichtbar.map((g) => html`<section class="card bx-gruppe ${g.klasse || ""}">
      <div class="card-head"><h3>${g.titel}</h3><span class="small muted">${g.teile.filter((b) => schatzBesitzt(b.id)).length}/${g.teile.length}</span></div>
      <div class="bx-teile">${g.teile.slice(0, g.max).map((b) => bxKachel(b, zusatz))}</div>
      ${g.max < g.teile.length ? html`<button type="button" class="btn bx-mehr" data-action="bx-mehr" data-gruppe="${g.key}">Alle ${glitzerText(g.teile.length)} zeigen</button>` : ""}</section>`)
      : html`<section class="card bx-gruppe"><p class="muted">${bx.filter === "hat" ? "Davon hast du noch nichts – Zeit für eine Box!" : "Hier fehlt dir nichts mehr. Wow! 🏆"}</p></section>`}`;
}
const bxGruppenGrad = (teile) => SELTENHEITEN.map((g) => ({ klasse: `s-${g.id}`, titel: html`<span class="bx-gradname">${g.zeichen ? `${g.zeichen} ` : ""}${g.name}</span>`, teile: teile.filter((b) => b.s === g.id) }));
function bxListeAlbum(id) {
  const a = ALBUM_NACH_ID.get(id), st = bxAlbumStand(id);
  const teile = bxSammelbar().filter((b) => b.thema === id);
  const zaehlt = teile.some(imAlbum);
  return bxListe({ zurueck: { href: "#/boxen/sammlung", label: "Alle Alben" }, bild: a.emoji, titel: a.name, text: a.text, teile, gruppen: bxGruppenGrad(teile), zusatz: "art",
    oben: zaehlt && schatzNeu() ? html`<ol class="bx-stufen">${ALBUM_STUFEN.map((x, i) => html`<li class="${st.geholt > i ? "geholt" : st.stufe > i ? "offen" : ""}"><b>${x.prozent} %</b><span>${st.geholt > i ? "abgeholt ✓" : `+${glitzerText(x.glitzer)} ✦${x.gutschein ? " + Kosmos-Truhe" : ""}`}</span></li>`)}</ol>${st.offen ? bxAlbumKnopf(id, st) : ""}` : "" });
}
function bxListeArt(typ) {
  const t = SCHATZ_TYPEN[typ], teile = BELOHNUNGEN.filter((b) => b.typ === typ), an = belohnung(schatzAusgeruestet(typ));
  return bxListe({ zurueck: { href: "#/boxen/sammlung/arten", label: "Alle Arten" }, bild: t.zeichen, titel: t.name, text: t.wirkung, teile, gruppen: bxGruppenGrad(teile), zusatz: "album",
    oben: t.ausruestbar ? html`<p class="bx-angelegt">Angelegt: <b>${an ? an.name : "Standard"}</b>${an ? html` <button type="button" class="btn small" data-action="bx-ablegen" data-typ="${typ}">Ablegen</button>` : ""}</p>` : "" });
}
function bxListeGrad(id) {
  const schiller = id === "schillernd", g = schiller ? SCHILLERND : seltenheit(id);
  const teile = bxSammelbar().filter((b) => (schiller ? schatzSchillert(b.id) : b.s === id));
  // Eine eigene Gruppe lohnt sich erst ab acht Stücken einer Art
  const jeArt = Object.entries(SCHATZ_TYPEN).map(([typ, t]) => ({ titel: html`${t.zeichen} ${t.name}`, klasse: `s-${id}`, teile: teile.filter((b) => b.typ === typ) }));
  const gross = jeArt.filter((x) => x.teile.length >= 8), klein = jeArt.filter((x) => x.teile.length < 8).flatMap((x) => x.teile);
  return bxListe({ zurueck: { href: "#/boxen/sammlung/grade", label: "Alle Grade" }, bild: g.zeichen || "★", titel: g.name, klasse: `s-${id}`, text: g.kurz || `Stufe ${g.rang} von 6 auf der Leiter. Doppelte bringen ${glitzerText(g.rueck)} ✦ zurück.`, teile, zusatz: "art",
    gruppen: [...gross, { titel: gross.length ? "Alles andere" : "Alle Stücke", klasse: `s-${id}`, teile: klein }] });
}

// ---------- Karte eines Stücks ----------
const SCHILLER_WIRKUNG = {
  design: "Die Seitenleiste und die Knöpfe schimmern.", muster: "Das Muster zieht langsam über den Hintergrund.", himmel: "Alles am Himmel leuchtet und wechselt die Farbe.",
  zeiger: "Hinter der Maus funkelt eine Regenbogenspur.", effekt: "Mehr Funken, dazu alle Farben des Regenbogens.", fell: "Mochi schimmert in wechselnden Farben.", hut: "Mochi schimmert in wechselnden Farben.",
  hals: "Mochi schimmert in wechselnden Farben.", begleiter: "Glitzert neben Mochi in wechselnden Farben.", spruch: "Mochis Sprechblase schimmert.", klick: "Klingt mit einem leisen Echo, eine Oktave höher.",
  melodie: "Bekommt eine zweite Stimme.", titel: "Glänzt oben auf der Seite.", freund: "Zieht eine Glitzerspur hinter sich her.", sticker: "Glänzt im Album.",
};
// Wo steckt das Stück am ehesten? (Anteil des Grads je Box – ohne die Kisten mit eigenen Regeln, dazu der passende Tag für die Kiste des Tages)
function bxQuellen(b) {
  const l = BOXEN.filter((x) => x.chancen[b.s] && !["kapsel", "thema", "tag", "neu", "tausch"].includes(x.regel)).sort((x, y) => y.chancen[b.s] / y.preis - x.chancen[b.s] / x.preis);
  const quelle = (name, zusatz) => html`<span class="bx-quelle">${name} <small>${zusatz}</small></span>`;
  const tag = boxNachId("tag"), i = tag.typen.findIndex((t) => t.includes(b.typ));
  return html`${l.slice(0, 3).map((x) => quelle(x.name, `${bxZahl(x.chancen[b.s])} % ${seltenheit(b.s).name}`))}${tag.chancen[b.s] && i >= 0 && bxNeu() ? quelle(tag.name, WANDEL.wochentag.namen[i]) : ""}`;
}
// Alle Gestalten eines wandelbaren Stücks nebeneinander
function bxGestalten(b) {
  const namen = WANDEL[b.wandel].namen;
  return html`<div class="bx-gestalten">${b.formen.map((f, i) => {
    const g = wandelGestalt(b, i);
    return html`<span class="${i === b.form ? "jetzt" : ""}"><span class="bx-teil-bild">${bxBild(g, { fertig: true })}</span><small>${f.name ? g.name : namen ? namen[i] : i === b.form ? "jetzt" : ""}</small></span>`;
  })}</div>`;
}
function bxDetailInhalt(b) {
  const s = schatz(), da = schatzBesitzt(b.id), st = seltenheit(b.s), t = bxArt(b), a = ALBUM_NACH_ID.get(b.thema);
  const an = t.ausruestbar && schatzAusgeruestet(b.typ) === b.id, schillert = da && schatzSchillert(b.id);
  const topf = s.kanzlei[b.id], scherben = s.scherben[b.id] || 0, uni = s.unikate[b.id], pokal = s.pokale[b.id], warten = s.geschenke[b.id] || 0;
  const geschafft = b.s === "orden" && !da && (s.zaehler[b.aufgabe] || 0) >= b.teile;
  const bei = (x) => (x.ich ? "dir" : x.user ? personName(x.user, "jemandem aus der Kanzlei") : "jemandem aus der Kanzlei");
  const zeilen = [];
  const zeile = (name, wert) => zeilen.push(html`<div><dt>${name}</dt><dd>${wert}</dd></div>`);
  if (b.s === "fluechtig") {
    const da2 = istUnterwegs(b.zeit), w = zeitWechsel(b.zeit);
    zeile("Unterwegs", html`${zeitText(b.zeit)}<br><span class="${da2 ? "bx-plus-text" : "muted"}">${da2 ? `Gerade jetzt!${w ? ` Noch ${bxPunkt(dauerText(w))}` : ""}` : w ? `Wieder da in ${bxPunkt(dauerText(w))}` : ""}</span>`);
  }
  if (b.s === "relikt" && !da) zeile("Scherben", html`<b>${scherben} von ${b.teile}</b>${bxBalken((scherben / b.teile) * 100, "s-relikt")}`);
  if (b.s === "lebendig" && da) {
    const w = wachstumVon(b.id), stufe = wachstumStufe(w), naechste = WACHSTUM_STUFEN[stufe + 1];
    zeile("Wachstum", html`<b>${WACHSTUM_STUFEN[stufe].name}</b>, ${w} von 100${bxBalken(w, "s-lebendig")}<span class="small muted">${naechste ? `Noch ${naechste.ab - w} bis „${naechste.name}“ – jede Box zählt 1, als Begleiter 3.` : "Ausgewachsen. Prächtig!"}</span>`);
  }
  if (b.s === "gebraut") {
    const r = s.rezepte[b.id];
    zeile(da && r ? "Rezept" : "Nigels Tipp", da && r ? r.map((id) => { const z = belohnung(id); return z ? `${z.emoji} ${z.name}` : "?"; }).join(" + ") : html`„${b.tipp}“ <a href="#/boxen/teekessel">Zum Teekessel</a>`);
  }
  if (b.s === "kanzlei" && topf) zeile(topf.fertig ? "Vollendet" : "Bausteine", html`${topf.fertig ? fmt.datum(topf.fertig) : html`<b>${topf.stand} von ${topf.ziel}</b>${bxBalken((topf.stand / topf.ziel) * 100, "s-kanzlei")}`}${topf.ich ? html`<span class="small muted">Davon von dir: ${topf.ich}</span>` : ""}`);
  if (b.s === "unikat") zeile("Gehört", uni ? html`${uni.ich ? "dir" : uni.user ? personName(uni.user, "jemandem aus der Kanzlei") : "schon jemandem"} <span class="small muted">seit ${fmt.datum(uni.seit)}</span>` : "noch niemandem");
  if (b.s === "wandelbar") zeile("Verwandlung", da ? html`${WANDEL[b.wandel].text}:${bxGestalten(b)}` : `${WANDEL[b.wandel].text} – ${b.formen.length} Gestalten`);
  if (b.s === "wander") {
    zeile("Steht bei", pokal ? html`${bei(pokal)} <span class="small muted">seit ${fmt.datum(pokal.seit)}${pokal.wechsel ? `, schon ${pokal.wechsel}-mal umgezogen` : ""}</span>` : "noch niemandem");
    zeile("Preisgeld", "40 ✦ am Tag, solange er bei dir steht (höchstens 5 Pokale)");
  }
  if (warten) zeile("Zum Verschenken", bxAnzahl(warten, "Stück wartet", "Stücke warten"));
  if (b.s === "geschenk" && !da) zeile("Für dein Album", "Nur, wenn es dir jemand schenkt. Nach jedem dritten Geschenk von dir revanchiert sich Nigel.");
  if (b.s === "orden") {
    const stand = Math.min(b.teile, s.zaehler[b.aufgabe] || 0);
    zeile("Aufgabe", html`${aufgabeText(b)}${da ? " ✓" : html`${bxBalken((stand / b.teile) * 100, "s-orden")}<span class="small muted">${glitzerText(stand)} von ${glitzerText(b.teile)}</span>`}`);
  }
  if (b.s === "verflucht") zeile("Schmerzensgeld", "30 ✦ am Tag, wenn du es seit mindestens gestern trägst (höchstens 5 Teile)");
  if (da && b.typ === "spruch") zeile("So klingt das", html`${b.sprueche.slice(0, 3).map((x) => html`„${x}“<br>`)}`);
  if (da && b.typ === "effekt") zeile("Funken", b.zeichen.join(" "));
  if (t.wirkung) zeile(t.einzeln, t.wirkung);
  if (schillert) zeile("✨ Schillernd", SCHILLER_WIRKUNG[b.typ] || SCHILLERND.kurz);
  else if (da && bxKannSchillern(b) && schatzNeu()) zeile("✨ Schillernd", html`<span class="muted">noch nicht – das kann auch ein doppelter Fund bringen.</span>`);
  if (!da && !["gebraut", "orden", "geschenk"].includes(b.s) && !(b.s === "unikat" && uni)) zeile("Steckt am ehesten in", bxQuellen(b));
  if (da && s.besitz[b.id] > 1) zeile("Gefunden", `${s.besitz[b.id]}×`);
  const halb = scherben ? bxFuellBild(b, scherben, b.teile) : topf && !topf.fertig ? bxFuellBild(b, topf.stand, topf.ziel) : null;
  const pos = bx.liste.indexOf(b.id);
  const pfeil = (n, zeichen, label) => html`<button type="button" class="btn icon-only bx-blaettern" data-action="bx-teil" data-id="${bx.liste[pos + n] || ""}" ${pos < 0 || !bx.liste[pos + n] ? "disabled" : ""} aria-label="${label}">${zeichen}</button>`;
  const zeigen = da || b.s === "unikat" || b.s === "wander" || warten; // das Bild kennt man schon
  return html`<div class="bx-detail s-${b.s} ${zeigen ? "hat" : halb ? "halb" : "fehlt"} ${schillert ? "schillert" : ""}" data-stueck="${b.id}">
    <div class="bx-detail-bild">${halb || bxBild(b)}</div>
    <p class="bx-detail-marken"><span class="bx-fund-selten">${st.zeichen ? `${st.zeichen} ` : ""}${st.name}</span>${schillert ? html`<span class="bx-fund-schiller">✨ Schillernd</span>` : ""}${a ? html`<a href="#/boxen/sammlung/album-${a.id}" data-action="bx-zum-album" data-id="${a.id}">${a.emoji} ${a.name}</a>` : ""}</p>
    ${zeigen || halb ? html`<p class="bx-detail-text">${b.text}</p>` : html`<p class="bx-detail-text muted">${b.s === "orden" ? "Noch nicht verliehen." : "Noch nicht gefunden."}</p>`}
    <dl class="bx-detail-liste">${zeilen}</dl>
    <div class="dialog-actions">${pfeil(-1, "‹", "Vorheriges Stück")}${pfeil(1, "›", "Nächstes Stück")}<span class="spacer"></span>
      ${da && (b.typ === "klick" || b.typ === "melodie") ? html`<button type="button" class="btn" data-action="bx-anhoeren" data-id="${b.id}">▶ Anhören</button>` : ""}
      ${da && b.typ === "freund" ? html`<button type="button" class="btn primary" data-action="bx-rufen" data-id="${b.id}">Herbeirufen</button>` : ""}
      ${warten ? html`<button type="button" class="btn primary" data-action="bx-verschenken" data-id="${b.id}">Verschenken …</button>` : ""}
      ${geschafft ? html`<button type="button" class="btn primary" data-action="bx-orden" data-id="${b.id}">Anstecken lassen 🎖️</button>` : ""}
      ${da && t.ausruestbar ? html`<button type="button" class="btn ${an ? "" : "primary"}" data-action="bx-ausruesten" data-id="${b.id}">${an ? "Ablegen" : "Anlegen"}</button>` : ""}
    </div></div>`;
}
function bxDetailTitel(b) { return bxBekannt(b) ? b.name : "???"; }
function bxDetail(id) {
  const b = belohnung(id);
  if (b) openDialog({ title: bxDetailTitel(b), body: bxDetailInhalt(b) });
}
// Nach dem Anlegen: offene Karte auffrischen
function bxDetailNeu(id) {
  const offen = document.querySelector("dialog[open] .bx-detail");
  if (offen && offen.dataset.stueck === id) bxDetail(id);
}
document.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  const offen = document.querySelector("dialog[open] .bx-detail");
  if (!offen) return;
  const ziel = bx.liste[bx.liste.indexOf(offen.dataset.stueck) + (e.key === "ArrowLeft" ? -1 : 1)];
  if (ziel) { e.preventDefault(); bxDetail(ziel); }
});

// ---------- Reiter „Teekessel“ ----------
const NIGEL_TEE = {
  leer: ["Zwei Zutaten, wenn ich bitten darf. Den Rest erledigt das heiße Wasser.", "Der Kessel ist vorgewärmt. Was darf es sein?", "Ich serviere alles. Ob man es trinken sollte, ist eine andere Frage."],
  kalt: ["Kalt. Eiskalt. Ich habe Heizungswasser mit mehr Charakter getrunken.", "Bemerkenswert. Keine der beiden Zutaten hat irgendetwas beigetragen.", "Ich schütte das diskret in die Topfpflanze.", "Das ist kein Tee, das ist ein Missverständnis."],
  lau: ["Lauwarm. Eine der beiden Zutaten hat Potenzial. Welche, sage ich nicht.", "Hm. Da ist etwas … die eine Hälfte schmeckt nach Anfang.", "Zur Hälfte exzellent. Zur Hälfte leider auch nicht."],
  warm: ["Warm! Beide Zutaten gehören in ein Rezept – nur nicht in dasselbe.", "Exquisite Zutaten, falscher Tanzpartner.", "Wir sind sehr nah dran. Bitte umsortieren."],
  neu: ["Formidabel! Das kommt ins Rezeptbuch.", "Ich nehme alles zurück. Das ist großartig.", "Fünf Sterne. Ich würde klatschen, trüge ich nicht das Tablett."],
  bekannt: ["Das kennen wir bereits. Aufs Haus.", "Ein Klassiker. Kostet nichts, schmeckt trotzdem."],
};
// Notizen des Kessels liegen nur im Browser: was sicher kalt ist, was sicher in ein Rezept gehört, welche Paare schon probiert sind
const bxRezepteZahl = () => BELOHNUNGEN.filter((b) => b.s === "gebraut").length;
function bxNotizen(neu) {
  const schluessel = `wiwang-kawaii-kessel:${schatzIch()}`;
  if (neu) { bxMerken(schluessel, JSON.stringify(neu)); return neu; }
  let n = null;
  try { n = JSON.parse(bxMerken(schluessel) || "null"); } catch {}
  return n && n.v === bxRezepteZahl() ? n : { v: bxRezepteZahl(), kalt: {}, heiss: {}, paare: {} };
}
const bxPaar = (a, b) => [a, b].sort().join("|");
function bxZutaten() {
  const wort = norm(bx.kessel.suche), n = bxNotizen();
  const liste = BELOHNUNGEN.filter((b) => b.typ === "sticker" && schatzBesitzt(b.id));
  const treffer = wort ? liste.filter((b) => norm(`${b.name} ${(ALBUM_NACH_ID.get(b.thema) || {}).name || ""}`).includes(wort)) : liste;
  if (!liste.length) return html`<p class="muted">Du hast noch keine Sticker. Öffne ein paar Boxen – selbst der gewöhnlichste Sticker kann die geheime Zutat sein.</p>`;
  if (!treffer.length) return html`<p class="muted">Diese Zutat steht nicht im Regal.</p>`;
  return html`<div class="bx-zutaten">${treffer.map((b) => html`<button type="button" class="bx-zutat ${[bx.kessel.a, bx.kessel.b].includes(b.id) ? "an" : ""} ${n.heiss[b.id] ? "heiss" : n.kalt[b.id] ? "kalt" : ""}" data-action="bx-zutat" data-id="${b.id}"
    title="${b.name}${n.heiss[b.id] ? " – gehört in ein Rezept!" : n.kalt[b.id] ? " – war bisher immer kalt" : ""}"><span>${bxEmoji(b)}</span><small>${b.name}</small></button>`)}</div>`;
}
function bxKesselTeil() {
  const k = bx.kessel, a = belohnung(k.a), b = belohnung(k.b), antwort = k.antwort;
  const stand = antwort ? antwort.stand : "";
  const fund = antwort && antwort.id ? belohnung(antwort.id) : null;
  const schon = a && b ? bxNotizen().paare[bxPaar(a.id, b.id)] : undefined;
  const platz = (z, was) => html`<button type="button" class="bx-kessel-platz ${z ? "voll" : ""}" data-action="bx-zutat-weg" data-platz="${was}" ${z ? "" : "disabled"} title="${z ? "Wieder herausnehmen" : "Unten eine Zutat aussuchen"}"><span>${z ? bxEmoji(z) : "+"}</span><small>${z ? z.name : "Zutat"}</small></button>`;
  return html`
    <div class="bx-kessel-buehne">${platz(a, "a")}${bxKessel({ kalt: "kalt", lau: "lau", warm: "warm", neu: "neu", bekannt: "neu" }[stand] || "")}${platz(b, "b")}</div>
    <p class="bx-nigel" aria-live="polite"><b>Nigel:</b> „${antwort ? antwort.spruch : schon !== undefined && a && b ? `Das hatten wir schon: ${["kalt", "lauwarm", "warm"][schon]}. Ich hebe mir das Wasser auf.` : k.spruch || (k.spruch = kwAus(NIGEL_TEE.leer))}“</p>
    ${fund ? html`<div class="bx-kessel-fund s-gebraut"><span class="bx-teil-bild">${bxBild(fund)}</span><span><b>${fund.name}</b><small>${bxArt(fund).einzeln}${antwort.stand === "neu" ? " · neu im Rezeptbuch!" : ""}</small></span><button type="button" class="btn small" data-action="bx-teil" data-id="${fund.id}">Ansehen</button></div>` : ""}
    <div class="bx-kessel-knopf"><button type="button" class="btn primary" data-action="bx-brauen" ${!a || !b || schon !== undefined || schatz().glitzer < 25 || bx.braut ? "disabled" : ""}>Aufbrühen · 25 ✦</button></div>`;
}
function bxTabKessel() {
  const rezepte = BELOHNUNGEN.filter((b) => b.s === "gebraut").sort((x, y) => schatzBesitzt(y.id) - schatzBesitzt(x.id));
  const hat = rezepte.filter((b) => schatzBesitzt(b.id)).length;
  bx.liste = rezepte.map((b) => b.id);
  return html`
    <section class="card bx-kessel-karte">
      <div class="card-head"><h2>Nigels Teekessel</h2><span class="small muted">Zwei Sticker rein, 25 ✦ für den Tee. Deine Sticker behältst du.</span></div>
      <div id="bx-kessel">${bxKesselTeil()}</div>
    </section>
    <section class="card bx-gruppe">
      <div class="card-head"><h3>Zutatenregal</h3><span class="small muted">🔥 gehört in ein Rezept · ❄️ war immer kalt</span></div>
      <input type="search" data-input="bx-zutat-suche" value="${bx.kessel.suche}" placeholder="Zutat suchen …" aria-label="Zutat suchen">
      <div id="bx-zutaten">${bxZutaten()}</div>
    </section>
    <section class="card bx-gruppe s-gebraut">
      <div class="card-head"><h3>Rezeptbuch</h3><strong>${hat}/${rezepte.length}</strong></div>
      ${bxBalken((hat / Math.max(1, rezepte.length)) * 100)}
      <ul class="bx-rezepte">${rezepte.map((b) => {
        const da = schatzBesitzt(b.id), r = schatz().rezepte[b.id];
        return html`<li class="${da ? "hat" : "fehlt"}"><button type="button" class="bx-rezept" data-action="bx-teil" data-id="${b.id}"><span class="bx-teil-bild">${bxBild(b)}</span>
          <span><b>${da ? b.name : "???"}</b><small>${da ? (r ? r.map((id) => (belohnung(id) || {}).name || "?").join(" + ") : bxArt(b).einzeln) : `„${b.tipp}“`}</small></span></button></li>`;
      })}</ul>
    </section>`;
}
function bxKesselZeichnen() {
  const teil = $("bx-kessel"), regal = $("bx-zutaten");
  if (teil) teil.innerHTML = String(bxKesselTeil());
  if (regal) regal.innerHTML = String(bxZutaten());
}
async function bxBrauen() {
  const k = bx.kessel;
  if (bx.braut || !k.a || !k.b) return;
  bx.braut = true;
  bxTon("aufguss");
  const kessel = document.querySelector("#bx-kessel .bx-kessel");
  if (kessel) kessel.classList.add("kocht");
  let d;
  try { [d] = await Promise.all([schatzRpc("kawaii_brauen", { p_a: k.a, p_b: k.b }), bxWarten(bxBewegung() ? 1100 : 0)]); }
  catch (e) { bx.braut = false; if (kessel) kessel.classList.remove("kocht"); toast(e.message, "error"); return; }
  bx.braut = false;
  const n = bxNotizen(), stand = d.id ? (d.neu ? "neu" : "bekannt") : ["kalt", "lau", "warm"][d.waerme];
  if (!d.id) {
    n.paare[bxPaar(k.a, k.b)] = d.waerme;
    const kalt = (id) => { n.kalt[id] = 1; }, heiss = (id) => { n.heiss[id] = 1; delete n.kalt[id]; };
    if (d.waerme === 0) { kalt(k.a); kalt(k.b); }
    if (d.waerme === 2) { heiss(k.a); heiss(k.b); }
    if (d.waerme === 1) { if (n.kalt[k.a]) heiss(k.b); else if (n.kalt[k.b]) heiss(k.a); }
  } else { delete n.heiss[k.a]; delete n.heiss[k.b]; }
  bxNotizen(n);
  k.antwort = { stand, id: d.id || "", spruch: kwAus(NIGEL_TEE[stand]) };
  if (d.neu) {
    bxTon("enthuell_gebraut");
    const f = BX_FEIER.gebraut();
    bxMochi(f[0], f[1]);
    bxSticker("teestunde");
    if (Object.keys(schatz().rezepte).length >= 10) bxSticker("teemeister");
    if (d.schillernd) { setTimeout(() => bxTon("schillern"), 700); bxSticker("funkel"); toast("Und es schillert auch noch! ✨"); }
    k.a = ""; k.b = "";
    return render();
  }
  bxTon(stand === "warm" ? "haken" : stand === "lau" ? "hm" : "oje");
  bxKesselZeichnen();
}

// ---------- Reiter „Orden“ ----------
// Je Aufgabe steht nur die nächste Stufe da, das Weiteste zuerst
function bxOrdenListe() {
  const z = schatz().zaehler, alle = BELOHNUNGEN.filter((b) => b.s === "orden").sort((a, b) => a.teile - b.teile);
  const stand = (b) => Math.min(b.teile, z[b.aufgabe] || 0), bereit = schatzOrdenOffen().sort((a, b) => a.teile - b.teile);
  const naechste = new Map();
  for (const b of alle) if (!schatzBesitzt(b.id) && !bereit.includes(b)) { const n = naechste.get(b.aufgabe); if (n) n.danach.push(b); else naechste.set(b.aufgabe, { b, stand: stand(b), danach: [] }); }
  return { alle, bereit, hat: alle.filter((b) => schatzBesitzt(b.id)), offen: [...naechste.values()].sort((x, y) => y.stand / y.b.teile - x.stand / x.b.teile || x.b.teile - y.b.teile) };
}
function bxTabOrden() {
  if (!schatzDbBereit) return html`<section class="card"><p class="muted">Nigel poliert noch die Orden …</p></section>`;
  const { alle, bereit, hat, offen } = bxOrdenListe();
  bx.liste = [...bereit, ...offen.map((x) => x.b), ...hat].map((b) => b.id);
  const karte = (b, unten) => html`<button type="button" class="bx-rezept" data-action="bx-teil" data-id="${b.id}"><span class="bx-teil-bild">${bxBild(b)}</span><span><b>${b.name}</b><small>${aufgabeText(b)}</small>${unten}</span></button>`;
  return html`
    <section class="card s-orden">
      <div class="card-head"><h2>🎖️ Orden</h2><strong>${hat.length}/${alle.length}</strong></div>
      ${bxBalken((hat.length / Math.max(1, alle.length)) * 100, "s-orden")}
      <p class="muted">Einen Orden kann man nicht finden, nur verdienen. Gezählt wird ganz nebenbei – ist eine Aufgabe geschafft, steckt Nigel ihn dir an.</p>
      ${bereit.length ? html`<div class="card-head"><h3>Geschafft!</h3>${bereit.length > 1 ? html`<button type="button" class="btn small primary" data-action="bx-orden">Alle ${bereit.length} anstecken lassen</button>` : ""}</div>
        <ul class="bx-rezepte bx-orden-bereit">${bereit.slice(0, 6).map((b) => html`<li class="fehlt">${karte(b, "")}<button type="button" class="btn small primary" data-action="bx-orden" data-id="${b.id}">Anstecken</button></li>`)}</ul>
        ${bereit.length > 6 ? html`<p class="small muted">… und ${bereit.length - 6} weitere. Am schnellsten geht es mit „Alle anstecken lassen“.</p>` : ""}` : ""}
    </section>
    <section class="card bx-gruppe s-orden">
      <div class="card-head"><h3>In Arbeit</h3><span class="small muted">je Aufgabe die nächste Stufe</span></div>
      ${offen.length ? html`<ul class="bx-rezepte">${offen.map(({ b, stand, danach }) => html`<li class="fehlt">${karte(b, html`${bxBalken((stand / b.teile) * 100, "s-orden")}<small><strong>${glitzerText(stand)} von ${glitzerText(b.teile)}</strong>${danach.length ? ` · danach ${aufzaehlen(danach.map((x) => glitzerText(x.teile)))}` : ""}</small>`)}</li>`)}</ul>`
        : html`<p><b>Alle Aufgaben geschafft!</b> Nigel hat Haltung angenommen. 🎖️</p>`}
    </section>
    ${hat.length ? html`<section class="card bx-gruppe"><div class="card-head"><h3>Schon verliehen</h3><span class="small muted">${hat.length} von ${alle.length}</span></div><div class="bx-teile">${hat.map((b) => bxKachel(b, "art"))}</div></section>` : ""}`;
}
async function bxOrdenHolen(id) {
  if (bx.laeuft) return;
  bx.laeuft = true;
  let d;
  try { d = await schatzRpc("kawaii_orden", id ? { p_id: id } : {}); }
  catch (e) { bx.laeuft = false; toast(e.message, "error"); return render(); }
  closeDialogs();
  // Bei sehr vielen auf einmal zeigt die Bühne nur die größten – der Rest liegt schon in der Sammlung
  const alle = d.ids.map((x) => ({ id: x, b: belohnung(x), neu: true, art: "orden" })).filter((e) => e.b).reverse(), zeigt = alle.slice(0, 10);
  const buehne = bxBuehne({ id: "orden", name: "Ordensverleihung" }, zeigt.length);
  try { await bxAufmachen(buehne); } catch (e) { console.error(e); }
  bx.laeuft = false;
  bxEnthuellen(buehne, zeigt);
  if (alle.length > zeigt.length) buehne.querySelector(".bx-ergebnis").insertAdjacentHTML("beforeend", `<p class="bx-und-mehr">… und ${alle.length - zeigt.length} weitere. Alle liegen auf deinem Ordenskissen.</p>`);
}

// ---------- Post und Geschenke ----------
async function bxPostOeffnen(nr) {
  const p = schatz().post.find((x) => String(x.nr) === String(nr));
  if (bx.laeuft || !p) return;
  bx.laeuft = true;
  let d;
  try { d = await schatzRpc("kawaii_post_oeffnen", { p_nr: p.nr }); }
  catch (e) { bx.laeuft = false; toast(e.message, "error"); return render(); }
  bxBuehneWeg();
  const buehne = bxBuehne({ id: "post", name: "Deine Post" }, 1, bxKiste(p.art === "trost" ? "pokal" : "paeckchen"));
  try { await bxAufmachen(buehne); } catch (e) { console.error(e); }
  bx.laeuft = false;
  bxEnthuellen(buehne, bxErgebnisse(d));
}
async function bxVerschenken(id, el = null) {
  const b = belohnung(id);
  if (!b || !schatz().geschenke[id]) return;
  let leute = [];
  try { const { data } = await db.rpc("kawaii_empfaenger", { p_id: id }); if (Array.isArray(data)) leute = data; } catch {}
  leute = leute.map((l) => ({ ...l, name: personName(l.user, "") })).filter((l) => l.name).sort((a, b2) => a.hat - b2.hat || a.name.localeCompare(b2.name, "de"));
  openForm({
    title: `„${b.name}“ verschenken`,
    intro: leute.length ? "Es landet als Päckchen in der Post. Wem es noch fehlt, steht oben." : "Nigel überreicht es jemandem aus der Kanzlei, dem es noch fehlt.",
    fields: [
      ...(leute.length ? [{ name: "an", label: "Für wen?", type: "select", emptyLabel: "Nigel soll aussuchen", options: leute.map((l) => ({ value: l.user, label: l.name + (l.hat ? " (hat es schon)" : "") })) }] : []),
      { name: "gruss", label: "Grußkarte", type: "select", required: true, options: GRUESSE.map((g, i) => ({ value: i, label: g })) },
    ],
    submitLabel: "Verschenken · +60 ✦",
    onSubmit: async (v) => {
      const d = await schatzRpc("kawaii_verschenken", { p_id: id, p_an: v.an || null, p_gruss: Number(v.gruss) || 0 });
      toast(d.niemand ? "Gerade ist niemand da, der es bekommen könnte. Die 60 ✦ gibt’s trotzdem!" : `„${b.name}“ ist unterwegs – ${d.an ? `an ${personName(d.an, "jemanden aus der Kanzlei")}` : "an jemanden aus der Kanzlei"}. +60 ✦ 🎁`);
      if (d.nigel) setTimeout(() => toast("Nigel revanchiert sich: In deiner Post wartet ein Päckchen! 🫖"), 900);
      bxTon("enthuell_geschenk");
      bxKonfetti(30, ["🎁", "🎀", "♥"]);
      bxMochi(kwAus(["Hach, ist das schön! ♡", "Da freut sich gleich jemand GANZ doll! 🎁", "Du bist ein Goldstück. Und 60 ✦ reicher!"]), 3400);
      bxSticker("wichtel");
      const knoepfe = [...document.querySelectorAll(`.bx-buehne [data-action="bx-verschenken"][data-id="${id}"]`)];
      if (!knoepfe.length) return render();
      const rest = schatz().geschenke[id] || 0;
      if (!rest) knoepfe.forEach((k) => { k.outerHTML = `<span class="bx-fund-status">Verschenkt ✓</span>`; });
      else if (el && knoepfe.includes(el) && knoepfe.length > rest) el.outerHTML = `<span class="bx-fund-status">Verschenkt ✓</span>`;
    },
  });
}
function bxPostTeil() {
  const post = schatz().post;
  if (!post.length) return "";
  const von = (p, sonst) => (p.nigel ? "Nigel" : personName(p.von, sonst));
  return html`<section class="card s-geschenk">
    <div class="card-head"><h2>📬 Post für dich</h2><span class="small muted">${bxAnzahl(post.length, "ungeöffnete Sendung", "ungeöffnete Sendungen")}</span></div>
    <ul class="bx-post">${post.map((p) => html`<li><span class="bx-post-bild" aria-hidden="true">${p.art === "trost" ? "🏆" : "🎁"}</span>
      <span>${p.art === "trost" ? html`<b>„${(belohnung(p.id) || {}).name || "Dein Pokal"}“ ist weitergezogen</b><small>Steht jetzt bei ${von(p, "jemand anderem")}. Im Umschlag: ein Trostpreis.</small>`
        : html`<b>Ein Geschenk von ${von(p, "jemandem aus der Kanzlei")}</b><small>„${GRUESSE[p.gruss] || GRUESSE[0]}“</small>`}<small>${fmt.relativ(p.am)}</small></span>
      <button type="button" class="btn small primary" data-action="bx-post" data-nr="${p.nr}">Öffnen</button></li>`)}</ul></section>`;
}
function bxGeschenkeTeil() {
  const s = schatz(), warten = Object.entries(s.geschenke).map(([id, n]) => ({ b: belohnung(id), n })).filter((x) => x.b);
  const bis = 3 - ((s.stats.verschenkt || 0) % 3);
  bx.liste.push(...warten.map((x) => x.b.id));
  return html`<section class="card bx-gruppe s-geschenk">
    <div class="card-head"><h2>🎁 Zum Verschenken</h2><a class="btn small" href="#/boxen">Zum Wichtelpäckchen</a></div>
    <p class="muted">Geschenke darfst du nicht behalten. Such aus, wer sich freuen soll – das gibt 60 ✦, und nach ${bis === 1 ? "dem nächsten Geschenk" : `${bis} weiteren Geschenken`} revanchiert sich Nigel.</p>
    ${warten.length ? html`<div class="bx-teile">${warten.map(({ b, n }) => html`<div class="bx-teil s-geschenk hat"><button type="button" class="bx-teil-knopf" data-action="bx-teil" data-id="${b.id}"><span class="bx-teil-bild">${bxBild(b)}</span><span class="bx-teil-name">${b.name}</span><span class="bx-teil-selten">${bxArt(b).einzeln}</span></button>
      ${n > 1 ? html`<span class="bx-teil-anzahl">×${n}</span>` : ""}<button type="button" class="bx-teil-anlegen" data-action="bx-verschenken" data-id="${b.id}">Verschenken</button></div>`)}</div>` : html`<p class="small">Gerade wartet nichts. Im Wichtelpäckchen stecken die meisten Geschenke.</p>`}
  </section>`;
}
// Wanderpokale: meine zuerst, dann die anderen vergebenen, dann die freien
function bxPokaleTeil() {
  const s = schatz(), rang = (b) => { const p = s.pokale[b.id]; return !p ? 2 : p.ich ? 0 : 1; };
  const alle = BELOHNUNGEN.filter((b) => b.s === "wander").sort((a, b) => rang(a) - rang(b)), preis = schatzPreisgeld();
  bx.liste.push(...alle.map((b) => b.id));
  return html`<section class="card bx-gruppe s-wander">
    <div class="card-head"><h2>🏆 Wanderpokale</h2><a class="btn small" href="#/boxen">Zum Pokalkoffer</a></div>
    <p class="muted">Jeden gibt es nur ein Mal, und wer ihn als Nächstes findet, nimmt ihn mit. ${preis.pokale ? html`Bei dir ${preis.pokale === 1 ? "steht" : "stehen"} gerade <b>${preis.pokale}</b> – das macht <b>${preis.betrag} ✦</b> Preisgeld am Tag.` : "Solange er bei dir steht, zahlt er 40 ✦ Preisgeld am Tag."}</p>
    <div class="bx-vitrine">${alle.map((b) => {
      const p = s.pokale[b.id];
      return html`<button type="button" class="bx-schaustueck ${p ? (p.ich ? "meins" : "weg") : "frei"}" data-action="bx-teil" data-id="${b.id}"><span class="bx-teil-bild">${bxBild(b)}</span><b>${b.name}</b><small>${p ? `seit ${fmt.datum(p.seit)}` : bxArt(b).einzeln}</small>
        <span class="bx-schild">${p ? (p.ich ? "Bei dir!" : `Bei ${personName(p.user, "jemandem")}`) : "Noch frei"}</span></button>`;
    })}</div></section>`;
}

// ---------- Reiter „Gemeinsam“ ----------
function bxTabGemeinsam() {
  const s = schatz();
  if (!schatzDbBereit) return html`<section class="card"><p class="muted">Der Kanzleischatz wird geladen …</p></section>`;
  const offen = bxProjekte(), aktiv = offen.slice(0, 3), spaeter = offen.slice(3);
  const fertig = Object.entries(s.kanzlei).filter(([, k]) => k.fertig).map(([id, k]) => ({ b: belohnung(id), ...k })).filter((p) => p.b).sort((a, b) => (a.fertig < b.fertig ? 1 : -1));
  const unikate = BELOHNUNGEN.filter((b) => b.s === "unikat");
  const meine = unikate.filter((b) => (s.unikate[b.id] || {}).ich).length;
  bx.liste = [];
  const post = bxPostTeil(), geschenke = bxGeschenkeTeil();
  bx.liste.push(...aktiv.map((p) => p.b.id), ...fertig.map((p) => p.b.id));
  const pokale = bxPokaleTeil();
  bx.liste.push(...unikate.map((b) => b.id));
  const helfer = (p) => (p.helfer || []).slice(0, 6).map((h) => html`<span class="bx-helfer">${personName(h.user, "Jemand")} <b>${h.anzahl}</b></span>`);
  return html`${post}${geschenke}
    <section class="card bx-gruppe s-kanzlei">
      <div class="card-head"><h2>🤝 Kanzleischatz</h2><a class="btn small" href="#/boxen">Zum Kanzleitresor</a></div>
      <p class="muted">Jeder Fund ist ein Baustein für den gemeinsamen Topf. Ist er voll, gehört das Stück der ganzen Kanzlei – auch allen, die später dazukommen.</p>
      ${aktiv.length ? html`<div class="bx-projekte">${aktiv.map((p) => html`<article class="bx-projekt">
        <button type="button" class="bx-projekt-bild" data-action="bx-teil" data-id="${p.b.id}" aria-label="${p.b.name} ansehen">${bxFuellBild(p.b, p.stand, p.ziel)}</button>
        <div><h3>${p.b.name}</h3><p class="small muted">${bxArt(p.b).einzeln} · ${p.b.text}</p>
          ${bxBalken((p.stand / p.ziel) * 100, "s-kanzlei")}<p class="small"><b>${p.stand} von ${p.ziel}</b> Bausteinen${p.ich ? `, ${p.ich} davon von dir` : ""}</p>
          ${(p.helfer || []).length ? html`<p class="bx-helferliste">${helfer(p)}</p>` : html`<p class="small muted">Noch hat niemand etwas beigesteuert.</p>`}</div></article>`)}</div>`
        : html`<p><b>Alles vollendet!</b> Die Kanzlei hat jeden Schatz zusammen gehoben. 🎉</p>`}
      ${spaeter.length ? html`<p class="small muted">Danach geht es weiter mit: ${spaeter.map((p) => p.b.name).join(", ")}.</p>` : ""}
      ${fertig.length ? html`<h3 class="section-title">Schon vollendet</h3><div class="bx-teile">${fertig.map((p) => bxKachel(p.b, "art"))}</div>` : ""}
    </section>
    ${pokale}
    <section class="card bx-gruppe s-unikat">
      <div class="card-head"><h2>💎 Unikat-Vitrine</h2><span class="small muted">${unikate.filter((b) => !s.unikate[b.id]).length} von ${unikate.length} noch zu haben · du hast ${meine} von höchstens 3</span></div>
      <p class="muted">Jedes dieser Stücke gibt es genau ein Mal. Wer es findet, dessen Name steht auf dem Schild. Scheidet jemand aus der Kanzlei aus, kommt es zurück in die Boxen.</p>
      <div class="bx-vitrine">${unikate.map((b) => {
        const u = s.unikate[b.id];
        return html`<button type="button" class="bx-schaustueck ${u ? (u.ich ? "meins" : "weg") : "frei"}" data-action="bx-teil" data-id="${b.id}"><span class="bx-teil-bild">${bxBild(b)}</span><b>${b.name}</b><small>${bxArt(b).einzeln}</small>
          <span class="bx-schild">${u ? (u.ich ? "Deins!" : u.user ? personName(u.user, "Vergeben") : "Vergeben") : "Noch zu haben"}</span></button>`;
      })}</div>
    </section>`;
}

// ---------- Reiter „Grade“ ----------
function bxFluechtigeListe() {
  const alle = BELOHNUNGEN.filter((b) => b.s === "fluechtig").map((b) => ({ b, da: istUnterwegs(b.zeit), min: zeitWechsel(b.zeit) }));
  const nachZeit = (a, b) => (a.min ?? 1e9) - (b.min ?? 1e9);
  const fehltZuerst = (a, b) => schatzBesitzt(a.b.id) - schatzBesitzt(b.b.id) || nachZeit(a, b);
  return { da: alle.filter((x) => x.da).sort(fehltZuerst), bald: alle.filter((x) => !x.da && x.min != null).sort(nachZeit).slice(0, 8) };
}
function bxGradStand(id) {
  const s = schatz(), teile = BELOHNUNGEN.filter((b) => b.s === id);
  const mini = (b, unten, bild = null) => html`<button type="button" class="bx-mini ${schatzBesitzt(b.id) || bild ? "hat" : "fehlt"}" data-action="bx-teil" data-id="${b.id}"><span class="bx-teil-bild">${bild || bxKleinBild(b)}</span><span><b>${bxDetailTitel(b)}</b><small>${unten}</small></span></button>`;
  if (id === "fluechtig") {
    const { da, bald } = bxFluechtigeListe();
    const mehr = da.length > 12 ? html`<p class="small muted">und <a href="#/boxen/sammlung/grad-fluechtig">${da.length - 12} weitere</a></p>` : "";
    return html`<h4>Gerade unterwegs (${da.length})</h4><div class="bx-minis">${da.slice(0, 12).map((x) => mini(x.b, x.min ? `noch ${dauerText(x.min)}` : "jetzt"))}</div>${mehr}
      <h4>Kommen als Nächstes</h4><div class="bx-minis">${bald.map((x) => mini(x.b, `in ${dauerText(x.min)} · ${zeitText(x.b.zeit)}`))}</div>`;
  }
  if (id === "relikt") {
    const l = teile.filter((b) => s.scherben[b.id]).sort((a, b) => s.scherben[b.id] / b.teile - s.scherben[a.id] / a.teile);
    return l.length ? html`<h4>Angefangen${l.length > 12 ? ` (12 von ${l.length})` : ""}</h4><div class="bx-minis">${l.slice(0, 12).map((b) => mini(b, html`${s.scherben[b.id]} von ${b.teile} Scherben${bxBalken((s.scherben[b.id] / b.teile) * 100)}`, bxFuellBild(b, s.scherben[b.id], b.teile)))}</div>` : html`<p class="small muted">Du hast noch keine Scherben. Die Asservatenkiste ist voll davon.</p>`;
  }
  if (id === "verflucht") {
    const g = schatzSchmerzensgeld();
    return html`<p class="small">${g.getragen ? html`Du trägst gerade <b>${bxAnzahl(g.getragen, "verfluchtes Teil", "verfluchte Teile")}</b>. Der nächste Tagesbonus bringt <b>${schatzTagesbonusOffen() ? g.betrag : Math.min(5, g.getragen) * 30} ✦</b> Schmerzensgeld.` : html`<span class="muted">Du trägst gerade nichts Verfluchtes. Sieht gut aus, bringt aber kein Schmerzensgeld.</span>`}</p>`;
  }
  if (id === "lebendig") {
    // Wer noch wächst, steht vorn
    const l = teile.filter((b) => schatzBesitzt(b.id)).sort((a, b) => (wachstumVon(b.id) % 100) - (wachstumVon(a.id) % 100));
    const gross = l.filter((b) => wachstumVon(b.id) >= 100).length;
    return l.length ? html`<h4>Dein Tierheim (${l.length}${gross ? `, ${gross} davon prächtig` : ""})</h4><div class="bx-minis">${l.slice(0, 12).map((b) => mini(b, wachstumVon(b.id) >= 100 ? "Prächtig!" : html`${WACHSTUM_STUFEN[wachstumStufe(wachstumVon(b.id))].name}, ${wachstumVon(b.id)} von 100${bxBalken(wachstumVon(b.id))}`, bxBild(b)))}</div>` : html`<p class="small muted">Noch kein Ei im Nest. Im Nestkörbchen ist die Chance am größten.</p>`;
  }
  if (id === "wandelbar") {
    const l = teile.filter((b) => schatzBesitzt(b.id));
    return l.length ? html`<h4>Sieht gerade so aus${l.length > 12 ? ` (12 von ${l.length})` : ""}</h4><div class="bx-minis">${l.slice(0, 12).map((b) => mini(b, WANDEL[b.wandel].namen ? WANDEL[b.wandel].namen[b.form] : `Gestalt ${b.form + 1} von ${b.formen.length}`, bxBild(b)))}</div>` : html`<p class="small muted">Noch nichts Wandelbares gefunden. Im Verwandlungskoffer ist die Chance am größten.</p>`;
  }
  if (id === "wander") {
    const da = teile.filter((b) => s.pokale[b.id]), meine = da.filter((b) => s.pokale[b.id].ich);
    return html`${meine.length ? html`<h4>Bei dir</h4><div class="bx-minis">${meine.slice(0, 12).map((b) => mini(b, `seit ${fmt.datum(s.pokale[b.id].seit)}`, bxBild(b)))}</div>` : html`<p class="small muted">Bei dir steht gerade keiner.</p>`}
      <p class="small"><b>${da.length - meine.length}</b> zum Erobern, <b>${teile.length - da.length}</b> noch frei. <a href="#/boxen/gemeinsam">Zu den Pokalen</a></p>`;
  }
  if (id === "geschenk") {
    const n = s.stats.verschenkt || 0;
    return html`<p class="small">Du hast <b>${bxAnzahl(n, "Geschenk", "Geschenke")}</b> gemacht und <b>${glitzerText(s.stats.bekommen || 0)}</b> bekommen. Bis Nigel sich revanchiert, fehlen noch <b>${3 - (n % 3)}</b>. <a href="#/boxen/gemeinsam">Zu den Geschenken</a></p>`;
  }
  if (id === "orden") {
    const { bereit, offen, hat } = bxOrdenListe();
    return html`<p class="small"><b>${hat.length} von ${teile.length}</b> verliehen${bereit.length ? html`, <b>${bereit.length}</b> zum Abholen` : ""}. <a href="#/boxen/orden">Zu den Aufgaben</a></p>
      ${offen.length ? html`<h4>Fast geschafft</h4><div class="bx-minis">${offen.slice(0, 4).map(({ b, stand }) => html`<button type="button" class="bx-mini fehlt" data-action="bx-teil" data-id="${b.id}"><span class="bx-teil-bild">${bxKleinBild(b)}</span><span><b>${aufgabeText(b)}</b><small>${glitzerText(stand)} von ${glitzerText(b.teile)}</small>${bxBalken((stand / b.teile) * 100, "s-orden")}</span></button>`)}</div>` : ""}`;
  }
  if (id === "gebraut") return html`<p class="small"><b>${teile.filter((b) => schatzBesitzt(b.id)).length} von ${teile.length}</b> Rezepten gefunden. <a href="#/boxen/teekessel">Zum Teekessel</a></p>`;
  if (id === "kanzlei") return html`<p class="small">${bxProjekte().slice(0, 3).map((p) => html`${p.b.emoji} ${p.b.name}: <b>${p.stand}/${p.ziel}</b><br>`)}<a href="#/boxen/gemeinsam">Zum Kanzleischatz</a></p>`;
  if (id === "unikat") return html`<p class="small">Du hast <b>${teile.filter((b) => (s.unikate[b.id] || {}).ich).length} von höchstens 3</b>. Noch zu haben: <b>${teile.filter((b) => !s.unikate[b.id]).length} von ${teile.length}</b>. <a href="#/boxen/gemeinsam">Zur Vitrine</a></p>`;
  return "";
}
function bxTabGrade() {
  const leiter = SELTENHEITEN.filter((g) => !g.sonder), sonder = SELTENHEITEN.filter((g) => g.sonder);
  const beste = (id) => BOXEN.filter((b) => b.chancen[id]).sort((a, b) => b.chancen[id] - a.chancen[id])[0];
  return html`
    <section class="card">
      <h2>Zwei Fragen, zwei Antworten</h2>
      <p><b>Wie selten?</b> Das sagt die Leiter von Gewöhnlich bis Mythisch. <b>Wie bekommt man es?</b> Das sagen die Sondergrade – jeder hat seine eigene Regel.</p>
      <ol class="bx-leiter">${leiter.map((g) => html`<li class="s-${g.id}"><b>${g.name}</b><small>doppelt +${glitzerText(g.rueck)} ✦</small></li>`)}</ol>
    </section>
    <div class="bx-grade">${sonder.map((g) => {
      const box = beste(g.id);
      return html`<section class="card bx-grad s-${g.id}">
        <div class="bx-grad-kopf"><span aria-hidden="true">${g.zeichen}</span><div><h3>${g.name}</h3><small>Es zählt: <b>${g.kern}</b></small></div></div>
        <p>${g.regel}</p>
        ${bxGradStand(g.id)}
        <p class="bx-grad-fuss small">${box ? html`Beste Chance: <b>${box.name}</b> (${bxZahl(box.chancen[g.id])} %)` : "In keiner Box zu finden"} · <a href="#/boxen/sammlung/grad-${g.id}">Alle ansehen</a></p>
      </section>`;
    })}
      <section class="card bx-grad s-schillernd">
        <div class="bx-grad-kopf"><span aria-hidden="true">✨</span><div><h3>${SCHILLERND.name}</h3><small>Es zählt: <b>${SCHILLERND.kern}</b></small></div></div>
        <p>${SCHILLERND.regel}</p>
        <p class="small">Bei dir schillern <b>${bxAnzahl(Object.keys(schatz().schillernd).length, "Stück", "Stücke")}</b>. Kein eigener Grad, sondern ein Extra – darum zählt es bei jedem anderen dazu.</p>
        <p class="bx-grad-fuss small">Beste Chance: <b>Prismakugel</b> (33 %) · <a href="#/boxen/sammlung/grad-schillernd">Alle ansehen</a></p>
      </section></div>`;
}

// ---------- Aktionen ----------
Object.assign(ACTIONS, {
  "bx-teil": (d) => { if (d.id) bxDetail(d.id); },
  "bx-zum-album": (d) => { closeDialogs(); location.hash = `#/boxen/sammlung/album-${d.id}`; },
  "bx-filter": (d) => { bx.filter = d.wert; render(); },
  "bx-mehr": (d) => { bx.ganz.add(d.gruppe); render(); },
  "bx-anhoeren": (d) => { const b = belohnung(d.id); if (b) bxAbspielen(b); },
  "bx-rufen": (d) => { closeDialogs(); if (typeof kawaiiFreund !== "function" || !kawaiiFreund(d.id.replace(/^fr-/, ""), { rueckwaerts: false })) toast("Freunde laufen nur im Kawaii-Modus mit Animationen vorbei.", "error"); else bxTon("pop"); },
  "bx-album": async (d, el) => {
    if (el) el.disabled = true;
    let r;
    try { r = await schatzRpc("kawaii_album", { p_thema: d.id }); } catch (e) { toast(e.message, "error"); return render(); }
    const a = ALBUM_NACH_ID.get(d.id);
    bxTon(r.stufe === 4 ? "fanfare" : "kaching");
    bxKonfetti(r.stufe === 4 ? 140 : 50);
    bxKonfetti(16, [a.emoji, "✦"]);
    toast(`Album „${a.name}“: +${glitzerText(r.glitzer)} ✦${r.gutschein ? " und eine Kosmos-Truhe gratis!" : ""} 📔`);
    bxMochi(r.stufe === 4 ? "Das GANZE Album ist voll! Ich bin so stolz auf dich! 📔🏆" : "Das Album füllt sich! ♡", 3800);
    if (r.stufe === 4) bxSticker("albumvoll");
    render();
  },
  "bx-alben-alle": async (d, el) => {
    if (el) el.disabled = true;
    let summe = 0, truhen = 0, n = 0;
    try {
      for (const a of bxAlbenOffen()) { const r = await schatzRpc("kawaii_album", { p_thema: a.id }); summe += r.glitzer; n++; if (r.gutschein) { truhen++; bxSticker("albumvoll"); } }
    } catch (e) { toast(e.message, "error"); }
    if (n) {
      bxTon("fanfare"); bxKonfetti(90); bxKonfetti(20, ["📔", "✦"]);
      toast(`${bxAnzahl(n, "Album", "Alben")}: +${glitzerText(summe)} ✦${truhen ? ` und ${bxAnzahl(truhen, "Kosmos-Truhe", "Kosmos-Truhen")} gratis!` : ""} 📔`);
      bxMochi("So viele Alben, so viel Glitzer! ♡", 3400);
    }
    render();
  },
  "bx-zutat": (d) => {
    const k = bx.kessel;
    k.antwort = null; k.spruch = "";
    if (k.a === d.id) k.a = ""; else if (k.b === d.id) k.b = ""; else if (!k.a) k.a = d.id; else k.b = d.id;
    bxTon("stopp");
    bxKesselZeichnen();
  },
  "bx-zutat-weg": (d) => { bx.kessel[d.platz === "b" ? "b" : "a"] = ""; bx.kessel.antwort = null; bxKesselZeichnen(); },
  "bx-brauen": () => bxBrauen(),
  "bx-orden": (d) => bxOrdenHolen(d.id || ""),
  "bx-post": (d) => bxPostOeffnen(d.nr),
  "bx-verschenken": (d, el) => bxVerschenken(d.id, el),
});
INPUTS["bx-suche"] = (el) => {
  bx.suche = el.value;
  const ziel = $("bx-treffer"), sub = parseRoute().sub || "";
  if (ziel) ziel.innerHTML = String(bx.suche ? bxTreffer() : sub === "arten" ? bxUebersichtArten() : sub === "grade" ? bxUebersichtGrade() : bxUebersichtAlben());
};
INPUTS["bx-zutat-suche"] = (el) => { bx.kessel.suche = el.value; const z = $("bx-zutaten"); if (z) z.innerHTML = String(bxZutaten()); };
