import type { Express } from "express";
import type { CorsOriginConfig } from "./csrfOriginGuard.js";
import { createCsrfOriginGuard } from "./csrfOriginGuard.js";
import { sqlInjectionGuard } from "./sqlInjectionGuard.js";

/**
 * SQL injection guard e CSRF (Origin + cabeçalho SPA) em `/api`.
 * `helmet` deve ser registado em `server.ts` antes de `cors`.
 */
export function applySecurityMiddleware(app: Express, corsOrigin: CorsOriginConfig): void {
  app.use("/api", sqlInjectionGuard);

  if (process.env.SECURITY_CSRF_DISABLED === "true") {
    console.warn("[security] CSRF desativado (SECURITY_CSRF_DISABLED=true).");
    return;
  }

  app.use("/api", createCsrfOriginGuard(corsOrigin));
}
