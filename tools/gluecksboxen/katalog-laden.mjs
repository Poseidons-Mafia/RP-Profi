// Lädt den Glücksboxen-Katalog (js/kawaii-katalog*.js) außerhalb des Browsers.
// Benutzt von katalog-sql.mjs, rezepte.mjs, wirtschaft.mjs und zeit-vergleich.mjs
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

export const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lies = (datei) => readFileSync(path.join(WURZEL, datei), "utf8");

export function katalogLaden() {
  const teile = readdirSync(path.join(WURZEL, "js")).filter((d) => /^kawaii-katalog-[a-z0-9]+\.js$/.test(d)).sort();
  // Nur, was in index.html eingebunden ist, zählt – sonst fehlte das Stück im Browser
  const liste = ((/KATALOG_TEILE = "([^"]+)"/.exec(lies("index.html")) || [])[1] || "").split(" ");
  const fehlt = teile.filter((d) => !liste.includes(d.slice(15, -3)));
  const mochi = /const MOCHI_SVG = `([\s\S]*?)`;/.exec(lies("js/kawaii-mochi.js"));
  const toene = lies("js/kawaii-toene.js");
  const klick = /const KAWAII_KLICK = \{([\s\S]*?)\n\};/.exec(toene);
  const quelle = [
    `const MOCHI_SVG = ${JSON.stringify(mochi ? mochi[1] : "")};`,
    lies("js/kawaii-katalog.js"), ...teile.map((d) => lies(`js/${d}`)),
    lies("js/kawaii-garderobe.js"), lies("js/kawaii-tapeten.js"), lies("js/kawaii-klangkiste.js"),
    `katalogFertig();
     ({ SELTENHEITEN, BOXEN, BOX_GRUPPEN, SCHATZ_TYPEN, ALBEN, ALBUM_NACH_ID, BELOHNUNGEN, BELOHNUNG_NACH_ID, imAlbum, istUnterwegs, zeitText, zeitWechsel, berlinZeit, WANDEL, wandeln, wandelGestalt, AUFGABEN, aufgabeText,
        FELL_MUSTER, TIER_FORM, TIER_OHREN, TIER_SCHWANZ, TIER_FLUEGEL, TIER_MUSTER, TIER_EXTRA, tierBild, mochiBild, hutZeichnung, tapeteUrl, zeigerSvg, designFarben, fbKontrast, notenLesen, KW_WELLEN })`,
  ].join("\n;\n");
  const k = vm.runInNewContext(quelle, { console, Intl, Date, Math, encodeURIComponent }, { filename: "katalog" });
  k.klickHandarbeit = new Set([...(klick ? klick[1] : "").matchAll(/^\s{2}([a-z0-9]+)[:(]/gm)].map((m) => m[1]));
  k.css = readdirSync(path.join(WURZEL, "css")).filter((d) => d.endsWith(".css")).map((d) => lies(`css/${d}`)).join("\n");
  k.nichtEingebunden = fehlt;
  k.lies = lies;
  return k;
}
