import { pool } from "../../ICore/Database/Dbconnection1.js";
import { normalizeDate, toDate } from "../../ICore/Helps/_utilsNormalizar.js";
import type { LicencaEstado } from "../Modelos/Enumeradores/LicencaEstado.js";
import type { LicPlanoNome } from "../Modelos/Enumeradores/LicPlanoNome.js";
import type { LicTipoFaturacaoNome } from "../Modelos/Enumeradores/LicTipoFaturacaoNome.js";
import type {
  LicAExpirar,
  LicLicencaVistaCompleta,
  LicReceitaMensal,
} from "../Modelos/LicLicencasConsultas.js";
import type { LicLicencas, LicLicencasGuardarInput } from "../Modelos/LicLicencas.js";
import type { LicPlanos } from "../Modelos/LicPlanos.js";
import type { LicTiposFaturacao } from "../Modelos/LicTiposFaturacao.js";
import type { Usuarios } from "../Modelos/Usuarios.js";

const TABLE = "lic_Licencas";
const pkColumn = "LicencasID";
const DIAS_JANELA_EXPIRANDO_DEFAULT = 7;

export type LicEstadosAtualizacaoResultado = {
  expiradas: number;
  marcadasExpirando: number;
  reactivadas: number;
};
const insertDbColumns = [
  "LicencasID",
  "UsuariosID",
  "PlanosID",
  "Tipos_FacturacaoID",
  "Numero_licenca",
  "Estado",
  "Data_inicio",
  "Data_fim",
] as const;

const selectComRelacoes = `
  SELECT
    l.*,
    p.PlanosID AS p_PlanosID,
    p.Nome AS p_Nome,
    p.Preco_Mensal AS p_Preco_Mensal,
    p.Descricao AS p_Descricao,
    p.Activo AS p_Activo,
    p.Criado_Em AS p_Criado_Em,
    t.Tipos_FacturacaoID AS t_Tipos_FacturacaoID,
    t.Nome AS t_Nome,
    t.Multiplicador AS t_Multiplicador,
    t.Desconto AS t_Desconto,
    u.UsuariosID AS u_UsuariosID,
    u.FirstName AS u_FirstName,
    u.LastName AS u_LastName,
    u.Email AS u_Email,
    u.Estado AS u_Estado,
    u.GruposID AS u_GruposID
  FROM lic_Licencas l
  LEFT JOIN lic_Planos p ON l.PlanosID = p.PlanosID
  LEFT JOIN lic_Tipos_faturacao t ON l.Tipos_FacturacaoID = t.Tipos_FacturacaoID
  LEFT JOIN Usuarios u ON l.UsuariosID = u.UsuariosID
`;

function normalizeDateOnly(value: unknown): string {
  return normalizeDate(value).slice(0, 10);
}

async function gerarProximoLicencasId(): Promise<string> {
  const [rows] = await pool.execute(
    `SELECT LicencasID FROM ${TABLE} WHERE LicencasID LIKE 'LIC-%' ORDER BY LicencasID DESC LIMIT 1`,
  );
  const last = (rows as { LicencasID?: string }[])[0]?.LicencasID;
  const num = last ? Number.parseInt(last.replace(/^LIC-0*/i, ""), 10) : 0;
  const next = Number.isFinite(num) ? num + 1 : 1;
  return `LIC-${String(next).padStart(4, "0")}`;
}

function mapUsuariosResumo(row: Record<string, unknown>): Usuarios | null {
  if (row.u_UsuariosID == null) return null;
  return {
    UsuariosID: row.u_UsuariosID as number,
    FirstName: row.u_FirstName as string,
    LastName: (row.u_LastName as string | null) ?? null,
    Email: row.u_Email as string,
    Data: new Date(0),
    Estado: row.u_Estado as Usuarios["Estado"],
    GruposID: row.u_GruposID as number,
  };
}

