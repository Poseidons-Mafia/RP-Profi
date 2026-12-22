// =============================================================
//  Wiwang Law – Klangkiste ♫ (Klick-Klänge und Melodien aus den Glücksboxen)
//  Grundlagen (kwNote, kwRauschen): js/kawaii-toene.js – alles live erzeugt.
//
//  Klick-Klang im Katalog:  klang: [[welle, f, bis, start, dauer, lautstärke, vibrato, vibratoTempo], …]
//    welle: s Sinus · t Dreieck · q Rechteck · z Sägezahn · r Rauschen (f/bis = Filter)
//  Melodie im Katalog: noten: "C5 E5:2 -:0.5 G5 | A5 …" (Länge in Schlägen, - = Pause),
//    tempo: Schläge je Minute, welle. Mit | geteilt spielt jeder Seitenwechsel
//    den nächsten Abschnitt – wer weiterklickt, hört das ganze Lied.
// =============================================================

const KW_WELLEN = { s: "sine", t: "triangle", q: "square", z: "sawtooth" };
const KW_PEGEL = { s: 1, t: 1, q: 0.32, z: 0.28 };

function klangSpielen(ac, liste, { hoeher = 1, spaeter = 0, leiser = 1 } = {}) {
  const laune = 0.96 + Math.random() * 0.08; // jedes Mal eine Spur anders
  for (const [w, f, bis, t = 0, d = 0.1, vol = 0.3, vib = 0, vibF = 18] of liste) {
    if (w === "r") kwRauschen(ac, { von: f * hoeher, bis: bis * hoeher, t: t + spaeter, d, vol: vol * leiser });
    else kwNote(ac, { typ: KW_WELLEN[w] || "sine", f: f * laune * hoeher, bis: (bis || f) * laune * hoeher, t: t + spaeter, d, vol: vol * KW_PEGEL[w] * leiser, vib, vibF });
  }
}
// Klick-Klang abspielen. Schillernd: mit Echo eine Oktave höher
function kawaiiKlick(ac, id) {
  const b = belohnung(id);
  if (!b) return false;
  const kurz = id.replace(/^kl-/, "");
  if (KAWAII_KLICK[kurz]) KAWAII_KLICK[kurz](ac);
  else if (b.klang) klangSpielen(ac, b.klang);
  else return false;
  if (schatzSchillert(id)) {
    if (b.klang) klangSpielen(ac, b.klang, { hoeher: 2, spaeter: 0.09, leiser: 0.35 });
    else [96, 103].forEach((n, i) => kwNote(ac, { f: kwHz(n), t: 0.08 + i * 0.05, d: 0.12, vol: 0.08 }));
  }
  return true;
}

const KW_TONLEITER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11, H: 11 };
function notenLesen(text) {
  return text.trim().split(/\s+/).map((wort) => {
    const [name, laenge] = wort.split(":");
    const m = /^([A-H])(#|b)?(\d)$/.exec(name);
    return { n: m ? 12 * (Number(m[3]) + 1) + KW_TONLEITER[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) : null, l: Number(laenge) || 1 };
  });
}
let melodieBus = null;
const melodieStelle = {};
function melodieSpielen(ac, b, { teil = null } = {}) {
  const teile = b.noten.split("|");
  const i = teil ?? (melodieStelle[b.id] = ((melodieStelle[b.id] ?? -1) + 1) % teile.length);
  // Läuft noch ein Abschnitt? Weich ausblenden
  if (melodieBus) { try { melodieBus.gain.setTargetAtTime(0.0001, ac.currentTime, 0.03); } catch {} }
  melodieBus = ac.createGain();
  melodieBus.connect(kwMaster);
  const schlag = 60 / (b.tempo || 240);
  const typ = KW_WELLEN[b.welle] || "triangle", pegel = KW_PEGEL[b.welle] || 1;
  let t = 0;
  for (const { n, l } of notenLesen(teile[i % teile.length])) {
    const d = l * schlag;
    if (n != null) {
      kwNote(ac, { f: kwHz(n), typ, t, d: Math.max(0.09, d * 1.15), vol: 0.27 * pegel, ziel: melodieBus });
      kwNote(ac, { f: kwHz(n + 12), t, d: Math.max(0.07, d * 0.7), vol: 0.05, ziel: melodieBus });
      if (schatzSchillert(b.id)) kwNote(ac, { f: kwHz(n + 7), typ: "triangle", t: t + 0.03, d: Math.max(0.09, d), vol: 0.09, ziel: melodieBus }); // zweite Stimme
    }
    t += d;
  }
  return t;
}
// Seitenwechsel: Melodie statt Glöckchen (aus KAWAII_KLAENGE.seite)
function kawaiiMelodie(ac) {
  const b = belohnung(schatzAusgeruestet("melodie"));
  if (!b || !b.noten) return false;
  melodieSpielen(ac, b);
  return true;
}
