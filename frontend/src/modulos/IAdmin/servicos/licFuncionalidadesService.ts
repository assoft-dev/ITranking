import api, { type ApiResponse } from "@core/api";
import type { LicFuncionalidades } from "@IAdmin/modelos/LicFuncionalidades";

const BASE = "lic-funcionalidades";

export interface LicFuncionalidadesListarParams {
  limit?: number;
  offset?: number;
  planosId?: number;
}

export async function listarLicFuncionalidades(
  params?: LicFuncionalidadesListarParams,
): Promise<ApiResponse<LicFuncionalidades[]>> {
  const { data } = await api.get<ApiResponse<LicFuncionalidades[]>>(BASE, { params });
  return data;
}

export async function obterLicFuncionalidade(
  id: number,
): Promise<ApiResponse<LicFuncionalidades>> {
  const { data } = await api.get<ApiResponse<LicFuncionalidades>>(`${BASE}/${id}`);
  return data;
}

export async function criarLicFuncionalidade(
  payload: Omit<LicFuncionalidades, "FuncionalidadesID">,
): Promise<ApiResponse<LicFuncionalidades>> {
  const { data } = await api.post<ApiResponse<LicFuncionalidades>>(BASE, payload);
  return data;
}

export async function atualizarLicFuncionalidade(
  id: number,
  payload: Partial<Omit<LicFuncionalidades, "FuncionalidadesID">>,
): Promise<ApiResponse<LicFuncionalidades>> {
  const { data } = await api.put<ApiResponse<LicFuncionalidades>>(`${BASE}/${id}`, payload);
  return data;
}

export async function apagarLicFuncionalidade(
  id: number,
): Promise<ApiResponse<{ apagado: boolean }>> {
  const { data } = await api.delete<ApiResponse<{ apagado: boolean }>>(`${BASE}/${id}`);
  return data;
}
