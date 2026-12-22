// =============================================================
//  Wiwang Law – Kawaii-Töne ♪ (nur im Kawaii-Modus)
//
//  Alle Geräusche entstehen live mit der Web-Audio-API – keine Tondateien.
//  Ein/aus und Lautstärke: Einstellungen → Darstellung (im Kawaii-Modus
//  standardmäßig an). Browser spielen erst nach dem ersten Klick Töne ab.
//
//  Klick → Plopp · Navigation → Glöckchen-Arpeggio · Reiter/Schalter → Boing
//  Häkchen → Plipp · Tippen → Tasten-Tick · Darüberfahren → leises Ticken
//  Dialog/Menü auf/zu → Blubb · Löschen → Oje · Hell/Dunkel → Wusch
//  Meldung → Bling bzw. Wah-wah · Nigel fertig → Ding-Dong · Glocke → Bimmeln
//  Kopieren → Blip-Blip · Mochi → Quietschen/Kichern/Hüpfen · Kawaii an → Magie
// =============================================================

const KAWAII_TOENE_KEY = "wiwang-kawaii-toene";        // "aus" = stumm (Standard: an)
const KAWAII_LAUT_KEY = "wiwang-kawaii-lautstaerke";   // "leise" | "mittel" | "laut"
const KAWAII_LAUT = { leise: 0.45, mittel: 1, laut: 1.7 };

function kawaiiToeneAn() { try { return localStorage.getItem(KAWAII_TOENE_KEY) !== "aus"; } catch { return true; } }
function kawaiiLautstaerke() {
  try { const l = localStorage.getItem(KAWAII_LAUT_KEY); return KAWAII_LAUT[l] ? l : "mittel"; } catch { return "mittel"; }
}

let kwAudio = null;
let kwMaster = null;
let kwRauschPuffer = null;
function kwKontext() {
  if (!kwAudio) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { kwAudio = new AC(); } catch { return null; }
    // Kompressor: viele Töne gleichzeitig übersteuern nicht
    const komp = kwAudio.createDynamicsCompressor();
    komp.threshold.value = -20; komp.knee.value = 12; komp.ratio.value = 6;
    kwMaster = kwAudio.createGain();
    kwMaster.connect(komp);
    komp.connect(kwAudio.destination);
  }
  if (kwAudio.state === "suspended") kwAudio.resume().catch(() => {});
  kwMaster.gain.value = 0.22 * KAWAII_LAUT[kawaiiLautstaerke()];
  return kwAudio;
}

const kwHz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
const kwZufall = (a, b) => a + Math.random() * (b - a);
const kwAus = (liste) => liste[Math.floor(Math.random() * liste.length)];

// Ein Ton: Frequenz (auf Wunsch gleitend), weiche Hüllkurve, Wellenform, Vibrato
function kwNote(ac, { f, bis, t = 0, d = 0.12, typ = "sine", vol = 0.5, vib = 0, vibF = 18, an = 0.008, ziel = kwMaster }) {
  const start = ac.currentTime + t;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = typ;
  o.frequency.setValueAtTime(f, start);
  if (bis) o.frequency.exponentialRampToValueAtTime(bis, start + d);
  if (vib) {
    const lfo = ac.createOscillator();
    const tiefe = ac.createGain();
    lfo.frequency.value = vibF;
    tiefe.gain.value = vib;
    lfo.connect(tiefe).connect(o.frequency);
    lfo.start(start);
    lfo.stop(start + d + 0.05);
  }
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + an);
  g.gain.exponentialRampToValueAtTime(0.0001, start + d);
  o.connect(g).connect(ziel);
  o.start(start);
  o.stop(start + d + 0.05);
}

// Rauschen durch einen wandernden Filter („Wusch“)
function kwRauschen(ac, { t = 0, d = 0.35, von = 400, bis = 3000, q = 2, vol = 0.35 }) {
  if (!kwRauschPuffer) {
    kwRauschPuffer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const daten = kwRauschPuffer.getChannelData(0);
    for (let i = 0; i < daten.length; i++) daten[i] = Math.random() * 2 - 1;
  }
  const start = ac.currentTime + t;
  const quelle = ac.createBufferSource();
  quelle.buffer = kwRauschPuffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = q;
  filter.frequency.setValueAtTime(von, start);
  filter.frequency.exponentialRampToValueAtTime(bis, start + d);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + d * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, start + d);
  quelle.connect(filter).connect(g).connect(kwMaster);
  quelle.start(start);
  quelle.stop(start + d + 0.05);
}

