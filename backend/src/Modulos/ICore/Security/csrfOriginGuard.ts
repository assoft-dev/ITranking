import type { NextFunction, Request, Response } from "express";
import { isProductionNode } from "../Helps/tenantDatabaseName.js";
import { validateCsrfToken } from "./csrfToken.js";

const MUTABLE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const CSRF_HEADER = "x-requested-with";
const CSRF_HEADER_VALUE = "xmlhttprequest";

/** Rotas públicas ou clientes externos sem cabeçalho SPA. */
const CSRF_EXEMPT_PATHS = new Set([
  "/usuarios/login",
  "/usuarios/forgot-password",
  "/usuarios/reset-password",
  "/empresa-demo",
]);

const CSRF_EXEMPT_PREFIXES = ["/keys", "/key-agt-produtor", "/galerias", "/colaboradores"];

const DEV_ORIGIN_REGEX = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;

export type CorsOriginConfig = boolean | string | string[];

function normalizeOrigin(value: string): string {
  try {
    const url = new URL(value);
    return `${url.protocol}//${url.host}`.toLowerCase();
  } catch {
    return value.trim().toLowerCase().replace(/\/$/, "");
  }
}

function buildAllowedOrigins(corsOrigin: CorsOriginConfig): Set<string> | null {
  if (corsOrigin === true) return null;
  if (typeof corsOrigin === "string") {
    return new Set([normalizeOrigin(corsOrigin)]);
  }
  if (Array.isArray(corsOrigin)) {
    return new Set(corsOrigin.map((o) => normalizeOrigin(o)));
  }
  return null;
}

function isExemptPath(path: string): boolean {
  if (CSRF_EXEMPT_PATHS.has(path)) return true;
  return CSRF_EXEMPT_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

function isDevOriginAllowed(origin: string): boolean {
  return DEV_ORIGIN_REGEX.test(normalizeOrigin(origin));
}

function originMatchesAllowlist(origin: string, allowed: Set<string> | null): boolean {
  const normalized = normalizeOrigin(origin);
  if (allowed && allowed.has(normalized)) return true;
  if (!isProductionNode() && isDevOriginAllowed(origin)) return true;
  return false;
}

function resolveRequestOrigin(req: Request): string | null {
  const origin = req.headers.origin;
  if (typeof origin === "string" && origin.trim()) {
    return origin.trim();
  }

  const referer = req.headers.referer;
  if (typeof referer === "string" && referer.trim()) {
    try {
      return new URL(referer).origin;
    } catch {
      return null;
    }
  }

  return null;
}

let csrfStrictWarned = false;

function warnIfCsrfStrictMisconfigured(corsOrigin: CorsOriginConfig): void {
  if (csrfStrictWarned) return;
  if (process.env.SECURITY_CSRF_STRICT !== "true" || !isProductionNode()) return;

  const raw = process.env.CORS_ORIGIN?.trim();
  if (!raw || raw === "*") {
    console.warn(
      "[security] SECURITY_CSRF_STRICT=true mas CORS_ORIGIN está vazio ou '*'. Configure origens explícitas.",
    );
    csrfStrictWarned = true;
  }
}

function isMobileApiRequest(req: Request): boolean {
  const sig = req.headers["x-app-signature"];
  return typeof sig === "string" && sig.trim().length > 0;
}

export function createCsrfOriginGuard(corsOrigin: CorsOriginConfig) {
  const allowedOrigins = buildAllowedOrigins(corsOrigin);
  warnIfCsrfStrictMisconfigured(corsOrigin);

  return function csrfOriginGuard(req: Request, res: Response, next: NextFunction): void {
    const method = req.method.toUpperCase();
    if (!MUTABLE_METHODS.has(method)) {
      next();
      return;
    }

    const path = req.path ?? "";
    if (isExemptPath(path)) {
      next();
      return;
    }

    if (isMobileApiRequest(req)) {
      next();
      return;
    }

    const requestedWith = String(req.headers[CSRF_HEADER] ?? "").toLowerCase();
    if (requestedWith !== CSRF_HEADER_VALUE) {
      res.status(403).json({
        success: false,
        message: "01 - Pedido rejeitado por proteção CSRF.",
      });
      return;
    }

    if (!validateCsrfToken(req)) {
      res.status(403).json({
        success: false,
        message: "05 - Token CSRF inválido ou ausente.",
      });
      return;
    }

    const requestOrigin = resolveRequestOrigin(req);

    if (requestOrigin) {
      if (!originMatchesAllowlist(requestOrigin, allowedOrigins)) {
        res.status(403).json({
          success: false,
          message: "02 - Pedido rejeitado por proteção CSRF.",
        });
        return;
      }
      next();
      return;
    }

    if (isProductionNode() && (corsOrigin === true || allowedOrigins === null)) {
      res.status(403).json({
        success: false,
        message: "03 - Pedido rejeitado por proteção CSRF.",
      });
      return;
    }

    if (isProductionNode() && allowedOrigins && allowedOrigins.size > 0) {
      res.status(403).json({
        success: false,
        message: "04 - Pedido rejeitado por proteção CSRF.",
      });
      return;
    }

    next();
  };
}
