import type { Empresa, EmpresaVisualizarOutput } from "../Modelos/Empresa.js";
import { Anos } from "../../IComercial/Modelos/Enumeradores/Anos.js";
import { ComercioType } from "../Modelos/Enumeradores/ComercioType.js";
import { FacturacaoType, parseFacturacaoType } from "../../IComercial/Modelos/Enumeradores/FacturacaoType.js";
import { Moeda } from "../../IComercial/Modelos/Enumeradores/Moeda.js";
import { Provincias } from "../../IComercial/Modelos/Enumeradores/Provincias.js";
import { Regiao } from "../Modelos/Enumeradores/Regiao.js";
import { Regimes } from "../Modelos/Enumeradores/Regimes.js";
import { pool } from "../../ICore/Database/Dbconnection1.js";
import { normalizeNullableString, toTinyInt } from "../../ICore/Helps/_utilsNormalizar.js";
import { deleteUploadFileByPublicPath } from "../../ICore/Helps/saveGuidImage.js";

const TABLE = "Empresa";
const pkColumn = "EmpresaID";

/** Colunas persistidas na tabela `Empresa` (exclui `EmpresaEnderecos`, relação carregada à parte). */
const insertDbColumns = [
  "Referencias",
  "NIF",
  "Regime",
  "ComercioType",
  "Moeda",
  "FiscalYear",
  "FacturacaoType",
  "Photos_1",
  "Telemovel",
  "Rua",
  "Email",
  "Ramo",
  "WebSite",
  "Fax",
  "Banco_1",
  "Banco_2",
  "Banco_3",
  "Banco_4",
  "RegiaoLocal",
  "Regiao",
  "EstabelecimentoComercial",
  "Validade_Proforma",
  "QrGererected",
  "Estado",
] as const;

const intInsertColumns = new Set<string>([
  "Regime",
  "ComercioType",
  "Moeda",
  "FiscalYear",
  "FacturacaoType",
  "RegiaoLocal",
  "Regiao",
]);

const ENUM_BY_COLUMN: Record<string, Record<string, string | number>> = {
  Regime: Regimes,
  ComercioTyp: ComercioType,
  Moeda: Moeda,
  FiscalYear: Anos,
  FacturacaoType: FacturacaoType,
  RegiaoLocal: Provincias,
  Regiao: Regiao,
};

/** VARCHAR com caminho `/uploads/...`; compatível com leituras antigas LONGBLOB (Base64). */
function mapPhotos1FromDb(raw: unknown): string | null {
  if (raw == null) return null;
  if (Buffer.isBuffer(raw)) {
    const asUtf8 = raw.toString("utf8");
    if (asUtf8.startsWith("http://") || asUtf8.startsWith("https://") || asUtf8.startsWith("/uploads/")) return asUtf8;
    return raw.toString("base64");
  }
  return (raw as string | null) ?? null;
}

function mapBoolTiny(value: unknown): boolean {
  if (value === true || value === 1) return true;
  if (value === false || value === 0) return false;
  if (typeof value === "number") return value === 1;
  return Boolean(value);
}

export function mapEmpresaVisualizarRow(row: Record<string, unknown>): EmpresaVisualizarOutput {
  return {
    NIF: (row.NIF ?? row.e_NIF) as string | null ?? null,
    Regime: (row.Regime ?? row.e_Regime) as Regimes,
    ComercioType: (row.ComercioType ?? row.e_ComercioType) as ComercioType,
    FacturacaoType: parseFacturacaoType(row.FacturacaoType ?? row.e_FacturacaoType),
  };
}

