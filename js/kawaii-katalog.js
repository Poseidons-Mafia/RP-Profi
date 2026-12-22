// =============================================================
//  Wiwang Law – Katalog der Glücksboxen ✦ (Grade, Boxen, Arten, Alben)
//  Logik: js/kawaii-schatz.js · Seite: js/boxen.js, js/boxen-sonder.js
//
//  Die Leiter Gewöhnlich → Mythisch sagt, WIE SELTEN etwas ist.
//  Die Sondergrade haben je eine eigene Regel und sagen, WIE man etwas
//  bekommt: Zeit, Geduld, Opfer, Wachstum, Wissen, Teamarbeit,
//  Einmaligkeit, Abwechslung, Ruhm, Großzügigkeit, Ehrgeiz, Überraschung.
//
//  Die Stücke stehen in js/kawaii-katalog-*.js, Zeichnungen und Klänge in
//  js/kawaii-garderobe.js, js/kawaii-tapeten.js und js/kawaii-klangkiste.js.
//  Der Server braucht denselben Katalog: Nach jeder Änderung
//    node tools/gluecksboxen/katalog-sql.mjs
//  ausführen (prüft alles und schreibt den Abschnitt KATALOG im SQL-Update).
// =============================================================

const SELTENHEITEN = [
  { id: "gewoehnlich", name: "Gewöhnlich", rang: 1, rueck: 10 },
  { id: "ungewoehnlich", name: "Ungewöhnlich", rang: 2, rueck: 25 },
  { id: "selten", name: "Selten", rang: 3, rueck: 60 },
  { id: "episch", name: "Episch", rang: 4, rueck: 150 },
  { id: "legendaer", name: "Legendär", rang: 5, rueck: 500 },
  { id: "mythisch", name: "Mythisch", rang: 6, rueck: 2000 },
  // ---- Sondergrade: jeder mit eigener Regel ----
  { id: "fluechtig", name: "Flüchtig", rang: 4, rueck: 100, sonder: true, zeichen: "🚨", kern: "Zeit",
    kurz: "Nur zu bestimmten Zeiten unterwegs.",
    regel: "Flüchtige lassen sich nur schnappen, solange sie draußen herumlaufen: nachts, freitags, im Winter, bei Vollmond. Hier zählt nicht Glück, sondern der richtige Moment. Wer zu spät kommt, wartet auf die nächste Gelegenheit." },
  { id: "relikt", name: "Relikt", rang: 4, rueck: 120, sonder: true, zeichen: "🏺", kern: "Geduld",
    kurz: "Kommt in Scherben – sammeln und zusammensetzen.",
    regel: "Ein Relikt findest du nie am Stück, sondern in Scherben. Hast du alle zusammen, ist es ganz. Angefangene Relikte tauchen häufiger auf: Bei diesem Grad freut man sich über jeden doppelten Fund." },
  { id: "verflucht", name: "Verflucht", rang: 3, rueck: 66, sonder: true, zeichen: "💀", kern: "Opfer",
    kurz: "Peinlich zu tragen, zahlt aber Schmerzensgeld.",
    regel: "Verfluchtes ist schräg, laut oder peinlich. Dafür gibt es Schmerzensgeld: Trägst du es seit mindestens gestern, zahlt der Tagesbonus 30 ✦ je verfluchtem Teil (höchstens 5). Schönheit oder Geld – deine Entscheidung." },
  { id: "lebendig", name: "Lebendig", rang: 4, rueck: 150, sonder: true, zeichen: "🥚", kern: "Wachstum",
    kurz: "Ein Ei, das schlüpft und mit dir wächst.",
    regel: "Lebendiges kommt als Ei und wächst mit jeder Box, die du öffnest – dreimal so schnell, wenn es dein Begleiter ist. Es schlüpft, wird groß und am Ende prächtig. Doppelte sind Futter: +15 Wachstum." },
  { id: "gebraut", name: "Gebraut", rang: 5, rueck: 0, sonder: true, zeichen: "🫖", kern: "Wissen",
    kurz: "Nie in Boxen. Nur mit dem richtigen Rezept.",
    regel: "Gebrautes steckt in keiner Box. Du musst es herausfinden: zwei Sticker in Nigels Teekessel, 25 ✦ für den Tee, und Nigel kostet. Er sagt dir, ob es kalt, lauwarm oder warm ist. So ist auch der gewöhnlichste Sticker etwas wert – als Zutat." },
  { id: "kanzlei", name: "Kanzleischatz", rang: 4, rueck: 0, sonder: true, zeichen: "🤝", kern: "Teamarbeit",
    kurz: "Alle sammeln gemeinsam, alle bekommen es.",
    regel: "Ein Kanzleischatz gehört niemandem allein. Jeder Fund ist ein Baustein für den gemeinsamen Topf (und 40 ✦ Dankeschön). Ist der Topf voll, hat ihn die ganze Kanzlei – auch, wer erst später dazukommt." },
  { id: "unikat", name: "Unikat", rang: 7, rueck: 0, sonder: true, zeichen: "💎", kern: "Einmaligkeit",
    kurz: "Gibt es in der ganzen Kanzlei genau ein Mal.",
    regel: "Jedes Unikat existiert genau ein Mal. Wer es findet, dessen Name steht dran, und für alle anderen ist es weg. Damit für jede*n etwas bleibt, kann ein Account höchstens drei besitzen." },
  { id: "wandelbar", name: "Wandelbar", rang: 4, rueck: 130, sonder: true, zeichen: "🎭", kern: "Abwechslung",
    kurz: "Ein Fund, viele Gestalten: sieht immer wieder anders aus.",
    regel: "Wandelbares hält es in keiner Gestalt lange aus. Manches wechselt mit der Tageszeit, manches jeden Wochentag, manches mit den Jahreszeiten oder dem Mond. Angelegt verwandelt es sich von allein – so wird dieselbe Website nie langweilig." },
  { id: "wander", name: "Wanderpokal", rang: 5, rueck: 0, sonder: true, zeichen: "🏆", kern: "Ruhm",
    kurz: "Gibt es nur ein Mal – bis ihn dir jemand abnimmt.",
    regel: "Ein Wanderpokal bleibt nicht. Es gibt ihn ein einziges Mal, und wer ihn als Nächstes findet, trägt ihn davon. Solange er bei dir steht, zahlt der Tagesbonus 40 ✦ Preisgeld je Pokal (höchstens 5). Zieht er weiter, tröstet dich ein Päckchen mit 100 ✦." },
  { id: "geschenk", name: "Geschenk", rang: 3, rueck: 90, sonder: true, zeichen: "🎁", kern: "Großzügigkeit",
    kurz: "Nicht für dich! Nur zum Verschenken.",
    regel: "Ein Geschenk, das du findest, darfst du nicht behalten. Du suchst aus, wer es bekommt, und dafür gibt es 60 ✦. In dein eigenes Album kommt es nur, wenn dich jemand beschenkt. Nach jedem dritten Geschenk revanchiert sich Nigel – geben lohnt sich also." },
  { id: "orden", name: "Orden", rang: 5, rueck: 0, sonder: true, zeichen: "🎖️", kern: "Ehrgeiz",
    kurz: "Nie in Boxen. Nur für erfüllte Aufgaben.",
    regel: "Einen Orden kann man nicht finden, nur verdienen. Zu jedem gehört eine Aufgabe: hundert Funde, zehn Relikte, ein volles Album. Hier zählt kein Glück, sondern Dranbleiben – und Nigel steckt ihn dir persönlich an." },
];
// Kein eigenes Stück, sondern ein Glanz, den fast jedes Stück haben kann
const SCHILLERND = { id: "schillernd", name: "Schillernd", zeichen: "✨", kern: "Überraschung",
  kurz: "Jedes Stück kann schillern – auch das gewöhnlichste.",
  regel: "Schillernd ist ein Glanz obendrauf: Jeder Fund kann schillern, vom Bonbon bis zur Krone. Ein schillerndes Stück funkelt und tut mehr als das normale. Auch Doppelte können plötzlich schillern – darum lohnt sich jede Box, selbst wenn du alles schon hast." };