const KAWAII_KLAENGE = {
  // Klicks und Tasten
  pop: (ac) => {
    // Klick-Klang aus den Glücksboxen (js/kawaii-schatz.js)
    const eigen = typeof schatzAusgeruestet === "function" ? schatzAusgeruestet("klick") : "";
    if (eigen && kawaiiKlick(ac, eigen)) return;
    const f = kwZufall(520, 720); kwNote(ac, { f, bis: f * 1.9, d: 0.07, vol: 0.55 });
  },
  tick: (ac) => kwNote(ac, { f: kwZufall(1800, 2200), typ: "triangle", d: 0.03, vol: 0.1 }),
  tipp: (ac) => kwNote(ac, { f: kwAus([1250, 1400, 1550, 1700, 1850]), typ: "triangle", d: 0.035, vol: 0.13 }),
  loeschen: (ac) => kwNote(ac, { f: 820, bis: 600, typ: "triangle", d: 0.05, vol: 0.13 }),
  enter: (ac) => { kwNote(ac, { f: 880, bis: 1320, d: 0.06, vol: 0.35 }); kwNote(ac, { f: 1760, t: 0.05, d: 0.1, vol: 0.2 }); },
  funkeln: (ac) => { kwNote(ac, { f: kwHz(96 + Math.floor(Math.random() * 8)), d: 0.09, vol: 0.12 }); kwNote(ac, { f: kwHz(100 + Math.floor(Math.random() * 6)), t: 0.06, d: 0.12, vol: 0.09 }); },
  // Reiter, Schalter, Häkchen
  boing: (ac) => { kwNote(ac, { f: 260, bis: 780, d: 0.09, vol: 0.45 }); kwNote(ac, { f: 780, bis: 420, t: 0.08, d: 0.18, vol: 0.35, vib: 30, vibF: 22 }); },
  haken: (ac) => { kwNote(ac, { f: 660, bis: 1000, d: 0.08, vol: 0.4 }); kwNote(ac, { f: 1320, t: 0.06, d: 0.1, vol: 0.22 }); },
  hakenAus: (ac) => kwNote(ac, { f: 1000, bis: 560, d: 0.11, vol: 0.32 }),
  klapp: (ac) => kwNote(ac, { f: 700, bis: 950, d: 0.06, vol: 0.22 }),
  // Fenster und Menüs
  auf: (ac) => { kwNote(ac, { f: 420, bis: 980, d: 0.11, vol: 0.42 }); kwNote(ac, { f: 980, bis: 1400, t: 0.08, d: 0.1, vol: 0.25 }); },
  zu: (ac) => kwNote(ac, { f: 980, bis: 380, d: 0.15, vol: 0.36 }),
  plink: (ac) => { kwNote(ac, { f: 1568, typ: "triangle", d: 0.09, vol: 0.3 }); kwNote(ac, { f: 2093, typ: "triangle", t: 0.05, d: 0.13, vol: 0.22 }); },
  // Seitenwechsel: kleines Glöckchen-Arpeggio, jedes Mal etwas anders
  seite: (ac) => {
    // Melodie aus den Glücksboxen (js/kawaii-klangkiste.js)
    if (typeof kawaiiMelodie === "function" && kawaiiMelodie(ac)) return;
    const lauf = kwAus([[72, 76, 79], [74, 79, 83], [79, 76, 84], [72, 79, 84], [76, 79, 83, 88]]);
    lauf.forEach((n, i) => {
      kwNote(ac, { f: kwHz(n), typ: "triangle", t: i * 0.055, d: 0.16, vol: 0.28 });
      kwNote(ac, { f: kwHz(n + 12), t: i * 0.055, d: 0.12, vol: 0.08 });
    });
  },
  // Meldungen
  bling: (ac) => {
    [84, 88, 91, 96].forEach((n, i) => kwNote(ac, { f: kwHz(n), t: i * 0.06, d: 0.28, vol: 0.32 }));
    kwNote(ac, { f: kwHz(103), t: 0.28, d: 0.1, vol: 0.1 });
    kwNote(ac, { f: kwHz(100), t: 0.34, d: 0.12, vol: 0.08 });
  },
  traurig: (ac) => {
    [67, 66, 65].forEach((n, i) => kwNote(ac, { f: kwHz(n), typ: "triangle", t: i * 0.24, d: 0.22, vol: 0.32, vib: 5, vibF: 6 }));
    kwNote(ac, { f: kwHz(64), typ: "triangle", t: 0.72, d: 0.6, vol: 0.32, vib: 12, vibF: 7 });
  },
  oje: (ac) => kwNote(ac, { f: 620, bis: 300, typ: "triangle", d: 0.32, vol: 0.34, vib: 14, vibF: 9 }),
  // Hell/Dunkel, Senden, Kopieren
  wusch: (ac) => { kwRauschen(ac, { d: 0.42, von: 300, bis: 4200, vol: 0.4 }); kwNote(ac, { f: 600, bis: 1300, d: 0.3, vol: 0.12 }); },
  senden: (ac) => { kwRauschen(ac, { d: 0.3, von: 700, bis: 5200, vol: 0.22 }); kwNote(ac, { f: 500, bis: 1500, d: 0.2, vol: 0.3 }); },
  kopieren: (ac) => { kwNote(ac, { f: 1400, d: 0.05, vol: 0.3 }); kwNote(ac, { f: 1760, t: 0.07, d: 0.07, vol: 0.3 }); },
  // Nigel ist fertig, Glocke
  fertig: (ac) => {
    kwNote(ac, { f: 1318.5, d: 0.55, vol: 0.38 }); kwNote(ac, { f: 2637, d: 0.3, vol: 0.06 });
    kwNote(ac, { f: 1046.5, t: 0.22, d: 0.8, vol: 0.34 }); kwNote(ac, { f: 2093, t: 0.22, d: 0.4, vol: 0.06 });
  },
  glocke: (ac) => {
    [0, 0.16].forEach((t) => { kwNote(ac, { f: 2093, t, d: 0.7, vol: 0.22 }); kwNote(ac, { f: 3136, t, d: 0.4, vol: 0.08 }); });
  },
  // Mochi
  quietschen: (ac) => { kwNote(ac, { f: 900, bis: 1900, d: 0.08, vol: 0.38 }); kwNote(ac, { f: 1900, bis: 1300, t: 0.07, d: 0.1, vol: 0.3 }); },
  kichern: (ac) => {
    [1300, 1560, 1250, 1500, 1200].forEach((f, i) => kwNote(ac, { f, t: i * 0.075, d: 0.065, vol: 0.34 - i * 0.05, vib: 40, vibF: 30 }));
  },
  huepfer: (ac) => { kwNote(ac, { f: 300, bis: 900, d: 0.12, vol: 0.4 }); kwNote(ac, { f: 900, bis: 520, t: 0.12, d: 0.1, vol: 0.25 }); },
  hm: (ac) => kwNote(ac, { f: 600, bis: 760, d: 0.09, vol: 0.18 }),
  hallo: (ac) => [79, 83, 86, 91].forEach((n, i) => kwNote(ac, { f: kwHz(n), typ: "triangle", t: i * 0.09, d: 0.2, vol: 0.32 })),
  // Kawaii an/aus
  magie: (ac) => {
    kwNote(ac, { f: 400, bis: 2200, d: 0.45, vol: 0.28, vib: 15, vibF: 12 });
    for (let i = 0; i < 9; i++) kwNote(ac, { f: kwHz(94 + Math.floor(Math.random() * 14)), t: 0.2 + i * 0.05, d: 0.12, vol: 0.14 });
  },
  tschuess: (ac) => { kwNote(ac, { f: 1400, bis: 300, d: 0.55, vol: 0.28, vib: 8, vibF: 8 }); kwNote(ac, { f: kwHz(72), t: 0.45, d: 0.3, vol: 0.12 }); },
  // Mochi: Schnurren, Mampfen, Niesen, Gähnen
  schnurren: (ac) => {
    const start = ac.currentTime;
    const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = 48;
    const filter = ac.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 380;
    const g = ac.createGain(); g.gain.value = 0;
    const lfo = ac.createOscillator(); lfo.frequency.value = 23;
    const tiefe = ac.createGain(); tiefe.gain.value = 0.16;
    lfo.connect(tiefe).connect(g.gain);
    const huelle = ac.createGain();
    huelle.gain.setValueAtTime(0.0001, start); huelle.gain.exponentialRampToValueAtTime(1, start + 0.15); huelle.gain.exponentialRampToValueAtTime(0.0001, start + 1.3);
    o.connect(filter).connect(g).connect(huelle).connect(kwMaster);
    o.start(start); lfo.start(start); o.stop(start + 1.35); lfo.stop(start + 1.35);
  },
  nomnom: (ac) => [0, 0.2, 0.4].forEach((t) => { kwRauschen(ac, { t, d: 0.07, von: 1400, bis: 900, q: 3, vol: 0.3 }); kwNote(ac, { f: 320, bis: 200, t, d: 0.08, vol: 0.25 }); }),
  niesen: (ac) => { kwNote(ac, { f: 480, bis: 900, d: 0.32, vol: 0.18, typ: "triangle" }); kwRauschen(ac, { t: 0.36, d: 0.16, von: 5000, bis: 2500, q: 0.8, vol: 0.45 }); kwNote(ac, { f: 1200, bis: 700, t: 0.36, d: 0.1, vol: 0.15 }); },
  gaehnen: (ac) => kwNote(ac, { f: 520, bis: 240, d: 0.85, typ: "triangle", vol: 0.24, vib: 5, vibF: 5, an: 0.12 }),
  // Freunde
  piep: (ac) => [0, 0.11, 0.2].forEach((t) => kwNote(ac, { f: 2300, bis: 3300, t, d: 0.06, vol: 0.28 })),
  miau: (ac) => { kwNote(ac, { f: 520, bis: 860, d: 0.18, vol: 0.32, typ: "triangle" }); kwNote(ac, { f: 860, bis: 460, t: 0.17, d: 0.34, vol: 0.32, typ: "triangle", vib: 9, vibF: 9 }); },
  quak: (ac) => [0, 0.16, 0.3].forEach((t, i) => kwNote(ac, { f: 360 - i * 25, bis: 260 - i * 20, t, d: 0.11, typ: "square", vol: 0.1 })),
  schnecke: (ac) => kwNote(ac, { f: 320, bis: 250, d: 0.9, vol: 0.2, vib: 3, vibF: 3, an: 0.2 }),
  wolke: (ac) => { kwRauschen(ac, { d: 0.9, von: 900, bis: 500, q: 1, vol: 0.14 }); [88, 91, 95].forEach((n, i) => kwNote(ac, { f: kwHz(n), t: 0.1 + i * 0.12, d: 0.3, vol: 0.12 })); },
  // Tierstimmen für Begleiter und Freunde aus den Glücksboxen
  wuff: (ac) => [0, 0.18].forEach((t) => { kwNote(ac, { f: 420, bis: 200, t, d: 0.1, typ: "sawtooth", vol: 0.1 }); kwRauschen(ac, { t, d: 0.06, von: 1200, bis: 500, vol: 0.18 }); }),
  muh: (ac) => kwNote(ac, { f: 150, bis: 205, d: 0.8, typ: "sawtooth", vol: 0.1, vib: 4, vibF: 6, an: 0.12 }),
  maeh: (ac) => kwNote(ac, { f: 520, bis: 440, d: 0.55, typ: "sawtooth", vol: 0.07, vib: 45, vibF: 17 }),
  grunz: (ac) => [0, 0.17].forEach((t) => kwNote(ac, { f: 125, bis: 85, t, d: 0.12, typ: "sawtooth", vol: 0.15, vib: 30, vibF: 42 })),
  gack: (ac) => { [0, 0.1].forEach((t) => kwNote(ac, { f: 480, bis: 430, t, d: 0.06, typ: "square", vol: 0.07 })); kwNote(ac, { f: 620, bis: 900, t: 0.2, d: 0.2, typ: "square", vol: 0.08 }); },
  bruell: (ac) => { kwNote(ac, { f: 190, bis: 95, d: 0.7, typ: "sawtooth", vol: 0.13, vib: 24, vibF: 27, an: 0.06 }); kwRauschen(ac, { d: 0.6, von: 700, bis: 250, q: 1, vol: 0.16 }); },
  huhu: (ac) => { kwNote(ac, { f: 400, bis: 370, d: 0.2, vol: 0.28, an: 0.04 }); kwNote(ac, { f: 400, bis: 350, t: 0.3, d: 0.42, vol: 0.28, vib: 5, vibF: 6, an: 0.05 }); },
  summ: (ac) => kwNote(ac, { f: 230, bis: 250, d: 0.6, typ: "sawtooth", vol: 0.07, vib: 14, vibF: 26 }),
  plumps: (ac) => { kwNote(ac, { f: 200, bis: 60, d: 0.18, vol: 0.45 }); kwRauschen(ac, { t: 0.03, d: 0.1, von: 500, bis: 200, vol: 0.22 }); },
  wackel: (ac) => kwNote(ac, { f: 300, bis: 340, d: 0.5, vol: 0.28, vib: 90, vibF: 9 }),
  scratch: (ac) => [[500, 2600, 0], [2600, 600, 0.09], [600, 3000, 0.2], [3000, 500, 0.28]].forEach(([von, bis, t]) => kwRauschen(ac, { von, bis, t, d: 0.09, q: 4, vol: 0.4 })),
  // Spielereien
  fangen: (ac) => { [84, 88, 91, 96, 100].forEach((n, i) => kwNote(ac, { f: kwHz(n), typ: "triangle", t: i * 0.045, d: 0.14, vol: 0.28 })); kwNote(ac, { f: kwHz(108), t: 0.25, d: 0.15, vol: 0.08 }); },
  sticker: (ac) => [[72, 0, 0.12], [76, 0.1, 0.12], [79, 0.2, 0.12], [84, 0.32, 0.4]].forEach(([n, t, d]) => { kwNote(ac, { f: kwHz(n), typ: "triangle", t, d, vol: 0.3 }); kwNote(ac, { f: kwHz(n + 12), t, d, vol: 0.06 }); }),
  konfetti: (ac) => { kwNote(ac, { f: 300, bis: 640, d: 0.28, typ: "sawtooth", vol: 0.1 }); kwRauschen(ac, { t: 0.05, d: 0.25, von: 2000, bis: 6000, vol: 0.25 }); for (let i = 0; i < 6; i++) kwNote(ac, { f: kwHz(96 + Math.floor(Math.random() * 10)), t: 0.25 + i * 0.06, d: 0.1, vol: 0.1 }); },
  kaching: (ac) => { kwRauschen(ac, { d: 0.06, von: 4000, bis: 3000, vol: 0.2 }); [0, 0.09].forEach((t) => { kwNote(ac, { f: 2637, t, d: 0.35, vol: 0.2 }); kwNote(ac, { f: 3951, t, d: 0.25, vol: 0.1 }); }); },
  wirr: (ac) => kwNote(ac, { f: 900, bis: 380, d: 0.7, vol: 0.26, vib: 70, vibF: 7 }),
  fanfare: (ac) => [[67, 0, 0.12], [72, 0.12, 0.12], [76, 0.24, 0.12], [79, 0.36, 0.22], [76, 0.6, 0.1], [79, 0.7, 0.12], [84, 0.84, 0.5]].forEach(([n, t, d]) => { kwNote(ac, { f: kwHz(n), typ: "triangle", t, d, vol: 0.3 }); kwNote(ac, { f: kwHz(n - 12), typ: "square", t, d, vol: 0.04 }); }),
  zauber: (ac) => { kwNote(ac, { f: 300, bis: 2400, d: 0.5, vol: 0.22, vib: 20, vibF: 14 }); for (let i = 0; i < 6; i++) kwNote(ac, { f: kwHz(98 + Math.floor(Math.random() * 8)), t: 0.3 + i * 0.05, d: 0.1, vol: 0.12 }); },
  regen: (ac) => { for (let i = 0; i < 14; i++) kwNote(ac, { f: kwHz(88 + Math.floor(Math.random() * 18)), t: i * 0.08 + Math.random() * 0.04, d: 0.12, vol: 0.12 }); },
};

