import api, { type ApiResponse } from "@core/api";
import type { Grupos } from "@IAdmin/modelos/Grupos";

const BASE = "grupos";

export interface GruposListarParams {
  limit?: number;
  offset?: number;
}

/** Listar grupos */
export async function listarGrupos(
  params?: GruposListarParams,
): Promise<ApiResponse<Grupos[]>> {
  const { data } = await api.get<ApiResponse<Grupos[]>>(BASE, { params });
  return data;
}

/** Obter grupo por ID */
export async function obterGrupo(id: number): Promise<ApiResponse<Grupos>> {
  const { data } = await api.get<ApiResponse<Grupos>>(`${BASE}/${id}`);
  return data;
}

/** Criar grupo */
export async function criarGrupo(
  payload: Omit<Grupos, "GruposID">
): Promise<ApiResponse<Grupos>> {
  const { data } = await api.post<ApiResponse<Grupos>>(BASE, payload);
  return data;
}

/** Atualizar grupo */
export async function atualizarGrupo(
  id: number,
  payload: Partial<Grupos>
): Promise<ApiResponse<Grupos>> {
  const { data } = await api.put<ApiResponse<Grupos>>(`${BASE}/${id}`, payload);
  return data;
}

/** Apagar grupo */
export async function apagarGrupo(id: number): Promise<ApiResponse<void>> {
  const { data } = await api.delete<ApiResponse<void>>(`${BASE}/${id}`);
  return data;
}
