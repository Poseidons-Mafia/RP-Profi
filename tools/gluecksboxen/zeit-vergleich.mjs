// Vergleicht die Zeitfenster der Flüchtigen: istUnterwegs() im Browser und kawaii_unterwegs() in der Datenbank
import { execFileSync } from "node:child_process";
import { katalogLaden } from "./katalog-laden.mjs";
const k = katalogLaden();
const stuecke = k.BELOHNUNGEN.filter((b) => b.zeit);
// 3000 Zeitpunkte über drei Jahre, dazu alle Grenzen rund um Mitternacht und Monatswechsel
const zeiten = Array.from({ length: 2600 }, (_, i) => Date.UTC(2026, 0, 1) + i * 607 * 6e4);
for (let m = 0; m < 36; m++) for (const d of [-1, 0, 1, 61, 660, 670, 681]) zeiten.push(Date.UTC(2026, m, 1) + d * 6e4);
const iso = (z) => new Date(z).toISOString().slice(0, 16).replace("T", " ");
const sql = `select string_agg(case when public.kawaii_unterwegs(b.zeit, z::timestamp) then '1' else '0' end, '' order by n, b.id collate "C") from public.kawaii_belohnungen b, unnest(array[${zeiten.map((z) => `'${iso(z)}'`).join(",")}]) with ordinality v(z, n) where b.zeit is not null`;
const db = execFileSync("psql", ["-d", process.argv[2], "-Atq", "-f", "-"], { encoding: "utf8", input: sql + ";", maxBuffer: 1e8 }).trim();
const sortiert = [...stuecke].sort((a, b) => (a.id < b.id ? -1 : 1));
let falsch = 0, i = 0;
for (const z of zeiten) for (const b of sortiert) if ((db[i++] === "1") !== k.istUnterwegs(b.zeit, z) && falsch++ < 5) console.error(`anders: ${b.id} um ${iso(z)}`);
if (falsch || i !== db.length) { console.error(`FEHLER: ${falsch} von ${i} Zeitfenstern unterschiedlich`); process.exit(1); }
console.log(`ok  ${i} Zeitfenster im Browser und in der Datenbank gleich`);
