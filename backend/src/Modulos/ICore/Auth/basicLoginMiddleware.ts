import { timingSafeEqual } from "crypto";
import type { Request, Response, NextFunction } from "express";

function timingSafeEqualUtf8(a: string, b: string): boolean {
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

function readCredentialPairs(): { user: string; pass: string }[] {
  const pairs: { user: string; pass: string }[] = [];
  const u1 = process.env.LOGIN_BASIC_USER_1?.trim();
  const p1 = process.env.LOGIN_BASIC_PASSWORD_1 ?? "";
  if (u1 && p1 !== "") pairs.push({ user: u1, pass: p1 });
  const u2 = process.env.LOGIN_BASIC_USER_2?.trim();
  const p2 = process.env.LOGIN_BASIC_PASSWORD_2 ?? "";
  if (u2 && p2 !== "") pairs.push({ user: u2, pass: p2 });
  return pairs;
}

/**
 * HTTP Basic obrigatório em `POST /usuarios/login`, antes do handler que valida email/senha na BD.
 * Credenciais: `LOGIN_BASIC_USER_1`/`_PASSWORD_1` e opcionalmente par 2.
 */
export function basicLoginMiddleware(req: Request, res: Response, next: NextFunction): void {
  const pairs = readCredentialPairs();
  if (pairs.length === 0) {
    res.status(503).json({
      success: false,
      message: "HTTP Basic para login não configurado (defina LOGIN_BASIC_USER_1 e LOGIN_BASIC_PASSWORD_1 no .env).",
    });
    return;
  }

  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Basic ")) {
    res.setHeader("WWW-Authenticate", 'Basic realm="Usuarios Login"');
    res.status(401).json({ success: false, message: "É necessário Authorization: Basic (utilizador:palavra-passe)." });
    return;
  }

  let decoded: string;
  try {
    decoded = Buffer.from(authHeader.slice(6).trim(), "base64").toString("utf8");
  } catch {
    res.setHeader("WWW-Authenticate", 'Basic realm="Usuarios Login"');
    res.status(401).json({ success: false, message: "Cabeçalho Basic inválido." });
    return;
  }

  const colon = decoded.indexOf(":");
  if (colon < 0) {
    res.setHeader("WWW-Authenticate", 'Basic realm="Usuarios Login"');
    res.status(401).json({ success: false, message: "Formato Basic inválido (esperado utilizador:palavra-passe)." });
    return;
  }

  const user = decoded.slice(0, colon);
  const pass = decoded.slice(colon + 1);

  const allowed = pairs.some(
    (p) => timingSafeEqualUtf8(user, p.user) && timingSafeEqualUtf8(pass, p.pass),
  );

  if (!allowed) {
    res.setHeader("WWW-Authenticate", 'Basic realm="Usuarios Login"');
    res.status(401).json({ success: false, message: "HTTP Basic recusado." });
    return;
  }

  next();
}
