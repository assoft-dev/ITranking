import type { Request, Response } from "express";
import { sendError, sendSuccess } from "../Helps/response.js";
import { issueCsrfToken } from "./csrfToken.js";

/** GET /api/security/csrf — emite cookie e token CSRF (double-submit). */
export function obterCsrfToken(_req: Request, res: Response): void {
  const token = issueCsrfToken(res);
  sendSuccess(res, 200, { csrfToken: token });
}
