import { createHash } from "crypto";

/**
 * Gera hash MD5 da senha (para armazenamento e comparação).
 */
export function hashSenha(senha: string): string {
  return createHash("md5").update(senha, "utf8").digest("hex");
}