// Klick-Klänge von Hand; alle weiteren stehen im Katalog (js/kawaii-katalog-*.js, Feld „klang“)
const KAWAII_KLICK = {
  blubb: (ac) => { const f = kwZufall(260, 340); kwNote(ac, { f, bis: f * 4, d: 0.06, vol: 0.45 }); },
  gloeckchen: (ac) => { const n = kwAus([96, 98, 100, 103]); kwNote(ac, { f: kwHz(n), typ: "triangle", d: 0.22, vol: 0.28 }); kwNote(ac, { f: kwHz(n + 7), d: 0.15, vol: 0.08 }); },
  xylophon: (ac) => kwNote(ac, { f: kwHz(kwAus([72, 74, 76, 79, 81, 84])), typ: "triangle", d: 0.16, vol: 0.4, an: 0.003 }),
  gummiente: (ac) => kwNote(ac, { f: 820, bis: 600, typ: "square", d: 0.13, vol: 0.1, vib: 40, vibF: 30 }),
  retro: (ac) => { kwNote(ac, { f: 880, typ: "square", d: 0.04, vol: 0.1 }); kwNote(ac, { f: 1320, typ: "square", t: 0.04, d: 0.05, vol: 0.1 }); },
  laser: (ac) => kwNote(ac, { f: 2000, bis: 180, typ: "sawtooth", d: 0.14, vol: 0.09 }),
  harfe: (ac) => [0, 4, 7].forEach((n, i) => kwNote(ac, { f: kwHz(79 + n), t: i * 0.03, d: 0.25, vol: 0.22 })),
  orchester: (ac) => { const g = kwAus([60, 65, 67]); [0, 4, 7, 12].forEach((n) => { kwNote(ac, { f: kwHz(g + n), typ: "triangle", d: 0.3, vol: 0.16 }); kwNote(ac, { f: kwHz(g + n), typ: "sawtooth", d: 0.25, vol: 0.025 }); }); },
};
Object.assign(KAWAII_KLAENGE, {
  // Glücksboxen
  ratter: (ac) => kwNote(ac, { f: kwZufall(1300, 1500), typ: "triangle", d: 0.025, vol: 0.16 }),
  rumpeln: (ac) => { kwRauschen(ac, { d: 0.6, von: 220, bis: 120, q: 1.5, vol: 0.5 }); [0, 0.15, 0.3, 0.45].forEach((t) => kwNote(ac, { f: 110, bis: 80, t, d: 0.1, typ: "triangle", vol: 0.3 })); },
  deckel: (ac) => { kwNote(ac, { f: 300, bis: 1200, d: 0.15, vol: 0.4 }); kwRauschen(ac, { t: 0.05, d: 0.35, von: 1500, bis: 7000, vol: 0.25 }); },
  trommel: (ac) => { for (let i = 0; i < 14; i++) kwRauschen(ac, { t: i * 0.05, d: 0.05, von: 300, bis: 200, q: 1, vol: 0.12 + i * 0.015 }); },
  stopp: (ac) => { kwNote(ac, { f: 500, bis: 350, d: 0.08, typ: "triangle", vol: 0.35 }); kwRauschen(ac, { d: 0.05, von: 1200, bis: 800, vol: 0.2 }); },
  enthuell_gewoehnlich: (ac) => kwNote(ac, { f: 660, bis: 990, d: 0.12, vol: 0.35 }),
  enthuell_ungewoehnlich: (ac) => [76, 81].forEach((n, i) => kwNote(ac, { f: kwHz(n), typ: "triangle", t: i * 0.08, d: 0.2, vol: 0.3 })),
  enthuell_selten: (ac) => [76, 79, 84].forEach((n, i) => { kwNote(ac, { f: kwHz(n), typ: "triangle", t: i * 0.08, d: 0.3, vol: 0.3 }); kwNote(ac, { f: kwHz(n + 12), t: i * 0.08, d: 0.2, vol: 0.08 }); }),
  enthuell_episch: (ac) => { KAWAII_KLAENGE.zauber(ac); [72, 76, 79, 83, 86].forEach((n, i) => kwNote(ac, { f: kwHz(n), typ: "triangle", t: 0.2 + i * 0.07, d: 0.35, vol: 0.26 })); },
  enthuell_legendaer: (ac) => { KAWAII_KLAENGE.fanfare(ac); KAWAII_KLAENGE.kaching(ac); },
  enthuell_mythisch: (ac) => { KAWAII_KLAENGE.magie(ac); setTimeout(() => { KAWAII_KLAENGE.fanfare(ac); KAWAII_KLAENGE.regen(ac); }, 350); },
  // Sondergrade: Sirene, Scherbe, Geist, Schlüpfen, Tee, Chor, Diamant
  enthuell_fluechtig: (ac) => [0, 0.28, 0.56].forEach((t) => { kwNote(ac, { f: 660, typ: "triangle", t, d: 0.15, vol: 0.28 }); kwNote(ac, { f: 880, typ: "triangle", t: t + 0.14, d: 0.15, vol: 0.28 }); }),
  enthuell_relikt: (ac) => { kwRauschen(ac, { d: 0.12, von: 5200, bis: 3000, vol: 0.2 }); [2300, 3100, 2700, 3700].forEach((f, i) => kwNote(ac, { f, typ: "triangle", t: i * 0.06, d: 0.22, vol: 0.16 })); [57, 64, 69].forEach((n, i) => kwNote(ac, { f: kwHz(n), typ: "triangle", t: 0.3 + i * 0.12, d: 0.5, vol: 0.22 })); },
  enthuell_verflucht: (ac) => { kwNote(ac, { f: 300, bis: 520, d: 0.5, vol: 0.24, vib: 18, vibF: 6, an: 0.1 }); kwNote(ac, { f: 520, bis: 240, t: 0.48, d: 0.7, vol: 0.24, vib: 22, vibF: 6 }); [50, 56].forEach((n) => kwNote(ac, { f: kwHz(n), typ: "triangle", t: 0.1, d: 1, vol: 0.14 })); },
  enthuell_lebendig: (ac) => { [0, 0.16, 0.26].forEach((t) => kwRauschen(ac, { t, d: 0.05, von: 2600, bis: 1600, vol: 0.3 })); setTimeout(() => KAWAII_KLAENGE.piep(ac), 420); [79, 83, 86, 91].forEach((n, i) => kwNote(ac, { f: kwHz(n), typ: "triangle", t: 0.75 + i * 0.08, d: 0.2, vol: 0.24 })); },
  enthuell_gebraut: (ac) => { for (let i = 0; i < 7; i++) { const f = kwZufall(240, 420); kwNote(ac, { f, bis: f * 3.4, t: i * 0.09, d: 0.07, vol: 0.26 }); } kwNote(ac, { f: 1700, bis: 2500, t: 0.6, d: 0.4, vol: 0.12, vib: 30, vibF: 24 }); [72, 76, 79, 84].forEach((n, i) => kwNote(ac, { f: kwHz(n), typ: "triangle", t: 0.95 + i * 0.09, d: 0.35, vol: 0.26 })); },
  enthuell_kanzlei: (ac) => { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79]].forEach((akkord, i) => akkord.forEach((n) => kwNote(ac, { f: kwHz(n), typ: "triangle", t: i * 0.22, d: i === 3 ? 0.9 : 0.24, vol: 0.15 }))); },
  enthuell_unikat: (ac) => { KAWAII_KLAENGE.enthuell_mythisch(ac); [84, 91, 96, 103, 108].forEach((n, i) => kwNote(ac, { f: kwHz(n), t: 1.3 + i * 0.12, d: 0.7, vol: 0.2 })); },
  enthuell_wandelbar: (ac) => { [[320, 1250], [1250, 520], [520, 2100]].forEach(([f, bis], i) => kwNote(ac, { f, bis, typ: "triangle", t: i * 0.17, d: 0.2, vol: 0.2 })); kwRauschen(ac, { t: 0.5, d: 0.25, von: 1500, bis: 6500, vol: 0.16 }); [84, 88, 91, 96].forEach((n, i) => kwNote(ac, { f: kwHz(n), typ: "triangle", t: 0.6 + i * 0.05, d: 0.45, vol: 0.18 })); },
  enthuell_wander: (ac) => { const g = [67, 71, 74], c = [72, 76, 79]; [[g, 0, 0.13], [g, 0.15, 0.13], [g, 0.3, 0.13], [c, 0.45, 0.4], [g, 0.88, 0.16], [c, 1.06, 0.95]].forEach(([akkord, t, d]) => akkord.forEach((n) => kwNote(ac, { f: kwHz(n), typ: "sawtooth", t, d, vol: 0.085 }))); [0, 0.45, 1.06].forEach((t) => kwRauschen(ac, { t, d: 0.18, von: 5200, bis: 2600, vol: 0.12 })); },
  enthuell_geschenk: (ac) => { [0, 0.09, 0.2].forEach((t) => kwRauschen(ac, { t, d: 0.1, von: 4200, bis: 1800, vol: 0.2 })); [79, 84, 88, 84, 91, 88, 96].forEach((n, i) => { kwNote(ac, { f: kwHz(n), typ: "triangle", t: 0.32 + i * 0.11, d: 0.35, vol: 0.2 }); kwNote(ac, { f: kwHz(n + 12), t: 0.32 + i * 0.11, d: 0.2, vol: 0.07 }); }); },
  enthuell_orden: (ac) => { for (let i = 0; i < 9; i++) kwRauschen(ac, { t: i * 0.055, d: 0.05, von: 900, bis: 600, vol: 0.1 + i * 0.022 }); [[60, 64, 67], [65, 69, 72], [64, 67, 72], [67, 72, 76]].forEach((akkord, i) => akkord.forEach((n) => kwNote(ac, { f: kwHz(n), typ: "triangle", t: 0.55 + [0, 0.26, 0.52, 0.78][i], d: i === 3 ? 1.1 : 0.27, vol: 0.17 }))); kwNote(ac, { f: 2637, t: 1.45, d: 0.6, vol: 0.12 }); },
  schillern: (ac) => { for (let i = 0; i < 12; i++) kwNote(ac, { f: kwHz(88 + i * 2), t: i * 0.035, d: 0.2, vol: 0.1 }); },
  scherbe: (ac) => { kwRauschen(ac, { d: 0.08, von: 6000, bis: 3500, vol: 0.18 }); [2600, 3400, 2950].forEach((f, i) => kwNote(ac, { f, typ: "triangle", t: i * 0.05, d: 0.18, vol: 0.16 })); },
  schaufel: (ac) => [0, 0.3, 0.6].forEach((t) => { kwRauschen(ac, { t, d: 0.18, von: 900, bis: 300, q: 1, vol: 0.4 }); kwNote(ac, { f: 160, bis: 90, t: t + 0.12, d: 0.12, typ: "triangle", vol: 0.3 }); }),
  aufguss: (ac) => { kwRauschen(ac, { d: 0.7, von: 700, bis: 2400, q: 1.5, vol: 0.2 }); for (let i = 0; i < 5; i++) { const f = kwZufall(220, 380); kwNote(ac, { f, bis: f * 3, t: 0.2 + i * 0.12, d: 0.07, vol: 0.22 }); } },
});

