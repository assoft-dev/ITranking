import crypto from "node:crypto";
import type { Request } from "express";
import { getHmacNonceTtlMs } from "./hmacConfig.js";
import { getTenantHmacSecret } from "./tenantHmacSecret.js";

export type HmacValidateResult =
  | { ok: true }
  | { ok: false; status: 401 | 403; message: string };

const HEADER_SIGNATURE = "x-app-signature";
const HEADER_TIMESTAMP = "x-app-timestamp";
const HEADER_NONCE = "x-app-nonce";

const DEFAULT_CLOCK_SKEW_MS = 5 * 60 * 1000; // ±5min
const DEFAULT_NONCE_MAX_PER_TENANT = 5000;

type NonceBucket = {
  map: Map<string, number>;
  warnedTooBig?: boolean;
};

const nonceStore = new Map<string, NonceBucket>();

function nowMs(): number {
  return Date.now();
}

function getHeader(req: Request, name: string): string {
  const raw = req.headers[name] ?? (req.headers[name.toLowerCase()] as unknown);
  if (Array.isArray(raw)) return String(raw[0] ?? "").trim();
  return typeof raw === "string" ? raw.trim() : "";
}

function cleanExpired(bucket: NonceBucket, now: number): void {
  for (const [nonce, exp] of bucket.map.entries()) {
    if (exp <= now) bucket.map.delete(nonce);
  }
}

function registerNonceInMemory(
  tenantDb: string,
  nonce: string,
  now: number,
  ttlMs: number,
): HmacValidateResult {
  let bucket = nonceStore.get(tenantDb);
  if (!bucket) {
    bucket = { map: new Map() };
    nonceStore.set(tenantDb, bucket);
  }

  cleanExpired(bucket, now);
  if (bucket.map.has(nonce)) {
    return { ok: false, status: 403, message: "Nonce já usado (replay detectado)." };
  }

  if (bucket.map.size >= DEFAULT_NONCE_MAX_PER_TENANT) {
    if (!bucket.warnedTooBig) {
      bucket.warnedTooBig = true;
    }
    return { ok: false, status: 403, message: "Muitos nonces em memória (limite atingido)." };
  }

  bucket.map.set(nonce, now + ttlMs);
  return { ok: true };
}

function sha256Hex(buf: Buffer): string {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function timingSafeEqualHex(aHex: string, bHex: string): boolean {
  const a = Buffer.from(aHex, "hex");
  const b = Buffer.from(bHex, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function canonicalString(params: {
  method: string;
  path: string;
  timestamp: string;
  nonce: string;
  bodyHash: string;
}): string {
  return [
    params.method.toUpperCase(),
    params.path,
    params.timestamp,
    params.nonce,
    params.bodyHash,
  ].join("\n");
}

function normalizePath(req: Request): string {
  const raw = String(req.originalUrl ?? req.url ?? "");
  const idx = raw.indexOf("?");
  return idx >= 0 ? raw.slice(0, idx) : raw;
}

function shouldSkipHmac(req: Request): boolean {
  const p = normalizePath(req);

  const xrw = String(req.header("x-requested-with") ?? "").trim().toLowerCase();
  if (xrw === "xmlhttprequest") return true;

  const skipIps = process.env.HMAC_SKIP_IPS?.trim();
  if (skipIps) {
    const ip = String(req.ip ?? "").trim();
    if (ip) {
      const set = new Set(skipIps.split(",").map((s) => s.trim()).filter(Boolean));
      if (set.has(ip)) return true;
    }
  }

  if (p.startsWith("/uploads/")) return true;
  if (p === "/api/usuarios/login") return true;
  if (p === "/api/usuarios/forgot-password") return true;
  if (p === "/api/usuarios/reset-password") return true;
  if (p.startsWith("/api/keys")) return true;
  if (p.startsWith("/api/key-agt-produtor")) return true;

  return false;
}

export async function validateTenantHmacSignature(req: Request): Promise<HmacValidateResult> {
  if (shouldSkipHmac(req)) return { ok: true };

  const tenantDb = String(req.tenantDatabaseName ?? req.auth?.databaseNif ?? "").trim();
  if (!tenantDb) {
    return { ok: false, status: 401, message: "Tenant ausente no token." };
  }

  const signature = getHeader(req, HEADER_SIGNATURE);
  const tsRaw = getHeader(req, HEADER_TIMESTAMP);
  const nonce = getHeader(req, HEADER_NONCE);

  if (!signature) return { ok: false, status: 401, message: "Assinatura não enviada (x-app-signature)." };
  if (!tsRaw) return { ok: false, status: 401, message: "Timestamp não enviado (x-app-timestamp)." };
  if (!nonce) return { ok: false, status: 401, message: "Nonce não enviado (x-app-nonce)." };

  const ts = Number(tsRaw);
  if (!Number.isFinite(ts) || ts < 1) {
    return { ok: false, status: 401, message: "Timestamp inválido (x-app-timestamp)." };
  }

  const now = nowMs();
  if (Math.abs(now - ts) > DEFAULT_CLOCK_SKEW_MS) {
    return { ok: false, status: 401, message: "Timestamp fora da janela de tolerância." };
  }

  const nonceTtlMs = getHmacNonceTtlMs();
  const nonceResult = registerNonceInMemory(tenantDb, nonce, now, nonceTtlMs);
  if (!nonceResult.ok) return nonceResult;

  const secret = await getTenantHmacSecret(tenantDb);
  if (!secret) {
    return { ok: false, status: 403, message: "Segredo HMAC não configurado para este tenant." };
  }

  const rawBody = req.rawBody ?? Buffer.from("");
  const bodyHash = rawBody.length ? sha256Hex(rawBody) : "";
  const method = String(req.method ?? "GET");
  const path = normalizePath(req);

  const canonical = canonicalString({
    method,
    path,
    timestamp: String(Math.trunc(ts)),
    nonce,
    bodyHash,
  });

  const expected = crypto.createHmac("sha256", secret).update(canonical, "utf8").digest("hex");

  try {
    if (!timingSafeEqualHex(expected, signature)) {
      return { ok: false, status: 403, message: "Assinatura inválida." };
    }
  } catch {
    return { ok: false, status: 403, message: "Assinatura inválida." };
  }

  return { ok: true };
}