export function mapEmpresaRow(row: Record<string, unknown>, idKey = pkColumn): Empresa {
  const regime = row.Regime ?? row.e_Regime;
  const comercio = row.ComercioType ?? row.e_ComercioType;
  const moeda = row.Moeda ?? row.e_Moeda;
  const fiscal = row.FiscalYear ?? row.e_FiscalYear;
  const fact = row.FacturacaoType ?? row.e_FacturacaoType;
  const regLoc = row.RegiaoLocal ?? row.e_RegiaoLocal;
  const regiao = row.Regiao ?? row.e_Regiao;
  const id = row[idKey] ?? row.e_EmpresaID ?? row.EmpresaID;
  return {
    EmpresaID: Number(id),
    Referencias: (row.Referencias ?? row.e_Referencias) as string | null ?? null,
    NIF: (row.NIF ?? row.e_NIF) as string | null ?? null,
    Regime: regime as Regimes,
    ComercioType: comercio as ComercioType,
    Moeda: moeda as Moeda,
    FiscalYear: fiscal as Anos,
    FacturacaoType: parseFacturacaoType(fact),
    Photos_1: mapPhotos1FromDb(row.Photos_1 ?? row.e_Photos_1),
    Telemovel: (row.Telemovel ?? row.e_Telemovel) as string | null ?? null,
    Rua: (row.Rua ?? row.e_Rua) as string | null ?? null,
    Email: (row.Email ?? row.e_Email) as string | null ?? null,
    Ramo: (row.Ramo ?? row.e_Ramo) as string | null ?? null,
    WebSite: (row.WebSite ?? row.e_WebSite) as string | null ?? null,
    Fax: (row.Fax ?? row.e_Fax) as string | null ?? null,
    Banco_1: (row.Banco_1 ?? row.e_Banco_1) as string | null ?? null,
    Banco_2: (row.Banco_2 ?? row.e_Banco_2) as string | null ?? null,
    Banco_3: (row.Banco_3 ?? row.e_Banco_3) as string | null ?? null,
    Banco_4: (row.Banco_4 ?? row.e_Banco_4) as string | null ?? null,
    RegiaoLocal: regLoc as Provincias,
    Regiao: regiao as Regiao,
    EstabelecimentoComercial: (row.EstabelecimentoComercial ?? row.e_EstabelecimentoComercial) as string | null ?? null,
    Validade_Proforma: (row.Validade_Proforma ?? row.e_Validade_Proforma) as string | null ?? null,
    QrGererected: mapBoolTiny(row.QrGererected ?? row.e_QrGererected),
    Estado: mapBoolTiny(row.Estado ?? row.e_Estado),
  };
}

function valueForInsert(col: string, v: unknown): unknown {
  if (col === "Photos_1") return normalizeNullableString(v);
  if (col === "QrGererected" || col === "Estado") return toTinyInt(v);
  if (intInsertColumns.has(col)) {
    const en = ENUM_BY_COLUMN[col];
    return en ? Number(v) : Number(v);
  }
  return normalizeNullableString(v);
}

export type EmpresaPersist = Omit<Empresa, "EmpresaID" | "EmpresaEnderecos">;

export class EmpresaRepository {
  async Guardar(data: EmpresaPersist): Promise<Empresa> {
    const colsSql = insertDbColumns.map((c) => `\`${c}\``).join(", ");
    const placeholders = insertDbColumns.map(() => "?").join(", ");
    const values = insertDbColumns.map((c) => valueForInsert(c, (data as Record<string, unknown>)[c]));
    const sql = `INSERT INTO ${TABLE} (${colsSql}) VALUES (${placeholders})`;
    const [result] = await pool.execute(sql, values as any);
    const insertId = (result as { insertId?: number }).insertId;
    if (!insertId) throw new Error("Falha ao inserir Empresa.");
    const criado = await this.BuscarPorId(insertId);
    if (!criado) throw new Error("Falha ao recuperar Empresa inserido.");
    return criado;
  }

