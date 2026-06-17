import { pool } from "../../ICore/Database/Dbconnection1.js";
import type { Grupos } from "../Modelos/Grupos.js";
import type { Permissoes } from "../Modelos/Permissoes.js";
import { mapPermissoesFromMysqlRow, PermissoesRepository } from "./PermissoesRepository.js";

const TABLE = "Grupos";
const pkColumn = "GruposID";

const insertDbColumns = ["Descricao", "Comentario", "Detalhes", "PermissionID"] as const;

const gruposSelectComPermissoes = `
  SELECT g.*, p.*
  FROM Grupos g
  LEFT JOIN Permissoes p ON g.PermissionID = p.PermissionID
`;

function normalizeNullableString(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  return String(value);
}

function mapGruposRow(row: Record<string, unknown>): Grupos {
  const gid = row.GruposID as number;
  const permId = row.PermissionID as number;
  return {
    GruposID: gid,
    Descricao: (row.Descricao as string | null) ?? null,
    Comentario: (row.Comentario as string | null) ?? null,
    Detalhes: (row.Detalhes as string | null) ?? null,
    PermissionID: permId,
    Permissoes: mapPermissoesFromMysqlRow(row),
  };
}

export class GruposRepository {
  async Guardar(data: Omit<Grupos, "GruposID">): Promise<Grupos> {
    const colsSql = insertDbColumns.map((c) => `\`${c}\``).join(", ");
    const placeholders = insertDbColumns.map(() => "?").join(", ");

    const values = insertDbColumns.map((c) => {
      if (c === "PermissionID") return (data as Record<string, unknown>)[c] as number;
      return normalizeNullableString((data as Record<string, unknown>)[c]);
    });

    const sql = `INSERT INTO ${TABLE} (${colsSql}) VALUES (${placeholders})`;
    const [result] = await pool.execute(sql, values as any);

    const insertId = (result as { insertId?: number }).insertId;
    if (!insertId) throw new Error("Falha ao inserir Grupos (insertId ausente).");

    const criado = await this.BuscarPorId(insertId);
    if (!criado) throw new Error("Falha ao recuperar Grupos inserido.");
    return criado;
  }

  /**
   * Insere `Permissoes` e em seguida `Grupos` com o `PermissionID` gerado.
   * Se a inserção do grupo falhar, tenta apagar a permissão criada.
   */
  async GuardarComPermissoes(
    grupoSemPermissionId: Pick<Omit<Grupos, "GruposID">, "Descricao" | "Comentario" | "Detalhes">,
    permissoes: Omit<Permissoes, "PermissionID">,
  ): Promise<Grupos> {
    const permRepo = new PermissoesRepository();
    const perm = await permRepo.Guardar(permissoes);
    const pid = perm.PermissionID;
    if (pid == null) throw new Error("Permissão criada sem PermissionID.");

    try {
      return await this.Guardar({
        ...grupoSemPermissionId,
        PermissionID: pid,
      });
    } catch (err) {
      await permRepo.Apagar(pid);
      throw err;
    }
  }

  async Atualizar(
    id: number,
    data: Partial<Omit<Grupos, "GruposID">>,
  ): Promise<Grupos> {
    const allowed = new Set<string>(insertDbColumns);
    const sets: string[] = [];
    const values: unknown[] = [];

    for (const [key, rawValue] of Object.entries(data as Record<string, unknown>)) {
      if (rawValue === undefined) continue;
      if (!allowed.has(key)) continue;

      sets.push(`\`${key}\` = ?`);
      if (key === "PermissionID") values.push(rawValue as number);
      else values.push(normalizeNullableString(rawValue));
    }

    if (sets.length > 0) {
      const sql = `UPDATE ${TABLE} SET ${sets.join(", ")} WHERE ${pkColumn} = ?`;
      values.push(id);
      await pool.execute(sql, values as any);
    }

    const atualizado = await this.BuscarPorId(id);
    if (!atualizado) throw new Error("Grupos não encontrado para atualização.");
    return atualizado;
  }

  async Apagar(id: number): Promise<boolean> {
    const [result] = await pool.execute(`DELETE FROM ${TABLE} WHERE ${pkColumn} = ?`, [id]);
    return ((result as { affectedRows?: number }).affectedRows ?? 0) > 0;
  }

  async BuscarPorId(id: number): Promise<Grupos | null> {
    const [rows] = await pool.execute(
      `${gruposSelectComPermissoes} WHERE g.${pkColumn} = ? LIMIT 1`,
      [id],
    );
    const row = (rows as Record<string, unknown>[])[0];
    if (!row) return null;
    return mapGruposRow(row);
  }

  async BuscarAll(limit: number = 100, offset: number = 0): Promise<Grupos[]> {
    const limitInt = Math.floor(Math.max(0, limit));
    const offsetInt = Math.floor(Math.max(0, offset));
    const [rows] = await pool.execute(
      `${gruposSelectComPermissoes} LIMIT ${limitInt} OFFSET ${offsetInt}`,
    );
    return (rows as Record<string, unknown>[]).map(mapGruposRow);
  }

  async BuscarTodos(): Promise<Grupos[]> {
    const [rows] = await pool.execute(gruposSelectComPermissoes);
    return (rows as Record<string, unknown>[]).map(mapGruposRow);
  }

  list = () => this.BuscarTodos();
  getById = (id: number) => this.BuscarPorId(id);
  create = (data: Omit<Grupos, "GruposID">) => this.Guardar(data);
  createWithPermissoes = (
    grupo: Pick<Omit<Grupos, "GruposID">, "Descricao" | "Comentario" | "Detalhes">,
    permissoes: Omit<Permissoes, "PermissionID">,
  ) => this.GuardarComPermissoes(grupo, permissoes);
  update = (id: number, data: Partial<Omit<Grupos, "GruposID">>) => this.Atualizar(id, data);
  delete = (id: number) => this.Apagar(id);
}
