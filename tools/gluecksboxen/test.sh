#!/bin/bash
# =============================================================
#  Glücksboxen: prüft supabase-update-36.sql in einer LOKALEN Postgres-Datenbank
#  (alle Grade, Boxen, Teekessel, Orden, Geschenke, Alben, Gleichzeitigkeit, Zeitfenster, Wirtschaft).
#  Berührt NIE die Live-Datenbank.
#  Aufruf: PGHOST=… PGUSER=postgres ./tools/gluecksboxen/test.sh
#  Mit VORLAGE_BEHALTEN=1 wird der Aufbau bis Update 35 wiederverwendet (schneller).
# =============================================================
set -euo pipefail
cd "$(dirname "$0")/../.."
case "${PGHOST:-}" in
  ""|localhost|127.0.0.1|::1|/*) ;;
  *) echo "ABBRUCH: PGHOST=${PGHOST} ist kein lokaler Host – Test darf nie gegen Remote-DB laufen." >&2; exit 1 ;;
esac
V=gluecksboxen_vorlage; DB=gluecksboxen_test
if [ -z "${VORLAGE_BEHALTEN:-}" ] || ! psql -Atqc "select 1 from pg_database where datname='$V' and datistemplate" | grep -q 1; then
  psql -q -c "update pg_database set datistemplate = false where datname='$V'" -c "drop database if exists $V" -c "drop database if exists $DB" 2>/dev/null
  psql -q -v ON_ERROR_STOP=1 -c "create database $V" >/dev/null
  for r in anon authenticated service_role supabase_auth_admin; do psql -qc "drop role if exists $r" 2>/dev/null || true; done
  psql -d $V -q -v ON_ERROR_STOP=1 -f tools/test-konten/00-supabase-nachbau.sql >/dev/null
  # Update 28 braucht pg_cron/pg_net/Vault, 30 baut darauf auf – beide haben mit den Glücksboxen nichts zu tun
  for f in supabase.sql supabase-nutzerverwaltung.sql supabase-update-{2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,29,31,32,33,34,35}.sql; do
    psql -d $V -q -v ON_ERROR_STOP=1 -f "$f" >/dev/null 2>&1 || { echo "FEHLER beim Einspielen von $f"; psql -d $V -q -v ON_ERROR_STOP=1 -f "$f" 2>&1 | grep -m3 ERROR; exit 1; }
  done
  psql -q -c "update pg_database set datistemplate = true where datname='$V'"
fi
psql -q -c "drop database if exists $DB" -c "create database $DB template $V" 2>/dev/null
psql -d $DB -q -v ON_ERROR_STOP=1 -f tools/gluecksboxen/test-vorher.sql >/dev/null
for i in 1 2; do
  psql -d $DB -q -v ON_ERROR_STOP=1 -f supabase-update-36.sql 2>&1 | grep -v "NOTICE\|skipping" || true
  [ "${PIPESTATUS[0]}" = 0 ] || { echo "Update 36, Durchlauf $i: fehlgeschlagen"; exit 1; }
done
echo "ok  Update 36 zweimal eingespielt"
# Ab hier vier voneinander unabhängige Teile gleichzeitig (die Gleichzeitigkeits-Probe auf einer eigenen Kopie)
psql -q -c "drop database if exists ${DB}_2" -c "create database ${DB}_2 template $DB" 2>/dev/null
AUS=$(mktemp -d); trap 'rm -rf "$AUS"' EXIT

regeln() {
  local out
  out=$(psql -d $DB -v ON_ERROR_STOP=1 -f tools/gluecksboxen/test.sql 2>&1) || { printf '%s\n' "$out" | tail -25; echo "FEHLER in test.sql"; return 1; }
  printf '%s\n' "$out" | grep -E "NOTICE:  ok|ALLE TESTS" | sed 's/^.*NOTICE:  //'
}
gleichzeitig() {
  # Gleichzeitigkeit: 12 Accounts greifen gleichzeitig nach demselben Unikat und Pokal und füllen denselben Kanzleischatz
  psql -d ${DB}_2 -q -v ON_ERROR_STOP=1 -c "delete from public.kawaii_unikate" -c "update public.kawaii_schatz set besitz = '{}', stats = '{}', mitleid = 0" -c "update public.kawaii_kanzleischatz set stand = 0, fertig = null" -c "delete from public.kawaii_kanzlei_beitraege"
  seq 1 12 | xargs -P 12 -I{} psql -d ${DB}_2 -Atq -v ON_ERROR_STOP=1 -c "select public.kawaii_fund(('cccccccc-0000-0000-0000-0000000000' || lpad('{}', 2, '0'))::uuid, '{\"unikat\":1}', null, 0, 'st-diamant')" -c "select public.kawaii_fund(('cccccccc-0000-0000-0000-0000000000' || lpad('{}', 2, '0'))::uuid, '{\"kanzlei\":1}', null, 0, 'st-weihnachtsfeier')" -c "select public.kawaii_fund(('cccccccc-0000-0000-0000-0000000000' || lpad('{}', 2, '0'))::uuid, '{\"wander\":1}', null, 0, 'st-goldlocher')" >/dev/null
  psql -d ${DB}_2 -Atq -v ON_ERROR_STOP=1 -c "do \$\$ declare n integer; begin
  select count(*) into n from public.kawaii_schatz where besitz ? 'st-diamant';
  if n <> 1 or (select count(*) from public.kawaii_unikate where id = 'st-diamant') <> 1 then raise exception 'Unikat % Mal vergeben', n; end if;
  if (select sum((stats->>'mythisch')::int) from public.kawaii_schatz) <> 11 then raise exception 'Ersatz fürs Unikat fehlt'; end if;
  select stand into n from public.kawaii_kanzleischatz where id = 'st-weihnachtsfeier';
  if n <> 12 or (select sum(anzahl) from public.kawaii_kanzlei_beitraege where id = 'st-weihnachtsfeier') <> 12 then raise exception 'Bausteine verloren: %', n; end if;
  if (select wechsel from public.kawaii_pokale where id = 'st-goldlocher') <> 11 or (select count(*) from public.kawaii_post where art = 'trost') <> 11 or (select count(distinct an) from public.kawaii_post where art = 'trost') <> 11
     or exists (select 1 from public.kawaii_post p join public.kawaii_pokale k on k.id = p.id and k.user_id = p.an) then raise exception 'Pokal oder Trostpreise durcheinander'; end if;
end \$\$"
  echo "ok  Gleichzeitig: Unikat nur einmal vergeben (die anderen bekommen etwas Mythisches), kein Baustein verloren, Pokal zieht 11-mal um und tröstet 11-mal"
}
regeln > "$AUS/1" 2>&1 & P1=$!
gleichzeitig > "$AUS/2" 2>&1 & P2=$!
# Zeitfenster: Browser und Datenbank müssen sich einig sein
node tools/gluecksboxen/zeit-vergleich.mjs ${DB}_2 > "$AUS/3" 2>&1 & P3=$!
node tools/gluecksboxen/wirtschaft.mjs > "$AUS/4" 2>&1 & P4=$!
schlecht=0
for n in 1 2 3 4; do p=P$n; wait "${!p}" || schlecht=1; cat "$AUS/$n"; done
exit $schlecht
