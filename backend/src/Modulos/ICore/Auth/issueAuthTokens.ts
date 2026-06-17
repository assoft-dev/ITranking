import type { Response } from "express";
import {
  createRefreshToken,
  signAccessToken,
  type JwtPayload,
} from "./jwt.js";
import { setRefreshTokenCookie } from "./authCookies.js";
import { issueCsrfToken } from "../Security/csrfToken.js";
import { registerRefreshToken } from "./refreshTokenStore.js";

export interface IssuedAuthTokens {
  accessToken: string;
  refreshToken: string;
  csrfToken: string;
}

/** Emite access + refresh, regista refresh e define cookies (web). */
export function issueAuthTokens(res: Response, payload: JwtPayload): IssuedAuthTokens {
  const accessToken = signAccessToken(payload);
  const refresh = createRefreshToken(payload);
  registerRefreshToken(refresh.jti, payload.UsuariosID, refresh.expiresAt);
  setRefreshTokenCookie(res, refresh.token, refresh.maxAgeMs);
  const csrfToken = issueCsrfToken(res);

  return {
    accessToken,
    refreshToken: refresh.token,
    csrfToken,
  };
}
