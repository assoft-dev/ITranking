import api, { type ApiResponse } from "@core/api";
import type { LicPlanos } from "@IAdmin/modelos/LicPlanos";

const BASE = "lic-planos";

export interface LicListarParams {
  limit?: number;
  offset?: number;
}

export async function listarLicPlanos(
  params?: LicListarParams,
): Promise<ApiResponse<LicPlanos[]>> {
  const { data } = await api.get<ApiResponse<LicPlanos[]>>(BASE, { params });
  return data;
}

export async function obterLicPlano(id: number): Promise<ApiResponse<LicPlanos>> {
  const { data } = await api.get<ApiResponse<LicPlanos>>(`${BASE}/${id}`);
  return data;
}

export async function criarLicPlano(
  payload: Omit<LicPlanos, "PlanosID" | "Criado_Em" | "Funcionalidades">,
): Promise<ApiResponse<LicPlanos>> {
  const { data } = await api.post<ApiResponse<LicPlanos>>(BASE, payload);
  return data;
}

export async function atualizarLicPlano(
  id: number,
  payload: Partial<Omit<LicPlanos, "PlanosID" | "Criado_Em" | "Funcionalidades">>,
): Promise<ApiResponse<LicPlanos>> {
  const { data } = await api.put<ApiResponse<LicPlanos>>(`${BASE}/${id}`, payload);
  return data;
}

export async function apagarLicPlano(id: number): Promise<ApiResponse<{ apagado: boolean }>> {
  const { data } = await api.delete<ApiResponse<{ apagado: boolean }>>(`${BASE}/${id}`);
  return data;
}
