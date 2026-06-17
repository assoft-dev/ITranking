import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { mkdir, readFile } from "fs/promises";
import mysql, { type Pool as MysqlPool } from "mysql2/promise";
import { getMysqlServerConfig } from "../../ICore/config/databaseEnv.js";
import { pool } from "../../ICore/Database/Dbconnection1.js";
import { createPool } from "../../ICore/Database/Dbconnection2.js";
import { buildTenantDatabaseNameFromNif } from "../../ICore/Helps/tenantDatabaseName.js";
import { hashSenha } from "../../ICore/Helps/hashSenha.js";
import type {
  Usuarios,
  UsuariosLicenciamentoAtualizacao,
  UsuariosPerfilAtualizacao,
  UsuariosRegistoDados,
} from "../Modelos/Usuarios.js";
import { LicenceEstado as LicenceEstadoEnum, type LicenceEstado } from "../Modelos/Enumeradores/LicenceEstado.js";
import type { RowDataPacket } from "mysql2";
import type { UsuariosState } from "../Modelos/Enumeradores/UsuariosState.js";
import type { Grupos } from "../Modelos/Grupos.js";
import type { Permissoes } from "../Modelos/Permissoes.js";
import type { UsuariosLogs } from "../Modelos/UsuariosLogs.js";
import { mapPermissoesFromMysqlRow } from "./PermissoesRepository.js";
import { mapEmpresaRow } from "./EmpresaRepository.js";
import { normalizeDate, toDate } from "../../ICore/Helps/_utilsNormalizar.js";
import { deleteUploadFileByPublicPath } from "../../ICore/Helps/saveGuidImage.js";
import { ensureTenantUploadStructure } from "../../ICore/Helps/uploadPaths.js";
import { ensureTenantHmacSecret } from "../../ICore/Auth/tenantHmacSecret.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/** Scripts executados na criação de cada base tenant (ordem obrigatória). */
const TENANT_BOOTSTRAP_SCRIPTS = [
  "DbCreateDatabase2.sql",
  "DbSeed2.sql",
] as const;

const TABLE = "Usuarios";
const pkColumn = "UsuariosID";

/** Alinha comparação de NIF entre tabelas (ex.: Empresa utf8mb4_0900_ai_ci vs Usuarios utf8mb4_unicode_ci). */
const COLLATE_NIF_JOIN = "utf8mb4_unicode_ci";

const insertDbColumns = [
  "FirstName",
  "LastName",
  "Senha",
  "Email",
  "Data",
  "Estado",
  "ImagemURL",
  "GruposID",
  "NIF",
  "userMaster",
] as const;

const jwsSignatureTables = ["Documentos", "DocumentosRecibos"] as const;

type UsuariosComRelacoes = Usuarios & {
  Grupos?: (Grupos & { Permissoes?: Permissoes }) | undefined;
};

function normalizeNullableString(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  return String(value);
}

