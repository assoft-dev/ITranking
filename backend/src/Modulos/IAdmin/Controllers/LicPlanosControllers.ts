import type { Request, Response } from "express";
import { sendError, sendSuccess } from "../../ICore/Helps/response.js";
import type { LicPlanos } from "../Modelos/LicPlanos.js";
import { LicPlanosRepository } from "../Repositorios/LicPlanosRepository.js";

const repo = new LicPlanosRepository();

function parseIdParam(req: Request, res: Response): number | null {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    sendError(res, 400, "ID inválido.");
    return null;
  }
  return id;
}

export async function listarLicPlanos(req: Request, res: Response): Promise<void> {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const data = await repo.BuscarAll(limit, offset);
    sendSuccess(res, 200, data);
  } catch (err) {
    sendError(res, 500, `Erro ao listar planos: ${String(err)}`);
  }
}

export async function obterLicPlano(req: Request, res: Response): Promise<void> {
  try {
    const id = parseIdParam(req, res);
    if (id == null) return;
    const item = await repo.BuscarPorId(id);
    if (!item) {
      sendError(res, 404, "Plano não encontrado.");
      return;
    }
    sendSuccess(res, 200, item);
  } catch (err) {
    sendError(res, 500, `Erro ao obter plano: ${String(err)}`);
  }
}

export async function criarLicPlano(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as Record<string, unknown>;
    if (!body.Nome || body.Preco_Mensal === undefined) {
      sendError(res, 400, "Campos obrigatórios: Nome, Preco_Mensal.");
      return;
    }
    const payload: Omit<LicPlanos, "PlanosID" | "Criado_Em" | "Funcionalidades"> = {
      Nome: String(body.Nome) as LicPlanos["Nome"],
      Preco_Mensal: Number(body.Preco_Mensal),
      Descricao: body.Descricao != null ? String(body.Descricao) : null,
      Activo: body.Activo === undefined ? true : Boolean(body.Activo),
    };
    const criado = await repo.Guardar(payload);
    sendSuccess(res, 201, criado);
  } catch (err) {
    sendError(res, 500, `Erro ao criar plano: ${String(err)}`);
  }
}

export async function atualizarLicPlano(req: Request, res: Response): Promise<void> {
  try {
    const id = parseIdParam(req, res);
    if (id == null) return;
    const body = req.body as Record<string, unknown>;
    const allowed = new Set(["Nome", "Preco_Mensal", "Descricao", "Activo"]);
    const data: Partial<Omit<LicPlanos, "PlanosID" | "Criado_Em" | "Funcionalidades">> = {};
    for (const key of Object.keys(body)) {
      if (!allowed.has(key) || body[key] === undefined) continue;
      if (key === "Preco_Mensal") (data as Record<string, unknown>)[key] = Number(body[key]);
      else if (key === "Activo") (data as Record<string, unknown>)[key] = Boolean(body[key]);
      else if (key === "Descricao") (data as Record<string, unknown>)[key] = body[key] != null ? String(body[key]) : null;
      else (data as Record<string, unknown>)[key] = body[key];
    }
    if (Object.keys(data).length === 0) {
      const existente = await repo.BuscarPorId(id);
      if (!existente) {
        sendError(res, 404, "Plano não encontrado.");
        return;
      }
      sendSuccess(res, 200, existente);
      return;
    }
    const atualizado = await repo.Atualizar(id, data);
    sendSuccess(res, 200, atualizado);
  } catch (err) {
    sendError(res, 500, `Erro ao atualizar plano: ${String(err)}`);
  }
}

export async function apagarLicPlano(req: Request, res: Response): Promise<void> {
  try {
    const id = parseIdParam(req, res);
    if (id == null) return;
    const apagado = await repo.Apagar(id);
    if (!apagado) {
      sendError(res, 404, "Plano não encontrado.");
      return;
    }
    sendSuccess(res, 200, { apagado: true });
  } catch (err) {
    sendError(res, 500, `Erro ao apagar plano: ${String(err)}`);
  }
}