function mapPlanosResumo(row: Record<string, unknown>): LicPlanos | null {
  if (row.p_PlanosID == null) return null;
  const plano: LicPlanos = {
    PlanosID: row.p_PlanosID as number,
    Nome: row.p_Nome as LicPlanoNome,
    Preco_Mensal: Number(row.p_Preco_Mensal),
    Descricao: (row.p_Descricao as string | null) ?? null,
    Activo: row.p_Activo === 1 || row.p_Activo === true,
  };
  if (row.p_Criado_Em != null) plano.Criado_Em = toDate(row.p_Criado_Em);
  return plano;
}

function mapTiposResumo(row: Record<string, unknown>): LicTiposFaturacao | null {
  if (row.t_Tipos_FacturacaoID == null) return null;
  return {
    Tipos_FacturacaoID: row.t_Tipos_FacturacaoID as number,
    Nome: row.t_Nome as LicTipoFaturacaoNome,
    Multiplicador: Number(row.t_Multiplicador),
    Desconto: Number(row.t_Desconto),
  };
}

function mapVistaCompleta(row: Record<string, unknown>): LicLicencaVistaCompleta {
  const item: LicLicencaVistaCompleta = {
    LicencasID: row.LicencasID as string,
    Utilizador: String(row.Utilizador ?? "").trim(),
    Email: row.Email as string,
    Plano: row.Plano as LicPlanoNome,
    Preco_Mensal: Number(row.Preco_Mensal),
    Tipo_Faturacao: row.Tipo_Faturacao as LicTipoFaturacaoNome,
    Multiplicador: Number(row.Multiplicador),
    Desconto: Number(row.Desconto),
    Valor_Cobrado: Number(row.Valor_Cobrado),
    Estado: row.Estado as LicencaEstado,
    Data_inicio: toDate(row.Data_inicio),
    Data_fim: toDate(row.Data_fim),
  };
  if (row.Criado_Em != null) item.Criado_Em = toDate(row.Criado_Em);
  return item;
}

function mapReceitaMensal(row: Record<string, unknown>): LicReceitaMensal {
  return {
    Plano: row.Plano as LicPlanoNome,
    Total_Licencas: Number(row.Total_Licencas),
    Receita_Mensal: Number(row.Receita_Mensal),
  };
}

function mapAExpirar(row: Record<string, unknown>): LicAExpirar {
  return {
    LicencasID: row.LicencasID as string,
    Utilizador: String(row.Utilizador ?? "").trim(),
    Email: row.Email as string,
    Plano: row.Plano as LicPlanoNome,
    Data_fim: toDate(row.Data_fim),
    Dias_Restantes: Number(row.Dias_Restantes),
  };
}

function mapRow(row: Record<string, unknown>): LicLicencas {
  const item: LicLicencas = {
    LicencasID: row.LicencasID as string,
    UsuariosID: row.UsuariosID as number,
    PlanosID: row.PlanosID as number,
    Tipos_FacturacaoID: row.Tipos_FacturacaoID as number,
    Numero_licenca: row.Numero_licenca as string,
    Estado: row.Estado as LicencaEstado,
    Data_inicio: toDate(row.Data_inicio),
    Data_fim: toDate(row.Data_fim),
    Usuarios: mapUsuariosResumo(row),
    Planos: mapPlanosResumo(row),
    Tipos_Faturacao: mapTiposResumo(row),
  };
  if (row.Criado_Em != null) item.Criado_Em = toDate(row.Criado_Em);
  return item;
}

export class LicLicencasRepository {
  /** Licença vigente: ACTIVO/EXPIRANDO com Data_fim >= hoje. */
  async temLicencaVigente(usuariosId: number): Promise<boolean> {
    const [rows] = await pool.execute(
      `SELECT 1 FROM ${TABLE}
       WHERE UsuariosID = ?
         AND Estado IN ('ACTIVO', 'EXPIRANDO')
         AND Data_fim >= CURDATE()
       LIMIT 1`,
      [usuariosId],
    );
    return (rows as unknown[]).length > 0;
  }

