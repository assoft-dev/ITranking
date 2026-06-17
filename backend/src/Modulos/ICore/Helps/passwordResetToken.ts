import crypto from "crypto";

type ResetPurpose = "password_reset";

export type PasswordResetTokenPayload = {
  email: string;
  purpose: ResetPurpose;
  iat: number; // epoch seconds
  exp: number; // epoch seconds
};

function getSecret(): string {
  const secret = process.env.RESET_PASSWORD_SECRET ?? "";
  if (!secret || secret.trim().length < 16) {
    // Não expor detalhes ao cliente; este erro fica no backend/logs
    throw new Error("RESET_PASSWORD_SECRET não configurado (mínimo recomendado: 16+ chars).");
  }
  return secret;
}

function getKey32(): Buffer {
  // Deriva chave fixa de 32 bytes a partir do secret (independente do tamanho/formato).
  return crypto.createHash("sha256").update(getSecret(), "utf8").digest();
}

function b64urlEncode(buf: Buffer): string {
  return buf
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function b64urlDecode(input: string): Buffer {
  const s = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = s + "=".repeat((4 - (s.length % 4)) % 4);
  return Buffer.from(padded, "base64");
}

function nowEpochSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

function getExpiresMinutes(): number {
  const raw = process.env.RESET_PASSWORD_EXPIRES_MINUTES ?? "60";
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 5 || n > 24 * 60) return 60;
  return Math.floor(n);
}

export function createPasswordResetToken(email: string): string {
  const cleanEmail = String(email ?? "").trim().toLowerCase();
  if (!cleanEmail) throw new Error("Email inválido para token.");

  const iat = nowEpochSeconds();
  const exp = iat + getExpiresMinutes() * 60;
  const payload: PasswordResetTokenPayload = {
    email: cleanEmail,
    purpose: "password_reset",
    iat,
    exp,
  };

  const key = getKey32();
  const iv = crypto.randomBytes(12); // recomendado para GCM
  const aad = Buffer.from("isoft-reset-v1", "utf8");

  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(aad);
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(payload), "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  // Formato: v1.<iv>.<tag>.<ciphertext> (base64url)
  return `v1.${b64urlEncode(iv)}.${b64urlEncode(tag)}.${b64urlEncode(ciphertext)}`;
}

export function parsePasswordResetToken(token: string): PasswordResetTokenPayload {
  const raw = String(token ?? "").trim();
  const parts = raw.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") {
    throw new Error("Token inválido.");
  }

  const iv = b64urlDecode(parts[1]!);
  const tag = b64urlDecode(parts[2]!);
  const ciphertext = b64urlDecode(parts[3]!);

  if (iv.length !== 12) throw new Error("Token inválido.");
  if (tag.length !== 16) throw new Error("Token inválido.");
  if (ciphertext.length < 8) throw new Error("Token inválido.");

  const key = getKey32();
  const aad = Buffer.from("isoft-reset-v1", "utf8");

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAAD(aad);
  decipher.setAuthTag(tag);

  const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
  const payload = JSON.parse(plaintext) as PasswordResetTokenPayload;

  if (!payload || payload.purpose !== "password_reset") throw new Error("Token inválido.");
  if (!payload.email || typeof payload.email !== "string") throw new Error("Token inválido.");
  if (!payload.exp || typeof payload.exp !== "number") throw new Error("Token inválido.");

  const now = nowEpochSeconds();
  if (payload.exp < now) throw new Error("Token expirado.");
  return payload;
}

