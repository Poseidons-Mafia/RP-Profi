#!/usr/bin/env bash
# Stellt die Edge Function "google-docs" (Google Docs anlegen) in Supabase neu bereit.
# Nutzung: tools/deploy-google-docs.sh   (Zugang läuft über den Proxy bzw. SUPABASE_ACCESS_TOKEN)
set -euo pipefail
cd "$(dirname "$0")/.."
REF="btpgnraeumxortphkpgz"
AUTH=()
[ -n "${SUPABASE_ACCESS_TOKEN:-}" ] && AUTH=(-H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN")
curl -sS --fail-with-body -X POST "https://api.supabase.com/v1/projects/$REF/functions/deploy?slug=google-docs" \
  "${AUTH[@]}" \
  -F 'metadata={"name":"google-docs","entrypoint_path":"index.ts","verify_jwt":false}' \
  -F "file=@supabase/functions/google-docs/index.ts;filename=index.ts"
echo
