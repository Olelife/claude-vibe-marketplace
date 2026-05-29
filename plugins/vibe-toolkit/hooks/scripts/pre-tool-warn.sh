#!/usr/bin/env bash
# PreToolUse hook for vibe-starter.
# Lee el JSON del tool input desde stdin y emite advertencias visibles
# cuando detecta acciones riesgosas. NUNCA bloquea — solo advierte.
#
# Salida en stderr para que aparezca en el transcript pero no rompa nada.

set -u

input="$(cat)"

emit() {
  echo "" >&2
  echo "⚠️  [vibe-starter guardrail] $1" >&2
  echo "" >&2
}

tool_name="$(printf '%s' "$input" | python3 -c 'import json,sys;d=json.load(sys.stdin);print(d.get("tool_name",""))' 2>/dev/null)"
tool_input="$(printf '%s' "$input" | python3 -c 'import json,sys;d=json.load(sys.stdin);print(json.dumps(d.get("tool_input",{})))' 2>/dev/null)"

# Helper: lee el Status: de VTV.md.
# Devuelve "MISSING" si el archivo no existe, o el valor del campo Status.
vtv_status() {
  local f="$CLAUDE_PROJECT_DIR/VTV.md"
  if [ ! -f "$f" ]; then
    echo "MISSING"
    return
  fi
  # Formato esperado: **Status:** VALOR
  sed -nE 's/^\*\*Status:\*\*[[:space:]]*(.*[^[:space:]])[[:space:]]*$/\1/p' "$f" | head -1
}

case "$tool_name" in
  Bash)
    cmd="$(printf '%s' "$tool_input" | python3 -c 'import json,sys;print(json.load(sys.stdin).get("command",""))' 2>/dev/null)"

    # git push: validar remote Olelife Y status VTV.
    if echo "$cmd" | grep -qE '^[[:space:]]*git[[:space:]]+push'; then
      remote_url="$(git -C "$CLAUDE_PROJECT_DIR" remote get-url origin 2>/dev/null || true)"
      if [ -n "$remote_url" ] && ! echo "$remote_url" | grep -qiE 'github\.com[:/]Olelife/'; then
        emit "Estás por hacer push a un remote que NO es Olelife: $remote_url. Mirá docs/02-github-vercel.md."
      fi
      if [ -z "$remote_url" ]; then
        emit "No hay remote 'origin'. Tu app DEBE vivir en github.com/Olelife/*. Pedile el repo a Ingeniería (docs/02-github-vercel.md)."
      fi
      # Validar VTV.
      status="$(vtv_status)"
      case "$status" in
        Building|Built|Shipped|"Graduated to Engineering")
          : # OK
          ;;
        MISSING)
          emit "VTV.md no existe. Corré /setup ANTES de pushear — no se puede vibecodear sin RFC."
          ;;
        NONE|Draft|"Open for Comments"|"")
          emit "Tu RFC está en status '$status'. Para pushear, tiene que estar al menos en 'Building'. Corré /vtv."
          ;;
        Abandoned)
          emit "Tu RFC está marcado como Abandoned. ¿Seguro querés pushear? Si retomás, corré /vtv para cambiar el status."
          ;;
      esac
    fi

    # operaciones destructivas
    if echo "$cmd" | grep -qE '(rm[[:space:]]+-rf|git[[:space:]]+reset[[:space:]]+--hard|git[[:space:]]+push[[:space:]]+.*--force)'; then
      emit "Comando destructivo detectado. Pará y confirmá con el usuario antes de seguir."
    fi

    # agregar .env al stage
    if echo "$cmd" | grep -qE 'git[[:space:]]+add[[:space:]]+.*\.env'; then
      emit "Estás por stagear un archivo .env. Esto puede filtrar secretos. Asegurate de que está en .gitignore."
    fi

    # npm install paquete no aprobado
    if echo "$cmd" | grep -qE '^[[:space:]]*npm[[:space:]]+(install|i|add)[[:space:]]+'; then
      allowed_file="$CLAUDE_PROJECT_DIR/.claude/allowed-deps.json"
      if [ -f "$allowed_file" ]; then
        rest="$(echo "$cmd" | sed -E 's/^[[:space:]]*npm[[:space:]]+(install|i|add)[[:space:]]+//')"
        for pkg in $rest; do
          case "$pkg" in
            --*|-*) continue ;;
            '2>&1'|'|'|'&&'|'||'|';'|'>'|'<'|tail|head|grep|cat) continue ;;
          esac
          # Quitar sufijo de versión (@1.2.3). Preserva scoped packages (@types/node).
          if echo "$pkg" | grep -qE '^@[^/]+/'; then
            name="$(echo "$pkg" | sed -E 's/@[0-9][^@]*$//')"
          else
            name="${pkg%%@*}"
          fi
          if ! grep -q "\"$name\"" "$allowed_file"; then
            emit "El paquete '$name' NO está en .claude/allowed-deps.json. Pasá por /vtv y dejalo justificado antes de instalarlo."
          fi
        done
      fi
    fi
    ;;

  Edit|Write|MultiEdit)
    file_path="$(printf '%s' "$tool_input" | python3 -c 'import json,sys;print(json.load(sys.stdin).get("file_path",""))' 2>/dev/null)"

    # VTV.md sólo se modifica vía /vtv. Si Claude lo edita directo, advertir fuerte.
    if echo "$file_path" | grep -qE '/VTV\.md$'; then
      emit "VTV.md es la fuente de verdad del estado del RFC y SOLO se actualiza vía /vtv (que llama al skill de Demian). Editarlo a mano puede dejar el repo desincronizado con el doc en Drive. Si estás corriendo /vtv, ignorá este aviso."
    fi

    # archivos críticos de auth/supabase/config/proxy
    case "$file_path" in
      */src/lib/auth/*|*/src/lib/supabase/*|*/src/config/access.ts|*/src/proxy.ts|*/src/middleware.ts|*/supabase/migrations/*)
        emit "Estás por modificar lógica crítica: $file_path. Releé docs/04-roles-y-secciones.md o docs/05-supabase.md y confirmá que entendés lo que hacés."
        ;;
    esac

    # archivos en (public)/ con queries sospechosas
    if echo "$file_path" | grep -qE '/src/app/\(public\)/'; then
      content="$(printf '%s' "$tool_input" | python3 -c 'import json,sys;d=json.load(sys.stdin);print(d.get("new_string","")+d.get("content",""))' 2>/dev/null)"
      if echo "$content" | grep -qiE "from\(['\"]?(users|emails|phones|leads|clients|payments|customers)"; then
        emit "Detecté una query a una tabla con datos personales/sensibles desde un archivo en (public)/. Esto es exactamente lo que NUNCA queremos. Leé docs/03-datos-sensibles.md antes de seguir."
      fi
    fi

    # migración con schema public
    if echo "$file_path" | grep -qE '/supabase/migrations/.*\.sql'; then
      content="$(printf '%s' "$tool_input" | python3 -c 'import json,sys;d=json.load(sys.stdin);print(d.get("new_string","")+d.get("content",""))' 2>/dev/null)"
      if echo "$content" | grep -qiE '(create|alter|drop)[[:space:]]+table[[:space:]]+(if[[:space:]]+not[[:space:]]+exists[[:space:]]+)?public\.'; then
        emit "Tu migración toca el schema 'public'. NUNCA. Todas las tablas van en 'vibe_<APP_NAME>'. Leé docs/05-supabase.md."
      fi
    fi
    ;;
esac

# Siempre exit 0 — los warnings son informativos, no bloquean.
exit 0
