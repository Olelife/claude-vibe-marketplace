// Source of truth ÚNICA para patrones de "código sospechoso" en vibe-starter.
//
// Estos patrones también aparecen en:
//   - .claude/hooks/pre-tool-warn.sh líneas 105-117 (warnings de Claude Code)
//   - .claude/commands/check-sensitive.md (UI del slash-command)
//   - docs/03-datos-sensibles.md (documentación al usuario)
// Mantenelos sincronizados — los tests del scaffolding catchean drift.

// Tablas/prefijos de Supabase con datos personales o sensibles.
// Si referenciás cualquiera de estas desde `src/app/(public)/`, es un warning.
export const SENSITIVE_TABLES = [
  "users",
  "user_",
  "emails",
  "email_",
  "phones",
  "phone_",
  "clients",
  "client_",
  "leads",
  "lead_",
  "payments",
  "payment_",
  "customers",
  "customer_",
];

// Campos con datos personales. Si los ves en código de páginas públicas
// (acceso directo a un row), también es warning.
export const SENSITIVE_FIELDS = [
  "email",
  "phone",
  "document",
  "dni",
  "passport",
];

// Regex que mata todo: `create | alter | drop table [if not exists] public.*`.
// En migraciones de Supabase TODAS las tablas tienen que vivir en
// `vibe_<APP_NAME>`. Tocar `public` es la regla #4 violada y es HARD fail.
export const PUBLIC_SCHEMA_FORBIDDEN =
  /(create|alter|drop)\s+table\s+(if\s+(not\s+)?exists\s+)?public\./i;

/**
 * Compone el regex de `.from('<tabla-sensible>')` a partir de SENSITIVE_TABLES.
 * Match `.from(` con comilla simple, doble o backtick, y captura el nombre
 * de la tabla en el grupo 1 para reportar.
 *
 * @returns {RegExp}
 */
export function buildFromTableRegex() {
  // Escape básico para nombres con guión bajo final ("user_") — los tratamos
  // como prefijos: matchean "user_emails", "user_profiles", etc.
  const alternatives = SENSITIVE_TABLES.map((t) => {
    if (t.endsWith("_")) {
      return `${t}[a-z][a-z0-9_]*`;
    }
    return t;
  }).join("|");
  return new RegExp(`\\.from\\(\\s*["'\`](${alternatives})["'\`]`, "gi");
}

/**
 * Regex para detectar acceso directo a campos sensibles (`.email`, `.phone`,
 * etc) en código JSX/TS. Es ruidoso intencionalmente — preferimos
 * sobre-advertir según docs/03-datos-sensibles.md.
 *
 * @returns {RegExp}
 */
export function buildFieldAccessRegex() {
  const alternatives = SENSITIVE_FIELDS.join("|");
  return new RegExp(`\\.(${alternatives})\\b`, "g");
}

/**
 * Heurística para detectar valores reales (no placeholders) en `.env.example`.
 * Devuelve true si el valor parece un secreto real.
 *
 * @param {string} value
 * @returns {boolean}
 */
export function looksLikeRealSecret(value) {
  if (!value || value.trim() === "") return false;

  // Placeholders aceptados — todos sin underscore-de-tipo "_HERE" en el medio.
  if (/^(your[_-]|placeholder|example|<.+>|change[_-]?me|todo)/i.test(value))
    return false;
  if (/your.*here/i.test(value)) return false;
  if (/^xxx+$/i.test(value)) return false;

  // JWT (Supabase anon key, service role key)
  if (/^eyJ[A-Za-z0-9_-]+\./.test(value)) return true;

  // Tokens conocidos
  if (/^sk-[A-Za-z0-9_-]{20,}/.test(value)) return true; // OpenAI / Anthropic
  if (/^ghp_[A-Za-z0-9]{30,}/.test(value)) return true; // GitHub PAT
  if (/^xox[bpas]-[A-Za-z0-9-]+/.test(value)) return true; // Slack

  // URLs de Supabase prod (no localhost). Heurística: incluye `.supabase.co`.
  if (/https?:\/\/[a-z0-9-]+\.supabase\.co/i.test(value)) return true;

  return false;
}