const SELTEN_RANG = Object.fromEntries(SELTENHEITEN.map((s) => [s.id, s.rang]));
const SELTEN_FOLGE = Object.fromEntries(SELTENHEITEN.map((s, i) => [s.id, i]));
const SELTEN_NACH_ID = new Map(SELTENHEITEN.map((s) => [s.id, s]));
const seltenheit = (id) => SELTEN_NACH_ID.get(id) || SELTENHEITEN[0];

// ---------- Boxen ----------
// schiller: Chance auf „schillernd“ je Fund in Prozent · regel: "" | thema | gleich | wahl | kapsel | tag | neu | tausch
const BOX_GRUPPEN = [
  { id: "klassiker", name: "Klassiker", text: "Von allem etwas – je teurer, desto seltener der Inhalt." },
  { id: "spezial", name: "Spezialkisten", text: "Jede ist die beste Quelle für einen Sondergrad." },
  { id: "eigen", name: "Mit eigenen Regeln", text: "Hier läuft das Öffnen anders als sonst." },
];
const BOXEN = [
  { id: "holz", gruppe: "klassiker", name: "Holzkiste", preis: 100, schiller: 1.5, text: "Klein, aber fein. Für zwischendurch.",
    chancen: { gewoehnlich: 56, ungewoehnlich: 25, selten: 9, episch: 2.5, legendaer: 0.45, mythisch: 0.05, verflucht: 3, fluechtig: 2, relikt: 2 } },
  { id: "bonbon", gruppe: "klassiker", name: "Bonbon-Box", preis: 250, schiller: 2, text: "Süß verpackt, mehr Seltenes drin.",
    chancen: { gewoehnlich: 30, ungewoehnlich: 31, selten: 19, episch: 7.2, legendaer: 2.2, mythisch: 0.3, verflucht: 2.3, fluechtig: 3, relikt: 3, lebendig: 2 } },
  { id: "sterne", gruppe: "klassiker", name: "Sternenkiste", preis: 600, schiller: 3, text: "Garantiert mindestens Selten.",
    chancen: { selten: 50, episch: 27, legendaer: 8.5, mythisch: 1.5, fluechtig: 5, relikt: 4, lebendig: 4 } },
  { id: "mythos", gruppe: "klassiker", name: "Mythos-Truhe", preis: 1500, schiller: 4, text: "Garantiert mindestens Episch. Funkelt verdächtig.",
    chancen: { episch: 62, legendaer: 25, mythisch: 5, relikt: 3, lebendig: 3, kanzlei: 1.5, unikat: 0.5 } },
  { id: "kosmos", gruppe: "klassiker", name: "Kosmos-Truhe", preis: 6000, schiller: 6, text: "Garantiert mindestens Legendär – und die beste Chance auf ein Unikat.",
    chancen: { legendaer: 63, mythisch: 30, unikat: 7 } },
  { id: "fahndung", gruppe: "spezial", grad: "fluechtig", name: "Fahndungskiste", preis: 300, schiller: 2, text: "Schnappt, wer gerade draußen herumläuft. Der Inhalt wechselt mit Uhrzeit, Wochentag und Jahreszeit.",
    chancen: { fluechtig: 60, selten: 25, episch: 11, legendaer: 3.4, mythisch: 0.6 } },
  { id: "asservat", gruppe: "spezial", grad: "relikt", name: "Asservatenkiste", preis: 350, schiller: 2, text: "Beweisstücke, leider in Scherben. Zum Zusammensetzen.",
    chancen: { relikt: 72, selten: 14, episch: 10, legendaer: 3.5, mythisch: 0.5 } },
  { id: "pandora", gruppe: "spezial", grad: "verflucht", name: "Büchse der Pandora", preis: 300, schiller: 2, text: "Halb Fluch, halb Glück. Für den Preis steckt erstaunlich viel Gutes drin.",
    chancen: { verflucht: 50, selten: 28, episch: 17, legendaer: 4.3, mythisch: 0.7 } },
  { id: "nest", gruppe: "spezial", grad: "lebendig", name: "Nestkörbchen", preis: 450, schiller: 3, text: "Hier drin bewegt sich etwas. Bitte nicht schütteln!",
    chancen: { lebendig: 45, selten: 29, episch: 19, legendaer: 6, mythisch: 1 } },
  { id: "tresor", gruppe: "spezial", grad: "kanzlei", name: "Kanzleitresor", preis: 400, schiller: 2, text: "Bausteine für den gemeinsamen Schatz. Du öffnest, alle haben etwas davon.",
    chancen: { kanzlei: 55, selten: 24, episch: 15, legendaer: 5, mythisch: 1 } },
  { id: "verwandlung", gruppe: "spezial", grad: "wandelbar", name: "Verwandlungskoffer", preis: 420, schiller: 3, text: "Doppelter Boden, falsche Bärte. Was hier herauskommt, sieht morgen schon anders aus.",
    chancen: { wandelbar: 55, selten: 24, episch: 15, legendaer: 5, mythisch: 1 } },
  { id: "pokal", gruppe: "spezial", grad: "wander", name: "Pokalkoffer", preis: 600, schiller: 3, text: "Für alle, die gewinnen wollen. Mit etwas Glück trägst du jemandem den Wanderpokal davon.",
    chancen: { wander: 40, selten: 31, episch: 21, legendaer: 6.8, mythisch: 1.2 } },
  { id: "paeckchen", gruppe: "spezial", grad: "geschenk", name: "Wichtelpäckchen", preis: 280, schiller: 2, text: "Fast alles hier drin ist nicht für dich. Genau das ist der Spaß daran.",
    chancen: { geschenk: 75, selten: 16, episch: 7, legendaer: 1.8, mythisch: 0.2 } },
  { id: "prisma", gruppe: "spezial", grad: "schillernd", name: "Prismakugel", preis: 900, schiller: 33, text: "Bricht das Licht: Jeder dritte Fund schillert.",
    chancen: { selten: 45, episch: 40, legendaer: 13, mythisch: 2 } },
  { id: "wunder", gruppe: "eigen", regel: "gleich", name: "Wundertüte", preis: 700, schiller: 3, text: "Jedes Stück im Katalog ist gleich wahrscheinlich. Wirklich jedes – vom Kaugummi bis zum Unikat.",
    chancen: {} }, // berechnet katalogFertig()
  { id: "thema", gruppe: "eigen", regel: "thema", name: "Themenkiste", preis: 500, schiller: 2, text: "Du suchst das Album aus, sie liefert nur daraus. Perfekt für die letzten Lücken.",
    chancen: { gewoehnlich: 22, ungewoehnlich: 26, selten: 26, episch: 17, legendaer: 7.5, mythisch: 1.5 } },
  { id: "tag", gruppe: "eigen", regel: "tag", name: "Kiste des Tages", preis: 650, schiller: 3, text: "Jeden Wochentag eine andere Art, garantiert mindestens Selten. Du weißt vorher, worauf du dich freust.",
    chancen: { selten: 56, episch: 32, legendaer: 10, mythisch: 2 },
    // Montag zuerst: Name des Tages und was dann drin ist
    tage: ["Titel-Montag", "Klang-Dienstag", "Mode-Mittwoch", "Renovier-Donnerstag", "Glitzer-Freitag", "Freunde-Samstag", "Sticker-Sonntag"],
    typen: [["titel"], ["klick", "melodie"], ["fell", "hut", "hals"], ["design", "muster"], ["himmel", "effekt", "zeiger"], ["freund", "spruch"], ["sticker"]] },
  { id: "luecke", gruppe: "eigen", regel: "neu", name: "Lückenfüller", preis: 1100, schiller: 3, text: "Liefert nur, was dir noch fehlt. Garantiert nie etwas Doppeltes.",
    chancen: { gewoehnlich: 18, ungewoehnlich: 24, selten: 30, episch: 19, legendaer: 7.5, mythisch: 1.5 } },
  { id: "tausch", gruppe: "eigen", regel: "tausch", name: "Tauschkiste", preis: 5, schiller: 3, text: "Kostet keinen Glitzer, sondern fünf Doppelte. Dafür kommt etwas heraus, das dir noch fehlt.",
    chancen: { gewoehnlich: 20, ungewoehnlich: 30, selten: 30, episch: 15, legendaer: 4.3, mythisch: 0.7 } },
  { id: "wahl", gruppe: "eigen", regel: "wahl", name: "Qual der Wahl", preis: 800, schiller: 3, text: "Zeigt dir drei Stücke. Behalten darfst du nur eins.",
    chancen: { ungewoehnlich: 20, selten: 43, episch: 25, fluechtig: 4, legendaer: 6.5, mythisch: 1.5 } },
  { id: "kapsel", gruppe: "eigen", regel: "kapsel", name: "Zeitkapsel", preis: 500, schiller: 5, text: "Vergraben und warten. Je länger du es aushältst, desto besser der Inhalt.",
    chancen: { selten: 35, episch: 40, legendaer: 12, mythisch: 1, relikt: 6, lebendig: 6 } },
];
const boxNachId = (id) => BOXEN.find((b) => b.id === id) || null;
const BOXEN_ALT = ["holz", "bonbon", "sterne", "mythos"]; // kannte der Server schon vor Update 36
const KAPSEL_STUFEN = [
  { tage: 1, text: "1 Fund" }, { tage: 3, text: "3 Funde" }, { tage: 7, text: "5 Funde, einer Legendär" }, { tage: 14, text: "7 Funde, einer Mythisch" },
];

