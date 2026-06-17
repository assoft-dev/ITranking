import crypto from "node:crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "node:path";
import { getTenantKeysDir, sanitizeNifSegment } from "../Helps/uploadPaths.js";
import { getHmacSecretCacheTtlSec } from "./hmacConfig.js";

const APP_KEYS_SUBDIR = "App";
const HMAC_SECRET_FILENAME = "HmacSecret.txt";
const MIN_HMAC_SECRET_LENGTH = 8;

type SecretCacheEntry = { value: string; exp: number };
const secretCache = new Map<string, SecretCacheEntry>();

function getDefaultHmacSecretFromEnv(): string | null {
  const raw =
    process.env.HMAC_SECRET_DEFAULT?.trim() ||
    process.env.DEFAULT_TENANT_HMAC_SECRET?.trim() ||
    "";
  return raw || null;
}

function tenantNifFromDatabaseName(tenantDbName: string): string {
  const raw = String(tenantDbName ?? "").trim();
  const m = /IEscola_(.+)$/i.exec(raw);
  const candidate = (m?.[1] ?? raw).trim();
  return sanitizeNifSegment(candidate);
}

function secretPathForTenantDb(tenantDbName: string): string {
  const nif = tenantNifFromDatabaseName(tenantDbName);
  return path.join(getTenantKeysDir(nif), APP_KEYS_SUBDIR, HMAC_SECRET_FILENAME);
}

async function readTenantHmacSecretFromDisk(tenantDbName: string): Promise<string | null> {
  const p = secretPathForTenantDb(tenantDbName);
  try {
    const buf = await readFile(p);
    const s = buf.toString("utf8").trim();
    return s || null;
  } catch (e: unknown) {
    const code = (e as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") return null;
    throw e;
  }
}

function generateRandomHmacSecret(): string {
  return crypto.randomBytes(24).toString("base64url");
}

function getCachedSecret(tenantDbName: string): string | null {
  const entry = secretCache.get(tenantDbName);
  if (!entry) return null;
  if (entry.exp <= Date.now()) {
    secretCache.delete(tenantDbName);
    return null;
  }
  return entry.value;
}

function setCachedSecret(tenantDbName: string, secret: string): void {
  const ttlSec = getHmacSecretCacheTtlSec();
  secretCache.set(tenantDbName, {
    value: secret,
    exp: Date.now() + ttlSec * 1000,
  });
}

function invalidateHmacSecretCache(tenantDbName: string): void {
  secretCache.delete(tenantDbName);
}

/**
 * Garante `uploads/<NIF>/Keys/App/HmacSecret.txt` ao provisionar o tenant.
 * Usa `HMAC_SECRET_DEFAULT` se definido; caso contrário gera um segredo único.
 */
export async function ensureTenantHmacSecret(tenantDbName: string): Promise<string | null> {
  const existing = await getTenantHmacSecret(tenantDbName);
  if (existing) return existing;

  const fromEnv = getDefaultHmacSecretFromEnv();
  const secret = fromEnv ?? generateRandomHmacSecret();
  await setTenantHmacSecret(tenantDbName, secret);

  if (!fromEnv) {
    console.warn(
      `[HMAC] Segredo gerado para ${tenantDbName} em ${secretPathForTenantDb(tenantDbName)}. ` +
        "Defina HMAC_SECRET_DEFAULT no .env para usar o mesmo valor em todos os tenants (dev/mobile).",
    );
  }

  return secret;
}

export async function getTenantHmacSecret(tenantDbName: string): Promise<string | null> {
  const cached = getCachedSecret(tenantDbName);
  if (cached) return cached;

  const fromDisk = await readTenantHmacSecretFromDisk(tenantDbName);
  if (fromDisk) {
    setCachedSecret(tenantDbName, fromDisk);
    return fromDisk;
  }

  const fromEnv = getDefaultHmacSecretFromEnv();
  if (fromEnv) {
    await setTenantHmacSecret(tenantDbName, fromEnv);
    return fromEnv;
  }

  return null;
}

export async function setTenantHmacSecret(tenantDbName: string, secret: string): Promise<void> {
  const s = String(secret ?? "").trim();
  if (s.length < MIN_HMAC_SECRET_LENGTH) {
    throw new Error(
      `Segredo HMAC demasiado curto. Use pelo menos ${MIN_HMAC_SECRET_LENGTH} caracteres.`,
    );
  }
  const p = secretPathForTenantDb(tenantDbName);
  await mkdir(path.dirname(p), { recursive: true });
  await writeFile(p, `${s}\n`, { encoding: "utf8" });
  invalidateHmacSecretCache(tenantDbName);
  setCachedSecret(tenantDbName, s);
}
