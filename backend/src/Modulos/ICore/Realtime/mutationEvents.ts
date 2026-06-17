import type { Request, Response, NextFunction } from "express";
import { emitDataChanged, emitDataChangedToAdminGlobal } from "./socket.js";

const MUTATION_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const SKIPPED_PATH_PARTS = ["/usuarioslogs"];

const IADMIN_RESOURCES = new Set([
  "usuarios",
  "usuarios-parcial",
  "permissoes",
  "grupos",
  "empresadesktop",
  "empresadesktopkeys",
  "agt",
  "key-agt-produtor",
]);

function resourceFromPath(path: string): string {
  return path.replace(/^\/api\/?/, "").split(/[/?#]/)[0] || "unknown";
}

function shouldSkip(req: Request): boolean {
  const path = req.originalUrl.toLowerCase();
  return SKIPPED_PATH_PARTS.some((part) => path.includes(part));
}

export function mutationEventsMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (!MUTATION_METHODS.has(req.method.toUpperCase()) || shouldSkip(req)) {
    next();
    return;
  }

  res.on("finish", () => {
    if (res.statusCode < 200 || res.statusCode >= 300) return;

    const eventPayload = {
      method: req.method.toUpperCase(),
      path: req.originalUrl,
      resource: resourceFromPath(req.originalUrl),
      sourceSocketId: req.header("x-socket-id") ?? null,
    };

    emitDataChanged(req, eventPayload);

    if (IADMIN_RESOURCES.has(eventPayload.resource)) {
      emitDataChangedToAdminGlobal(eventPayload);
    }
  });

  next();
}
