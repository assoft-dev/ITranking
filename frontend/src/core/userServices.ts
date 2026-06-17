import type { JwtPayload } from "@IAdmin/modelos/JwtPayload";
import type { ApiResponse } from "./api";
import { getToken } from "./tokenStorage";

/**
 * Decodifica um token JWT (Header.Payload.Signature) e retorna seu payload como objeto.
 * (Atenção: Não valida a assinatura nem verifica expiração!)
 */
export function decodeJwtPayload(token: string): Record<string, unknown> | null {
    if (typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length !== 3)
        return null;
    try {
        const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
        const json = decodeURIComponent(
            atob(padded)
                .split("")
                .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                .join(""),
        );
        return JSON.parse(json);
    } catch {
        return null;
    }
}

/**
 * Retorna `true` se o token JWT estiver expirado (ou inválido).
 */
export function isJwtExpired(token: string): boolean {
    const payload = decodeJwtPayload(token);
    if (!payload) return true;

    const exp = payload.exp;
    if (typeof exp !== "number") return false;

    return Date.now() >= exp * 1000;
}

/** Payload do utilizador a partir do access token em memória. */
export function getUserPayloadFromStorage(): JwtPayload | null {
    const token = getToken() ?? "";
    if (!token) return null;
    const payload = decodeJwtPayload(token) as JwtPayload | null;
    return payload ?? null;
}

/** Utilizador com `userMaster` no JWT (área `/admin`). */
export function isUserMasterFromStorage(): boolean {
    return Boolean(getUserPayloadFromStorage()?.userMaster);
}

export async function getUser(): Promise<ApiResponse<JwtPayload>> {
    const data = getUserPayloadFromStorage();
    if (data) return { success: true, data };

    const token = getToken() ?? "";
    if (!token) return { success: false, message: "Token não encontrado" };
    return { success: false, message: "Token inválido" };
}
