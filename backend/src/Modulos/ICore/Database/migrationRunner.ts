import { readdir, readFile } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import type { Pool } from "mysql2/promise";
import { getDbPrimaryDatabaseName, getMysqlServerConfig } from "../config/databaseEnv.js";
import { pool as primaryPool } from "./Dbconnection1.js";
import { getTenantPool } from "./tenantPool.js";

/** Migrações só na BD primária (`IEscolaUser`). */
const ADMIN_MIGRATION_PREFIX = "IAdmin_";
const BOOTSTRAP_MIGRATION = "000_table_migration.sql";

const __dirname = dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = join(__dirname, "migrations");

const TABLE_MIGRATION = "TableMigration";

/** Erros MySQL ignoráveis em scripts idempotentes (coluna/índice/tabela já existe). */
const IGNORABLE_ERRNO = new Set([1050, 1060, 1061, 1062]);

export type RunPendingMigrationsResult = {
  executed: string[];
  skipped: string[];
};

/**
 * Prepara SQL de ficheiros com DELIMITER (cliente mysql) para o protocolo do servidor.
 */
export function prepareMigrationSql(content: string): string {
  return content
    .split("\n")
    .filter((line) => !/^\s*DELIMITER\s+/i.test(line))
    .join("\n")
    .replace(/\$\$/g, ";");
}

async function ensureTableMigration(pool: Pool): Promise<void> {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS ${TABLE_MIGRATION} (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      script_name VARCHAR(255) NOT NULL,
      executed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_table_migration_script (script_name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

async function getExecutedScriptNames(pool: Pool): Promise<Set<string>> {
  const [rows] = await pool.execute(
    `SELECT script_name FROM ${TABLE_MIGRATION} ORDER BY script_name`,
  );
  return new Set((rows as { script_name: string }[]).map((r) => r.script_name));
}

async function runStatement(
  conn: mysql.Connection,
  statement: string,
): Promise<void> {
  try {
    await conn.query(statement);
  } catch (err) {
    const errno = (err as { errno?: number }).errno;
    if (errno != null && IGNORABLE_ERRNO.has(errno)) {
      return;
    }
    throw err;
  }
}

async function executeMigrationFile(databaseName: string, filePath: string): Promise<void> {
  const raw = await readFile(filePath, "utf8");
  const sql = prepareMigrationSql(raw);

  const conn = await mysql.createConnection({
    ...getMysqlServerConfig(),
    database: databaseName,
    multipleStatements: true,
  });

  try {
    if (/CREATE\s+PROCEDURE/i.test(sql)) {
      await runStatement(conn, sql);
      return;
    }

    const statements = sql
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const statement of statements) {
      await runStatement(conn, statement);
    }
  } finally {
    await conn.end();
  }
}

async function markScriptExecuted(pool: Pool, scriptName: string): Promise<void> {
  await pool.execute(`INSERT INTO ${TABLE_MIGRATION} (script_name) VALUES (?)`, [scriptName]);
}

function filterMigrationsForDatabase(allScripts: string[], databaseName: string): string[] {
  const isPrimary = databaseName === getDbPrimaryDatabaseName();
  return allScripts.filter((name) => {
    const isAdmin = name.startsWith(ADMIN_MIGRATION_PREFIX);
    if (name === BOOTSTRAP_MIGRATION) return true;
    if (isPrimary) return isAdmin;
    return !isAdmin;
  });
}

async function listMigrationSqlFiles(): Promise<string[]> {
  try {
    const entries = await readdir(MIGRATIONS_DIR, { withFileTypes: true });
    return entries
      .filter((e) => e.isFile() && e.name.endsWith(".sql"))
      .map((e) => e.name)
      .sort();
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      console.warn(
        `[Migrações] Pasta não encontrada: ${MIGRATIONS_DIR} — a ignorar migrações automáticas.`,
      );
      return [];
    }
    throw err;
  }
}

/**
 * Executa todos os `.sql` em `Database/migrations` que ainda não constam em `TableMigration`.
 * Scripts `IAdmin_*` só correm na BD primária; os restantes só em bases tenant.
 */
export async function runPendingMigrations(
  databaseName: string,
): Promise<RunPendingMigrationsResult> {
  const isPrimary = databaseName === getDbPrimaryDatabaseName();
  const pool = isPrimary ? primaryPool : getTenantPool(databaseName);
  await ensureTableMigration(pool);

  const executedSet = await getExecutedScriptNames(pool);
  const allSqlFiles = await listMigrationSqlFiles();
  const sqlFiles = filterMigrationsForDatabase(allSqlFiles, databaseName);

  const executed: string[] = [];
  const skipped: string[] = [];

  for (const scriptName of sqlFiles) {
    if (executedSet.has(scriptName)) {
      skipped.push(scriptName);
      continue;
    }

    const filePath = join(MIGRATIONS_DIR, scriptName);
    await executeMigrationFile(databaseName, filePath);
    await markScriptExecuted(pool, scriptName);
    executedSet.add(scriptName);
    executed.push(scriptName);
  }

  return { executed, skipped };
}

export function isMissingTableError(message: string): boolean {
  return (
    /ER_NO_SUCH_TABLE/i.test(message) ||
    /doesn't exist/i.test(message) ||
    /não existe/i.test(message) ||
    /Unknown column/i.test(message) ||
    /Table '[^']+' doesn't exist/i.test(message)
  );
}

const migrationsInFlight = new Map<string, Promise<RunPendingMigrationsResult>>();

/**
 * Evita corridas paralelas de migração no mesmo tenant (vários 500 em simultâneo).
 */
export function runPendingMigrationsOnce(databaseName: string): Promise<RunPendingMigrationsResult> {
  let pending = migrationsInFlight.get(databaseName);
  if (!pending) {
    pending = runPendingMigrations(databaseName).finally(() => {
      migrationsInFlight.delete(databaseName);
    });
    migrationsInFlight.set(databaseName, pending);
  }
  return pending;
}

/** Migrações pendentes na BD primária (admin / DbCreateDatabase1). */
export function runPendingPrimaryMigrationsOnce(): Promise<RunPendingMigrationsResult> {
  return runPendingMigrationsOnce(getDbPrimaryDatabaseName());
}
