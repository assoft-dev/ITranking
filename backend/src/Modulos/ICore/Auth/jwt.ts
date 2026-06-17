import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import {
  assertValidTenantDatabaseName,
  isProductionNode,
} from "../Helps/tenantDatabaseName.js";

const DEV_JWT_SECRET = "dev-secret-change-me";
const DEV_REFRESH_SECRET = "dev-refresh-secret-change-me";

export type TokenType = "access" | "refresh";

export interface JwtPayload {
  UsuariosID: number;
  FirstName: string;
  LastName: string;
  Email: string;
  GruposID: number;
  NIF: string;
  databaseNif: string;
  ImagemURL?: string | null;
  GruposDescricao?: string | null;
  /** Acesso à área `/admin` (master). */
  userMaster?: boolean;
}

interface SignedJwtPayload extends JwtPayload {
  typ: TokenType;
  jti?: string;
}

export interface CreatedRefreshToken {
  token: string;
  jti: string;
  expiresAt: number;
  maxAgeMs: number;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (isProductionNode()) {
    if (!secret || secret === DEV_JWT_SECRET) {
      throw new Error("JWT_SECRET não configurado para produção.");
    }
    return secret;
  }
  return secret || DEV_JWT_SECRET;
}

function getRefreshSecret(): string {
  const secret = process.env.REFRESH_TOKEN_SECRET?.trim();
  if (isProductionNode()) {
    if (!secret || secret === DEV_REFRESH_SECRET) {
      throw new Error("REFRESH_TOKEN_SECRET não configurado para produção.");
    }
    return secret;
  }
  return secret || DEV_REFRESH_SECRET;
}

function normalizeJwtPayload(payload: JwtPayload): JwtPayload {
  const databaseNif = payload.databaseNif?.trim();
  if (databaseNif) {
    assertValidTenantDatabaseName(databaseNif);
  }
  return payload;
}

function parseDurationMs(value: string, unit: "m" | "h" | "d"): number {
  const n = Number.parseInt(value, 10);
  if (!Number.isFinite(n) || n < 1) {
    if (unit === "m") return 15 * 60 * 1000;
    if (unit === "h") return 48 * 60 * 60 * 1000;
    return 7 * 24 * 60 * 60 * 1000;
  }
  if (unit === "m") return n * 60 * 1000;
  if (unit === "h") return n * 60 * 60 * 1000;
  return n * 24 * 60 * 60 * 1000;
}

function getAccessExpiresIn(): string {
  return process.env.JWT_EXPIRES_IN ?? "15m";
}

function getRefreshExpiresIn(): string {
  return process.env.REFRESH_TOKEN_EXPIRES_IN ?? "7d";
}

function assertTokenType(decoded: SignedJwtPayload, expected: TokenType): void {
  if (decoded.typ && decoded.typ !== expected) {
    throw new Error(`Tipo de token inválido (esperado ${expected}).`);
  }
}

/** Remove claims JWT registadas antes de voltar a assinar (evita conflito com `expiresIn`). */
function toJwtPayload(decoded: SignedJwtPayload): JwtPayload {
  const {
    typ: _typ,
    jti: _jti,
    exp: _exp,
    iat: _iat,
    nbf: _nbf,
    aud: _aud,
    iss: _iss,
    sub: _sub,
    ...payload
  } = decoded as SignedJwtPayload & Record<string, unknown>;
  return normalizeJwtPayload(payload as JwtPayload);
}

export function signAccessToken(payload: JwtPayload): string {
  const expiresIn = getAccessExpiresIn();
  const secret = getJwtSecret();
  const safePayload = normalizeJwtPayload(payload);
  return jwt.sign({ ...safePayload, typ: "access" }, secret, {
    expiresIn: expiresIn as `${number}m` | `${number}h` | `${number}d`,
  });
}

/** Alias retrocompatível — emite access token. */
export function signJwt(payload: JwtPayload): string {
  return signAccessToken(payload);
}

export function createRefreshToken(payload: JwtPayload): CreatedRefreshToken {
  const expiresIn = getRefreshExpiresIn();
  const secret = getRefreshSecret();
  const safePayload = normalizeJwtPayload(payload);
  const jti = crypto.randomUUID();
  const token = jwt.sign({ ...safePayload, typ: "refresh", jti }, secret, {
    expiresIn: expiresIn as `${number}m` | `${number}h` | `${number}d`,
  });
  const match = /^(\d+)([mdh])$/.exec(expiresIn);
  const maxAgeMs = match
    ? parseDurationMs(match[1]!, match[2] as "m" | "h" | "d")
    : 7 * 24 * 60 * 60 * 1000;

  return {
    token,
    jti,
    expiresAt: Date.now() + maxAgeMs,
    maxAgeMs,
  };
}

export function verifyJwt(token: string): JwtPayload {
  const secret = getJwtSecret();
  const decoded = jwt.verify(token, secret) as SignedJwtPayload;
  assertTokenType(decoded, "access");
  return toJwtPayload(decoded);
}

export function verifyRefreshToken(token: string): { payload: JwtPayload; jti: string } {
  const secret = getRefreshSecret();
  const decoded = jwt.verify(token, secret) as SignedJwtPayload;
  assertTokenType(decoded, "refresh");
  if (!decoded.jti) {
    throw new Error("Refresh token sem identificador.");
  }
  return { payload: toJwtPayload(decoded), jti: decoded.jti };
}
