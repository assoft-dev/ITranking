import { pool } from "../../ICore/Database/Dbconnection1.js";
import type { LicFuncionalidades } from "../Modelos/LicFuncionalidades.js";

const TABLE = "lic_Funcionalidades";
const pkColumn = "FuncionalidadesID";
const insertDbColumns = ["PlanosID", "Descricao", "Ordem"] as const;

export function mapLicFuncionalidadesRow(row: Record<string, unknown>): LicFuncionalidades {
  return {
    FuncionalidadesID: row.FuncionalidadesID as number,
    PlanosID: row.PlanosID as number,
    Descricao: row.Descricao as string,
    Ordem: Number(row.Ordem ?? 0),
  };
}

export class LicFuncionalidadesRepository {
  async Guardar(data: Omit<LicFuncionalidades, "FuncionalidadesID">): Promise<LicFuncionalidades> {
    const colsSql = insertDbColumns.map((c) => `\`${c}\``).join(", ");
    const placeholders = insertDbColumns.map(() => "?").join(", ");
    const values = insertDbColumns.map((c) => {
      const v = (data as Record<string, unknown>)[c];
      if (c === "Ordem" || c === "PlanosID") return Number(v);
      return String(v);
    });

    const [result] = await pool.execute(
      `INSERT INTO ${TABLE} (${colsSql}) VALUES (${placeholders})`,
      values as never[],
    );
    const insertId = (result as { insertId?: number }).insertId;
    if (!insertId) throw new Error("Falha ao inserir lic_Funcionalidades.");
    const criado = await this.BuscarPorId(insertId);
    if (!criado) throw new Error("Falha ao recuperar lic_Funcionalidades inserido.");
    return criado;
  }

  async Atualizar(
    id: number,
    data: Partial<Omit<LicFuncionalidades, "FuncionalidadesID">>,
  ): Promise<LicFuncionalidades> {
    const allowed = new Set<string>(insertDbColumns);
    const sets: string[] = [];
    const values: unknown[] = [];

    for (const [key, rawValue] of Object.entries(data)) {
      if (rawValue === undefined || !allowed.has(key)) continue;
      sets.push(`\`${key}\` = ?`);
      if (key === "Ordem" || key === "PlanosID") values.push(Number(rawValue));
      else values.push(String(rawValue));
    }

    if (sets.length > 0) {
      values.push(id);
      await pool.execute(`UPDATE ${TABLE} SET ${sets.join(", ")} WHERE ${pkColumn} = ?`, values as never[]);
    }

    const atualizado = await this.BuscarPorId(id);
    if (!atualizado) throw new Error("Funcionalidade não encontrada.");
    return atualizado;
  }

  async Apagar(id: number): Promise<boolean> {
    const [result] = await pool.execute(`DELETE FROM ${TABLE} WHERE ${pkColumn} = ?`, [id]);
    return ((result as { affectedRows?: number }).affectedRows ?? 0) > 0;
  }

  async BuscarPorId(id: number): Promise<LicFuncionalidades | null> {
    const [rows] = await pool.execute(`SELECT * FROM ${TABLE} WHERE ${pkColumn} = ? LIMIT 1`, [id]);
    const row = (rows as Record<string, unknown>[])[0];
    return row ? mapLicFuncionalidadesRow(row) : null;
  }

  async BuscarPorPlanoId(planosId: number): Promise<LicFuncionalidades[]> {
    const [rows] = await pool.execute(
      `SELECT * FROM ${TABLE} WHERE PlanosID = ? ORDER BY Ordem ASC, ${pkColumn} ASC`,
      [planosId],
    );
    return (rows as Record<string, unknown>[]).map(mapLicFuncionalidadesRow);
  }

  async BuscarAll(limit = 100, offset = 0, planosId?: number): Promise<LicFuncionalidades[]> {
    const limitInt = Math.floor(Math.max(0, limit));
    const offsetInt = Math.floor(Math.max(0, offset));
    if (planosId != null) {
      const [rows] = await pool.execute(
        `SELECT * FROM ${TABLE} WHERE PlanosID = ? ORDER BY Ordem ASC LIMIT ${limitInt} OFFSET ${offsetInt}`,
        [planosId],
      );
      return (rows as Record<string, unknown>[]).map(mapLicFuncionalidadesRow);
    }
    const [rows] = await pool.execute(
      `SELECT * FROM ${TABLE} ORDER BY ${pkColumn} ASC LIMIT ${limitInt} OFFSET ${offsetInt}`,
    );
    return (rows as Record<string, unknown>[]).map(mapLicFuncionalidadesRow);
  }
}