  async Guardar(data: LicLicencasGuardarInput): Promise<LicLicencas> {
    const licencasId =
      data.LicencasID?.trim() || (await gerarProximoLicencasId());

    const values = [
      licencasId,
      data.UsuariosID,
      data.PlanosID,
      data.Tipos_FacturacaoID,
      data.Numero_licenca,
      data.Estado,
      normalizeDateOnly(data.Data_inicio),
      normalizeDateOnly(data.Data_fim),
    ];

    const colsSql = insertDbColumns.map((c) => `\`${c}\``).join(", ");
    const placeholders = insertDbColumns.map(() => "?").join(", ");

    await pool.execute(
      `INSERT INTO ${TABLE} (${colsSql}) VALUES (${placeholders})`,
      values as never[],
    );

    const criado = await this.BuscarPorId(licencasId);
    if (!criado) throw new Error("Falha ao recuperar licença inserida.");
    return criado;
  }

  async Atualizar(id: string, data: Partial<LicLicencasGuardarInput>): Promise<LicLicencas> {
    const allowed = new Set<string>([
      "UsuariosID",
      "PlanosID",
      "Tipos_FacturacaoID",
      "Numero_licenca",
      "Estado",
      "Data_inicio",
      "Data_fim",
    ]);
    const sets: string[] = [];
    const values: unknown[] = [];

    for (const [key, rawValue] of Object.entries(data)) {
      if (rawValue === undefined || !allowed.has(key)) continue;
      sets.push(`\`${key}\` = ?`);
      if (key === "Data_inicio" || key === "Data_fim") values.push(normalizeDateOnly(rawValue));
      else if (key === "UsuariosID" || key === "PlanosID" || key === "Tipos_FacturacaoID") {
        values.push(Number(rawValue));
      } else values.push(rawValue);
    }

    if (sets.length > 0) {
      values.push(id);
      await pool.execute(`UPDATE ${TABLE} SET ${sets.join(", ")} WHERE ${pkColumn} = ?`, values as never[]);
    }

    const atualizado = await this.BuscarPorId(id);
    if (!atualizado) throw new Error("Licença não encontrada.");
    return atualizado;
  }

  async Apagar(id: string): Promise<boolean> {
    const [result] = await pool.execute(`DELETE FROM ${TABLE} WHERE ${pkColumn} = ?`, [id]);
    return ((result as { affectedRows?: number }).affectedRows ?? 0) > 0;
  }

  async BuscarPorId(id: string): Promise<LicLicencas | null> {
    const [rows] = await pool.execute(
      `${selectComRelacoes} WHERE l.${pkColumn} = ? LIMIT 1`,
      [id],
    );
    const row = (rows as Record<string, unknown>[])[0];
    return row ? mapRow(row) : null;
  }

  async BuscarPorUsuarioId(usuariosId: number): Promise<LicLicencas[]> {
    const [rows] = await pool.execute(
      `${selectComRelacoes} WHERE l.UsuariosID = ? ORDER BY l.Criado_Em DESC`,
      [usuariosId],
    );
    return (rows as Record<string, unknown>[]).map(mapRow);
  }

  async BuscarAll(limit = 100, offset = 0, usuariosId?: number): Promise<LicLicencas[]> {
    const limitInt = Math.floor(Math.max(0, limit));
    const offsetInt = Math.floor(Math.max(0, offset));
    if (usuariosId != null) {
      const [rows] = await pool.execute(
        `${selectComRelacoes} WHERE l.UsuariosID = ? ORDER BY l.Criado_Em DESC LIMIT ${limitInt} OFFSET ${offsetInt}`,
        [usuariosId],
      );
      return (rows as Record<string, unknown>[]).map(mapRow);
    }
    const [rows] = await pool.execute(
      `${selectComRelacoes} ORDER BY l.Criado_Em DESC LIMIT ${limitInt} OFFSET ${offsetInt}`,
    );
    return (rows as Record<string, unknown>[]).map(mapRow);
  }