// ---------- Arten ----------
// kuerzel: Anfang der Kennung (st-erdbeere) · slot: lässt sich ausrüsten
const SCHATZ_TYPEN = {
  design: { kuerzel: "de", name: "Designs", einzeln: "Design", zeichen: "🎨", ausruestbar: true, wirkung: "Farben der ganzen Website" },
  muster: { kuerzel: "mu", name: "Tapeten", einzeln: "Tapete", zeichen: "🧩", ausruestbar: true, wirkung: "Muster im Hintergrund, in den Farben deines Designs" },
  himmel: { kuerzel: "hi", name: "Himmel", einzeln: "Himmel", zeichen: "☁️", ausruestbar: true, wirkung: "Was hinter der Seite schwebt oder fällt" },
  zeiger: { kuerzel: "ze", name: "Mauszeiger", einzeln: "Mauszeiger", zeichen: "🖱️", ausruestbar: true, wirkung: "Nur am Computer zu sehen" },
  effekt: { kuerzel: "ef", name: "Glitzer-Effekte", einzeln: "Glitzer-Effekt", zeichen: "🎇", ausruestbar: true, wirkung: "Funken beim Klicken und Mausspur" },
  fell: { kuerzel: "fe", name: "Mochi-Fell", einzeln: "Mochi-Fell", zeichen: "🐰", ausruestbar: true, wirkung: "Farbe und Muster für Mochi" },
  hut: { kuerzel: "hu", name: "Mochi-Hüte", einzeln: "Mochi-Hut", zeichen: "🎩", ausruestbar: true, wirkung: "Für Mochis Kopf" },
  hals: { kuerzel: "ha", name: "Mochi-Schmuck", einzeln: "Mochi-Schmuck", zeichen: "🧣", ausruestbar: true, wirkung: "Schleifen, Schals und Ketten für Mochi" },
  begleiter: { kuerzel: "be", name: "Begleiter", einzeln: "Begleiter", zeichen: "🥚", ausruestbar: true, wirkung: "Sitzt neben Mochi und wächst" },
  spruch: { kuerzel: "sp", name: "Mochi-Launen", einzeln: "Mochi-Laune", zeichen: "💬", ausruestbar: true, wirkung: "Wie Mochi redet" },
  klick: { kuerzel: "kl", name: "Klick-Klänge", einzeln: "Klick-Klang", zeichen: "🔊", ausruestbar: true, wirkung: "Klingt bei jedem Klick auf einen Knopf" },
  melodie: { kuerzel: "me", name: "Melodien", einzeln: "Melodie", zeichen: "🎼", ausruestbar: true, wirkung: "Klingt beim Seitenwechsel" },
  titel: { kuerzel: "ti", name: "Titel", einzeln: "Titel", zeichen: "🏷️", ausruestbar: true, wirkung: "So begrüßt dich Mochi" },
  freund: { kuerzel: "fr", name: "Freunde", einzeln: "Freund", zeichen: "🐾", ausruestbar: false, wirkung: "Laufen ab und zu durchs Bild" },
  sticker: { kuerzel: "st", name: "Sticker", einzeln: "Sticker", zeichen: "⭐", ausruestbar: false, wirkung: "Fürs Album – und als Zutat für Nigels Teekessel" },
  glitzer: { kuerzel: "g", name: "Glitzer", einzeln: "Glitzer", zeichen: "✦", ausruestbar: false, wirkung: "" },
};

