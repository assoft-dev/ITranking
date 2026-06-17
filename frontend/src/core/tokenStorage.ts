/** Token de acesso JWT em memória (não persiste em localStorage). */
let accessTokenMemory: string | null = null;

const CSRF_COOKIE_NAME = "isoft_csrf";

/** Lê o token CSRF do cookie double-submit. */
export function getCsrfTokenFromCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${CSRF_COOKIE_NAME}=([^;]*)`));
  if (!match?.[1]) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export function getToken(): string | null {
  return accessTokenMemory;
}

export function setToken(token: string): void {
  accessTokenMemory = token?.trim() ? token.trim() : null;
}

export function removeToken(): void {
  accessTokenMemory = null;
}

export function hasAccessToken(): boolean {
  return !!accessTokenMemory;
}
