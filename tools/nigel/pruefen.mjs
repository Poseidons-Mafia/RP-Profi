// Syntaxprüfung für Claude Code im Workflow „Nigel-Auftrag“ (läuft aus einer Kopie außerhalb des Repositorys).
// Ersetzt die frühere Freigabe „node --check …“: Die ließ sich mit „node --check --require ./datei.cjs …“
// zum Ausführen beliebigen Codes missbrauchen (samt Zugriff auf die Schlüssel des Workflows).
// Hier ist der Aufruf fest: nur „node --check <Datei>“, nur JavaScript-Dateien im Repository, ohne NODE_OPTIONS.
//
//   node <kopie>/tools/nigel/pruefen.mjs js/app.js [weitere Dateien …]
import { execFileSync } from "node:child_process";
import { existsSync, realpathSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";

const basis = realpathSync(process.cwd());
const dateien = process.argv.slice(2);
if (!dateien.length) { console.log("Aufruf: node …/pruefen.mjs <datei.js> [weitere Dateien …]"); process.exit(1); }
let fehler = 0;
for (const d of dateien) {
  let pfad = "";
  try { pfad = existsSync(d) ? realpathSync(resolve(d)) : ""; } catch { pfad = ""; }
  if (!pfad || !pfad.startsWith(basis + sep) || !/\.(m?js|cjs)$/i.test(pfad) || !statSync(pfad).isFile()) {
    console.log(`${d}: keine JavaScript-Datei in diesem Repository – nicht geprüft.`);
    fehler++;
    continue;
  }
  try {
    execFileSync(process.execPath, ["--check", pfad], { stdio: "inherit", env: { PATH: process.env.PATH || "" } });
    console.log(`${d}: Syntax in Ordnung.`);
  } catch { fehler++; }
}
process.exit(fehler ? 1 : 0);
