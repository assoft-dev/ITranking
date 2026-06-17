import api, { type ApiResponse } from "@core/api";
import type { LicenceEstado } from "@IAdmin/modelos/Enumeradores/LicenceEstado";
import type { Usuarios } from "@IAdmin/modelos/Usuarios";
export { login as loginUsuario } from "@core/authService";
export type { LoginCredentials as LoginUsuarioCredentials } from "@core/authService";

const BASE = "usuarios";

/** Login (`POST /usuarios/login`) — usa `loginUsuario` / `Helps/authService` (Basic Auth + JWT). */

export interface UsuariosListarParams {
  limit?: number;
  offset?: number;
}

/** Corpo de `PUT /usuarios/:id/senha` (alterar senha com JWT). */
export interface AlterarSenhaPayload {
  senhaAntiga: string;
  senhaNova: string;
}

/** Corpo de `PUT /usuarios/:id/perfil` — nome e foto (pelo menos um campo). */
export interface UsuarioPerfilPayload {
  FirstName?: string;
  LastName?: string | null;
  /** Base64/data URL, URL existente, ou `null` para remover. */
  ImagemURL?: string | null;
}

/** Corpo de `PUT /usuarios/:id/licenciamento`. */
export interface LicenciamentoUsuarioPayload {
  DataInicio: string | Date;
  DataTermino: string | Date;
  LicenceEstado?: LicenceEstado;
}

/** Corpo de `POST /usuarios/:id/registar` — completa registo do utilizador. */
export interface RegistarUsuarioPayload {
  Email: string;
  Senha: string;
  GruposID: number;
  FirstName: string;
  LastName?: string;
  /** Base64/data URL, URL existente, ou `null` para remover; omitir mantém a foto atual. */
  ImagemURL?: string | null;
}

/** Listar utilizadores */
export async function listarUsuarios(
  params?: UsuariosListarParams,
): Promise<ApiResponse<Usuarios[]>> {
  const { data } = await api.get<ApiResponse<Usuarios[]>>(BASE, { params });
  return data;
}

/** Obter utilizador por ID */
export async function obterUsuario(id: number): Promise<ApiResponse<Usuarios>> {
  const { data } = await api.get<ApiResponse<Usuarios>>(`${BASE}/${id}`);
  return data;
}

/** Criar utilizador */
export async function criarUsuario(
  payload: Omit<Usuarios, "UsuariosID">,
): Promise<ApiResponse<Usuarios>> {
  const { data } = await api.post<ApiResponse<Usuarios>>(BASE, payload);
  return data;
}

/** Atualizar utilizador */
export async function atualizarUsuario(
  id: number,
  payload: Partial<Usuarios>,
): Promise<ApiResponse<Usuarios>> {
  const { data } = await api.put<ApiResponse<Usuarios>>(
    `${BASE}/${id}`,
    payload,
  );
  return data;
}

/** Atualizar apenas nome e foto (`PUT /usuarios/:id/perfil`) — requer JWT. */
export async function atualizarUsuarioPerfil(
  id: number,
  payload: UsuarioPerfilPayload,
): Promise<ApiResponse<Usuarios>> {
  const { data } = await api.put<ApiResponse<Usuarios>>(
    `${BASE}/${id}/perfil`,
    payload,
  );
  return data;
}

/** Alterar senha (`PUT /usuarios/:id/senha`) — requer JWT. */
export async function alterarSenhaUsuario(
  id: number,
  payload: AlterarSenhaPayload,
): Promise<ApiResponse<Omit<Usuarios, "Senha">>> {
  const { data } = await api.put<ApiResponse<Omit<Usuarios, "Senha">>>(
    `${BASE}/${id}/senha`,
    payload,
  );
  return data;
}

/** Atualizar licenciamento (`PUT /usuarios/:id/licenciamento`) — requer JWT. */
export async function atualizarLicenciamentoUsuario(
  id: number,
  payload: LicenciamentoUsuarioPayload,
): Promise<ApiResponse<Omit<Usuarios, "Senha">>> {
  const { data } = await api.put<ApiResponse<Omit<Usuarios, "Senha">>>(
    `${BASE}/${id}/licenciamento`,
    payload,
  );
  return data;
}

/** Completar registo (`POST /usuarios/:id/registar`) — requer JWT. */
export async function registarUsuario(
  id: number,
  payload: RegistarUsuarioPayload,
): Promise<ApiResponse<Omit<Usuarios, "Senha">>> {
  const { data } = await api.post<ApiResponse<Omit<Usuarios, "Senha">>>(
    `${BASE}/${id}/registar`,
    payload,
  );
  return data;
}

/** Apagar utilizador */
export async function apagarUsuario(id: number): Promise<ApiResponse<void>> {
  const { data } = await api.delete<ApiResponse<void>>(`${BASE}/${id}`);
  return data;
}

//Usar jwtDecoder

