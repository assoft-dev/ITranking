import type { CookieOptions, Request, Response } from "express";
import { isProductionNode } from "../Helps/tenantDatabaseName.js";

export const REFRESH_COOKIE_NAME = "isoft_refresh";
export const CSRF_COOKIE_NAME = "isoft_csrf";

function baseCookieOptions(maxAgeMs: number): CookieOptions {
  return {
    httpOnly: true,
    secure: isProductionNode(),
    sameSite: "lax",
    path: "/api/usuarios",
    maxAge: maxAgeMs,
  };
}

export function setRefreshTokenCookie(res: Response, token: string, maxAgeMs: number): void {
  res.cookie(REFRESH_COOKIE_NAME, token, baseCookieOptions(maxAgeMs));
}

export function clearRefreshTokenCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: isProductionNode(),
    sameSite: "lax",
    path: "/api/usuarios",
  });
}

export function getRefreshTokenFromRequest(req: Request): string | null {
  const fromCookie = req.cookies?.[REFRESH_COOKIE_NAME];
  if (typeof fromCookie === "string" && fromCookie.trim()) {
    return fromCookie.trim();
  }
  const body = req.body as { refreshToken?: string } | undefined;
  const fromBody = body?.refreshToken;
  if (typeof fromBody === "string" && fromBody.trim()) {
    return fromBody.trim();
  }
  return null;
}

export function setCsrfCookie(res: Response, token: string): void {
  res.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false,
    secure: isProductionNode(),
    sameSite: "lax",
    path: "/",
    maxAge: 24 * 60 * 60 * 1000,
  });
}

export function clearCsrfCookie(res: Response): void {
  res.clearCookie(CSRF_COOKIE_NAME, {
    httpOnly: false,
    secure: isProductionNode(),
    sameSite: "lax",
    path: "/",
  });
}

export function getCsrfTokenFromRequest(req: Request): string | null {
  const header = req.headers["x-csrf-token"];
  if (typeof header === "string" && header.trim()) return header.trim();
  return null;
}

export function getCsrfTokenFromCookie(req: Request): string | null {
  const cookie = req.cookies?.[CSRF_COOKIE_NAME];
  if (typeof cookie === "string" && cookie.trim()) return cookie.trim();
  return null;
}
