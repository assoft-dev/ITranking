import "dotenv/config";
import { assertJwtConfigAtStartup, isProductionNode } from "./Helps/tenantDatabaseName.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "node:http";
import os from "node:os";
import { getUploadsRootDir, UPLOADS_PUBLIC_PREFIX } from "./Helps/saveGuidImage.js";
import { logUploadsStartup } from "./Helps/uploadPathsLog.js";
import { ensureSoftwareKeysDirectory } from "./Helps/uploadPaths.js";
import usuariosRouter from "../IAdmin/Routes/usuarios.js";
import permissoesRouter from "../IAdmin/Routes/permissoes.js";
import gruposRouter from "../IAdmin/Routes/grupos.js";
import empresasRouter from "../IAdmin/Routes/empresas.js";
import licPlanosRouter from "../IAdmin/Routes/licPlanos.js";
import licTiposFaturacaoRouter from "../IAdmin/Routes/licTiposFaturacao.js";
import licLicencasRouter from "../IAdmin/Routes/licLicencas.js";
import licFuncionalidadesRouter from "../IAdmin/Routes/licFuncionalidades.js";
import { initializeRealtime } from "./Realtime/socket.js";
import { mutationEventsMiddleware } from "./Realtime/mutationEvents.js";
import { initAuthRateLimiters } from "./Auth/loginRateLimit.js";
import { apiGlobalLimiter, initApiRateLimiters } from "./Auth/apiRateLimit.js";
import {
  applySecurityMiddleware,
  helmetMiddleware,
} from "./Security/index.js";
import securityRouter from "./Security/securityRoutes.js";
import { runPendingPrimaryMigrationsOnce } from "./Database/migrationRunner.js";
import { startLicEstadosScheduler } from "../IAdmin/Jobs/licEstadosScheduler.js";

const app = express();
const HTTP_PORT = Number(process.env.PORT ?? 3000);
/** 0.0.0.0 = todas as interfaces (acesso na LAN); 127.0.0.1 = só localhost. */
const HTTP_HOST = process.env.HOST?.trim() || "0.0.0.0";

function isIpv4Interface(family: string | number): boolean {
  return family === "IPv4" || family === 4;
}

function logServerListenUrls(port: number, host: string): void {
  const localLabel = host === "0.0.0.0" || host === "::" ? "localhost" : host;
  console.log(`Servidor iEscola (bind ${host}) → http://${localLabel}:${port}`);
  if (host === "0.0.0.0" || host === "::") {
    for (const ifaces of Object.values(os.networkInterfaces())) {
      for (const net of ifaces ?? []) {
        if (isIpv4Interface(net.family) && !net.internal) {
          console.log(`  → LAN: http://${net.address}:${port}`);
        }
      }
    }
  }
  console.log(`Uploads: http://${localLabel}:${port}${UPLOADS_PUBLIC_PREFIX}/`);
}

/** IP real atrás de nginx/Hostinger — necessário para rate limit por IP em produção. */
if (isProductionNode()) {
  app.set("trust proxy", 1);
}

app.use(helmetMiddleware);
app.use(cookieParser());

/** CORS: opcional CORS_ORIGIN=https://app.exemplo.com,https://outro.com (vírgulas). Sem variável = aceita a origem do pedido. */
const rawCors = process.env.CORS_ORIGIN?.trim();
const corsOrigin =
  !rawCors || rawCors === "*"
    ? true
    : rawCors.split(",").map((o) => o.trim()).filter(Boolean);
app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  }),
);

app.use("/api", apiGlobalLimiter);

app.use(
  express.json({
    limit: process.env.JSON_BODY_LIMIT ?? "15mb",
    verify: (req, _res, buf) => {
      (req as any).rawBody = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
    },
  }),
);
applySecurityMiddleware(app, corsOrigin);
app.use(mutationEventsMiddleware);

app.use("/api/security", securityRouter);

/** Chaves PEM só via API autenticada, não por URL estática. */
app.use(UPLOADS_PUBLIC_PREFIX, (req, res, next) => {
  if (/\/Keys(\/|$)/i.test(req.path)) {
    res.status(403).json({ success: false, message: "Acesso direto a chaves PEM em /uploads não permitido." });
    return;
  }
  next();
});

app.use(UPLOADS_PUBLIC_PREFIX, express.static(getUploadsRootDir()));

app.use("/api/usuarios", usuariosRouter);
app.use("/api/permissoes", permissoesRouter);
app.use("/api/grupos", gruposRouter);
app.use("/api/empresas", empresasRouter);
app.use("/api/lic-planos", licPlanosRouter);
app.use("/api/lic-tipos-faturacao", licTiposFaturacaoRouter);
app.use("/api/lic-licencas", licLicencasRouter);
app.use("/api/lic-funcionalidades", licFuncionalidadesRouter);

void (async () => {
  assertJwtConfigAtStartup();
  await ensureSoftwareKeysDirectory();
  await logUploadsStartup();

  initAuthRateLimiters();
  initApiRateLimiters();

  try {
    const mig = await runPendingPrimaryMigrationsOnce();
    if (mig.executed.length > 0) {
      console.info(`[Migrações] BD primária: executados ${mig.executed.join(", ")}`);
    }
  } catch (err) {
    console.error("[Migrações] Falha na BD primária:", err);
  }

  startLicEstadosScheduler();

  const server = http.createServer(app);
  await initializeRealtime(server, corsOrigin);

  const shutdown = async (signal: string) => {
    console.info(`[Servidor] ${signal} — encerrar...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.once("SIGTERM", () => void shutdown("SIGTERM"));
  process.once("SIGINT", () => void shutdown("SIGINT"));

  server.listen(HTTP_PORT, HTTP_HOST, () => {
    logServerListenUrls(HTTP_PORT, HTTP_HOST);
  });
})();
