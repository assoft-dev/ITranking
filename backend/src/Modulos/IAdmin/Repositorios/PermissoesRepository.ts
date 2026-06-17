import { pool } from "../../ICore/Database/Dbconnection1.js";
import type { Permissoes } from "../Modelos/Permissoes.js";
import type { Grupos } from "../Modelos/Grupos.js";

/** Colunas da tabela `Permissoes` (nomes MySQL), ordem alinhada a `DbCreateDatabase1.sql` / model. */
export const PERMISSOES_DB_COLUMNS: string[] = [
  "PermissionID",
  "Description",
  "Empresa",
  "EmpresaNovo",
  "EmpresaGuardar",
  "EmpresaConsultas",
  "EmpresaApagar",
  "Clientes",
  "ClientesNovo",
  "ClientesGuardar",
  "ClientesConsultas",
  "ClientesApagar",
  "ClientesReport",
  "Fornecedores",
  "FornecedoresNovo",
  "FornecedoresGuardar",
  "FornecedoresConsultas",
  "FornecedoresApagar",
  "Usuarios",
  "UsuariosNovo",
  "UsuariosGuardar",
  "UsuariosConsultas",
  "UsuariosApagar",
  "UsuariosReport",
  "UsuariosLogs",
  "Grupo",
  "GruposNovo",
  "GruposGuardar",
  "GruposConsultas",
  "GruposApagar",
  "Permissoess",
  "Categorias",
  "CategoriasNovo",
  "CategoriasGuardar",
  "CategoriasConsultas",
  "CategoriasApagar",
  "ProdutosArmazem",
  "ProdutosArmazemNovo",
  "ProdutosArmazemGuardar",
  "ProdutosArmazemConsultas",
  "ProdutosArmazemApagar",
  "Produtos",
  "ProdutosNovo",
  "ProdutosGuardar",
  "ProdutosConsultas",
  "ProdutosApagar",
  "ProdutosReport",
  "ProdutosEstornos",
  "ProdutosInsencoes",
  "ProdutosAuditoria",
  "ProdutosAuditoriaApagar",
  "ProdutosAuditoriaReport",
  "Backup",
  "BackupManual",
  "BackupAutomatico",
  "Caixas",
  "CaixasNovo",
  "CaixasGuardar",
  "CaixasConsultas",
  "CaixasApagar",
  "CaixasHistoricos",
  "CaixasReport",
  "Dashboards",
  "DashboardProdutos",
  "DashboardClientes",
  "DashboardUsuarios",
  "DashboardVendas",
  "Tela_Operacoes",
  "Tela_Operacoes_f7",
  "Tela_Operacoes_clientes",
  "Tela_Operacoes_produtos",
  "Tela_Operacoes_reemprimir",
  "Logistica",
  "LogisticaArmazens",
  "LogisticaArmazensNovo",
  "LogisticaArmazensGuardar",
  "LogisticaArmazensConsultas",
  "LogisticaArmazensApagar",
  "LogisticaTransferencias",
  "LogisticaTransferenciasNovo",
  "LogisticaTransferenciasGuardar",
  "LogisticaTransferenciasConsultas",
  "LogisticaTransferenciasApagar",
  "LogisticaEncomendas",
  "LogisticaEncomendasNovo",
  "LogisticaEncomendasGuardar",
  "LogisticaEncomendasConsultas",
  "LogisticaEncomendasApagar",
  "LogisticaExpedicao",
  "LogisticaExpedicaoNovo",
  "LogisticaExpedicaoGuardar",
  "LogisticaExpedicaoConsultas",
  "LogisticaExpedicaoApagar",
  "LogisticaGuiasRemessa",
  "LogisticaGuiasRemessaNovo",
  "LogisticaGuiasRemessaGuardar",
  "LogisticaGuiasRemessaConsultas",
  "LogisticaGuiasRemessaApagar",
  "LogisticaAuditoria",
  "LogisticaAuditoriaNovo",
  "LogisticaAuditoriaGuardar",
  "LogisticaAuditoriaConsultas",
  "LogisticaAuditoriaApagar",
  "LogisticaRelatorios",
];

/** Fragmento SQL: `p`.`Col` AS `p_Col`, … para evitar colisões com outros `*`. */
export function sqlPermissoesAliasP(prefix = "p"): string {
  return PERMISSOES_DB_COLUMNS.map(
    (c) => `\`${prefix}\`.\`${c}\` AS \`${prefix}_${c}\``,
  ).join(",\n    ");
}

export function tinyint01(v: unknown): boolean {
  return v === 1 || v === true;
}

/**
 * Mapeia colunas da tabela `Permissoes` (ex.: `p.*` num JOIN sem colisões) para o interface TypeScript.
 * Nomes `Tela_Operacoes*` na BD mapeiam para `Tela_Operações*` no modelo.
 */