  async Atualizar(id: number, data: Partial<EmpresaPersist>): Promise<Empresa> {
    const allowed = new Set<string>(insertDbColumns);

    if (Object.prototype.hasOwnProperty.call(data, "Photos_1")) {
      const existente = await this.BuscarPorId(id);
      if (existente?.Photos_1) {
        const novo = valueForInsert("Photos_1", (data as Record<string, unknown>).Photos_1) as
          | string
          | null;
        if (existente.Photos_1 !== novo) {
          await deleteUploadFileByPublicPath(existente.Photos_1);
        }
      }
    }

    const sets: string[] = [];
    const values: unknown[] = [];
    for (const [key, rawValue] of Object.entries(data as Record<string, unknown>)) {
      if (rawValue === undefined || !allowed.has(key)) continue;
      sets.push(`\`${key}\` = ?`);
      values.push(valueForInsert(key, rawValue));
    }
    if (sets.length > 0) {
      values.push(id);
      await pool.execute(`UPDATE ${TABLE} SET ${sets.join(", ")} WHERE ${pkColumn} = ?`, values as any);
    }
    const atualizado = await this.BuscarPorId(id);
    if (!atualizado) throw new Error("Empresa não encontrada.");
    return atualizado;
  }

  async Apagar(id: number): Promise<boolean> {
    const existente = await this.BuscarPorId(id);
    if (existente?.Photos_1) {
      await deleteUploadFileByPublicPath(existente.Photos_1);
    }
    const [result] = await pool.execute(`DELETE FROM ${TABLE} WHERE ${pkColumn} = ?`, [id]);
    return ((result as { affectedRows?: number }).affectedRows ?? 0) > 0;
  }

  async BuscarPorId(id: number): Promise<Empresa | null> {
    const [rows] = await pool.execute(`SELECT * FROM ${TABLE} WHERE ${pkColumn} = ? LIMIT 1`, [id]);
    const row = (rows as Record<string, unknown>[])[0];
    return row ? mapEmpresaRow(row) : null;
  }

  async BuscarPorNif(nif: string): Promise<Empresa | null> {
    const [rows] = await pool.execute(`SELECT * FROM ${TABLE} WHERE NIF = ? LIMIT 1`, [nif]);
    const row = (rows as Record<string, unknown>[])[0];
    return row ? mapEmpresaRow(row) : null;
  }

  /** Dados resumidos da empresa por NIF (Regime, ComercioType, FacturacaoType). */
  async VisualizarPorNif(nif: string): Promise<EmpresaVisualizarOutput | null> {
    const nifTrim = String(nif ?? "").trim();
    if (!nifTrim) return null;
    const [rows] = await pool.execute(
      `SELECT NIF, Regime, ComercioType, FacturacaoType FROM ${TABLE} WHERE NIF = ? LIMIT 1`,
      [nifTrim],
    );
    const row = (rows as Record<string, unknown>[])[0];
    return row ? mapEmpresaVisualizarRow(row) : null;
  }

  /** Empresa do tenant autenticado (filtro pelo NIF do JWT). */
  async BuscarEmpresaDoTenant(nif: string): Promise<Empresa | null> {
    const nifTrim = String(nif ?? "").trim();
    if (!nifTrim) return null;
    return this.BuscarPorNif(nifTrim);
  }

  async ExisteNif(nif: string): Promise<boolean> {
    const [rows] = await pool.execute(`SELECT 1 FROM ${TABLE} WHERE NIF = ? LIMIT 1`, [nif]);
    return (rows as unknown[]).length > 0;
  }

  async BuscarAll(limit = 100, offset = 0): Promise<Empresa[]> {
    const limitInt = Math.floor(Math.max(0, limit));
    const offsetInt = Math.floor(Math.max(0, offset));
    const [rows] = await pool.execute(`SELECT * FROM ${TABLE} LIMIT ${limitInt} OFFSET ${offsetInt}`);
    return (rows as Record<string, unknown>[]).map((r) => mapEmpresaRow(r));
  }

  async BuscarTodos(): Promise<Empresa[]> {
    const [rows] = await pool.execute(`SELECT * FROM ${TABLE}`);
    return (rows as Record<string, unknown>[]).map((r) => mapEmpresaRow(r));
  }
}
