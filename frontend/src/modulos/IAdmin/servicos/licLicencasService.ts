import api, { type ApiResponse } from "@core/api";
import type { LicLicencas, LicLicencasGuardarInput } from "@IAdmin/modelos/LicLicencas";
import type {
  LicAExpirar,
  LicLicencaVistaCompleta,
  LicReceitaMensal,
} from "@IAdmin/modelos/LicLicencasConsultas";

const BASE = "lic-licencas";

export interface LicLicencasListarParams {
  limit?: number;
  offset?: number;
  usuariosId?: number;
}

export interface LicVistaCompletaListarParams {
  limit?: number;
  offset?: number;
}

export async function listarLicencasVistaCompleta(
  params?: LicVistaCompletaListarParams,
): Promise<ApiResponse<LicLicencaVistaCompleta[]>> {
  const { data } = await api.get<ApiResponse<LicLicencaVistaCompleta[]>>(
    `${BASE}/vista-completa`,
    { params },
  );
  return data;
}

export async function obterLicReceitaMensal(): Promise<ApiResponse<LicReceitaMensal[]>> {
  const { data } = await api.get<ApiResponse<LicReceitaMensal[]>>(`${BASE}/receita-mensal`);
  return data;
}

export async function listarLicAExpirar(
  dias = 30,
): Promise<ApiResponse<LicAExpirar[]>> {
  const { data } = await api.get<ApiResponse<LicAExpirar[]>>(`${BASE}/a-expirar`, {
    params: { dias },
  });
  return data;
}

export async function atualizarEstadosLicencas(
  dias?: number,
): Promise<ApiResponse<{ expiradas: number; marcadasExpirando: number; reactivadas: number }>> {
  const { data } = await api.post<ApiResponse<{ expiradas: number; marcadasExpirando: number; reactivadas: number }>>(
    `${BASE}/atualizar-estados`,
    {},
    { params: { dias } },
  );
  return data;
}

export async function listarLicLicencas(
  params?: LicLicencasListarParams,
): Promise<ApiResponse<LicLicencas[]>> {
  const { data } = await api.get<ApiResponse<LicLicencas[]>>(BASE, { params });
  return data;
}

export async function obterLicLicenca(id: string): Promise<ApiResponse<LicLicencas>> {
  const { data } = await api.get<ApiResponse<LicLicencas>>(`${BASE}/${encodeURIComponent(id)}`);
  return data;
}

export async function criarLicLicenca(
  payload: LicLicencasGuardarInput,
): Promise<ApiResponse<LicLicencas>> {
  const { data } = await api.post<ApiResponse<LicLicencas>>(BASE, payload);
  return data;
}

export async function atualizarLicLicenca(
  id: string,
  payload: Partial<LicLicencasGuardarInput>,
): Promise<ApiResponse<LicLicencas>> {
  const { data } = await api.put<ApiResponse<LicLicencas>>(
    `${BASE}/${encodeURIComponent(id)}`,
    payload,
  );
  return data;
}

export async function apagarLicLicenca(
  id: string,
): Promise<ApiResponse<{ apagado: boolean }>> {
  const { data } = await api.delete<ApiResponse<{ apagado: boolean }>>(
    `${BASE}/${encodeURIComponent(id)}`,
  );
  return data;
}