// Mindestabstand je Klang, damit schnelle Folgen nicht knattern
const KAWAII_ABSTAND = { ratter: 12, stopp: 20, tick: 70, tipp: 28, loeschen: 40, pop: 30, funkeln: 60, seite: 150, glocke: 400, schnurren: 1200, nomnom: 500 };
const kwZuletzt = {};
function kawaiiTon(name, { trotzdem = false } = {}) {
  if (!trotzdem && (!kawaiiAn() || !kawaiiToeneAn())) return;
  if (document.hidden || !KAWAII_KLAENGE[name]) return;
  const jetzt = performance.now();
  if (jetzt - (kwZuletzt[name] || 0) < (KAWAII_ABSTAND[name] || 40)) return;
  kwZuletzt[name] = jetzt;
  const ac = kwKontext();
  if (!ac) return;
  try { KAWAII_KLAENGE[name](ac); } catch (e) { console.warn(e); }
}

// Kleines Konzert zum Probehören
function kawaiiProbe() {
  [["hallo", 0], ["pop", 520], ["boing", 820], ["haken", 1180], ["bling", 1500], ["kichern", 2100], ["magie", 2650]]
    .forEach(([name, ms]) => setTimeout(() => kawaiiTon(name, { trotzdem: true }), ms));
}

(function () {
  const aktiv = () => kawaiiAn() && kawaiiToeneAn();

  // Welcher Klang passt zu einem Klick?
  function klickKlang(el) {
    if (el.closest(".kw-mochi, .kw-freund, .kw-glueck, [data-action^='kawaii-']")) return null; // eigene Töne
    if (el.closest("input, textarea, select, [contenteditable='true'], label")) return null;      // Häkchen/Tippen eigens
    if (el.closest(".btn.danger, .danger, .gefahr, [data-action*='loeschen'], [data-action*='entfernen']")) return "oje";
    if (el.closest(".theme-btn, [data-action='theme-umschalten'], [data-action='design-waehlen']")) return "wusch";
    if (el.closest(".glocke")) return "glocke";
    if (el.closest("[data-action*='kopieren']")) return "kopieren";
    if (el.closest(".nw-senden, .ki-senden")) return "senden";
    if (el.closest(".seg-tab, .nw-segment button, [role='tab'], .tabs a, .nw-reiter, .mappe-reiter button, .schalter")) return "boing";
    if (el.closest("summary")) return "klapp";
    if (el.closest("a[href^='#']:not([data-action])")) return null;                               // Seitenwechsel klingt selbst
    if (el.closest(".btn, button, [data-action], a[href], [role='button'], [role='menuitem'], .klickbar")) return "pop";
    return "funkeln";                                                                             // Klick ins Leere funkelt
  }

  document.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !aktiv() || !(e.target instanceof Element)) return;
    kwKontext(); // Audio im Klick freischalten (iPhone)
    const klang = klickKlang(e.target);
    if (klang) kawaiiTon(klang);
  }, { passive: true, capture: true });

  // Häkchen, Auswahlfelder
  document.addEventListener("change", (e) => {
    if (!aktiv() || !(e.target instanceof Element)) return;
    if (e.target.matches("input[type='checkbox']")) kawaiiTon(e.target.checked ? "haken" : "hakenAus");
    else if (e.target.matches("input[type='radio'], select")) kawaiiTon("plink");
  }, true);

  // Tippen
  document.addEventListener("keydown", (e) => {
    if (!aktiv() || e.ctrlKey || e.metaKey || e.altKey || !(e.target instanceof Element)) return;
    if (!e.target.matches("input, textarea, [contenteditable='true']")) return;
    if (e.key === "Backspace" || e.key === "Delete") kawaiiTon("loeschen");
    else if (e.key === "Enter") kawaiiTon("enter");
    else if (e.key.length === 1) kawaiiTon("tipp");
  }, true);

  // Leises Ticken beim Darüberfahren (nur Maus)
  let zuletztDrueber = null;
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse" || !aktiv() || !(e.target instanceof Element)) return;
    const el = e.target.closest(".btn, .nav-item, .seg-tab, .nav-kachel, .kpi-kachel, a.card, .pop-zeile, .sheet-zeile, .nw-chat-item, .nw-modus-karte, .kw-mochi");
    if (!el || el === zuletztDrueber) return;
    zuletztDrueber = el;
    kawaiiTon(el.classList.contains("kw-mochi") ? "hm" : "tick");
  }, { passive: true });

  // Dialoge auf/zu
  new MutationObserver((liste) => {
    if (!aktiv()) return;
    for (const m of liste) {
      if (m.target.tagName !== "DIALOG") continue;
      kawaiiTon(m.target.hasAttribute("open") ? "auf" : "zu");
    }
  }).observe(document.body, { attributes: true, attributeFilter: ["open"], subtree: true });

  // Aufklappmenüs (Popover)
  document.addEventListener("toggle", (e) => {
    if (!aktiv() || !(e.target instanceof Element) || !e.target.hasAttribute("popover")) return;
    if (e.newState === "open") kawaiiTon("plink");
  }, true);

  // Seitenwechsel
  window.addEventListener("hashchange", () => { if (aktiv()) kawaiiTon("seite"); });

  // Nigel ist fertig (Arbeitsbereich und Handy)
  document.addEventListener("nigel-fertig", () => kawaiiTon("fertig"));

  // Neue Benachrichtigung: die Glocke bimmelt
  const glocke = document.getElementById("btn-glocke");
  if (glocke) {
    new MutationObserver(() => { if (glocke.classList.contains("klingelt")) kawaiiTon("glocke"); })
      .observe(glocke, { attributes: true, attributeFilter: ["class"] });
  }

  // Kopieren und Einfügen
  document.addEventListener("copy", () => kawaiiTon("kopieren"));
  document.addEventListener("paste", () => kawaiiTon("funkeln"));
})();
