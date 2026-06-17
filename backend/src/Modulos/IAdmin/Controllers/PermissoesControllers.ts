import type { Request, Response } from "express";
import { PermissoesRepository } from "../Repositorios/PermissoesRepository.js";
import { sendError, sendSuccess } from "../../ICore/Helps/response.js";
import type { Permissoes } from "../Modelos/Permissoes.js";

const repo = new PermissoesRepository();

const BOOLEAN_KEYS: (keyof Permissoes)[] = [
  "Categorias", "Produtos", "Usuarios", "Backup", "Empresa", "EmpresaNovo", "EmpresaGuardar",
  "EmpresaConsultas", "EmpresaApagar", "Clientes", "ClientesNovo", "ClientesGuardar",
  "ClientesConsultas", "ClientesApagar", "ClientesReport", "Fornecedores", "FornecedoresNovo",
  "FornecedoresGuardar", "FornecedoresConsultas", "FornecedoresApagar", "UsuariosNovo",
  "UsuariosGuardar", "UsuariosConsultas", "UsuariosApagar", "UsuariosReport", "UsuariosLogs",
  "Grupo", "GruposNovo", "GruposGuardar", "GruposConsultas", "GruposApagar", "Permissoess",
  "CategoriasNovo", "CategoriasGuardar", "CategoriasConsultas", "CategoriasApagar",
  "ProdutosArmazem", "ProdutosArmazemNovo", "ProdutosArmazemGuardar", "ProdutosArmazemConsultas",
  "ProdutosArmazemApagar", "ProdutosNovo", "ProdutosGuardar", "ProdutosConsultas",
  "ProdutosApagar", "ProdutosReport", "ProdutosEstornos", "ProdutosInsencoes", "ProdutosAuditoria",
  "ProdutosAuditoriaApagar", "ProdutosAuditoriaReport", "BackupManual", "BackupAutomatico",
  "Caixas", "CaixasNovo", "CaixasGuardar", "CaixasConsultas", "CaixasApagar", "CaixasHistoricos",
  "CaixasReport", "Dashboards", "DashboardProdutos", "DashboardClientes", "DashboardUsuarios",
  "DashboardVendas", "Tela_Operações", "Tela_Operações_f7", "Tela_Operações_clientes",
  "Tela_Operações_produtos", "Tela_Operações_reemprimir",
];

export function parsePermissoesBody(body: Record<string, unknown>): Omit<Permissoes, "PermissionID"> {
  const data: Record<string, unknown> = {};
  data.Description = body.Description != null ? String(body.Description) : null;
  for (const key of BOOLEAN_KEYS) {
    const v = body[key];
    data[key] = v === true || v === 1 || v === "1";
  }
  return data as Omit<Permissoes, "PermissionID">;
}

function parsePermissoesPartial(body: Record<string, unknown>): Partial<Omit<Permissoes, "PermissionID">> {
  const data: Record<string, unknown> = {};
  if (body.Description !== undefined) data.Description = body.Description != null ? String(body.Description) : null;
  for (const key of BOOLEAN_KEYS) {
    if (body[key] !== undefined) {
      const v = body[key];
      data[key] = v === true || v === 1 || v === "1";
    }
  }
  return data as Partial<Omit<Permissoes, "PermissionID">>;
}

export async function listarPermissoes(req: Request, res: Response): Promise<void> {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const permissoes = await repo.BuscarAll(limit, offset);
    sendSuccess(res, 200, permissoes);
  } catch (err) {
    sendError(res, 500, `Erro ao listar permissões: ${String(err)}`);
  }
}

export async function obterPermissao(req: Request, res: Response): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      sendError(res, 400, "ID inválido.");
      return;
    }
    const permissao = await repo.BuscarPorId(id);
    if (!permissao) {
      sendError(res, 404, "Permissão não encontrada.");
      return;
    }
    sendSuccess(res, 200, permissao);
  } catch (err) {
    sendError(res, 500, `Erro ao obter permissão: ${String(err)}`);
  }
}

export async function criarPermissao(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as Record<string, unknown>;
    const data = parsePermissoesBody(body);
    const criado = await repo.Guardar(data);
    sendSuccess(res, 201, criado);
  } catch (err) {
    sendError(res, 500, `Erro ao criar permissão: ${String(err)}`);
  }
}

export async function atualizarPermissao(req: Request, res: Response): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      sendError(res, 400, "ID inválido.");
      return;
    }

    const body = req.body as Record<string, unknown>;
    const data = parsePermissoesPartial(body);

    if (Object.keys(data).length === 0) {
      const existente = await repo.BuscarPorId(id);
      if (!existente) {
        sendError(res, 404, "Permissão não encontrada.");
        return;
      }
      sendSuccess(res, 200, existente);
      return;
    }

    const atualizado = await repo.Atualizar(id, data);
    sendSuccess(res, 200, atualizado);
  } catch (err) {
    sendError(res, 500, `Erro ao atualizar permissão: ${String(err)}`);
  }
}

export async function apagarPermissao(req: Request, res: Response): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      sendError(res, 400, "ID inválido.");
      return;
    }

    const apagado = await repo.Apagar(id);
    if (!apagado) {
      sendError(res, 404, "Permissão não encontrada.");
      return;
    }
    sendSuccess(res, 200, { apagado: true });
  } catch (err) {
    sendError(res, 500, `Erro ao apagar permissão: ${String(err)}`);
  }
}
