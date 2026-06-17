import type { Server as HttpServer } from "node:http";
import type { Server as HttpsServer } from "node:https";
import type { Request } from "express";
import { Server } from "socket.io";
import { verifyJwt } from "../Auth/jwt.js";

type CorsOrigin = boolean | string | string[];
type RealtimeServer = HttpServer | HttpsServer;

export interface DataChangedPayload {
  method: string;
  path: string;
  resource: string;
  timestamp: string;
  sourceSocketId?: string | null;
}

let io: Server | null = null;

export const ADMIN_GLOBAL_ROOM = "admin:global";

function tenantRoom(tenant: string): string {
  return `tenant:${tenant}`;
}

function buildPayload(payload: Omit<DataChangedPayload, "timestamp">): DataChangedPayload {
  return {
    ...payload,
    timestamp: new Date().toISOString(),
  };
}

function normalizeTenantIdentifier(value: string | null | undefined): string | null {
  const tenant = (value ?? "").trim();
  if (!tenant) return null;

  const separatorIndex = tenant.lastIndexOf("_");
  if (separatorIndex < 0 || separatorIndex === tenant.length - 1) {
    return tenant;
  }

  return tenant.slice(separatorIndex + 1);
}

function resolveTenantFromRequest(req: Request): string | null {
  return normalizeTenantIdentifier(req.auth?.NIF ?? req.auth?.databaseNif ?? req.tenantDatabaseName);
}

export async function initializeRealtime(
  server: RealtimeServer,
  corsOrigin: CorsOrigin,
): Promise<Server> {
  io = new Server(server, {
    cors: {
      origin: corsOrigin,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = String(socket.handshake.auth?.token ?? "").trim();
    if (!token) {
      next(new Error("Token ausente."));
      return;
    }

    try {
      const payload = verifyJwt(token);
      const tenant = normalizeTenantIdentifier(payload.NIF ?? payload.databaseNif);
      if (!tenant) {
        next(new Error("Tenant ausente."));
        return;
      }
      socket.data.auth = payload;
      socket.data.tenant = tenant;
      next();
    } catch {
      next(new Error("Token inválido."));
    }
  });

  io.on("connection", (socket) => {
    const tenant = String(socket.data.tenant ?? "").trim();
    if (tenant) {
      void socket.join(tenantRoom(tenant));
    }
    if (socket.data.auth?.userMaster === true) {
      void socket.join(ADMIN_GLOBAL_ROOM);
    }
  });

  return io;
}

export function emitDataChanged(req: Request, payload: Omit<DataChangedPayload, "timestamp">): void {
  const tenant = resolveTenantFromRequest(req);
  if (!io || !tenant) return;

  io.to(tenantRoom(tenant)).emit("data:changed", buildPayload(payload));
}

export function emitDataChangedToAdminGlobal(payload: Omit<DataChangedPayload, "timestamp">): void {
  if (!io) return;
  io.to(ADMIN_GLOBAL_ROOM).emit("data:changed", buildPayload(payload));
}
