import api, {
  ensureCsrfToken,
  refreshAccessToken,
  setToken,
  removeToken,
  type ApiResponse,
  type LoginResponse,
} from "./api";
import { disconnectRealtimeSocket } from "./socket";

/** Credenciais para login */
export interface LoginCredentials {
  email: string;
  senha: string;
}

function toBasicAuthHeader(username: string, password: string): string {
  const raw = `${username}:${password}`;
  return `Basic ${btoa(raw)}`;
}

/** Executa login e guarda o access token em memória (refresh em cookie httpOnly). */
export async function login(
  credentials: LoginCredentials,
): Promise<ApiResponse<LoginResponse>> {
  const basicUser = import.meta.env.VITE_LOGIN_BASIC_USER as string | undefined;
  const basicPassword = import.meta.env.VITE_LOGIN_BASIC_PASSWORD as
    | string
    | undefined;

  if (!basicUser || !basicPassword) {
    throw new Error("Basic Auth não configurado no .env");
  }

  const authUser = basicUser?.trim() ? basicUser.trim() : credentials.email;
  const authPass = basicPassword?.trim()
    ? basicPassword.trim()
    : credentials.senha;

  await ensureCsrfToken();

  const { data } = await api.post<ApiResponse<LoginResponse>>(
    "usuarios/login",
    {
      email: credentials.email,
      senha: credentials.senha,
    },
    {
      headers: {
        Authorization: toBasicAuthHeader(authUser, authPass),
      },
    },
  );
  const access = data.data?.accessToken ?? data.data?.token;
  if (data.success && access) {
    setToken(access);
  }

  return data;
}

/** Termina sessão no servidor e limpa estado local. */
export async function logout(): Promise<void> {
  try {
    await api.post("usuarios/logout", {});
  } catch {
    /* limpar local mesmo se o pedido falhar */
  }
  disconnectRealtimeSocket();
  removeToken();
  localStorage.removeItem("user");
}

/** Renovação explícita (útil no arranque da app). */
export { refreshAccessToken };
