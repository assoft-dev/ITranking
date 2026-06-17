import { pool } from "../../ICore/Database/Dbconnection1.js";
import type { LicTipoFaturacaoNome } from "../Modelos/Enumeradores/LicTipoFaturacaoNome.js";
import type { LicTiposFaturacao } from "../Modelos/LicTiposFaturacao.js";

const TABLE = "lic_Tipos_faturacao";
const pkColumn = "Tipos_FacturacaoID";
const insertDbColumns = ["Nome", "Multiplicador", "Desconto"] as const;

function mapRow(row: Record<string, unknown>): LicTiposFaturacao {
  return {
    Tipos_FacturacaoID: row.Tipos_FacturacaoID as number,
    Nome: row.Nome as LicTipoFaturacaoNome,
    Multiplicador: Number(row.Multiplicador),
    Desconto: Number(row.Desconto),
  };
}

export class LicTiposFaturacaoRepository {
  async Guardar(data: Omit<LicTiposFaturacao, "Tipos_FacturacaoID">): Promise<LicTiposFaturacao> {
    const colsSql = insertDbColumns.map((c) => `\`${c}\``).join(", ");
    const placeholders = insertDbColumns.map(() => "?").join(", ");
    const values = insertDbColumns.map((c) => {
      const v = (data as Record<string, unknown>)[c];
      if (c === "Multiplicador") return Number(v);
      if (c === "Desconto") return Number(v);
      return v;
    });

    const [result] = await pool.execute(
      `INSERT INTO ${TABLE} (${colsSql}) VALUES (${placeholders})`,
      values as never[],
    );
    const insertId = (result as { insertId?: number }).insertId;
    if (!insertId) throw new Error("Falha ao inserir lic_Tipos_faturacao.");
    const criado = await this.BuscarPorId(insertId);
    if (!criado) throw new Error("Falha ao recuperar tipo de faturação inserido.");
    return criado;
  }

  async Atualizar(
    id: number,
    data: Partial<Omit<LicTiposFaturacao, "Tipos_FacturacaoID">>,
  ): Promise<LicTiposFaturacao> {
    const allowed = new Set<string>(insertDbColumns);
    const sets: string[] = [];
    const values: unknown[] = [];

    for (const [key, rawValue] of Object.entries(data)) {
      if (rawValue === undefined || !allowed.has(key)) continue;
      sets.push(`\`${key}\` = ?`);
      if (key === "Multiplicador" || key === "Desconto") values.push(Number(rawValue));
      else values.push(rawValue);
    }

    if (sets.length > 0) {
      values.push(id);
      await pool.execute(`UPDATE ${TABLE} SET ${sets.join(", ")} WHERE ${pkColumn} = ?`, values as never[]);
    }

    const atualizado = await this.BuscarPorId(id);
    if (!atualizado) throw new Error("Tipo de faturação não encontrado.");
    return atualizado;
  }

  async Apagar(id: number): Promise<boolean> {
    const [result] = await pool.execute(`DELETE FROM ${TABLE} WHERE ${pkColumn} = ?`, [id]);
    return ((result as { affectedRows?: number }).affectedRows ?? 0) > 0;
  }

  async BuscarPorId(id: number): Promise<LicTiposFaturacao | null> {
    const [rows] = await pool.execute(`SELECT * FROM ${TABLE} WHERE ${pkColumn} = ? LIMIT 1`, [id]);
    const row = (rows as Record<string, unknown>[])[0];
    return row ? mapRow(row) : null;
  }

  async BuscarAll(limit = 100, offset = 0): Promise<LicTiposFaturacao[]> {
    const limitInt = Math.floor(Math.max(0, limit));
    const offsetInt = Math.floor(Math.max(0, offset));
    const [rows] = await pool.execute(
      `SELECT * FROM ${TABLE} ORDER BY ${pkColumn} ASC LIMIT ${limitInt} OFFSET ${offsetInt}`,
    );
    return (rows as Record<string, unknown>[]).map(mapRow);
  }

  async BuscarTodos(): Promise<LicTiposFaturacao[]> {
    const [rows] = await pool.execute(`SELECT * FROM ${TABLE} ORDER BY ${pkColumn} ASC`);
    return (rows as Record<string, unknown>[]).map(mapRow);
  }
}
