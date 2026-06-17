/**
 * Registo em memória de refresh tokens activos (rotação e revogação).
 * Para múltiplas instâncias, substituir por Redis ou tabela de sessões.
 */
interface RefreshEntry {
  userId: number;
  expiresAt: number;
}

const store = new Map<string, RefreshEntry>();

function purgeExpired(): void {
  const now = Date.now();
  for (const [jti, entry] of store) {
    if (entry.expiresAt <= now) store.delete(jti);
  }
}

export function registerRefreshToken(jti: string, userId: number, expiresAt: number): void {
  purgeExpired();
  store.set(jti, { userId, expiresAt });
}

export function isRefreshTokenActive(jti: string): boolean {
  purgeExpired();
  const entry = store.get(jti);
  if (!entry) return false;
  if (entry.expiresAt <= Date.now()) {
    store.delete(jti);
    return false;
  }
  return true;
}

export function revokeRefreshToken(jti: string): void {
  store.delete(jti);
}

export function revokeAllRefreshTokensForUser(userId: number): void {
  for (const [jti, entry] of store) {
    if (entry.userId === userId) store.delete(jti);
  }
}
