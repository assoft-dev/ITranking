import type { Request, Response, NextFunction } from "express";
import { authMiddleware } from "../../ICore/Auth/authMiddleware.js";
import { sendError } from "../../ICore/Helps/response.js";

/**
 * Autoriza POST `/atualizar-estados`:
 * - Com `LIC_CRON_SECRET` definido: header `X-Cron-Secret` deve coincidir (sem JWT).
 * - Sem secret: JWT válido + `userMaster`.
 */
export function licEstadosCronMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const secret = process.env.LIC_CRON_SECRET?.trim();
  const header = String(req.headers["x-cron-secret"] ?? "").trim();

  if (secret) {
    if (header === secret) {
      next();
      return;
    }
    sendError(res, 403, "Secret de cron inválido ou ausente.");
    return;
  }

  authMiddleware(req, res, () => {
    if (!req.auth?.userMaster) {
      sendError(res, 403, "Apenas utilizadores master podem executar esta acção.");
      return;
    }
    next();
  });
}