// ---------- Alben ----------
const ALBEN = [];
const ALBUM_NACH_ID = new Map();
const ALBUM_STUFEN = [{ prozent: 25, glitzer: 100 }, { prozent: 50, glitzer: 250 }, { prozent: 75, glitzer: 500 }, { prozent: 100, glitzer: 1500, gutschein: "kosmos" }];

// ---------- Stücke ----------
const BELOHNUNGEN = [];
const BELOHNUNG_NACH_ID = new Map();
const belohnung = (id) => BELOHNUNG_NACH_ID.get(id) || null;

// Kompakte Schreibweise: stuecke(typ, album, grad, [[kennung, emoji, name, text, extra], …])
// Kombi-Sticker (zwei Emojis, ein Motiv): extra als Text, z. B. "⚖️" (Ecke) oder "👑 kopf" (auch oben, links, auge, vorn)
const kombi = ([mit, wo]) => (wo ? { mit, wo } : { mit });
function stuecke(typ, thema, s, liste) {
  for (const [kennung, emoji, name, text = "", zusatz = null] of liste) {
    const extra = typeof zusatz === "string" ? kombi(zusatz.split(" ")) : zusatz;
    const b = { id: `${SCHATZ_TYPEN[typ].kuerzel}-${kennung}`, typ, thema, s, emoji, name, text, ...(extra || {}) };
    if (b.wandel) WANDEL_GRUND.set(b.id, { ...b });
    BELOHNUNGEN.push(b);
    BELOHNUNG_NACH_ID.set(b.id, b);
  }
}
// Ein ganzes Album: album({ id, name, emoji, text }, { grad: { typ: [[…], …] } })
function album(kopf, inhalt) {
  if (!ALBUM_NACH_ID.has(kopf.id)) { ALBEN.push(kopf); ALBUM_NACH_ID.set(kopf.id, kopf); }
  for (const [s, typen] of Object.entries(inhalt)) for (const [typ, liste] of Object.entries(typen)) stuecke(typ, kopf.id, s, liste);
}
// Zählt fürs Album (wie kawaii_album_stand in der Datenbank)
const imAlbum = (b) => b.typ !== "glitzer" && !["unikat", "kanzlei", "wander"].includes(b.s);

