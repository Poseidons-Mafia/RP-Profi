#!/bin/bash
# =============================================================
#  Wiwang Law – Test für Update 11 (Discord-Login & Charaktere)
#  Update 12 (Mandantenportal), Update 20 (Mandantenportal 2.0) und
#  Update 22 (Portal der Staatsanwaltschaft)
#  Baut in einer LOKALEN Postgres-Datenbank die Supabase-Umgebung
#  nach, spielt alle supabase-*.sql ein und prüft die Abläufe
#  (Registrierung, Freigabe, Wechsel, Übernahme, Sperren, Rechte).
#  Berührt NIE die Live-Datenbank.
#
#  Aufruf: PGHOST=… PGPORT=… PGUSER=postgres ./tools/test-konten/run.sh
# =============================================================
set -euo pipefail
cd "$(dirname "$0")/../.."
case "${PGHOST:-}" in
  ""|localhost|127.0.0.1|::1|/*) ;;
  *) echo "ABBRUCH: PGHOST=${PGHOST} ist kein lokaler Host – Test darf nie gegen Remote-DB laufen." >&2; exit 1 ;;
esac
DB=wiwang_test
psql -v ON_ERROR_STOP=1 -qc "drop database if exists $DB" -c "create database $DB" >/dev/null
psql -d $DB -q -v ON_ERROR_STOP=1 -f tools/test-konten/00-supabase-nachbau.sql >/dev/null
# Update 28 (Zeitplan für Nigel auf Discord) braucht pg_cron/pg_net/Vault und wird hier nicht getestet.
for f in supabase.sql supabase-nutzerverwaltung.sql supabase-update-{2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,29}.sql; do
  psql -d $DB -q -v ON_ERROR_STOP=1 -f "$f" >/dev/null 2>&1 || { echo "FEHLER beim Einspielen von $f"; exit 1; }
done
for n in 11 12 20 22 26 29; do
  psql -d $DB -q -v ON_ERROR_STOP=1 -f supabase-update-$n.sql >/dev/null 2>&1 || { echo "Update $n nicht mehrfach ausführbar"; exit 1; }
done
for f in tools/test-konten/10-szenario.sql tools/test-konten/20-mandantenportal.sql tools/test-konten/30-portal-anliegen.sql tools/test-konten/40-sta-portal.sql; do
  echo "=== $f"
  out=$(psql -d $DB -v ON_ERROR_STOP=1 -f "$f" 2>&1) || { echo "$out"; echo "FEHLER in $f"; exit 1; }
  printf '%s\n' "$out" | grep -E "NOTICE:  ok|ERROR|ALLE TESTS" | sed 's/^.*NOTICE:  //' || true
done
