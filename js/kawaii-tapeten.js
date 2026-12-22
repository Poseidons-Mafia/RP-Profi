// =============================================================
//  Wiwang Law – Tapeten, Designs, Himmel und Mauszeiger 🎨
//  Macht aus den kurzen Angaben im Katalog (js/kawaii-katalog-*.js) Farben
//  und Bilder. Gestaltung: css/13-kawaii-designs.css
//
//  Designs: Im Katalog stehen nur zwei Farben. Daraus entstehen hier alle
//  sechs Grundfarben – so gemischt, dass Schrift immer gut lesbar bleibt
//  (Prüfung: node tools/gluecksboxen/katalog-sql.mjs).
//  Tapeten: SVG-Kachel mit den Platzhaltern A und B – bekommt die Farben des
//  gerade gewählten Designs. Mauszeiger: Pfeil in zwei Farben plus Emoji.
// =============================================================

// ---------- Farben mischen (OKLCH) ----------
const fbRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const fbLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fbSrgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const fbHell = (hex) => { const [r, g, b] = fbRgb(hex).map(fbLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const fbKontrast = (a, b) => { const x = fbHell(a), y = fbHell(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function fbZuOklch(hex) {
  const [r, g, b] = fbRgb(hex).map(fbLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A)];
}
function fbVonOklch([L, C, H]) {
  // Farbe passt nicht in den Bildschirm-Farbraum? Dann etwas blasser
  for (let c = C; ; c -= 0.004) {
    const A = Math.max(0, c) * Math.cos(H), B = Math.max(0, c) * Math.sin(H);
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c <= 0 || rgb.every((v) => v > -0.001 && v < 1.001)) return "#" + rgb.map((v) => Math.round(Math.min(1, Math.max(0, fbSrgb(Math.min(1, Math.max(0, v))))) * 255).toString(16).padStart(2, "0")).join("");
  }
}
// Helligkeit verschieben, bis der Kontrast zum Gegenüber reicht
function fbBis(hex, gegen, ziel, schritt) {
  let [L, C, H] = fbZuOklch(hex);
  for (let i = 0; i < 200 && fbKontrast(fbVonOklch([L, C, H]), gegen) < ziel; i++) L = Math.min(1, Math.max(0, L + schritt));
  return fbVonOklch([L, C, H]);
}
// Zwei Farben aus dem Katalog → sechs Grundfarben (wie die Handarbeit in css/13-kawaii-designs.css)
function designFarben(b) {
  const [a, b2] = b.farben;
  const [, ca, ha] = fbZuOklch(a);
  const nacht = fbVonOklch([b.nacht ? 0.17 : 0.19, Math.min(ca * 0.38, 0.05), ha]);
  const satt = (hex) => { const [L, C, H] = fbZuOklch(hex); return fbVonOklch([L, C < 0.02 ? C : Math.min(0.2, C * 1.2), H]); };
  return {
    a: fbBis(a, nacht, 6.2, 0.01), at: fbBis(satt(a), "#ffffff", 5.9, -0.008),
    b: fbBis(b2, nacht, 5.4, 0.01), bt: fbBis(satt(b2), "#ffffff", 5.9, -0.008),
    t: fbVonOklch([0.29, Math.min(ca * 0.5, 0.07), ha]), n: nacht,
  };
}
const designVars = (f) => `--d-a:${f.a};--d-at:${f.at};--d-b:${f.b};--d-bt:${f.bt};--d-t:${f.t};--d-n:${f.n}`;

// Am <html> setzen; der Eintrag im Browser verhindert das Aufblitzen beim nächsten Laden (index.html, <head>)
function designAnwenden() {
  const el = document.documentElement;
  const b = belohnung(schatzAusgeruestet("design"));
  const id = b ? b.id.replace(/^de-/, "") : "";
  const neu = b && !b.alt ? designFarben(b) : null;
  for (const k of ["a", "at", "b", "bt", "t", "n"]) if (neu) el.style.setProperty(`--d-${k}`, neu[k]); else el.style.removeProperty(`--d-${k}`);
  const setzen = (name, wert) => { if (wert) el.setAttribute(name, wert === true ? "" : wert); else el.removeAttribute(name); };
  setzen("data-design", id);
  setzen("data-flair", neu && b.flair);
  setzen("data-nacht", neu && b.nacht);
  setzen("data-schiller", b && schatzSchillert(b.id));
  try {
    if (!id) localStorage.removeItem("wiwang-kawaii-design");
    else localStorage.setItem("wiwang-kawaii-design", neu ? JSON.stringify({ id, v: designVars(neu), flair: b.flair || "", nacht: b.nacht ? 1 : 0 }) : id);
  } catch {}
}
// Kleine Vorschau der Website in den Farben des Designs
function designBild(b) {
  const f = b.alt ? null : designFarben(b);
  const [a, b2] = b.farben;
  const nacht = b.nacht || ["galaxie", "vaporwave"].includes(b.id.replace(/^de-/, ""));
  const nr = ++kwBildNr;
  const grund = nacht ? (f ? f.n : "#170b2e") : fbMisch(a, "#ffffff", 0.18), karte = nacht ? fbMisch(a, f ? f.n : "#170b2e", 0.16) : "#fff";
  return `<svg class="kw-bild kw-designbild" viewBox="0 0 64 48" aria-hidden="true"><defs><linearGradient id="kwd${nr}" x2="0" y2="1"><stop stop-color="${f && !nacht ? f.at : a}"/><stop offset="1" stop-color="${f && !nacht ? f.bt : b2}"/></linearGradient></defs>
    <rect x="1" y="1" width="62" height="46" rx="7" fill="${grund}" stroke="${a}" stroke-width="2"/><path d="M8 2h7v44H8q-6 0-6-6V8q0-6 6-6z" fill="url(#kwd${nr})"/>
    <rect x="20" y="8" width="20" height="5" rx="2.5" fill="${a}"/><rect x="20" y="18" width="37" height="22" rx="4" fill="${karte}"/><path d="M25 24h20M25 29h14" stroke="${fbMisch(a, nacht ? "#ffffff" : "#777777", 0.5)}" stroke-width="2" stroke-linecap="round"/><rect x="43" y="32" width="10" height="5" rx="2.5" fill="${b2}"/><circle cx="54" cy="10" r="3" fill="${b2}"/></svg>`;
}
const fbMisch = (a, b, w) => { const x = fbRgb(a), y = fbRgb(b); return "#" + x.map((v, i) => Math.round((v * w + y[i] * (1 - w)) * 255).toString(16).padStart(2, "0")).join(""); };

// ---------- Tapeten ----------
const svgUrl = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/%20/g, " ").replace(/%3D/g, "=").replace(/%3A/g, ":").replace(/%2F/g, "/")}")`;
function tapeteUrl(b, farbeA, farbeB, deckkraft = 0.34) {
  const m = b.m.replace(/"A"/g, `"${farbeA}"`).replace(/"B"/g, `"${farbeB}"`);
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="${b.k}" height="${b.h || b.k}" viewBox="0 0 ${b.k} ${b.h || b.k}"><g opacity="${deckkraft}">${m}</g></svg>`);
}
function tapeteAnwenden() {
  const el = document.documentElement;
  const b = belohnung(schatzAusgeruestet("muster"));
  if (!b || !b.m) { el.removeAttribute("data-tapete"); el.style.removeProperty("--tapete"); el.style.removeProperty("--tapete-g"); return; }
  const stil = getComputedStyle(el);
  const farbe = (name, ersatz) => { const w = stil.getPropertyValue(name).trim(); return /^#[0-9a-f]{6}$/i.test(w) ? w : ersatz; };
  const d = belohnung(schatzAusgeruestet("design"));
  const f = d && !d.alt ? designFarben(d) : null;
  el.style.setProperty("--tapete", tapeteUrl(b, f ? f.a : farbe("--d-a", "#ff8cc6"), f ? f.b : farbe("--d-b", "#b69cff")));
  el.style.setProperty("--tapete-g", `${b.k}px ${b.h || b.k}px`);
  el.setAttribute("data-tapete", schatzSchillert(b.id) ? "schillert" : "an");
}

// ---------- Himmel ----------
// zeichen, farben, gang: steigen | fallen | ziehen | funkeln (für himmel() in js/kawaii.js)
function kawaiiHimmel() {
  const b = belohnung(schatzAusgeruestet("himmel"));
  return b && b.zeichen ? { ...b, schillert: schatzSchillert(b.id) } : null;
}

// ---------- Mauszeiger ----------
function zeigerSvg(b, hand) {
  const [f, r] = b.farben;
  return hand
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14.5" fill="${r}" stroke="${f}" stroke-width="2.5"/><text x="16" y="22" font-size="17" text-anchor="middle">${b.emoji}</text></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M4 3v20l5.5-5.2 3.8 8 3.6-1.7-3.8-7.8H21z" fill="${f}" stroke="${r}" stroke-width="2" stroke-linejoin="round"/><text x="23.5" y="30" font-size="13" text-anchor="middle">${b.emoji}</text></svg>`;
}
function zeigerAnwenden() {
  const el = document.documentElement;
  const b = belohnung(schatzAusgeruestet("zeiger"));
  if (!b || !b.farben) { el.removeAttribute("data-zeiger"); el.style.removeProperty("--zeiger"); el.style.removeProperty("--zeiger-hand"); return; }
  el.style.setProperty("--zeiger", `${svgUrl(zeigerSvg(b, false))} 4 3`);
  el.style.setProperty("--zeiger-hand", `${svgUrl(zeigerSvg(b, true))} 16 14`);
  el.setAttribute("data-zeiger", schatzSchillert(b.id) ? "schillert" : "an");
}