// ---------- Wandelbares: eine Gestalt je Tageszeit, Wochentag, Jahreszeit, Mond oder Stunde ----------
// Im Katalog: { wandel: "tageszeit", formen: [{ emoji, farben, svg, … }, …] } – was eine Gestalt nicht angibt, gilt vom Grundstück.
// wandeln() trägt die Gestalt von jetzt direkt ins Stück ein; alles andere merkt davon nichts.
const WANDEL_GRUND = new Map();
const mondAlter = (zeit) => { const p = (zeit - Date.UTC(2000, 0, 6, 19, 14)) / 864e5 / 29.530588853; return (p - Math.floor(p)) * 29.530588853; };
const WANDEL = {
  tageszeit: { text: "Wechselt mit der Tageszeit", namen: ["morgens", "mittags", "abends", "nachts"], welche: (z) => { const h = new Date(z).getUTCHours(); return h < 5 || h >= 22 ? 3 : h < 11 ? 0 : h < 17 ? 1 : 2; } },
  wochentag: { text: "Wechselt jeden Tag", namen: ["montags", "dienstags", "mittwochs", "donnerstags", "freitags", "samstags", "sonntags"], welche: (z) => (new Date(z).getUTCDay() + 6) % 7 },
  jahreszeit: { text: "Wechselt mit den Jahreszeiten", namen: ["im Frühling", "im Sommer", "im Herbst", "im Winter"], welche: (z) => Math.floor(((new Date(z).getUTCMonth() + 10) % 12) / 3) },
  mond: { text: "Wechselt mit dem Mond", namen: ["bei Neumond", "bei zunehmendem Mond", "bei Vollmond", "bei abnehmendem Mond"], welche: (z) => Math.floor(((mondAlter(z) + 3.69) % 29.530588853) / 7.383) % 4 },
  stunde: { text: "Wechselt jede Stunde", namen: null, welche: (z, n) => Math.floor(z / 36e5) % n },
  tag: { text: "Jeden Tag ein anderes", namen: null, welche: (z, n) => Math.floor(z / 864e5) % n },
};
function wandelGestalt(b, i) {
  const grund = WANDEL_GRUND.get(b.id), g = { ...b, form: i };
  for (const f of new Set(b.formen.flatMap(Object.keys))) { const w = f in b.formen[i] ? b.formen[i][f] : grund[f]; if (w === undefined) delete g[f]; else g[f] = w; }
  return g;
}
// Liefert die Kennungen, die sich gerade verwandelt haben
function wandeln(zeit = berlinZeit()) {
  const neu = [];
  for (const id of WANDEL_GRUND.keys()) {
    const b = BELOHNUNG_NACH_ID.get(id), i = b && WANDEL[b.wandel].welche(zeit, b.formen.length);
    if (!b || b.form === i) continue;
    const g = wandelGestalt(b, i);
    for (const f of Object.keys(b)) if (!(f in g)) delete b[f];
    Object.assign(b, g);
    neu.push(id);
  }
  return neu;
}