export function mapPermissoesFromMysqlRow(r: Record<string, unknown>): Permissoes | null {
  if (r.PermissionID == null) return null;
  const t = tinyint01;
  return {
    PermissionID: Number(r.PermissionID),
    Description: (r.Description as string | null) ?? null,
    Categorias: t(r.Categorias),
    Produtos: t(r.Produtos),
    Usuarios: t(r.Usuarios),
    Backup: t(r.Backup),
    Empresa: t(r.Empresa),
    EmpresaNovo: t(r.EmpresaNovo),
    EmpresaGuardar: t(r.EmpresaGuardar),
    EmpresaConsultas: t(r.EmpresaConsultas),
    EmpresaApagar: t(r.EmpresaApagar),
    Clientes: t(r.Clientes),
    ClientesNovo: t(r.ClientesNovo),
    ClientesGuardar: t(r.ClientesGuardar),
    ClientesConsultas: t(r.ClientesConsultas),
    ClientesApagar: t(r.ClientesApagar),
    ClientesReport: t(r.ClientesReport),
    Fornecedores: t(r.Fornecedores),
    FornecedoresNovo: t(r.FornecedoresNovo),
    FornecedoresGuardar: t(r.FornecedoresGuardar),
    FornecedoresConsultas: t(r.FornecedoresConsultas),
    FornecedoresApagar: t(r.FornecedoresApagar),
    UsuariosNovo: t(r.UsuariosNovo),
    UsuariosGuardar: t(r.UsuariosGuardar),
    UsuariosConsultas: t(r.UsuariosConsultas),
    UsuariosApagar: t(r.UsuariosApagar),
    UsuariosReport: t(r.UsuariosReport),
    UsuariosLogs: t(r.UsuariosLogs),
    Grupo: t(r.Grupo),
    GruposNovo: t(r.GruposNovo),
    GruposGuardar: t(r.GruposGuardar),
    GruposConsultas: t(r.GruposConsultas),
    GruposApagar: t(r.GruposApagar),
    Permissoess: t(r.Permissoess),
    CategoriasNovo: t(r.CategoriasNovo),
    CategoriasGuardar: t(r.CategoriasGuardar),
    CategoriasConsultas: t(r.CategoriasConsultas),
    CategoriasApagar: t(r.CategoriasApagar),
    ProdutosArmazem: t(r.ProdutosArmazem),
    ProdutosArmazemNovo: t(r.ProdutosArmazemNovo),
    ProdutosArmazemGuardar: t(r.ProdutosArmazemGuardar),
    ProdutosArmazemConsultas: t(r.ProdutosArmazemConsultas),
    ProdutosArmazemApagar: t(r.ProdutosArmazemApagar),
    ProdutosNovo: t(r.ProdutosNovo),
    ProdutosGuardar: t(r.ProdutosGuardar),
    ProdutosConsultas: t(r.ProdutosConsultas),
    ProdutosApagar: t(r.ProdutosApagar),
    ProdutosReport: t(r.ProdutosReport),
    ProdutosEstornos: t(r.ProdutosEstornos),
    ProdutosInsencoes: t(r.ProdutosInsencoes),
    ProdutosAuditoria: t(r.ProdutosAuditoria),
    ProdutosAuditoriaApagar: t(r.ProdutosAuditoriaApagar),
    ProdutosAuditoriaReport: t(r.ProdutosAuditoriaReport),
    BackupManual: t(r.BackupManual),
    BackupAutomatico: t(r.BackupAutomatico),
    Caixas: t(r.Caixas),
    CaixasNovo: t(r.CaixasNovo),
    CaixasGuardar: t(r.CaixasGuardar),
    CaixasConsultas: t(r.CaixasConsultas),
    CaixasApagar: t(r.CaixasApagar),
    CaixasHistoricos: t(r.CaixasHistoricos),
    CaixasReport: t(r.CaixasReport),
    Dashboards: t(r.Dashboards),
    DashboardProdutos: t(r.DashboardProdutos),
    DashboardClientes: t(r.DashboardClientes),
    DashboardUsuarios: t(r.DashboardUsuarios),
    DashboardVendas: t(r.DashboardVendas),
    Tela_Operações: t(r.Tela_Operacoes),
    Tela_Operações_f7: t(r.Tela_Operacoes_f7),
    Tela_Operações_clientes: t(r.Tela_Operacoes_clientes),
    Tela_Operações_produtos: t(r.Tela_Operacoes_produtos),
    Tela_Operações_reemprimir: t(r.Tela_Operacoes_reemprimir),
    Logistica: t(r.Logistica),
    LogisticaArmazens: t(r.LogisticaArmazens),
    LogisticaArmazensNovo: t(r.LogisticaArmazensNovo),
    LogisticaArmazensGuardar: t(r.LogisticaArmazensGuardar),
    LogisticaArmazensConsultas: t(r.LogisticaArmazensConsultas),
    LogisticaArmazensApagar: t(r.LogisticaArmazensApagar),
    LogisticaTransferencias: t(r.LogisticaTransferencias),
    LogisticaTransferenciasNovo: t(r.LogisticaTransferenciasNovo),
    LogisticaTransferenciasGuardar: t(r.LogisticaTransferenciasGuardar),
    LogisticaTransferenciasConsultas: t(r.LogisticaTransferenciasConsultas),
    LogisticaTransferenciasApagar: t(r.LogisticaTransferenciasApagar),
    LogisticaEncomendas: t(r.LogisticaEncomendas),
    LogisticaEncomendasNovo: t(r.LogisticaEncomendasNovo),
    LogisticaEncomendasGuardar: t(r.LogisticaEncomendasGuardar),
    LogisticaEncomendasConsultas: t(r.LogisticaEncomendasConsultas),
    LogisticaEncomendasApagar: t(r.LogisticaEncomendasApagar),
    LogisticaExpedicao: t(r.LogisticaExpedicao),
    LogisticaExpedicaoNovo: t(r.LogisticaExpedicaoNovo),
    LogisticaExpedicaoGuardar: t(r.LogisticaExpedicaoGuardar),
    LogisticaExpedicaoConsultas: t(r.LogisticaExpedicaoConsultas),
    LogisticaExpedicaoApagar: t(r.LogisticaExpedicaoApagar),
    LogisticaGuiasRemessa: t(r.LogisticaGuiasRemessa),
    LogisticaGuiasRemessaNovo: t(r.LogisticaGuiasRemessaNovo),
    LogisticaGuiasRemessaGuardar: t(r.LogisticaGuiasRemessaGuardar),
    LogisticaGuiasRemessaConsultas: t(r.LogisticaGuiasRemessaConsultas),
    LogisticaGuiasRemessaApagar: t(r.LogisticaGuiasRemessaApagar),
    LogisticaAuditoria: t(r.LogisticaAuditoria),
    LogisticaAuditoriaNovo: t(r.LogisticaAuditoriaNovo),
    LogisticaAuditoriaGuardar: t(r.LogisticaAuditoriaGuardar),
    LogisticaAuditoriaConsultas: t(r.LogisticaAuditoriaConsultas),
    LogisticaAuditoriaApagar: t(r.LogisticaAuditoriaApagar),
    LogisticaRelatorios: t(r.LogisticaRelatorios),
  };
}