  /** Vista `v_lic_licencas` — licenças desnormalizadas. */
  async BuscarVistaCompleta(limit = 100, offset = 0): Promise<LicLicencaVistaCompleta[]> {
    const limitInt = Math.floor(Math.max(1, Math.min(limit, 500)));
    const offsetInt = Math.floor(Math.max(0, offset));
    const [rows] = await pool.execute(
      `SELECT * FROM v_lic_licencas ORDER BY Criado_Em DESC LIMIT ${limitInt} OFFSET ${offsetInt}`,
    );
    return (rows as Record<string, unknown>[]).map(mapVistaCompleta);
  }

  /** Vista `v_lic_receita_mensal` — receita por plano (licenças ACTIVO, SUM valor_cobrado). */
  async BuscarReceitaMensal(): Promise<LicReceitaMensal[]> {
    const [rows] = await pool.execute(`SELECT * FROM v_lic_receita_mensal`);
    return (rows as Record<string, unknown>[]).map(mapReceitaMensal);
  }

  /**
   * Licenças ACTIVO que expiram nos próximos `dias` dias (query alinhada a `v_lic_a_expirar`).
   */
  async BuscarAExpirar(dias = 30): Promise<LicAExpirar[]> {
    const diasInt = Math.floor(Math.max(1, Math.min(dias, 365)));
    const [rows] = await pool.execute(
      `SELECT
        v.LicencasID,
        v.Utilizador,
        v.Email,
        v.Plano,
        v.Data_fim,
        DATEDIFF(v.Data_fim, CURDATE()) AS Dias_Restantes
      FROM v_lic_licencas v
      WHERE v.Estado IN ('ACTIVO', 'EXPIRANDO')
        AND v.Data_fim BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL ${diasInt} DAY)
      ORDER BY v.Data_fim`,
    );
    return (rows as Record<string, unknown>[]).map(mapAExpirar);
  }

  /**
   * Actualiza estados automaticamente (equivalente a `fn_actualizar_estados` do prompts.md).
   * 1) ACTIVO/EXPIRANDO com Data_fim passada → EXPIRADO
   * 2) ACTIVO a expirar em N dias → EXPIRANDO
   * 3) EXPIRANDO com Data_fim além da janela → ACTIVO (renovação de prazo)
   */
  async ActualizarEstadosAutomatico(
    diasExpirando = DIAS_JANELA_EXPIRANDO_DEFAULT,
  ): Promise<LicEstadosAtualizacaoResultado> {
    const diasInt = Math.floor(Math.max(1, Math.min(diasExpirando, 365)));
    const conn = await pool.getConnection();

    try {
      await conn.beginTransaction();

      const [r1] = await conn.execute(
        `UPDATE ${TABLE}
         SET Estado = 'EXPIRADO'
         WHERE Estado IN ('ACTIVO', 'EXPIRANDO')
           AND Data_fim < CURDATE()`,
      );
      const expiradas = (r1 as { affectedRows?: number }).affectedRows ?? 0;

      const [r2] = await conn.execute(
        `UPDATE ${TABLE}
         SET Estado = 'EXPIRANDO'
         WHERE Estado = 'ACTIVO'
           AND Data_fim BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL ${diasInt} DAY)`,
      );
      const marcadasExpirando = (r2 as { affectedRows?: number }).affectedRows ?? 0;

      const [r3] = await conn.execute(
        `UPDATE ${TABLE}
         SET Estado = 'ACTIVO'
         WHERE Estado = 'EXPIRANDO'
           AND Data_fim > DATE_ADD(CURDATE(), INTERVAL ${diasInt} DAY)`,
      );
      const reactivadas = (r3 as { affectedRows?: number }).affectedRows ?? 0;

      await conn.commit();
      return { expiradas, marcadasExpirando, reactivadas };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}
