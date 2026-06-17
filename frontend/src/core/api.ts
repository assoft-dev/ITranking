import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { jwtDecode } from "jwt-decode";
import type { Permissoes } from "@IAdmin/modelos/Permissoes";
import type { UserJwtDecoder } from "@IAdmin/modelos/UserJwtDecoder";
import { waitForRealtimeSocketId } from "./socket";
import {
  getCsrfTokenFromCookie,
  getToken,
  removeToken,
  setToken,
} from "./tokenStorage";

export { getToken, setToken, removeToken, getCsrfTokenFromCookie } from "./tokenStorage";

const METHODS_WITH_SOCKET_ID = new Set(["post", "put", "patch", "delete"]);
const AUTH_SKIP_REFRESH_PATHS = ["/usuarios/login", "/usuarios/refresh", "/usuarios/logout"];

let refreshInFlight: Promise<string | null> | null = null;
let csrfBootstrapPromise: Promise<void> | null = null;

/** Obtém token CSRF (cookie) antes do primeiro pedido mutável. */
export async function ensureCsrfToken(): Promise<void> {
  if (getCsrfTokenFromCookie()) return;
  if (csrfBootstrapPromise) {
    await csrfBootstrapPromise;
    return;
  }
  csrfBootstrapPromise = (async () => {
    try {
      await axios.get(`${apiBaseUrl()}/security/csrf`, { withCredentials: true });
    } catch (err) {
      console.warn("Falha ao obter token CSRF:", err);
    } finally {
      csrfBootstrapPromise = null;
    }
  })();
  await csrfBootstrapPromise;
}

/** Renova access token via cookie httpOnly de refresh. */
export async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      await ensureCsrfToken();
      const csrf = getCsrfTokenFromCookie();
      const { data } = await axios.post<ApiResponse<RefreshResponse>>(
        `${apiBaseUrl()}/usuarios/refresh`,
        {},
        {
          withCredentials: true,
          headers: {
            "X-Requested-With": "XMLHttpRequest",
            ...(csrf ? { "X-CSRF-Token": csrf } : {}),
          },
        },
      );
      if (data.success && data.data?.accessToken) {
        setToken(data.data.accessToken);
        return data.data.accessToken;
      }
    } catch {
      removeToken();
    } finally {
      refreshInFlight = null;
    }
    return null;
  })();

  return refreshInFlight;
}

/** Tenta restaurar sessão no arranque da app (refresh cookie). */
export async function hydrateAuthSession(): Promise<boolean> {
  if (getToken()) return true;
  const token = await refreshAccessToken();
  return !!token;
}

/** Extrai o ID do usuário do Token JWT */
function getUserIdFromToken(): number | null {
  const token = getToken();
  if (!token) return null;
  try {
    const decoded = jwtDecode<{ UsuariosID?: number; id?: number }>(token);
    return decoded.UsuariosID || decoded.id || null;
  } catch {
    return null;
  }
}

export function getUserFromToken(): UserJwtDecoder | null {
  const token = getToken();
  if (!token) return null;

  try {
    const decoded: unknown = jwtDecode(token);
    const d = decoded as { exp?: number; UserJwtDecoder?: UserJwtDecoder };

    if (d.exp && Date.now() >= d.exp * 1000) {
      return null;
    }

    return d?.UserJwtDecoder ?? (decoded as UserJwtDecoder) ?? null;
  } catch {
    return null;
  }
}

/** Base da API */
function apiBaseUrl(): string {
  return MODE() === "production"
    ? import.meta.env.VITE_API_URL_PROD
    : import.meta.env.VITE_API_URL_DEV;
}

function MODE() {
  return import.meta.env.MODE;
}

type AuditoriaLogPayload = {
  UsuariosID: number;
  Operacao: string;
  Data: Date;
  Descricao: string;
  Local: string;
};

async function criarUsuarioLogDireto(payload: AuditoriaLogPayload): Promise<void> {
  try {
    await ensureCsrfToken();
    const csrf = getCsrfTokenFromCookie();
    const token = getToken();
    const socketId = await waitForRealtimeSocketId();

    await axios.post(
      `${apiBaseUrl()}/usuarioslogs`,
      payload,
      {
        withCredentials: true,
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          ...(csrf ? { "X-CSRF-Token": csrf } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(socketId ? { "x-socket-id": socketId } : {}),
          "Content-Type": "application/json",
        },
        timeout: 15000,
      },
    );
  } catch (err) {
    console.warn("Falha ao registrar log de auditoria:", err);
  }
}

const api = axios.create({
  baseURL: apiBaseUrl(),
  timeout: 20000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

function hasAuthorizationHeader(headers: unknown): boolean {
  if (!headers || typeof headers !== "object") return false;
  const h = headers as Record<string, unknown>;
  return !!(h.Authorization || h.authorization);
}

function shouldSkipRefresh(url: string | undefined): boolean {
  const path = String(url ?? "");
  return AUTH_SKIP_REFRESH_PATHS.some((p) => path.includes(p));
}

// INTERCEPTOR DE REQUEST: token, CSRF e socket id
api.interceptors.request.use(async (config) => {
  config.headers["X-Requested-With"] = "XMLHttpRequest";

  const method = config.method?.toLowerCase() ?? "";
  if (METHODS_WITH_SOCKET_ID.has(method)) {
    await ensureCsrfToken();
    const csrf = getCsrfTokenFromCookie();
    if (csrf) {
      config.headers["X-CSRF-Token"] = csrf;
    }
  }

  const token = getToken();
  if (token && !hasAuthorizationHeader(config.headers)) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (METHODS_WITH_SOCKET_ID.has(method)) {
    const socketId = await waitForRealtimeSocketId();

    if (socketId) {
      config.headers["x-socket-id"] = socketId;
    }
  }

  return config;
});

// INTERCEPTOR DE RESPONSE: refresh silencioso, 401 e logs
api.interceptors.response.use(
  async (response) => {
    const { method, url } = response.config;
    const methodsParaLog = ["post", "put", "delete"];

    if (
      methodsParaLog.includes(method?.toLowerCase() || "") &&
      !url?.includes("usuarioslogs")
    ) {
      const userId = getUserIdFromToken();

      if (userId) {
        void criarUsuarioLogDireto({
          UsuariosID: userId,
          Operacao: method?.toUpperCase() || "AÇÃO",
          Data: new Date(),
          Descricao: `O utilizador executou ${method?.toUpperCase()} no recurso: ${url?.split("?")[0]}`,
          Local: "Sistema Automático (Frontend)",
        });
      }
    }

    return response;
  },
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !shouldSkipRefresh(original.url)
    ) {
      original._retry = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      }
    }

    if (error.response?.status === 401 && !shouldSkipRefresh(original?.url)) {
      removeToken();
      const currentPath = window.location.pathname;
      const paginasPublicas = ["/entrar", "/redefinir", "/admin/login"];

      if (!paginasPublicas.some((p) => currentPath.includes(p))) {
        window.location.href = "/entrar";
      }
    }
    return Promise.reject(error);
  },
);

/** Resposta padrão da API */
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

/** Dados retornados no login */
export interface LoginResponse {
  token: string;
  accessToken: string;
  refreshToken?: string;
  csrfToken?: string;
  Permissoes: Permissoes | null;
}

export interface RefreshResponse {
  token: string;
  accessToken: string;
  refreshToken?: string;
  csrfToken?: string;
}

export default api;
