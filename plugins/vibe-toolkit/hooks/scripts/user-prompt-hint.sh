#!/usr/bin/env bash
# UserPromptSubmit hook: una sola vez por sesión, inyecta un recordatorio
# breve sobre las reglas innegociables del vibe-starter.

set -u

# Marker file por sesión. Usamos CLAUDE_SESSION_ID si existe; si no, fallback a PID parent.
session_id="${CLAUDE_SESSION_ID:-$PPID}"
marker_dir="${TMPDIR:-/tmp}/vibe-starter-hints"
mkdir -p "$marker_dir"
marker="$marker_dir/${session_id}.shown"

if [ -f "$marker" ]; then
  exit 0
fi

touch "$marker"

app_name="${APP_NAME:-tu-app}"

cat <<EOF
<system-reminder>
🚦 Recordatorio vibe-toolkit (Olé Life):
- Tu app vive en github.com/Olelife/${app_name}. Sin repo Olelife, no se deploya.
- Deploy: Vercel del equipo "Olelife". Supabase: solo schema vibe_<app_name>, NUNCA 'public'.
- Antes del primer deploy: corré /vtv.
- Las 10 reglas innegociables y los docs están en el skill "ole-rules" del toolkit. Consultalo ante cualquier duda.
</system-reminder>
EOF

exit 0