/** Usa linhas com colunas `p_PermissionID`, `p_Description`, … */
export function mapPermissoesFromMysqlRowPrefixed(
  row: Record<string, unknown>,
  prefix: string,
): Permissoes | null {
  const inner: Record<string, unknown> = {};
  const p = prefix.endsWith("_") ? prefix : `${prefix}_`;
  for (const col of PERMISSOES_DB_COLUMNS) {
    const key = `${p}${col}`;
    if (key in row) inner[col] = row[key];
  }
  return mapPermissoesFromMysqlRow(inner);
}

const TABLE = "Permissoes";
const pkColumn = "PermissionID";

const dbColumns = PERMISSOES_DB_COLUMNS;

const dbToProp: Record<string, string> = {
  Tela_Operacoes: "Tela_Operações",
  Tela_Operacoes_f7: "Tela_Operações_f7",
  Tela_Operacoes_clientes: "Tela_Operações_clientes",
  Tela_Operacoes_produtos: "Tela_Operações_produtos",
  Tela_Operacoes_reemprimir: "Tela_Operações_reemprimir",
};

const propToDb: Record<string, string> = Object.fromEntries(
  Object.entries(dbToProp).map(([dbCol, prop]) => [prop, dbCol]),
);

const permissoesSelectComGrupo = `
  SELECT
    p.*,
    g.GruposID AS g_GruposID,
    g.Descricao AS g_Descricao,
    g.Comentario AS g_Comentario,
    g.Detalhes AS g_Detalhes,
    g.PermissionID AS g_PermissionID
  FROM Permissoes p
  LEFT JOIN Grupos g ON g.GruposID = (
    SELECT g2.GruposID
    FROM Grupos g2
    WHERE g2.PermissionID = p.PermissionID
    ORDER BY g2.GruposID ASC
    LIMIT 1
  )
`;

function normalizeBooleanToTinyInt(value: unknown): 0 | 1 {
  if (value === true) return 1;
  if (value === false) return 0;
  if (value === 1) return 1;
  if (value === 0) return 0;
  if (value === "1") return 1;
  return 0;
}

