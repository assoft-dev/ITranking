import type { Request, Response } from "express";
import { sendError, sendSuccess } from "../../ICore/Helps/response.js";
import type { LicTiposFaturacao } from "../Modelos/LicTiposFaturacao.js";
import { LicTiposFaturacaoRepository } from "../Repositorios/LicTiposFaturacaoRepository.js";

const repo = new LicTiposFaturacaoRepository();

function parseIdParam(req: Request, res: Response): number | null {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    sendError(res, 400, "ID inválido.");
    return null;
  }
  return id;
}

export async function listarLicTiposFaturacao(req: Request, res: Response): Promise<void> {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const data = await repo.BuscarAll(limit, offset);
    sendSuccess(res, 200, data);
  } catch (err) {
    sendError(res, 500, `Erro ao listar tipos de faturação: ${String(err)}`);
  }
}

export async function obterLicTipoFaturacao(req: Request, res: Response): Promise<void> {
  try {
    const id = parseIdParam(req, res);
    if (id == null) return;
    const item = await repo.BuscarPorId(id);
    if (!item) {
      sendError(res, 404, "Tipo de faturação não encontrado.");
      return;
    }
    sendSuccess(res, 200, item);
  } catch (err) {
    sendError(res, 500, `Erro ao obter tipo de faturação: ${String(err)}`);
  }
}

export async function criarLicTipoFaturacao(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as Record<string, unknown>;
    if (!body.Nome || body.Multiplicador === undefined) {
      sendError(res, 400, "Campos obrigatórios: Nome, Multiplicador.");
      return;
    }
    const payload: Omit<LicTiposFaturacao, "Tipos_FacturacaoID"> = {
      Nome: String(body.Nome) as LicTiposFaturacao["Nome"],
      Multiplicador: Number(body.Multiplicador),
      Desconto: body.Desconto !== undefined ? Number(body.Desconto) : 0,
    };
    const criado = await repo.Guardar(payload);
    sendSuccess(res, 201, criado);
  } catch (err) {
    sendError(res, 500, `Erro ao criar tipo de faturação: ${String(err)}`);
  }
}

export async function atualizarLicTipoFaturacao(req: Request, res: Response): Promise<void> {
  try {
    const id = parseIdParam(req, res);
    if (id == null) return;
    const body = req.body as Record<string, unknown>;
    const allowed = new Set(["Nome", "Multiplicador", "Desconto"]);
    const data: Partial<Omit<LicTiposFaturacao, "Tipos_FacturacaoID">> = {};
    for (const key of Object.keys(body)) {
      if (!allowed.has(key) || body[key] === undefined) continue;
      if (key === "Multiplicador" || key === "Desconto") {
        (data as Record<string, unknown>)[key] = Number(body[key]);
      } else {
        (data as Record<string, unknown>)[key] = body[key];
      }
    }
    if (Object.keys(data).length === 0) {
      const existente = await repo.BuscarPorId(id);
      if (!existente) {
        sendError(res, 404, "Tipo de faturação não encontrado.");
        return;
      }
      sendSuccess(res, 200, existente);
      return;
    }
    const atualizado = await repo.Atualizar(id, data);
    sendSuccess(res, 200, atualizado);
  } catch (err) {
    sendError(res, 500, `Erro ao atualizar tipo de faturação: ${String(err)}`);
  }
}

export async function apagarLicTipoFaturacao(req: Request, res: Response): Promise<void> {
  try {
    const id = parseIdParam(req, res);
    if (id == null) return;
    const apagado = await repo.Apagar(id);
    if (!apagado) {
      sendError(res, 404, "Tipo de faturação não encontrado.");
      return;
    }
    sendSuccess(res, 200, { apagado: true });
  } catch (err) {
    sendError(res, 500, `Erro ao apagar tipo de faturação: ${String(err)}`);
  }
}
