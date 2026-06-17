import type { NextFunction, Request, Response } from "express";

const MAX_DEPTH = 3;

/** Padrões clássicos de SQL injection em strings de entrada. */
const SQL_INJECTION_PATTERNS: RegExp[] = [
  /'\s*;\s*drop\b/i,
  /'\s*or\s+['"]?\d+['"]?\s*=\s*['"]?\d+/i,
  /\bor\s+1\s*=\s*1\b/i,
  /\bunion\s+[\w\s,]*\bselect\b/i,
  /\b(select|insert|update|delete|drop|alter)\b[\s\S]{0,80}\b(from|into|table|where)\b/i,
  /--\s*$/,
  /\/\*[\s\S]*?\*\//,
];

const EXEMPT_PATH_PREFIXES = ["/keys", "/key-agt-produtor", "/galerias"];

function isExemptPath(req: Request): boolean {
  const path = req.path ?? "";
  return EXEMPT_PATH_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

function looksLikeSqlInjection(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 4) return false;
  return SQL_INJECTION_PATTERNS.some((pattern) => pattern.test(trimmed));
}

function scanValue(value: unknown, depth: number): boolean {
  if (depth > MAX_DEPTH) return false;

  if (typeof value === "string") {
    return looksLikeSqlInjection(value);
  }

  if (Array.isArray(value)) {
    return value.some((item) => scanValue(item, depth + 1));
  }

  if (value !== null && typeof value === "object" && !Buffer.isBuffer(value)) {
    return Object.values(value).some((item) => scanValue(item, depth + 1));
  }

  return false;
}

/** Rejeita pedidos com padrões suspeitos de SQL injection em query/body. */
export function sqlInjectionGuard(req: Request, res: Response, next: NextFunction): void {
  if (isExemptPath(req)) {
    next();
    return;
  }

  if (scanValue(req.query, 0) || scanValue(req.body, 0)) {
    res.status(400).json({
      success: false,
      message: "Pedido rejeitado: entrada inválida.",
    });
    return;
  }

  next();
}
