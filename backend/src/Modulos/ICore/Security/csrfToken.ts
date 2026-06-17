import crypto from "node:crypto";
import type { Request, Response } from "express";
import {
  CSRF_COOKIE_NAME,
  getCsrfTokenFromCookie,
  getCsrfTokenFromRequest,
  setCsrfCookie,
} from "../Auth/authCookies.js";

/** Emite token CSRF (double-submit cookie) e devolve o valor. */
export function issueCsrfToken(res: Response): string {
  const token = crypto.randomBytes(32).toString("hex");
  setCsrfCookie(res, token);
  return token;
}

/** Valida cabeçalho `X-CSRF-Token` contra o cookie `isoft_csrf`. */
export function validateCsrfToken(req: Request): boolean {
  const headerToken = getCsrfTokenFromRequest(req);
  const cookieToken = getCsrfTokenFromCookie(req);
  if (!headerToken || !cookieToken) return false;
  if (headerToken.length !== cookieToken.length) return false;
  return crypto.timingSafeEqual(Buffer.from(headerToken), Buffer.from(cookieToken));
}

export function getCsrfCookieName(): string {
  return CSRF_COOKIE_NAME;
}
