import type { Request, Response, NextFunction } from "express";
import { verifyJwt } from "./jwt.js";
import { sendError } from "../Helps/response.js";
import { validateTenantHmacSignature } from "./hmacSignature.js";

/**
 * Verifica JWT em `Authorization: Bearer …`, define `req.auth` e `req.tenantDatabaseName`
 * (nome do schema MySQL do tenant, vindo de `JwtPayload.databaseNif`) para uso em DbModels2.
 */
function normalizeIp(ip: string): string {
  const raw = String(ip ?? "").trim();
  if (!raw) return "";
  // Express em Windows/Node costuma devolver "::ffff:127.0.0.1" para IPv4-mapped.
  if (raw.startsWith("::ffff:")) return raw.slice("::ffff:".length);
  return raw;
}

function parseIpAllowlist(raw: string | undefined): Set<string> {
  const s = String(raw ?? "").trim();
  if (!s) return new Set();
  return new Set(
    s
      .split(",")
      .map((x) => normalizeIp(x))
      .map((x) => x.trim())
      .filter(Boolean),
  );
}

function isWebRequest(req: Request): boolean {
  const xrw = String(req.headers["x-requested-with"] ?? "").trim();
  if (xrw.toLowerCase() === "xmlhttprequest") return true;

  // Allowlist de IPs (ex.: reverse proxy / servidor web) para pular HMAC.
  // Env: WEB_TRUSTED_IPS=1.2.3.4,10.0.0.5
  const allow = parseIpAllowlist(process.env.WEB_TRUSTED_IPS);
  if (allow.size === 0) return false;

  const reqIp = normalizeIp(String(req.ip ?? ""));
  if (reqIp && allow.has(reqIp)) return true;

  // Se vier por proxy e `trust proxy` estiver ativo, o Express já define `req.ip`.
  // Ainda assim, consideramos o primeiro IP do X-Forwarded-For se existir.
  const xff = String(req.headers["x-forwarded-for"] ?? "").trim();
  if (xff) {
    const first = normalizeIp(xff.split(",")[0] ?? "");
    if (first && allow.has(first)) return true;
  }

  return false;
}

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    sendError(res, 401, "Token de autenticação ausente ou inválido");
    return;
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyJwt(token);
    req.auth = payload;
    const tenantDb = payload.databaseNif?.trim();
    if (tenantDb) {
      req.tenantDatabaseName = tenantDb;
    } else {
      delete req.tenantDatabaseName;
    }

    void (async () => {
      // Objetivo: HMAC apenas para mobile. Web passa por JWT normal.
      if (isWebRequest(req)) {
        next();
        return;
      }
      const hmac = await validateTenantHmacSignature(req);
      if (!hmac.ok) {
        sendError(res, hmac.status, hmac.message);
        return;
      }
      next();
    })();
  } catch (err) {
    const msg = String(err);
    if (msg.includes("tenant inválido") || msg.includes("IEscola_")) {
      sendError(res, 401, "Token com contexto de tenant inválido.");
      return;
    }
    if (msg.includes("JWT_SECRET")) {
      sendError(res, 500, "Configuração de autenticação inválida no servidor.");
      return;
    }
    sendError(res, 401, "Token inválido ou expirado");
  }
}
