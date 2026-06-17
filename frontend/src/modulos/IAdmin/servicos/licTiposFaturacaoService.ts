import api, { type ApiResponse } from "@core/api";
import type { LicTiposFaturacao } from "@IAdmin/modelos/LicTiposFaturacao";


const BASE = "lic-tipos-faturacao";

export interface LicListarParams {
  limit?: number;
  offset?: number;
}

export async function listarLicTiposFaturacao(
  params?: LicListarParams,
): Promise<ApiResponse<LicTiposFaturacao[]>> {
  const { data } = await api.get<ApiResponse<LicTiposFaturacao[]>>(BASE, { params });
  return data;
}

export async function obterLicTipoFaturacao(
  id: number,
): Promise<ApiResponse<LicTiposFaturacao>> {
  const { data } = await api.get<ApiResponse<LicTiposFaturacao>>(`${BASE}/${id}`);
  return data;
}

export async function criarLicTipoFaturacao(
  payload: Omit<LicTiposFaturacao, "Tipos_FacturacaoID">,
): Promise<ApiResponse<LicTiposFaturacao>> {
  const { data } = await api.post<ApiResponse<LicTiposFaturacao>>(BASE, payload);
  return data;
}

export async function atualizarLicTipoFaturacao(
  id: number,
  payload: Partial<Omit<LicTiposFaturacao, "Tipos_FacturacaoID">>,
): Promise<ApiResponse<LicTiposFaturacao>> {
  const { data } = await api.put<ApiResponse<LicTiposFaturacao>>(`${BASE}/${id}`, payload);
  return data;
}

export async function apagarLicTipoFaturacao(
  id: number,
): Promise<ApiResponse<{ apagado: boolean }>> {
  const { data } = await api.delete<ApiResponse<{ apagado: boolean }>>(`${BASE}/${id}`);
  return data;
}