function mapPermissoesRow(row: Record<string, unknown>): Permissoes {
  const out: Record<string, unknown> = {};
  for (const dbCol of dbColumns) {
    const prop = dbToProp[dbCol] ?? dbCol;
    const value = row[dbCol];
    if (dbCol === pkColumn) out[prop] = value as number;
    else if (dbCol === "Description") out[prop] = value ?? null;
    else out[prop] = value === 1 || value === true;
  }

  const grupoId = row.g_GruposID as number | null | undefined;
  if (grupoId != null) {
    out.Grupos = {
      GruposID: grupoId,
      Descricao: (row.g_Descricao as string | null) ?? null,
      Comentario: (row.g_Comentario as string | null) ?? null,
      Detalhes: (row.g_Detalhes as string | null) ?? null,
      PermissionID: (row.g_PermissionID as number) ?? (out.PermissionID as number),
    } as Grupos;
  }

  return out as unknown as Permissoes;
}

export class PermissoesRepository {
  async Guardar(data: Omit<Permissoes, "PermissionID">): Promise<Permissoes> {
    const insertDbColumns = dbColumns.filter((c) => c !== pkColumn);
    const colsSql = insertDbColumns.map((c) => `\`${c}\``).join(", ");
    const placeholders = insertDbColumns.map(() => "?").join(", ");

    const values = insertDbColumns.map((dbCol) => {
      const prop = dbToProp[dbCol] ?? dbCol;
      const raw = (data as Record<string, unknown>)[prop];
      if (dbCol === "Description") return raw ?? null;
      return normalizeBooleanToTinyInt(raw);
    });

    const sql = `INSERT INTO ${TABLE} (${colsSql}) VALUES (${placeholders})`;
    const [result] = await pool.execute(sql, values as any);

    const insertId = (result as { insertId?: number }).insertId;
    if (!insertId) throw new Error("Falha ao inserir Permissoes (insertId ausente).");

    const criado = await this.BuscarPorId(insertId);
    if (!criado) throw new Error("Falha ao recuperar Permissoes inserida.");
    return criado;
  }

  async Atualizar(
    id: number,
    data: Partial<Omit<Permissoes, "PermissionID">>,
  ): Promise<Permissoes> {
    const allowedDbColumns = new Set(dbColumns.filter((c) => c !== pkColumn));
    const sets: string[] = [];
    const values: unknown[] = [];

    for (const [propKey, rawValue] of Object.entries(data as Record<string, unknown>)) {
      if (rawValue === undefined) continue;
      const dbCol = propToDb[propKey] ?? propKey;
      if (!allowedDbColumns.has(dbCol) || dbCol === pkColumn) continue;

      sets.push(`\`${dbCol}\` = ?`);
      if (dbCol === "Description") values.push(rawValue ?? null);
      else values.push(normalizeBooleanToTinyInt(rawValue));
    }

    if (sets.length > 0) {
      const sql = `UPDATE ${TABLE} SET ${sets.join(", ")} WHERE ${pkColumn} = ?`;
      values.push(id);
      await pool.execute(sql, values as any);
    }

    const atualizado = await this.BuscarPorId(id);
    if (!atualizado) throw new Error("Permissoes não encontrada para atualização.");
    return atualizado;
  }

  async Apagar(id: number): Promise<boolean> {
    const [result] = await pool.execute(`DELETE FROM ${TABLE} WHERE ${pkColumn} = ?`, [id]);
    return ((result as { affectedRows?: number }).affectedRows ?? 0) > 0;
  }

  async BuscarPorId(id: number): Promise<Permissoes | null> {
    const [rows] = await pool.execute(
      `${permissoesSelectComGrupo} WHERE p.${pkColumn} = ? LIMIT 1`,
      [id],
    );
    const row = (rows as Record<string, unknown>[])[0];
    if (!row) return null;
    return mapPermissoesRow(row);
  }

  async BuscarAll(limit: number = 100, offset: number = 0): Promise<Permissoes[]> {
    const limitInt = Math.floor(Math.max(0, limit));
    const offsetInt = Math.floor(Math.max(0, offset));
    const [rows] = await pool.execute(
      `${permissoesSelectComGrupo} LIMIT ${limitInt} OFFSET ${offsetInt}`
    );
    return (rows as Record<string, unknown>[]).map(mapPermissoesRow);
  }

  async BuscarTodos(): Promise<Permissoes[]> {
    const [rows] = await pool.execute(permissoesSelectComGrupo);
    return (rows as Record<string, unknown>[]).map(mapPermissoesRow);
  }

  // Aliases para DbModels1 Controllers
  list = () => this.BuscarTodos();
  getById = (id: number) => this.BuscarPorId(id);
  create = (data: Omit<Permissoes, "PermissionID">) => this.Guardar(data);
  update = (id: number, data: Partial<Omit<Permissoes, "PermissionID">>) => this.Atualizar(id, data);
  delete = (id: number) => this.Apagar(id);
}
