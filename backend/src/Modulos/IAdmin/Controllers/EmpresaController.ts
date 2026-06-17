import type { Request, Response } from "express";
import { sendError, sendSuccess } from "../../ICore/Helps/response.js";
import type { Empresa } from "../Modelos/Empresa.js";
import { saveIncomingImageAsGuidPath } from "../../ICore/Helps/saveGuidImage.js";
import { getNifFromAuth } from "../../ICore/Helps/resolveUploadNif.js";
import { EmpresaRepository } from "../Repositorios/EmpresaRepository.js";

const repo = new EmpresaRepository();

export async function listarEmpresas(req: Request, res: Response): Promise<void> {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const data = await repo.BuscarAll(limit, offset);
    sendSuccess(res, 200, data);
  } catch (err) {
    sendError(res, 500, `Erro ao listar empresas: ${String(err)}`);
  }
}

export async function visualizarEmpresaPorNif(req: Request, res: Response): Promise<void> {
  try {
    const nif = String(req.params.nif ?? "").trim();
    if (!nif) {
      sendError(res, 400, "NIF inválido.");
      return;
    }
    const data = await repo.VisualizarPorNif(nif);
    if (!data) {
      sendError(res, 404, "Empresa não encontrada para o NIF indicado.");
      return;
    }
    sendSuccess(res, 200, data);
  } catch (err) {
    sendError(res, 500, `Erro ao visualizar empresa: ${String(err)}`);
  }
}

export async function obterEmpresaDoTenant(req: Request, res: Response): Promise<void> {
  try {
    const nif = getNifFromAuth(req);
    const data = await repo.BuscarEmpresaDoTenant(nif);
    if (!data) {
      sendError(res, 404, "Empresa não encontrada para o NIF do tenant.");
      return;
    }
    sendSuccess(res, 200, data);
  } catch (err) {
    const msg = String(err);
    if (msg.includes("NIF ausente")) {
      sendError(res, 401, msg);
      return;
    }
    sendError(res, 500, `Erro ao obter empresa do tenant: ${msg}`);
  }
}

export async function obterEmpresa(req: Request, res: Response): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      sendError(res, 400, "ID inválido.");
      return;
    }
    const data = await repo.BuscarPorId(id);
    if (!data) {
      sendError(res, 404, "Empresa não encontrada.");
      return;
    }
    sendSuccess(res, 200, data);
  } catch (err) {
    sendError(res, 500, `Erro ao obter empresa: ${String(err)}`);
  }
}

export async function criarEmpresa(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as Record<string, unknown>;
    const required = ["NIF", "Regime", "ComercioType", "Moeda", "FiscalYear", "RegiaoLocal", "Regiao"];
    for (const key of required) {
      if (body[key] === undefined || body[key] === null || body[key] === "") {
        sendError(res, 400, `Campo obrigatório ausente: ${key}`);
        return;
      }
    }

    if (body.Photos_1 !== undefined && body.Photos_1 !== null) {
      const nif = (body.NIF != null ? String(body.NIF) : null) ?? getNifFromAuth(req);
      (body as Record<string, unknown>).Photos_1 = await saveIncomingImageAsGuidPath(body.Photos_1, "Empresa", nif);
    }
    const data = body as Omit<Empresa, "EmpresaID">;
    const criado = await repo.Guardar(data);
    sendSuccess(res, 201, criado);
  } catch (err) {
    console.log("Erro ao criar empresa: ", err);
    sendError(res, 500, `Erro ao criar empresa: ${String(err)}`);
  }
}

export async function atualizarEmpresa(req: Request, res: Response): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      sendError(res, 400, "ID inválido.");
      return;
    }
    const body = req.body as Record<string, unknown>;
    const allowed = new Set([
      "Referencias", "NIF", "Regime", "ComercioType", "Moeda", "FiscalYear", "FacturacaoType",
      "Photos_1", "Telemovel", "Rua", "Email", "Ramo", "WebSite", "Fax",
      "Banco_1", "Banco_2", "Banco_3", "Banco_4", "RegiaoLocal", "Regiao",
      "EstabelecimentoComercial", "Validade_Proforma", "QrGererected", "Estado",
    ]);
    const data: Partial<Omit<Empresa, "EmpresaID">> = {};
    for (const key of Object.keys(body)) {
      if (!allowed.has(key) || body[key] === undefined) continue;
      if (key === "Photos_1") {
        if (body.Photos_1 === null) (data as Record<string, unknown>).Photos_1 = null;
        else {
          const nif = (body.NIF != null ? String(body.NIF) : null) ?? getNifFromAuth(req);
          (data as Record<string, unknown>).Photos_1 = await saveIncomingImageAsGuidPath(body.Photos_1, "Empresa", nif);
        }
        continue;
      }
      (data as Record<string, unknown>)[key] = body[key];
    }
    if (Object.keys(data).length === 0) {
      const existente = await repo.BuscarPorId(id);
      if (!existente) {
        sendError(res, 404, "Empresa não encontrada.");
        return;
      }
      sendSuccess(res, 200, existente);
      return;
    }

    const atualizado = await repo.Atualizar(id, data);
    sendSuccess(res, 200, atualizado);
  } catch (err) {
    console.log("Erro ao atualizar empresa: ", err);
    sendError(res, 500, `Erro ao atualizar empresa: ${String(err)}`);
  }
}

export async function apagarEmpresa(req: Request, res: Response): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      sendError(res, 400, "ID inválido.");
      return;
    }
    const apagado = await repo.Apagar(id);
    if (!apagado) {
      sendError(res, 404, "Empresa não encontrada.");
      return;
    }
    sendSuccess(res, 200, { apagado: true });
  } catch (err) {
    sendError(res, 500, `Erro ao apagar empresa: ${String(err)}`);
  }
}
