import cron from "node-cron";
import { LicLicencasRepository } from "../Repositorios/LicLicencasRepository.js";

let scheduledTask: import("node-cron").ScheduledTask | null = null;

async function executarActualizacaoEstados(): Promise<void> {
  const repo = new LicLicencasRepository();
  try {
    const resultado = await repo.ActualizarEstadosAutomatico();
    console.info(
      `[LicEstados] Atualizados: expiradas=${resultado.expiradas}, expirando=${resultado.marcadasExpirando}, reactivadas=${resultado.reactivadas}`,
    );
  } catch (err) {
    console.error("[LicEstados] Erro no job:", err);
  }
}

/**
 * Cron diário de estados das licenças (default 06:00, Africa/Luanda).
 *
 * Variáveis de ambiente:
 * - LIC_ESTADOS_CRON_ENABLED — `false` desactiva (default: activo)
 * - LIC_ESTADOS_CRON_EXPR — expressão cron (default: `0 6 * * *`)
 * - LIC_ESTADOS_CRON_TZ — timezone IANA (default: `Africa/Luanda`)
 */
export function startLicEstadosScheduler(): void {
  if (process.env.LIC_ESTADOS_CRON_ENABLED === "false") {
    console.info("[LicEstados] Cron desactivado (LIC_ESTADOS_CRON_ENABLED=false).");
    return;
  }

  const expr = process.env.LIC_ESTADOS_CRON_EXPR?.trim() || "0 6 * * *";
  const tz = process.env.LIC_ESTADOS_CRON_TZ?.trim() || "Africa/Luanda";

  if (!cron.validate(expr)) {
    console.error(`[LicEstados] Expressão cron inválida: ${expr}`);
    return;
  }

  scheduledTask?.stop();
  scheduledTask = cron.schedule(
    expr,
    () => {
      void executarActualizacaoEstados();
    },
    { timezone: tz },
  );

  console.info(`[LicEstados] Agendado (${expr}, ${tz}).`);
}

export function stopLicEstadosScheduler(): void {
  scheduledTask?.stop();
  scheduledTask = null;
}
