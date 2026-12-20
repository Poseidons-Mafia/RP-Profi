#!/usr/bin/env bash
# Stellt die Edge Function "discord-pruefung" (Discord-Mitgliedschaft nach der Anmeldung prüfen) in Supabase neu bereit.
# Nutzung: tools/deploy-discord-pruefung.sh   (Zugang läuft über den Proxy bzw. SUPABASE_ACCESS_TOKEN)
set -euo pipefail
cd "$(dirname "$0")/.."
REF="btpgnraeumxortphkpgz"
AUTH=()
[ -n "${SUPABASE_ACCESS_TOKEN:-}" ] && AUTH=(-H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN")
curl -sS --fail-with-body -X POST "https://api.supabase.com/v1/projects/$REF/functions/deploy?slug=discord-pruefung" \
  "${AUTH[@]}" \
  -F 'metadata={"name":"discord-pruefung","entrypoint_path":"index.ts","verify_jwt":false}' \
  -F "file=@supabase/functions/discord-pruefung/index.ts;filename=index.ts"
echo