/** Dias entre duas datas (0 se inválido ou termino anterior ao início). */
export function calcularDataDias(inicio: Date, termino: Date): number {
  const ms = termino.getTime() - inicio.getTime();
  if (!Number.isFinite(ms) || ms < 0) return 0;
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

function parseLicenceEstado(value: unknown): LicenceEstado | undefined {
  const s = String(value ?? "").trim().toUpperCase();
  if (s === LicenceEstadoEnum.CANCELADO || s === LicenceEstadoEnum.ACTVO) return s;
  return undefined;
}

function applyLicenciamentoCalculado(usuario: Usuarios): void {
  if (usuario.DataInicio != null && usuario.DataTermino != null) {
    const inicio = usuario.DataInicio instanceof Date ? usuario.DataInicio : new Date(usuario.DataInicio);
    const termino = usuario.DataTermino instanceof Date ? usuario.DataTermino : new Date(usuario.DataTermino);
    if (!Number.isNaN(inicio.getTime()) && !Number.isNaN(termino.getTime())) {
      usuario.DataDias = calcularDataDias(inicio, termino);
    }
  }
}

function mapUsuariosRow(row: Record<string, unknown>): Usuarios {
  const grupoId = row.g_GruposID as number | null | undefined;
  let grupo: (Grupos & { Permissoes?: Permissoes }) | undefined;

  if (grupoId != null) {
    const perm = mapPermissoesFromMysqlRow(row);
    grupo = {
      GruposID: grupoId,
      Descricao: (row.g_Descricao as string | null) ?? null,
      Comentario: (row.g_Comentario as string | null) ?? null,
      Detalhes: (row.g_Detalhes as string | null) ?? null,
      PermissionID: (row.g_PermissionID as number) ?? (row.PermissionID as number) ?? 0,
      ...(perm != null ? { Permissoes: perm } : {}),
    };
  }

  const usuario: Usuarios = {
    UsuariosID: row[pkColumn] as number,
    FirstName: row.FirstName as string,
    LastName: (row.LastName as string | null) ?? null,
    Senha: (row.Senha as string | null) ?? null,
    Email: row.Email as string,
    Data: toDate(row.Data),
    Estado: row.Estado as UsuariosState,
    ImagemURL: (row.ImagemURL as string | null) ?? null,
    GruposID: row.GruposID as number,
    NIF: (row.NIF as string | null) ?? null,
    userMaster:
      row.userMaster === true ||
      row.userMaster === 1 ||
      row.userMaster === "1",
    DataInicio: row.DataInicio != null ? toDate(row.DataInicio) : null,
    DataTermino: row.DataTermino != null ? toDate(row.DataTermino) : null,
    LicenceEstado:
      parseLicenceEstado(row.LicenceEstado) ??
      (row.LicenceEstado != null ? (String(row.LicenceEstado) as LicenceEstado) : LicenceEstadoEnum.ACTVO),
  };

  if (row.DataCriacao != null) {
    usuario.DataCriacao = toDate(row.DataCriacao);
  }

  if (grupo) usuario.Grupos = grupo;

  const empresaId = row.e_EmpresaID;
  if (empresaId != null) {
    usuario.Empresa = mapEmpresaRow(row, "e_EmpresaID");
  }

  const logs = row.UsuariosLogs as UsuariosLogs[] | undefined;
  if (logs) usuario.UsuariosLogs = logs;

  applyLicenciamentoCalculado(usuario);
  return usuario;
}

export const usuariosSelectComRelacoes = `
  SELECT
    u.*,
    g.GruposID AS g_GruposID,
    g.Descricao AS g_Descricao,
    g.Comentario AS g_Comentario,
    g.Detalhes AS g_Detalhes,
    g.PermissionID AS g_PermissionID,
    p.*,
    e.EmpresaID AS e_EmpresaID,
    e.Referencias AS e_Referencias,
    e.NIF AS e_NIF,
    e.Regime AS e_Regime,
    e.ComercioType AS e_ComercioType,
    e.Moeda AS e_Moeda,
    e.FiscalYear AS e_FiscalYear,
    e.FacturacaoType AS e_FacturacaoType,
    e.Photos_1 AS e_Photos_1,
    e.Telemovel AS e_Telemovel,
    e.Rua AS e_Rua,
    e.Email AS e_Email,
    e.Ramo AS e_Ramo,
    e.WebSite AS e_WebSite,
    e.Fax AS e_Fax,
    e.Banco_1 AS e_Banco_1,
    e.Banco_2 AS e_Banco_2,
    e.Banco_3 AS e_Banco_3,
    e.Banco_4 AS e_Banco_4,
    e.RegiaoLocal AS e_RegiaoLocal,
    e.Regiao AS e_Regiao,
    e.EstabelecimentoComercial AS e_EstabelecimentoComercial,
    e.Validade_Proforma AS e_Validade_Proforma,
    e.QrGererected AS e_QrGererected,
    e.Estado AS e_Estado
  FROM Usuarios u
  LEFT JOIN Grupos g ON u.GruposID = g.GruposID
  LEFT JOIN Permissoes p ON g.PermissionID = p.PermissionID
  LEFT JOIN Empresa e ON e.NIF COLLATE ${COLLATE_NIF_JOIN} = u.NIF COLLATE ${COLLATE_NIF_JOIN}
`;

async function assertEmpresaNifExists(nif: string | null | undefined): Promise<void> {
  const trimmed = nif != null ? String(nif).trim() : "";
  if (!trimmed) return;
  const [rows] = await pool.execute(
    `SELECT 1 FROM Empresa WHERE NIF COLLATE ${COLLATE_NIF_JOIN} = ? LIMIT 1`,
    [trimmed],
  );
  if ((rows as unknown[]).length === 0) 
    {
    throw new Error(`NIF de empresa não encontrado: ${trimmed}`);
  }
}

export class UsuariosRepository {
  async Guardar(data: Omit<Usuarios, "UsuariosID">): Promise<Usuarios> {
    await assertEmpresaNifExists(data.NIF);
    const colsSql = insertDbColumns.map((c) => `\`${c}\``).join(", ");
    const placeholders = insertDbColumns.map(() => "?").join(", ");

    const values = insertDbColumns.map((c) => {
      if (c === "Data") return normalizeDate((data as Record<string, unknown>).Data);
      if (c === "ImagemURL") return normalizeNullableString((data as Record<string, unknown>)[c]);
      if (c === "Senha") return normalizeNullableString((data as Record<string, unknown>)[c]);
      if (c === "LastName") return normalizeNullableString((data as Record<string, unknown>)[c]);
      if (c === "userMaster") {
        const v = (data as Record<string, unknown>).userMaster;
        return v === true || v === 1 || v === "1" ? 1 : 0;
      }
      return (data as Record<string, unknown>)[c];
    });

    const sql = `INSERT INTO ${TABLE} (${colsSql}) VALUES (${placeholders})`;
    const [result] = await pool.execute(sql, values as any);

    const insertId = (result as { insertId?: number }).insertId;
    if (!insertId) throw new Error("Falha ao inserir Usuarios (insertId ausente).");

    const criado = await this.BuscarPorId(insertId);
    if (!criado) throw new Error("Falha ao recuperar Usuarios inserido.");
    return criado;
  }

  async Atualizar(
    id: number,
    data: Partial<Omit<Usuarios, "UsuariosID">>,
  ): Promise<Usuarios> {
    const allowed = new Set<string>(insertDbColumns);

    if (Object.prototype.hasOwnProperty.call(data, "NIF")) {
      await assertEmpresaNifExists(data.NIF);
    }

    if (Object.prototype.hasOwnProperty.call(data, "ImagemURL")) {
      const existente = await this.BuscarPorId(id);
      if (existente?.ImagemURL) {
        const novo = normalizeNullableString(
          (data as Record<string, unknown>).ImagemURL,
        );
        if (existente.ImagemURL !== novo) {
          await deleteUploadFileByPublicPath(existente.ImagemURL);
        }
      }
    }

    const sets: string[] = [];
    const values: unknown[] = [];

    for (const [key, rawValue] of Object.entries(data as Record<string, unknown>)) {
      if (rawValue === undefined) continue;
      if (!allowed.has(key)) continue;

      sets.push(`\`${key}\` = ?`);
      if (key === "LastName" || key === "Senha" || key === "ImagemURL") {
        values.push(normalizeNullableString(rawValue));
      } else if (key === "Data") {
        values.push(normalizeDate(rawValue));
      } else if (key === "userMaster") {
        values.push(
          rawValue === true || rawValue === 1 || rawValue === "1" ? 1 : 0,
        );
      } else values.push(rawValue);
    }

    if (sets.length > 0) {
      const sql = `UPDATE ${TABLE} SET ${sets.join(", ")} WHERE ${pkColumn} = ?`;
      values.push(id);
      await pool.execute(sql, values as any);
    }

    const atualizado = await this.BuscarPorId(id);
    if (!atualizado) throw new Error("Usuarios não encontrado para atualização.");
    return atualizado;
  }

  /** Atualiza período e estado de licenciamento (`DataInicio`, `DataTermino`, `LicenceEstado` opcional). */
  async AtualizarLicenciamento(
    id: number,
    dados: UsuariosLicenciamentoAtualizacao,
  ): Promise<Usuarios> {
    const dataInicio = toDate(dados.DataInicio);
    const dataTermino = toDate(dados.DataTermino);
    if (!dataInicio || !dataTermino) {
      throw new Error("DataInicio e DataTermino são obrigatórias e devem ser datas válidas.");
    }
    if (dataTermino.getTime() < dataInicio.getTime()) {
      throw new Error("DataTermino não pode ser anterior a DataInicio.");
    }

    const sets = ["`DataInicio` = ?", "`DataTermino` = ?"];
    const values: unknown[] = [normalizeDate(dataInicio), normalizeDate(dataTermino)];

    if (dados.LicenceEstado !== undefined) {
      const estado = parseLicenceEstado(dados.LicenceEstado);
      if (!estado) {
        throw new Error(`LicenceEstado inválido. Use: ${LicenceEstadoEnum.CANCELADO} ou ${LicenceEstadoEnum.ACTVO}.`);
      }
      sets.push("`LicenceEstado` = ?");
      values.push(estado);
    }

    values.push(id);
    const sql = `UPDATE ${TABLE} SET ${sets.join(", ")} WHERE ${pkColumn} = ?`;
    const [result] = await pool.execute(sql, values as any);
    const affected = (result as { affectedRows?: number }).affectedRows ?? 0;
    if (affected === 0) {
      const existe = await this.BuscarPorId(id);
      if (!existe) throw new Error("Utilizador não encontrado.");
    }

    const atualizado = await this.BuscarPorId(id);
    if (!atualizado) throw new Error("Utilizador não encontrado.");
    return atualizado;
  }

  /**
   * Atualiza apenas nome e foto (`FirstName`, `LastName`, `ImagemURL`).
   * `ImagemURL` deve ser caminho final (Base64/data URL processados no controller).
   */
  async AtualizarPerfil(
    usuarioID: number,
    dados: UsuariosPerfilAtualizacao,
  ): Promise<Usuarios> {
    const chaves: (keyof UsuariosPerfilAtualizacao)[] = [
      "FirstName",
      "LastName",
      "ImagemURL",
    ];
    const filtrado: Partial<Omit<Usuarios, "UsuariosID">> = {};
    for (const key of chaves) {
      const v = dados[key];
      if (v === undefined) continue;
      (filtrado as Record<string, unknown>)[key] = v;
    }
    if (Object.keys(filtrado).length === 0) {
      const u = await this.BuscarPorId(usuarioID);
      if (!u) throw new Error("Utilizador não encontrado.");
      return u;
    }
    return this.Atualizar(usuarioID, filtrado);
  }

  /**
   * Altera a palavra-passe após validar a senha atual (MD5, igual ao login).
   * @param usuarioID identificador do utilizador (`UsuariosID`)
   * @param senhaAntiga palavra-passe atual em texto simples
   * @param senhaNova nova palavra-passe em texto simples
   */
  async AlterarSenha(usuarioID: number, senhaAntiga: string, senhaNova: string): Promise<Usuarios> {
    if (senhaNova == null || String(senhaNova).length === 0) {
      throw new Error("Nova senha inválida.");
    }
    const existente = await this.BuscarPorId(usuarioID);
    if (!existente) {
      throw new Error("Utilizador não encontrado.");
    }
    const hashAtual = existente.Senha;
    if (hashAtual == null || hashAtual === "") {
      throw new Error("Conta sem senha definida; use outro fluxo para definir a primeira senha.");
    }
    if (hashSenha(String(senhaAntiga)) !== hashAtual) {
      throw new Error("Senha atual incorreta.");
    }
    const senhaHash = hashSenha(String(senhaNova));
    const sql = `UPDATE ${TABLE} SET \`Senha\` = ? WHERE ${pkColumn} = ?`;
    const [result] = await pool.execute(sql, [senhaHash, usuarioID]);
    const affected = (result as { affectedRows?: number }).affectedRows ?? 0;
    if (affected === 0) {
      throw new Error("Falha ao atualizar senha.");
    }
    const atualizado = await this.BuscarPorId(usuarioID);
    if (!atualizado) throw new Error("Falha ao recuperar utilizador após alterar senha.");
    return atualizado;
  }

  /**
   * Completa o registo do utilizador: atualiza Email, senha (hash), grupo e nomes.
   * `Data`, `Estado`, `NIF` mantêm-se os já gravados, salvo se `ImagemURL` for enviada em `dados`.
   */
  async RegistarUsuario(usuariosID: number, dados: UsuariosRegistoDados): Promise<Usuarios> {
    const existente = await this.BuscarPorId(usuariosID);
    if (!existente) {
      throw new Error("Utilizador não encontrado.");
    }
    const lastName =
      dados.LastName === undefined || dados.LastName === ""
        ? null
        : String(dados.LastName);

    return this.Atualizar(usuariosID, {
      Email: String(dados.Email),
      Senha: hashSenha(String(dados.Senha)),
      GruposID: Number(dados.GruposID),
      FirstName: String(dados.FirstName),
      LastName: lastName,
      Data: existente.Data,
      Estado: existente.Estado,
      NIF: existente.NIF ?? null, 
      ...(dados.ImagemURL !== undefined ? { ImagemURL: dados.ImagemURL } : {}),
    });
  }

  async Apagar(id: number): Promise<boolean> {
    const existente = await this.BuscarPorId(id);
    if (existente?.ImagemURL) {
      await deleteUploadFileByPublicPath(existente.ImagemURL);
    }
    const [result] = await pool.execute(`DELETE FROM ${TABLE} WHERE ${pkColumn} = ?`, [id]);
    return ((result as { affectedRows?: number }).affectedRows ?? 0) > 0;
  }

  async BuscarPorId(id: number): Promise<Usuarios | null> {
    const [rows] = await pool.execute(
      `${usuariosSelectComRelacoes} WHERE u.${pkColumn} = ? LIMIT 1`,
      [id],
    );
    const row = (rows as Record<string, unknown>[])[0];
    if (!row) return null;
    return mapUsuariosRow(row);
  }

  async BuscarPorEmail(email: string): Promise<Usuarios | null> {
    const clean = String(email ?? "").trim().toLowerCase();
    if (!clean) return null;
    const [rows] = await pool.execute(
      `${usuariosSelectComRelacoes} WHERE LOWER(u.Email) = ? LIMIT 1`,
      [clean],
    );
    const row = (rows as Record<string, unknown>[])[0];
    if (!row) return null;
    return mapUsuariosRow(row);
  }

  async AtualizarSenhaPorUsuarioID(usuarioID: number, senhaNova: string): Promise<void> {
    const id = Math.trunc(Number(usuarioID));
    if (!Number.isFinite(id) || id < 1) throw new Error("Utilizador inválido.");
    const senhaStr = String(senhaNova ?? "");
    if (!senhaStr) throw new Error("Nova senha inválida.");

    const senhaHash = hashSenha(senhaStr);
    const [result] = await pool.execute(
      `UPDATE ${TABLE} SET \`Senha\` = ? WHERE ${pkColumn} = ?`,
      [senhaHash, id],
    );
    const affected = (result as { affectedRows?: number }).affectedRows ?? 0;
    if (affected === 0) throw new Error("Falha ao atualizar senha.");
  }

  async BuscarAll(limit: number = 100, offset: number = 0): Promise<Usuarios[]> {
    const limitInt = Math.floor(Math.max(0, limit));
    const offsetInt = Math.floor(Math.max(0, offset));
    const [rows] = await pool.execute(
      `${usuariosSelectComRelacoes} LIMIT ${limitInt} OFFSET ${offsetInt}`
    );
    return (rows as Record<string, unknown>[]).map(mapUsuariosRow) as UsuariosComRelacoes[];
  }

  async BuscarTodos(): Promise<Usuarios[]> {
    const [rows] = await pool.execute(usuariosSelectComRelacoes);
    return (rows as Record<string, unknown>[]).map(mapUsuariosRow) as UsuariosComRelacoes[];
  }

  // Aliases para DbModels1 Controllers
  list = () => this.BuscarTodos();
  getById = (id: number) => this.BuscarPorId(id);
  create = (data: Record<string, unknown>) => {
    const d = { ...data } as Omit<Usuarios, "UsuariosID">;
    if (d.Senha != null && typeof d.Senha === "string") d.Senha = hashSenha(d.Senha);
    return this.Guardar(d);
  };
  update = (id: number, data: Record<string, unknown>) => {
    const d = { ...data } as Partial<Omit<Usuarios, "UsuariosID">>;
    if (d.Senha != null && typeof d.Senha === "string") d.Senha = hashSenha(d.Senha);
    return this.Atualizar(id, d);
  };
  delete = (id: number) => this.Apagar(id);

  async BuscarParaLogin(
    email: string,
    senhaHash: string,
  ): Promise<{
    UsuariosID: number;
    userMaster: boolean;
    Email: string;
    GruposID: number;
    GruposDescricao: string | null;
    Permissoes: Permissoes | null;
    NIF: string | null;
    FirstName: string;
    LastName: string;
    ImagemURL: string | null;
  } | null> {
    const [rows] = await pool.execute(
      `SELECT
              u.UsuariosID AS UsuariosID,
              u.userMaster AS userMaster,
              u.Email AS Email,
              u.GruposID AS GruposID,
              u.NIF AS NIF,
              u.FirstName AS FirstName,
              u.LastName AS LastName,
              u.ImagemURL AS ImagemURL,
              g.Descricao AS GruposDescricao,
              p.*
       FROM Usuarios u
       INNER JOIN Grupos g ON u.GruposID = g.GruposID
       INNER JOIN Permissoes p ON g.PermissionID = p.PermissionID
       WHERE u.Email = ? AND u.Estado IN ('ACTIVO', 'PREACTIVE') AND u.Senha = ?
       LIMIT 1`,
      [email, senhaHash],
    );
    const raw = (rows as Record<string, unknown>[])[0];
    if (!raw) return null;

    const permissoes = mapPermissoesFromMysqlRow(raw);
    const um = raw.userMaster;
    const userMaster = um === true || um === 1 || um === "1";
    return {
      UsuariosID: raw.UsuariosID as number,
      userMaster,
      Email: raw.Email as string,
      GruposID: raw.GruposID as number,
      GruposDescricao: (raw.GruposDescricao as string | null) ?? null,
      Permissoes: permissoes,
      NIF: (raw.NIF as string | null) ?? null,
      FirstName: raw.FirstName as string,
      LastName: (raw.LastName as string | null) ?? "",
      ImagemURL: (raw.ImagemURL as string | null) ?? null,
    };
  }

  private async garantirCapacidadeAssinaturaJws(
    dbName: string,
    adminPool: Pick<MysqlPool, "execute">,
  ): Promise<void> {
    for (const tableName of jwsSignatureTables) {
      const [columns] = await adminPool.execute<RowDataPacket[]>(
        `SELECT DATA_TYPE, CHARACTER_MAXIMUM_LENGTH
         FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?
         LIMIT 1`,
        [dbName, tableName, "JwsDocumentSignature"],
      );

      const column = columns[0];
      if (!column) continue;

      const dataType = String(column.DATA_TYPE ?? "").toLowerCase();
      if (dataType === "text" || dataType === "mediumtext" || dataType === "longtext") continue;

      await adminPool.execute(
        `ALTER TABLE \`${dbName}\`.\`${tableName}\` MODIFY COLUMN \`JwsDocumentSignature\` TEXT NULL`,
      );
    }
  }

  private async executarScriptsBootstrapTenant(
    conn: mysql.Connection,
    dbName: string,
  ): Promise<void> {
    for (const scriptFile of TENANT_BOOTSTRAP_SCRIPTS) {
      const scriptPath = join(__dirname, "../../ICore/Database", scriptFile);
      const scriptContentRaw = await readFile(scriptPath, "utf8");
      const scriptContent = scriptContentRaw.replace(/^\uFEFF/, "");
      await conn.query(scriptContent);
      console.info(`[Tenant DB] ${dbName}: executado ${scriptFile}`);
    }
  }

  async ExecutarDb(NIF: string | null | undefined): Promise<{ created: boolean; database: string }> {
    if (!NIF) {
      throw new Error("NIF inválido.");
    }

    const dbName = buildTenantDatabaseNameFromNif(NIF);

    // Conexão para operações de schema (usa base 'mysql' apenas para conectar)
    const adminPool = createPool("mysql");

    try {
      const [rows] = await adminPool.execute<RowDataPacket[]>(
        `SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = ?`,
        [dbName]
      );

      if (rows.length > 0) {
        await this.garantirCapacidadeAssinaturaJws(dbName, adminPool);
        // Mesmo se o schema já existir, garantir diretórios de chaves do tenant.
        await ensureTenantUploadStructure(NIF);
        await ensureTenantHmacSecret(dbName);
        return { created: false, database: dbName };
      }

      await adminPool.execute(
        `CREATE DATABASE \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );

      const conn = await mysql.createConnection({
        ...getMysqlServerConfig(),
        database: dbName,
        multipleStatements: true,
      });

      try {
        await this.executarScriptsBootstrapTenant(conn, dbName);
      } finally {
        await conn.end();
      }

      await ensureTenantUploadStructure(NIF);
      await ensureTenantHmacSecret(dbName);

      return { created: true, database: dbName };
    } catch (error) {
      console.error("Erro ao criar DB:", error);
      throw error;
    } finally {
      await adminPool.end();
    }
  }
}