// ---------- Aufgaben der Orden: { aufgabe: "boxen", teile: 100 } – gezählt wird in der Datenbank (kawaii_zaehler) ----------
const AUFGABEN = {
  boxen: (z) => `${z} Funde aus Boxen`, verdient: (z) => `Insgesamt ${z} ✦ verdienen`, ausgegeben: (z) => `Insgesamt ${z} ✦ ausgeben`, glitzer: (z) => `${z} ✦ auf einmal besitzen`,
  aufguesse: (z) => `${z}-mal Tee aufbrühen`, bausteine: (z) => `${z} Bausteine zum Kanzleischatz beisteuern`, schmerzensgeld: (z) => `Insgesamt ${z} ✦ Schmerzensgeld kassieren`,
  verschenkt: (z, n) => (n === 1 ? "Etwas verschenken" : `${z} Geschenke verschenken`), bekommen: (z, n) => (n === 1 ? "Ein Geschenk auspacken" : `${z} Geschenke auspacken`),
  pokale: (z, n) => (n === 1 ? "Einen Wanderpokal erobern" : `${z}-mal einen Wanderpokal erobern`), getauscht: (z) => `${z} Doppelte eintauschen`,
  stuecke: (z) => `${z} verschiedene Stücke sammeln`, schillernd: (z, n) => (n === 1 ? "Ein schillerndes Stück besitzen" : `${z} schillernde Stücke besitzen`),
  praechtig: (z, n) => (n === 1 ? "Einen Begleiter prächtig werden lassen" : `${z} Begleiter prächtig werden lassen`), alben: (z, n) => (n === 1 ? "Ein Album ganz füllen" : `${z} Alben ganz füllen`),
  stufen: (z) => `${z} Album-Belohnungen abholen`, serie: (z) => `${z} Tage am Stück den Tagesbonus holen`, sticker: (z) => `${z} Sticker in Mochis Stickeralbum`,
  grad: (z, n, was) => (SELTEN_NACH_ID.has(was) ? `${z} ${n === 1 ? "Stück" : "Stücke"} vom Grad „${SELTEN_NACH_ID.get(was).name}“ besitzen` : ""), typ: (z, n, was) => (SCHATZ_TYPEN[was] ? `${z} ${n === 1 ? SCHATZ_TYPEN[was].einzeln : SCHATZ_TYPEN[was].name} besitzen` : ""),
};
function aufgabeText(b) {
  const [art, was] = b.aufgabe.split(":");
  return AUFGABEN[art] ? AUFGABEN[art](b.teile.toLocaleString("de-DE"), b.teile, was) : "";
}

