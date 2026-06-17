import type { Request } from "express";
import { sanitizeNifSegment } from "./uploadPaths.js";

/** NIF do JWT (tenant autenticado). */
export function getNifFromAuth(req: Request): string {
  const nif = String(req.auth?.NIF ?? "").trim();
  if (!nif) throw new Error("NIF ausente no token. Faça login novamente.");
  return sanitizeNifSegment(nif);
}

/** NIF explícito ou do JWT. */
export function resolveNifForUpload(req: Request, explicit?: string | null): string {
  const fromExplicit = explicit != null ? String(explicit).trim() : "";
  if (fromExplicit) return sanitizeNifSegment(fromExplicit);
  return getNifFromAuth(req);
}
