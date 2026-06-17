import type { Request, Response } from "express";
import { sendError, sendSuccess } from "../../ICore/Helps/response.js";
import type { LicFuncionalidades } from "../Modelos/LicFuncionalidades.js";
import { LicFuncionalidadesRepository } from "../Repositorios/LicFuncionalidadesRepository.js";

const repo = new LicFuncionalidadesRepository();

function parseIdParam(req: Request, res: Response): number | null {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    sendError(res, 400, "ID inválido.");
    return null;
  }
  return id;
}

export async function listarLicFuncionalidades(req: Request, res: Response): Promise<void> {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const planosIdRaw = req.query.planosId ?? req.query.PlanosID;
    const planosId =
      planosIdRaw !== undefined && planosIdRaw !== ""
        ? Number(planosIdRaw)
        : undefined;
    const data = await repo.BuscarAll(
      limit,
      offset,
      planosId != null && Number.isInteger(planosId) && planosId > 0 ? planosId : undefined,
    );
    sendSuccess(res, 200, data);
  } catch (err) {
    sendError(res, 500, `Erro ao listar funcionalidades: ${String(err)}`);
  }
}

export async function obterLicFuncionalidade(req: Request, res: Response): Promise<void> {
  try {
    const id = parseIdParam(req, res);
    if (id == null) return;
    const item = await repo.BuscarPorId(id);
    if (!item) {
      sendError(res, 404, "Funcionalidade não encontrada.");
      return;
    }
    sendSuccess(res, 200, item);
  } catch (err) {
    sendError(res, 500, `Erro ao obter funcionalidade: ${String(err)}`);
  }
}

export async function criarLicFuncionalidade(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as Record<string, unknown>;
    if (!body.PlanosID || !body.Descricao) {
      sendError(res, 400, "Campos obrigatórios: PlanosID, Descricao.");
      return;
    }
    const payload: Omit<LicFuncionalidades, "FuncionalidadesID"> = {
      PlanosID: Number(body.PlanosID),
      Descricao: String(body.Descricao),
      Ordem: body.Ordem !== undefined ? Number(body.Ordem) : 0,
    };
    const criado = await repo.Guardar(payload);
    sendSuccess(res, 201, criado);
  } catch (err) {
    sendError(res, 500, `Erro ao criar funcionalidade: ${String(err)}`);
  }
}

export async function atualizarLicFuncionalidade(req: Request, res: Response): Promise<void> {
  try {
    const id = parseIdParam(req, res);
    if (id == null) return;
    const body = req.body as Record<string, unknown>;
    const allowed = new Set(["PlanosID", "Descricao", "Ordem"]);
    const data: Partial<Omit<LicFuncionalidades, "FuncionalidadesID">> = {};
    for (const key of Object.keys(body)) {
      if (!allowed.has(key) || body[key] === undefined) continue;
      if (key === "PlanosID" || key === "Ordem") {
        (data as Record<string, unknown>)[key] = Number(body[key]);
      } else {
        (data as Record<string, unknown>)[key] = String(body[key]);
      }
    }
    if (Object.keys(data).length === 0) {
      const existente = await repo.BuscarPorId(id);
      if (!existente) {
        sendError(res, 404, "Funcionalidade não encontrada.");
        return;
      }
      sendSuccess(res, 200, existente);
      return;
    }
    const atualizado = await repo.Atualizar(id, data);
    sendSuccess(res, 200, atualizado);
  } catch (err) {
    sendError(res, 500, `Erro ao atualizar funcionalidade: ${String(err)}`);
  }
}

export async function apagarLicFuncionalidade(req: Request, res: Response): Promise<void> {
  try {
    const id = parseIdParam(req, res);
    if (id == null) return;
    const apagado = await repo.Apagar(id);
    if (!apagado) {
      sendError(res, 404, "Funcionalidade não encontrada.");
      return;
    }
    sendSuccess(res, 200, { apagado: true });
  } catch (err) {
    sendError(res, 500, `Erro ao apagar funcionalidade: ${String(err)}`);
  }
}