// Grußkarten für Geschenke: Gespeichert wird nur die Nummer – darum nie umsortieren, Neues kommt ans Ende (höchstens 31)
const GRUESSE = ["Einfach so.", "Danke für deine Hilfe!", "Das hast du toll gemacht!", "Für dich – du hast es dir verdient.", "Kopf hoch, morgen wird’s besser.", "Alles Gute!",
  "Musste sofort an dich denken.", "Frag nicht, woher ich das habe.", "Bitte nicht weitersagen.", "Das ist kein Bestechungsversuch.", "Mit den besten Empfehlungen der Rechtsabteilung.", "Nächstes Mal zahlst du den Kaffee."];

// ---------- Die langen Listen erst holen, wenn sie jemand braucht ----------
// js/kawaii-katalog-….js (Liste KATALOG_TEILE in index.html) lädt beim Start nur, wer den Kawaii-Modus benutzt.
// Alle anderen bekommen sie beim Einschalten oder beim Öffnen der Seite „Glücksboxen“ – spart ihnen den Download.
let katalogDa = false, katalogUnterwegs = null;
const katalogBereit = () => katalogDa;
function katalogHolen() {
  if (katalogDa) return Promise.resolve();
  katalogUnterwegs ||= Promise.allSettled(KATALOG_TEILE.map((url) => new Promise((ok, fehler) => {
    const el = document.createElement("script");
    el.src = url;
    el.async = false; // Reihenfolge einhalten
    el.onload = ok;
    el.onerror = fehler;
    document.head.append(el);
  }))).then((teile) => {
    katalogUnterwegs = null;
    if (teile.some((t) => t.status === "rejected")) {
      // Beim nächsten Versuch von vorn, sonst stünde manches doppelt da
      ALBEN.length = BELOHNUNGEN.length = 0; ALBUM_NACH_ID.clear(); BELOHNUNG_NACH_ID.clear(); WANDEL_GRUND.clear();
      throw new Error("Die Sammelstücke konnten nicht geladen werden. Bist du offline?");
    }
    katalogFertig();
    freundeAnmelden();
    schatzAnwenden();
    if (typeof parseRoute === "function" && parseRoute().page === "boxen") render();
  });
  return katalogUnterwegs;
}

// Nach dem Laden aller Teile: Chancen der Wundertüte ausrechnen
function katalogFertig() {
  katalogDa = true;
  wandeln();
  const pool = BELOHNUNGEN.filter((b) => b.s !== "gebraut" && b.s !== "orden");
  const c = {};
  for (const b of pool) c[b.s] = (c[b.s] || 0) + 1;
  boxNachId("wunder").chancen = Object.fromEntries(SELTENHEITEN.filter((s) => c[s.id]).map((s) => [s.id, Math.round((c[s.id] / pool.length) * 1000) / 10]));
}

