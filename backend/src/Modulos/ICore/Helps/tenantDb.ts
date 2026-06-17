import type { Request, Response } from "express";
import type { Pool } from "mysql2/promise";
import { getTenantPool } from "../Database/tenantPool.js";
import { isValidTenantDatabaseName } from "./tenantDatabaseName.js";
import { sendError } from "./response.js";

/**
 * Resolve o pool da base secundária do tenant a partir do JWT (`req.auth.databaseNif` / `req.tenantDatabaseName`).
 * Responde 401 se o contexto não existir ou se o nome da base for inválido.
 */
export function getTenantPoolForRequest(req: Request, res: Response): Pool | null {
  const name = (req.tenantDatabaseName ?? req.auth?.databaseNif)?.trim();
  if (!name) {
    sendError(res, 401, "Base de dados do tenant ausente no token. Inicie sessão novamente.");
    return null;
  }
  if (!isValidTenantDatabaseName(name)) {
    sendError(res, 401, "Contexto de tenant inválido no token. Inicie sessão novamente.");
    return null;
  }
  try {
    return getTenantPool(name);
  } catch {
    sendError(res, 401, "Contexto de tenant inválido no token. Inicie sessão novamente.");
    return null;
  }
}
