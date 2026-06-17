import "express";

import type { JwtPayload } from "./jwt.js";

declare module "express-serve-static-core" {
  interface Request {
    auth?: JwtPayload;
    /** Nome do schema MySQL do tenant (igual a `JwtPayload.databaseNif`), definido no authMiddleware. */
    tenantDatabaseName?: string;
    /** Corpo bruto JSON (bytes) capturado em `express.json({ verify })` para assinatura HMAC. */
    rawBody?: Buffer;
  }
}

export {};