// ---------- Zeitfenster der Flüchtigen (wie kawaii_unterwegs in der Datenbank) ----------
// { std: [22, 6], min: [0, 15], tage: [5], tag: [13], mon: [12, 1], von: "12-01", bis: "12-26", mond: true } – alles muss passen
const ZEIT_BERLIN = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
function berlinZeit(d = new Date()) {
  const t = Object.fromEntries(ZEIT_BERLIN.formatToParts(d).map((p) => [p.type, p.value]));
  return Date.UTC(+t.year, +t.month - 1, +t.day, +t.hour, +t.minute); // Berliner Uhrzeit als UTC-Zahl
}
function istUnterwegs(z, zeit = berlinZeit()) {
  if (!z) return true;
  const d = new Date(zeit);
  const h = d.getUTCHours(), m = d.getUTCMinutes();
  if (z.std) { const [a, b] = z.std; if (a < b ? h < a || h >= b : h < a && h >= b) return false; }
  if (z.min && (m < z.min[0] || m >= z.min[1])) return false;
  if (z.tage && !z.tage.includes(d.getUTCDay() || 7)) return false;
  if (z.tag && !z.tag.includes(d.getUTCDate())) return false;
  if (z.mon && !z.mon.includes(d.getUTCMonth() + 1)) return false;
  if (z.von) {
    const md = `${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
    if (z.von <= z.bis ? md < z.von || md > z.bis : md < z.von && md > z.bis) return false;
  }
  if (z.mond) {
    const alter = mondAlter(zeit);
    if (alter < 13.3 || alter > 16.3) return false;
  }
  return true;
}
const TAGE_KURZ = ["", "montags", "dienstags", "mittwochs", "donnerstags", "freitags", "samstags", "sonntags"];
const MONATE_NAME = ["", "Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const aufzaehlen = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}`);
function zeitText(z) {
  if (!z) return "";
  const teile = [];
  const datum = (md) => `${Number(md.slice(3))}. ${MONATE_NAME[Number(md.slice(0, 2))]}`;
  if (z.mond) teile.push("bei Vollmond");
  if (z.tage) {
    const t = z.tage;
    const folge = t.length > 2 && t.every((x, i) => !i || x === t[i - 1] + 1);
    teile.push(t.length === 5 && t.every((x) => x < 6) ? "werktags" : t.length === 2 && t.includes(6) && t.includes(7) ? "am Wochenende"
      : folge ? `${TAGE_KURZ[t[0]]} bis ${TAGE_KURZ[t[t.length - 1]]}` : aufzaehlen(t.map((x) => TAGE_KURZ[x])));
  }
  if (z.tag) teile.push(`am ${aufzaehlen(z.tag.map((x) => `${x}.`))}${z.tage ? "" : " jedes Monats"}`);
  if (z.von) teile.push(z.von === z.bis ? `am ${datum(z.von)}` : `${datum(z.von)} bis ${datum(z.bis)}`);
  if (z.mon) teile.push(z.mon.length === 1 ? `im ${MONATE_NAME[z.mon[0]]}` : `${MONATE_NAME[z.mon[0]]} bis ${MONATE_NAME[z.mon[z.mon.length - 1]]}`);
  if (z.min && !z.std) teile.push(z.min[0] === 0 ? `zu jeder vollen Stunde, ${z.min[1]} ${z.min[1] === 1 ? "Minute" : "Minuten"} lang` : `jede Stunde ab Minute ${z.min[0]}`);
  if (z.std) teile.push(z.min ? `${z.std[0]}:${String(z.min[0]).padStart(2, "0")}–${z.min[1] === 60 ? `${z.std[1]}:00` : `${z.std[0]}:${String(z.min[1]).padStart(2, "0")}`} Uhr` : `${z.std[0]}–${z.std[1]} Uhr`);
  const text = teile.join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
// Minuten bis zum Ende (unterwegs) bzw. bis zum nächsten Auftauchen; null = in den nächsten 400 Tagen nicht
function zeitWechsel(z, zeit = berlinZeit()) {
  const jetzt = istUnterwegs(z, zeit);
  const { std, min, mond, ...tag } = z; // tag: alles, was nur vom Datum abhängt
  const schritt = min ? 6e4 : 36e5;
  const weiter = (t, takt) => t + takt - (t % takt);
  let t = min ? zeit + schritt : weiter(zeit, schritt);
  for (const ende = zeit + 400 * 864e5; t < ende;) {
    if (istUnterwegs(z, t) !== jetzt) return Math.round((t - zeit) / 6e4);
    if (!jetzt && !istUnterwegs(tag, t)) t = weiter(t, 864e5); // falscher Tag: gleich zur nächsten Mitternacht
    else if (!jetzt && min && std && !istUnterwegs({ std }, t)) t = weiter(t, 36e5);
    else t += schritt;
  }
  return null;
}
function dauerText(minuten) {
  if (minuten == null) return "";
  if (minuten < 60) return `${Math.max(1, minuten)} Min.`;
  if (minuten < 60 * 36) return `${Math.round(minuten / 60)} Std.`;
  const tage = Math.round(minuten / 1440);
  return tage < 60 ? `${tage} Tage` : `${Math.round(tage / 30.4)} Monate`;
}
