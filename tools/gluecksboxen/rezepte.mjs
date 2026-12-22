#!/usr/bin/env node
// Rezepte für Nigels Teekessel (tools/gluecksboxen/rezepte.b64) – Achtung, verrät alles!
//   node tools/gluecksboxen/rezepte.mjs                                zeigt alle
//   node tools/gluecksboxen/rezepte.mjs st-kaffee st-softeis st-eiskaffee   fügt eins hinzu (oder ändert das Ergebnis)
//   node tools/gluecksboxen/rezepte.mjs --weg st-kaffee st-softeis          entfernt eins
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { katalogLaden, WURZEL } from "./katalog-laden.mjs";
const datei = path.join(WURZEL, "tools/gluecksboxen/rezepte.b64");
let liste = existsSync(datei) ? JSON.parse(Buffer.from(readFileSync(datei, "utf8"), "base64").toString("utf8")) : [];
const arg = process.argv.slice(2);
if (!arg.length) {
  const k = katalogLaden(), n = (id) => { const b = k.BELOHNUNG_NACH_ID.get(id); return b ? `${b.emoji} ${b.name}` : `?? ${id}`; };
  for (const [a, b, e] of liste) console.log(`${n(a)}  +  ${n(b)}  =  ${n(e)}`);
} else {
  const weg = arg[0] === "--weg", [a, b, e] = weg ? arg.slice(1) : arg;
  liste = liste.filter((r) => !([r[0], r[1]].includes(a) && [r[0], r[1]].includes(b)));
  if (!weg) liste.push([...[a, b].sort(), e]);
  speichern(liste);
}
export function speichern(l) { writeFileSync(datei, Buffer.from(JSON.stringify(l)).toString("base64").replace(/(.{120})/g, "$1\n") + "\n"); console.log(`${l.length} Rezepte gespeichert`); }
