/** TTL por defeito do cache de segredo HMAC por tenant (segundos). */
export function getHmacSecretCacheTtlSec(): number {
  const n = Number(process.env.CACHE_HMAC_SECRET_TTL_SEC ?? "300");
  if (!Number.isFinite(n) || n < 1) return 300;
  return Math.min(Math.floor(n), 86_400);
}

/** TTL dos nonces HMAC anti-replay (milissegundos). */
export function getHmacNonceTtlMs(): number {
  const n = Number(process.env.HMAC_NONCE_TTL_MS ?? String(10 * 60 * 1000));
  if (!Number.isFinite(n) || n < 60_000) return 10 * 60 * 1000;
  return Math.min(Math.floor(n), 3_600_000);
}
