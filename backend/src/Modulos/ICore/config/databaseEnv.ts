/**
 * Configuração MySQL a partir de variáveis de ambiente.
 *
 * **Ambiente**
 * - `NODE_ENV=production` — servidor em produção (Hostinger, Coolify, etc.).
 * - Omitido ou `development` — desenvolvimento local (localhost).
 *
 * **Ligação**
 * - Sempre se usa `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_NAME_2` como base.
 * - Em **produção**, se existir valor não vazio em `DB_PROD_*`, esse valor substitui o correspondente `DB_*`
 *   (permite ter no mesmo `.env` exemplos locais e overrides só para produção).
 *
 * HTTP Basic em POST /usuarios/login (ver Auth/basicLoginMiddleware.ts):
 * - LOGIN_BASIC_USER_1, LOGIN_BASIC_PASSWORD_1 (obrigatório mínimo)
 * - LOGIN_BASIC_USER_2, LOGIN_BASIC_PASSWORD_2 (opcional, segundo par)
 *
 * Anti força bruta (ver Auth/loginRateLimit.ts):
 * - LOGIN_RATE_WINDOW_MS, LOGIN_RATE_MAX_PER_WINDOW, LOGIN_RATE_HOURLY_MAX
 * - FORGOT_PASSWORD_RATE_MAX_PER_HOUR, RESET_PASSWORD_RATE_MAX_PER_HOUR (opcional)
 * - LOGIN_FAILED_DELAY_MS — atraso em ms após falha de login (default 400)
 */

function parsePort(raw: string | undefined, fallback: number): number {
  const n = parseInt(raw ?? "", 10);
  if (!Number.isFinite(n) || n < 1 || n > 65535) return fallback;
  return n;
}

function isProductionNode(): boolean {
  return process.env.NODE_ENV === "production";
}

/** Em produção: `prodKey` se definido e não vazio; caso contrário `localKey`. Fora de produção: só `localKey`. */
function pickString(localKey: string, prodKey: string, fallback: string): string {
  if (isProductionNode()) {
    const prod = process.env[prodKey]?.trim();
    if (prod) return prod;
  }
  return process.env[localKey]?.trim() || fallback;
}

/** Palavra-passe: em produção `DB_PROD_PASSWORD` tem prioridade se definida (incl. string vazia explícita). */
function pickPassword(): string {
  if (isProductionNode() && process.env.DB_PROD_PASSWORD !== undefined) {
    return process.env.DB_PROD_PASSWORD;
  }
  return process.env.DB_PASSWORD ?? "";
}

/** Porta: em produção `DB_PROD_PORT` se definida e válida. */
function pickPort(fallback: number): number {
  if (isProductionNode()) {
    const prod = process.env.DB_PROD_PORT?.trim();
    if (prod) return parsePort(prod, fallback);
  }
  return parsePort(process.env.DB_PORT, fallback);
}

function parsePoolLimit(raw: string | undefined, fallback: number): number {
  const n = parseInt(raw ?? "", 10);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return n;
}

/** Limite de ligações do pool: em produção `DB_PROD_POOL_LIMIT` se definido. */
export function getDbPoolLimit(): number {
  if (isProductionNode()) {
    const prod = process.env.DB_PROD_POOL_LIMIT?.trim();
    if (prod) return parsePoolLimit(prod, 10);
  }
  return parsePoolLimit(process.env.DB_POOL_LIMIT, 10);
}

/** Indica se a app está configurada como produção (útil para logs). */
export function isDatabaseConfigProduction(): boolean {
  return isProductionNode();
}

/** Opções comuns ao servidor MySQL (host, port, user, password). */
export function getMysqlServerConfig(): {
  host: string;
  port: number;
  user: string;
  password: string;
} {
  return {
    host: pickString("DB_HOST", "DB_PROD_HOST", "localhost"),
    port: pickPort(3306),
    user: pickString("DB_USER", "DB_PROD_USER", "root"),
    password: pickPassword(),
  };
}

/** Nome da base primária (utilizadores, grupos, permissões). */
export function getDbPrimaryDatabaseName(): string {
  return pickString("DB_NAME", "DB_PROD_NAME", "IEscolaUser");
}

/** Nome da base secundária por defeito (documentos, clientes, RH por tenant, etc.). */
export function getDbSecondaryDefaultName(): string {
  return pickString("DB_NAME_2", "DB_PROD_NAME_2", "IEscola");
}
