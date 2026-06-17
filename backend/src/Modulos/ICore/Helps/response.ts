import type { Request, Response } from "express";
import {
  isMissingTableError,
  runPendingMigrationsOnce,
} from "../Database/migrationRunner.js";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

/**
 * Resposta genérica de sucesso.
 */
export function sendSuccess<T>(
  res: Response,
  statusCode: number = 200,
  data?: T,
  message?: string,
): void {
  const body: ApiResponse<T> = { success: true };
  if (message !== undefined) body.message = message;
  if (data !== undefined) body.data = data;
  res.status(statusCode).json(body);
}

function resolveTenantDatabaseName(req: Request | undefined): string | null {
  const name = req?.tenantDatabaseName ?? req?.auth?.databaseNif;
  const trimmed = name?.trim();
  return trimmed || null;
}

function triggerPendingMigrationsIfNeeded(message: string, res: Response): void {
  if (!isMissingTableError(message)) return;

  const req = res.req as Request | undefined;
  const databaseName = resolveTenantDatabaseName(req);
  if (!databaseName) return;

  void runPendingMigrationsOnce(databaseName)
    .then((result) => {
      if (result.executed.length > 0) {
        console.info(
          `[Migrações] Tenant ${databaseName}: executados ${result.executed.join(", ")}`,
        );
      }
    })
    .catch((err) => {
      console.error(`[Migrações] Falha no tenant ${databaseName}:`, err);
    });
}

/**
 * Resposta genérica de erro.
 */
export function sendError(res: Response, statusCode: number, message: string): void {
  if (statusCode === 500) {
    triggerPendingMigrationsIfNeeded(message, res);
    console.error(message);
  }
  res.status(statusCode).json({ success: false, message });
}
