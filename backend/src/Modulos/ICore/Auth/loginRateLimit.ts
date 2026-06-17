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

function buildLoginIpLimiter(): RateLimitRequestHandler {
  return rateLimit({
    windowMs: parsePositiveInt(process.env.LOGIN_RATE_WINDOW_MS, 900_000),
    max: parsePositiveInt(process.env.LOGIN_RATE_MAX_PER_WINDOW, 20),
    standardHeaders: true,
    legacyHeaders: false,
    handler: rateLimitHandler(
      "Muitas tentativas de login. Aguarde alguns minutos e tente novamente.",
    ),
  });
}

function buildLoginStrictLimiter(): RateLimitRequestHandler {
  return rateLimit({
    windowMs: 60 * 60 * 1000,
    max: parsePositiveInt(process.env.LOGIN_RATE_HOURLY_MAX, 50),
    standardHeaders: true,
    legacyHeaders: false,
    handler: rateLimitHandler(
      "Limite horário de tentativas de login excedido. Tente novamente mais tarde.",
    ),
  });
}

function buildForgotPasswordLimiter(): RateLimitRequestHandler {
  return rateLimit({
    windowMs: 60 * 60 * 1000,
    max: parsePositiveInt(process.env.FORGOT_PASSWORD_RATE_MAX_PER_HOUR, 5),
    standardHeaders: true,
    legacyHeaders: false,
    handler: rateLimitHandler(
      "Muitos pedidos de redefinição de palavra-passe. Tente novamente mais tarde.",
    ),
  });
}

function buildResetPasswordLimiter(): RateLimitRequestHandler {
  return rateLimit({
    windowMs: 60 * 60 * 1000,
    max: parsePositiveInt(
      process.env.RESET_PASSWORD_RATE_MAX_PER_HOUR ?? process.env.FORGOT_PASSWORD_RATE_MAX_PER_HOUR,
      10,
    ),
    standardHeaders: true,
    legacyHeaders: false,
    handler: rateLimitHandler(
      "Muitas tentativas de redefinição de palavra-passe. Tente novamente mais tarde.",
    ),
  });
}

function buildEmpresaDemoPublicLimiter(): RateLimitRequestHandler {
  return rateLimit({
    windowMs: 60 * 60 * 1000,
    max: parsePositiveInt(process.env.EMPRESA_DEMO_RATE_MAX_PER_HOUR, 5),
    standardHeaders: true,
    legacyHeaders: false,
    handler: rateLimitHandler(
      "Muitos pedidos de demonstração. Tente novamente mais tarde.",
    ),
  });
}

const loginIpLimiterHandler = buildLoginIpLimiter();
const loginStrictLimiterHandler = buildLoginStrictLimiter();
const forgotPasswordLimiterHandler = buildForgotPasswordLimiter();
const resetPasswordLimiterHandler = buildResetPasswordLimiter();
const empresaDemoPublicLimiterHandler = buildEmpresaDemoPublicLimiter();

export function initAuthRateLimiters(): void {
  console.info("[RateLimit] Store em memória.");
}

export const loginIpLimiter: RequestHandler = (req, res, next) =>
  loginIpLimiterHandler(req, res, next);
export const loginStrictLimiter: RequestHandler = (req, res, next) =>
  loginStrictLimiterHandler(req, res, next);
export const forgotPasswordLimiter: RequestHandler = (req, res, next) =>
  forgotPasswordLimiterHandler(req, res, next);
export const resetPasswordLimiter: RequestHandler = (req, res, next) =>
  resetPasswordLimiterHandler(req, res, next);
export const empresaDemoPublicLimiter: RequestHandler = (req, res, next) =>
  empresaDemoPublicLimiterHandler(req, res, next);

/** Atraso artificial após falha de login (dificulta força bruta online). */
export function getLoginFailureDelayMs(): number {
  const n = Number(process.env.LOGIN_FAILED_DELAY_MS ?? "400");
  if (!Number.isFinite(n) || n < 0) return 400;
  return Math.min(Math.floor(n), 5000);
}

export function delayLoginFailure(): Promise<void> {
  const ms = getLoginFailureDelayMs();
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}
