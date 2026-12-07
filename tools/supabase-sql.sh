#!/bin/bash
# =============================================================
#  Wiwang Law – SQL in der Supabase-Datenbank ausführen
#  Nutzt die Supabase-Verwaltungsschnittstelle (api.supabase.com).
#  Der Zugangsschlüssel wird von der Claude-Umgebung automatisch
#  mitgeschickt und steht nirgends im Code.
#
#  Aufruf:  ./tools/supabase-sql.sh datei.sql
#           ./tools/supabase-sql.sh "select 1"
# =============================================================
set -euo pipefail
REF="btpgnraeumxortphkpgz"   # Projekt "Wiwang Law Akten"
if [ $# -ne 1 ]; then echo "Aufruf: $0 <datei.sql | \"SQL\">" >&2; exit 1; fi
ARG="$1"   # in den Funktionen unten ist $1 nicht das Skript-Argument
if [ -f "$ARG" ]; then
  payload() { python3 -c 'import json,sys; print(json.dumps({"query": open(sys.argv[1], encoding="utf-8").read()}))' "$ARG"; }
elif [[ "$1" == *.sql ]]; then
  echo "Datei nicht gefunden: $1" >&2
  exit 1
else
  payload() { python3 -c 'import json,sys; print(json.dumps({"query": sys.argv[1]}))' "$ARG"; }
fi
TOKEN="${SUPABASE_ACCESS_TOKEN:-proxy-injected}"
payload |
curl -sS -m 180 --fail-with-body -X POST "https://api.supabase.com/v1/projects/$REF/database/query" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  --data-binary @-
echo
