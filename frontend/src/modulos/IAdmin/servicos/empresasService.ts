import api, { type ApiResponse } from "@core/api";
import type { Empresa, EmpresaVisualizarOutput } from "@IAdmin/modelos/Empresa";

const BASE = "empresas";

export async function listarEmpresas(): Promise<ApiResponse<Empresa[]>> {
 const { data } = await api.get<ApiResponse<Empresa[]>>(BASE);
  return data;
}

export async function obterEmpresa(id: number): Promise<ApiResponse<Empresa>> {
  const { data } = await api.get<ApiResponse<Empresa>>(`${BASE}/${id}`);
  return data;
}

/** Dados resumidos da empresa por NIF (`GET /empresas/visualizar/:nif`). */
export async function visualizarEmpresaPorNif(
  nif: string,
): Promise<ApiResponse<EmpresaVisualizarOutput>> {
  const nifTrim = String(nif ?? "").trim();
  const { data } = await api.get<ApiResponse<EmpresaVisualizarOutput>>(
    `${BASE}/visualizar/${encodeURIComponent(nifTrim)}`,
  );
  return data;
}

/** Empresa do tenant autenticado (`GET /empresas/tenant`, NIF do JWT). */
export async function obterEmpresaDoTenant(): Promise<ApiResponse<Empresa>> {
  const { data } = await api.get<ApiResponse<Empresa>>(`${BASE}/tenant`);
  return data;
}

export async function criarEmpresa(payload: Omit<Empresa, "EmpresaID">): Promise<ApiResponse<Empresa>> {
  const { data } = await api.post<ApiResponse<Empresa>>(BASE, payload);
  return data;
}

export async function atualizarEmpresa(id: number, payload: Partial<Empresa>): Promise<ApiResponse<Empresa>> {
  const { data } = await api.put<ApiResponse<Empresa>>(`${BASE}/${id}`, payload);
  return data;
}

export async function apagarEmpresa(id: number): Promise<ApiResponse<void>> {
  const { data } = await api.delete<ApiResponse<void>>(`${BASE}/${id}`);
  return data;
}
