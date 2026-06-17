import type { Request, Response } from "express";
import { GruposRepository } from "../Repositorios/GruposRepository.js";
import { sendError, sendSuccess } from "../../ICore/Helps/response.js";
import type { Grupos } from "../Modelos/Grupos.js";
import { parsePermissoesBody } from "./PermissoesControllers.js";

const repo = new GruposRepository();

export async function listarGrupos(req: Request, res: Response): Promise<void> {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const grupos = await repo.BuscarAll(limit, offset);
    sendSuccess(res, 200, grupos);
  } catch (err) {
    sendError(res, 500, `Erro ao listar grupos: ${String(err)}`);
  }
}

export async function obterGrupo(req: Request, res: Response): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      sendError(res, 400, "ID inválido.");
      return;
    }
    const grupo = await repo.BuscarPorId(id);
    if (!grupo) {
      sendError(res, 404, "Grupo não encontrado.");
      return;
    }
    sendSuccess(res, 200, grupo);
  } catch (err) {
    sendError(res, 500, `Erro ao obter grupo: ${String(err)}`);
  }
}

export async function criarGrupo(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as Record<string, unknown>;
    const permRaw = body.Permissoes;

    if (permRaw != null && typeof permRaw === "object" && !Array.isArray(permRaw)) {
      const permissoesData = parsePermissoesBody(permRaw as Record<string, unknown>);
      const grupoSemPerm = {
        Descricao: body.Descricao != null ? String(body.Descricao) : null,
        Comentario: body.Comentario != null ? String(body.Comentario) : null,
        Detalhes: body.Detalhes != null ? String(body.Detalhes) : null,
      };
      const criado = await repo.GuardarComPermissoes(grupoSemPerm, permissoesData);
      sendSuccess(res, 201, criado);
      return;
    }

    if (body.PermissionID === undefined || body.PermissionID === null) {
      sendError(
        res,
        400,
        "Informe `PermissionID` (permissão existente) ou o objeto `Permissoes` para criar o perfil e o grupo.",
      );
      return;
    }

    const data: Omit<Grupos, "GruposID"> = {
      Descricao: body.Descricao != null ? String(body.Descricao) : null,
      Comentario: body.Comentario != null ? String(body.Comentario) : null,
      Detalhes: body.Detalhes != null ? String(body.Detalhes) : null,
      PermissionID: Number(body.PermissionID),
    };

    const criado = await repo.Guardar(data);
    sendSuccess(res, 201, criado);
  } catch (err) {
    sendError(res, 500, `Erro ao criar grupo: ${String(err)}`);
  }
}

export async function atualizarGrupo(req: Request, res: Response): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      sendError(res, 400, "ID inválido.");
      return;
    }

    const body = req.body as Record<string, unknown>;
    const allowed = new Set(["Descricao", "Comentario", "Detalhes", "PermissionID"]);

    const data: Partial<Omit<Grupos, "GruposID">> = {};
    for (const key of Object.keys(body)) {
      if (allowed.has(key) && body[key] !== undefined) {
        if (key === "PermissionID") (data as Record<string, unknown>)[key] = Number(body[key]);
        else (data as Record<string, unknown>)[key] = body[key] != null ? String(body[key]) : null;
      }
    }

    if (Object.keys(data).length === 0) {
      const existente = await repo.BuscarPorId(id);
      if (!existente) {
        sendError(res, 404, "Grupo não encontrado.");
        return;
      }
      sendSuccess(res, 200, existente);
      return;
    }

    const atualizado = await repo.Atualizar(id, data);
    sendSuccess(res, 200, atualizado);
  } catch (err) {
    sendError(res, 500, `Erro ao atualizar grupo: ${String(err)}`);
  }
}

export async function apagarGrupo(req: Request, res: Response): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      sendError(res, 400, "ID inválido.");
      return;
    }

    const apagado = await repo.Apagar(id);
    if (!apagado) {
      sendError(res, 404, "Grupo não encontrado.");
      return;
    }
    sendSuccess(res, 200, { apagado: true });
  } catch (err) {
    sendError(res, 500, `Erro ao apagar grupo: ${String(err)}`);
  }
}
