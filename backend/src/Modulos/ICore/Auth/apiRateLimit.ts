import rateLimit, { type RateLimitRequestHandler } from "express-rate-limit";
import type { Request, RequestHandler, Response } from "express";

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.floor(n);
}

function rateLimitHandler(message: string) {
  return (_req: Request, res: Response): void => {
    res.status(429).json({ success: false, message });
  };
}

function buildApiGlobalLimiter(): RateLimitRequestHandler {
  return rateLimit({
    windowMs: parsePositiveInt(process.env.API_RATE_WINDOW_MS, 60_000),
    max: parsePositiveInt(process.env.API_RATE_MAX_PER_WINDOW, 300),
    standardHeaders: true,
    legacyHeaders: false,
    handler: rateLimitHandler(
      "Limite de pedidos à API excedido. Aguarde e tente novamente.",
    ),
  });
}

function buildRefreshTokenLimiter(): RateLimitRequestHandler {
  return rateLimit({
    windowMs: 60 * 60 * 1000,
    max: parsePositiveInt(process.env.REFRESH_TOKEN_RATE_MAX_PER_HOUR, 60),
    standardHeaders: true,
    legacyHeaders: false,
    handler: rateLimitHandler(
      "Muitas tentativas de renovação de sessão. Tente novamente mais tarde.",
    ),
  });
}

const apiGlobalLimiterHandler = buildApiGlobalLimiter();
const refreshTokenLimiterHandler = buildRefreshTokenLimiter();

export function initApiRateLimiters(): void {
  console.info("[RateLimit] API global: store em memória.");
}

export const apiGlobalLimiter: RequestHandler = (req, res, next) =>
  apiGlobalLimiterHandler(req, res, next);

export const refreshTokenLimiter: RequestHandler = (req, res, next) =>
  refreshTokenLimiterHandler(req, res, next);
