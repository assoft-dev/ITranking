import type { Pool } from "mysql2/promise";
import { assertValidTenantDatabaseName } from "../Helps/tenantDatabaseName.js";
import { createPool } from "./Dbconnection2.js";
import { runPendingMigrationsOnce } from "./migrationRunner.js";

const poolsByDatabase = new Map<string, Pool>();

/**
 * Pool MySQL para o schema do tenant (nome da base = valor JWT `databaseNif`).
 * Reutiliza o mesmo pool por nome de base para não abrir ligações em excesso.
 */
export function getTenantPool(databaseName: string): Pool {
  const key = assertValidTenantDatabaseName(databaseName);
  let pool = poolsByDatabase.get(key);
  if (!pool) {
    pool = createPool(key);
    poolsByDatabase.set(key, pool);
    
    // Executa migrações pendentes em background para este tenant
    runPendingMigrationsOnce(key).catch((err) => {
      console.error(`[Migrações] Erro ao executar migrações para ${key}:`, err);
    });
  }
  return pool;
}
