import { sanitizeNifSegment } from "./uploadPaths.js";

/** Prefixo das bases por tenant (`IEscola_<NIF>`). */
export const TENANT_DB_PREFIX = "IEscola_";

/** Nomes aceites para pool MySQL vindos do JWT (`databaseNif`). */
export const TENANT_DATABASE_NAME_REGEX = /^IEscola_[a-zA-Z0-9]{1,64}$/;

const DEV_JWT_SECRET = "E970C426-D714-48BA-8866-21131672438D";

export function isProductionNode(): boolean {
  return process.env.NODE_ENV === "production";
}

/**
 * Constrói o nome do schema tenant a partir do NIF (apenas alfanuméricos no sufixo).
 * Deve coincidir com `UsuariosRepository.ExecutarDb`.
 */
export function buildTenantDatabaseNameFromNif(nif: string): string {
  return `${TENANT_DB_PREFIX}${sanitizeNifSegment(nif)}`;
}

export function isValidTenantDatabaseName(name: string): boolean {
  return TENANT_DATABASE_NAME_REGEX.test(String(name ?? "").trim());
}

/** Valida e devolve o nome trimado; lança se o formato for inválido (proteção contra JWT adulterado). */
export function assertValidTenantDatabaseName(name: string): string {
  const key = String(name ?? "").trim();
  if (!isValidTenantDatabaseName(key)) {
    throw new Error(
      "Nome de base de dados do tenant inválido. Formato esperado: IEscola_<NIF alfanumérico>.",
    );
  }
  return key;
}

/** Falha ao arrancar em produção se `JWT_SECRET` estiver ausente ou for o valor de desenvolvimento. */
export function assertJwtConfigAtStartup(): void {
  if (!isProductionNode()) return;

  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret === DEV_JWT_SECRET) {
    throw new Error(
      "JWT_SECRET obrigatório em produção (NODE_ENV=production). Defina um segredo forte no .env e não use o valor de desenvolvimento.",
    );
  }

  const refreshSecret = process.env.REFRESH_TOKEN_SECRET?.trim();
  const devRefresh = "dev-refresh-secret-change-me";
  if (!refreshSecret || refreshSecret === devRefresh) {
    throw new Error(
      "REFRESH_TOKEN_SECRET obrigatório em produção (NODE_ENV=production). Defina um segredo forte distinto de JWT_SECRET.",
    );
  }
}
