import { pool } from "../../ICore/Database/Dbconnection1.js";
import { normalizeNullableString, toDate, toTinyInt } from "../../ICore/Helps/_utilsNormalizar.js";
import type { LicPlanoNome } from "../Modelos/Enumeradores/LicPlanoNome.js";
import type { LicFuncionalidades } from "../Modelos/LicFuncionalidades.js";
import type { LicPlanos } from "../Modelos/LicPlanos.js";
import { mapLicFuncionalidadesRow } from "../Repositorios/LicFuncionalidadesRepository.js";

const TABLE = "lic_Planos";
const pkColumn = "PlanosID";
const insertDbColumns = ["Nome", "Preco_Mensal", "Descricao", "Activo"] as const;

function mapRow(row: Record<string, unknown>, funcionalidades?: LicFuncionalidades[]): LicPlanos {
  const item: LicPlanos = {
    PlanosID: row.PlanosID as number,
    Nome: row.Nome as LicPlanoNome,
    Preco_Mensal: Number(row.Preco_Mensal),
    Descricao: (row.Descricao as string | null) ?? null,
    Activo: row.Activo === 1 || row.Activo === true,
  };
  if (row.Criado_Em != null) item.Criado_Em = toDate(row.Criado_Em);
  if (funcionalidades != null) item.Funcionalidades = funcionalidades;
  return item;
}

export class LicPlanosRepository {
  async Guardar(data: Omit<LicPlanos, "PlanosID" | "Criado_Em" | "Funcionalidades">): Promise<LicPlanos> {
    const colsSql = insertDbColumns.map((c) => `\`${c}\``).join(", ");
    const placeholders = insertDbColumns.map(() => "?").join(", ");
    const values = insertDbColumns.map((c) => {
      const v = (data as Record<string, unknown>)[c];
      if (c === "Activo") return toTinyInt(v);
      if (c === "Preco_Mensal") return Number(v);
      if (c === "Descricao") return normalizeNullableString(v);
      return v;
    });

    const [result] = await pool.execute(
      `INSERT INTO ${TABLE} (${colsSql}) VALUES (${placeholders})`,
      values as never[],
    );
    const insertId = (result as { insertId?: number }).insertId;
    if (!insertId) throw new Error("Falha ao inserir lic_Planos.");
    const criado = await this.BuscarPorId(insertId);
    if (!criado) throw new Error("Falha ao recuperar lic_Planos inserido.");
    return criado;
  }

  async Atualizar(
    id: number,
    data: Partial<Omit<LicPlanos, "PlanosID" | "Criado_Em" | "Funcionalidades">>,
  ): Promise<LicPlanos> {
    const allowed = new Set<string>(insertDbColumns);
    const sets: string[] = [];
    const values: unknown[] = [];

    for (const [key, rawValue] of Object.entries(data)) {
      if (rawValue === undefined || !allowed.has(key)) continue;
      sets.push(`\`${key}\` = ?`);
      if (key === "Activo") values.push(toTinyInt(rawValue));
      else if (key === "Preco_Mensal") values.push(Number(rawValue));
      else if (key === "Descricao") values.push(normalizeNullableString(rawValue));
      else values.push(rawValue);
    }

    if (sets.length > 0) {
      values.push(id);
      await pool.execute(`UPDATE ${TABLE} SET ${sets.join(", ")} WHERE ${pkColumn} = ?`, values as never[]);
    }

    const atualizado = await this.BuscarPorId(id);
    if (!atualizado) throw new Error("Plano não encontrado.");
    return atualizado;
  }

  async Apagar(id: number): Promise<boolean> {
    const [result] = await pool.execute(`DELETE FROM ${TABLE} WHERE ${pkColumn} = ?`, [id]);
    return ((result as { affectedRows?: number }).affectedRows ?? 0) > 0;
  }

  private async buscarFuncionalidadesPorPlano(planosId: number): Promise<LicFuncionalidades[]> {
    const [rows] = await pool.execute(
      `SELECT * FROM lic_Funcionalidades WHERE PlanosID = ? ORDER BY Ordem ASC, FuncionalidadesID ASC`,
      [planosId],
    );
    return (rows as Record<string, unknown>[]).map(mapLicFuncionalidadesRow);
  }

  async BuscarPorId(id: number, comFuncionalidades = true): Promise<LicPlanos | null> {
    const [rows] = await pool.execute(`SELECT * FROM ${TABLE} WHERE ${pkColumn} = ? LIMIT 1`, [id]);
    const row = (rows as Record<string, unknown>[])[0];
    if (!row) return null;
    const funcionalidades = comFuncionalidades ? await this.buscarFuncionalidadesPorPlano(id) : undefined;
    return mapRow(row, funcionalidades);
  }

  async BuscarAll(limit = 100, offset = 0): Promise<LicPlanos[]> {
    const limitInt = Math.floor(Math.max(0, limit));
    const offsetInt = Math.floor(Math.max(0, offset));
    const [rows] = await pool.execute(
      `SELECT * FROM ${TABLE} ORDER BY ${pkColumn} ASC LIMIT ${limitInt} OFFSET ${offsetInt}`,
    );
    return (rows as Record<string, unknown>[]).map((r) => mapRow(r));
  }

  async BuscarTodos(): Promise<LicPlanos[]> {
    const [rows] = await pool.execute(`SELECT * FROM ${TABLE} ORDER BY ${pkColumn} ASC`);
    return (rows as Record<string, unknown>[]).map((r) => mapRow(r));
  }
}
