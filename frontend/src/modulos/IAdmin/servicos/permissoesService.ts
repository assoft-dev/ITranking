import api, { type ApiResponse } from "@core/api";
import type { Permissoes } from "@IAdmin/modelos/Permissoes";

const BASE = "permissoes";

export interface PermissoesListarParams {
  limit?: number;
  offset?: number;
}

/** Listar permissões */
export async function listarPermissoes(
  params?: PermissoesListarParams,
): Promise<ApiResponse<Permissoes[]>> {
  const { data } = await api.get<ApiResponse<Permissoes[]>>(BASE, { params });
  return data;
}

/** Obter permissão por ID */
export async function obterPermissao(
  id: number
): Promise<ApiResponse<Permissoes>> {
  const { data } = await api.get<ApiResponse<Permissoes>>(`${BASE}/${id}`);
  return data;
}

/** Criar permissão */
export async function criarPermissao(
  payload: Omit<Permissoes, "PermissionID">
): Promise<ApiResponse<Permissoes>> {
  const { data } = await api.post<ApiResponse<Permissoes>>(BASE, payload);
  return data;
}

/** Atualizar permissão */
export async function atualizarPermissao(
  id: number,
  payload: Partial<Permissoes>
): Promise<ApiResponse<Permissoes>> {
  const { data } = await api.put<ApiResponse<Permissoes>>(`${BASE}/${id}`, payload);
  return data;
}

/** Apagar permissão */
export async function apagarPermissao(id: number): Promise<ApiResponse<void>> {
  const { data } = await api.delete<ApiResponse<void>>(`${BASE}/${id}`);
  return data;
}
