import type { Request, Response } from "express";
import { sendError, sendSuccess } from "../../ICore/Helps/response.js";
import type { LicencaEstado } from "../Modelos/Enumeradores/LicencaEstado.js";
import type { LicLicencasGuardarInput } from "../Modelos/LicLicencas.js";
import { LicLicencasRepository } from "../Repositorios/LicLicencasRepository.js";

const repo = new LicLicencasRepository();

function parseLicencasIdParam(req: Request, res: Response): string | null {
  const id = String(req.params.id ?? "").trim();
  if (!id) {
    sendError(res, 400, "LicencasID inválido.");
    return null;
  }
  return id;
}

export async function listarLicVistaCompleta(req: Request, res: Response): Promise<void> {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const data = await repo.BuscarVistaCompleta(limit, offset);
    sendSuccess(res, 200, data);
  } catch (err) {
    sendError(res, 500, `Erro ao listar vista de licenças: ${String(err)}`);
  }
}

export async function listarLicReceitaMensal(req: Request, res: Response): Promise<void> {
  try {
    const data = await repo.BuscarReceitaMensal();
    sendSuccess(res, 200, data);
  } catch (err) {
    sendError(res, 500, `Erro ao obter receita mensal: ${String(err)}`);
  }
}

export async function atualizarLicEstadosAutomatico(req: Request, res: Response): Promise<void> {
  try {
    const diasRaw = req.query.dias ?? req.body?.dias;
    const dias =
      diasRaw !== undefined && diasRaw !== ""
        ? Number(diasRaw)
        : undefined;
    const resultado = await repo.ActualizarEstadosAutomatico(
      dias != null && Number.isFinite(dias) ? dias : undefined,
    );
    sendSuccess(res, 200, resultado);
  } catch (err) {
    sendError(res, 500, `Erro ao actualizar estados das licenças: ${String(err)}`);
  }
}

export async function listarLicAExpirar(req: Request, res: Response): Promise<void> {
  try {
    const dias = Math.min(Math.max(Number(req.query.dias) || 30, 1), 365);
    const data = await repo.BuscarAExpirar(dias);
    sendSuccess(res, 200, data);
  } catch (err) {
    sendError(res, 500, `Erro ao listar licenças a expirar: ${String(err)}`);
  }
}

export async function listarLicLicencas(req: Request, res: Response): Promise<void> {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const usuariosIdRaw = req.query.usuariosId ?? req.query.UsuariosID;
    const usuariosId =
      usuariosIdRaw !== undefined && usuariosIdRaw !== ""
        ? Number(usuariosIdRaw)
        : undefined;
    const data = await repo.BuscarAll(
      limit,
      offset,
      usuariosId != null && Number.isInteger(usuariosId) && usuariosId > 0 ? usuariosId : undefined,
    );
    sendSuccess(res, 200, data);
  } catch (err) {
    sendError(res, 500, `Erro ao listar licenças: ${String(err)}`);
  }
}

export async function obterLicLicenca(req: Request, res: Response): Promise<void> {
  try {
    const id = parseLicencasIdParam(req, res);
    if (id == null) return;
    const item = await repo.BuscarPorId(id);
    if (!item) {
      sendError(res, 404, "Licença não encontrada.");
      return;
    }
    sendSuccess(res, 200, item);
  } catch (err) {
    sendError(res, 500, `Erro ao obter licença: ${String(err)}`);
  }
}

export async function criarLicLicenca(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as Record<string, unknown>;
    const required = [
      "UsuariosID",
      "PlanosID",
      "Tipos_FacturacaoID",
      "Numero_licenca",
      "Data_inicio",
      "Data_fim",
    ] as const;
    for (const key of required) {
      if (body[key] === undefined || body[key] === null || body[key] === "") {
        sendError(res, 400, `Campo obrigatório: ${key}.`);
        return;
      }
    }
    const payload: LicLicencasGuardarInput = {
      UsuariosID: Number(body.UsuariosID),
      PlanosID: Number(body.PlanosID),
      Tipos_FacturacaoID: Number(body.Tipos_FacturacaoID),
      Numero_licenca: String(body.Numero_licenca),
      Estado: (body.Estado != null ? String(body.Estado) : "ACTIVO") as LicencaEstado,
      Data_inicio: body.Data_inicio as LicLicencasGuardarInput["Data_inicio"],
      Data_fim: body.Data_fim as LicLicencasGuardarInput["Data_fim"],
    };
    if (body.LicencasID != null && String(body.LicencasID).trim()) {
      payload.LicencasID = String(body.LicencasID).trim();
    }
    const criado = await repo.Guardar(payload);
    sendSuccess(res, 201, criado);
  } catch (err) {
    sendError(res, 500, `Erro ao criar licença: ${String(err)}`);
  }
}

export async function atualizarLicLicenca(req: Request, res: Response): Promise<void> {
  try {
    const id = parseLicencasIdParam(req, res);
    if (id == null) return;
    const body = req.body as Record<string, unknown>;
    const allowed = new Set([
      "UsuariosID",
      "PlanosID",
      "Tipos_FacturacaoID",
      "Numero_licenca",
      "Estado",
      "Data_inicio",
      "Data_fim",
    ]);
    const data: Partial<LicLicencasGuardarInput> = {};
    for (const key of Object.keys(body)) {
      if (!allowed.has(key) || body[key] === undefined) continue;
      if (key === "UsuariosID" || key === "PlanosID" || key === "Tipos_FacturacaoID") {
        (data as Record<string, unknown>)[key] = Number(body[key]);
      } else if (key === "Data_inicio" || key === "Data_fim") {
        (data as Record<string, unknown>)[key] = body[key];
      } else {
        (data as Record<string, unknown>)[key] = body[key];
      }
    }
    if (Object.keys(data).length === 0) {
      const existente = await repo.BuscarPorId(id);
      if (!existente) {
        sendError(res, 404, "Licença não encontrada.");
        return;
      }
      sendSuccess(res, 200, existente);
      return;
    }
    const atualizado = await repo.Atualizar(id, data);
    sendSuccess(res, 200, atualizado);
  } catch (err) {
    sendError(res, 500, `Erro ao atualizar licença: ${String(err)}`);
  }
}

export async function apagarLicLicenca(req: Request, res: Response): Promise<void> {
  try {
    const id = parseLicencasIdParam(req, res);
    if (id == null) return;
    const apagado = await repo.Apagar(id);
    if (!apagado) {
      sendError(res, 404, "Licença não encontrada.");
      return;
    }
    sendSuccess(res, 200, { apagado: true });
  } catch (err) {
    sendError(res, 500, `Erro ao apagar licença: ${String(err)}`);
  }
}
