import type { Request, Response } from "express";
import { UsuariosRepository } from "../Repositorios/UsuariosRepository.js";
import { sendError, sendSuccess } from "../../ICore/Helps/response.js";
import { hashSenha } from "../../ICore/Helps/hashSenha.js";
import { delayLoginFailure } from "../../ICore/Auth/loginRateLimit.js";
import { verifyRefreshToken, type JwtPayload } from "../../ICore/Auth/jwt.js";
import { issueAuthTokens } from "../../ICore/Auth/issueAuthTokens.js";
import {
    clearCsrfCookie,
    clearRefreshTokenCookie,
    getRefreshTokenFromRequest,
} from "../../ICore/Auth/authCookies.js";
import {
    isRefreshTokenActive,
    revokeRefreshToken,
} from "../../ICore/Auth/refreshTokenStore.js";
import { createPasswordResetToken, parsePasswordResetToken } from "../../ICore/Helps/passwordResetToken.js";
import { buildResetPasswordLink, sendPasswordResetEmail } from "../../ICore/Helps/mailer.js";
import type {
  Usuarios,
  UsuariosLicenciamentoAtualizacao,
  UsuariosPerfilAtualizacao,
  UsuariosRegistoDados,
} from "../Modelos/Usuarios.js";
import { saveIncomingImageAsGuidPath } from "../../ICore/Helps/saveGuidImage.js";
import { sanitizeNifSegment } from "../../ICore/Helps/uploadPaths.js";
import type { UsuariosState } from "../Modelos/Enumeradores/UsuariosState.js";
import { LicLicencasRepository } from "../Repositorios/LicLicencasRepository.js";

const repo = new UsuariosRepository();
const licRepo = new LicLicencasRepository();

async function resolveUsuarioNifForImage(
    bodyNif: unknown,
    usuarioId?: number,
): Promise<string> {
    if (bodyNif != null && String(bodyNif).trim() !== "") {
        return sanitizeNifSegment(String(bodyNif));
    }
    if (usuarioId != null) {
        const existente = await repo.BuscarPorId(usuarioId);
        if (existente?.NIF) return sanitizeNifSegment(existente.NIF);
    }
    throw new Error("NIF obrigatório para gravar imagem de perfil.");
}

export async function login(req: Request, res: Response): Promise<void> {
    try {
        const { email, senha } = req.body as { email?: string; senha?: string };

        if (!email || !senha) {
            await delayLoginFailure();
            sendError(res, 400, "Informe `email` e `senha`.");
            return;
        }

        const senhaHash = hashSenha(senha);
        const user = await repo.BuscarParaLogin(email, senhaHash);
        if (!user) {
            await delayLoginFailure();
            sendError(res, 401, "Credenciais inválidas.");
            return;
        }

        if (!user.userMaster) {
            const temLicenca = await licRepo.temLicencaVigente(user.UsuariosID);
            if (!temLicenca) {
                await delayLoginFailure();
                sendError(res, 403, "Não tens licença aplicada.");
                return;
            }
        }
       
        //Criar o banco de dados com o NIF do usuario
        const nif = await repo.ExecutarDb(user.NIF);

        const jwtPayload: JwtPayload = {         
            UsuariosID: user.UsuariosID,
            FirstName: user.FirstName,
            LastName: user.LastName,
            Email: user.Email,
            GruposID: user.GruposID,
            NIF: user.NIF ?? "",
            databaseNif: nif.database,
            ImagemURL: user.ImagemURL ??'',
            userMaster: user.userMaster ? true : false,
            GruposDescricao: user.GruposDescricao ??'',    
        };
        const tokens = issueAuthTokens(res, jwtPayload);

        sendSuccess(res, 200, {
            token: tokens.accessToken,
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            csrfToken: tokens.csrfToken,
            Permissoes: user.Permissoes,
        });
    } catch (err) {
        sendError(res, 500, `Erro no login: ${String(err)}`);
    }
}

/** POST /usuarios/refresh — renova access token (cookie httpOnly ou corpo `refreshToken`). */
export async function refreshSession(req: Request, res: Response): Promise<void> {
    try {
        const refreshToken = getRefreshTokenFromRequest(req);
        if (!refreshToken) {
            sendError(res, 401, "Refresh token ausente.");
            return;
        }

        const { payload, jti } = verifyRefreshToken(refreshToken);
        if (!isRefreshTokenActive(jti)) {
            sendError(res, 401, "Refresh token revogado ou inválido.");
            return;
        }

        revokeRefreshToken(jti);
        const tokens = issueAuthTokens(res, payload);

        sendSuccess(res, 200, {
            token: tokens.accessToken,
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            csrfToken: tokens.csrfToken,
        });
    } catch (err) {
        const msg = String(err);
        if (msg.includes("expired") || msg.includes("inválido") || msg.includes("invalid")) {
            sendError(res, 401, "Refresh token inválido ou expirado.");
            return;
        }
        sendError(res, 500, `Erro ao renovar sessão: ${msg}`);
    }
}

/** POST /usuarios/logout — revoga refresh token e limpa cookies. */
export async function logoutSession(req: Request, res: Response): Promise<void> {
    try {
        const refreshToken = getRefreshTokenFromRequest(req);
        if (refreshToken) {
            try {
                const { jti } = verifyRefreshToken(refreshToken);
                revokeRefreshToken(jti);
            } catch {
                /* token já inválido — limpar cookies na mesma */
            }
        }
        clearRefreshTokenCookie(res);
        clearCsrfCookie(res);
        sendSuccess(res, 200, { message: "Sessão terminada." });
    } catch (err) {
        sendError(res, 500, `Erro no logout: ${String(err)}`);
    }
}

export async function listarUsuarios(req: Request, res: Response): Promise<void> {
    try {
        const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);
        const offset = Math.max(Number(req.query.offset) || 0, 0);
        const usuarios = await repo.BuscarAll(limit, offset);
        sendSuccess(res, 200, usuarios);
    } catch (err) {
        sendError(res, 500, `Erro ao listar utilizadores: ${String(err)}`);
    }
}

export async function obterUsuario(req: Request, res: Response): Promise<void> {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            sendError(res, 400, "ID inválido.");
            return;
        }
        const usuario = await repo.BuscarPorId(id);
        if (!usuario) {
            sendError(res, 404, "Utilizador não encontrado.");
            return;
        }
        sendSuccess(res, 200, usuario);
    } catch (err) {
        sendError(res, 500, `Erro ao obter utilizador: ${String(err)}`);
    }
}

export async function criarUsuario(req: Request, res: Response): Promise<void> {
    try {
        const body = req.body as Record<string, unknown>;
        const required: (keyof Usuarios)[] = ["FirstName", "Email", "Data", "Estado", "GruposID"];
        for (const key of required) {
            if (body[key] === undefined || body[key] === null || body[key] === "") {
                sendError(res, 400, `Campo obrigatório ausente: ${String(key)}`);
                return;
            }
        }

        let imagemSalva: string | null = null;
        if (body.ImagemURL !== undefined && body.ImagemURL !== null) {
            const nif = await resolveUsuarioNifForImage(body.NIF);
            imagemSalva = await saveIncomingImageAsGuidPath(body.ImagemURL, "Usuarios", nif);
        }

        const data: Omit<Usuarios, "UsuariosID"> = {
            FirstName: String(body.FirstName),
            LastName: body.LastName != null ? String(body.LastName) : null,
            Senha: body.Senha != null ? hashSenha(String(body.Senha)) : null,
            Email: String(body.Email),
            Data: new Date(String(body.Data)),
            Estado: body.Estado as UsuariosState,
            ImagemURL: imagemSalva,
            GruposID: Number(body.GruposID),           
            NIF: body.NIF != null ? String(body.NIF) : null,
            userMaster: Boolean(body.userMaster),
        };

        const criado = await repo.Guardar(data);
        sendSuccess(res, 201, criado);
    } catch (err) {
        const msg = String(err);
        if (msg.includes("NIF de empresa não encontrado")) {
            sendError(res, 400, msg);
            return;
        }
        sendError(res, 500, `Erro ao criar utilizador: ${msg}`);
    }
}

export async function atualizarUsuario(req: Request, res: Response): Promise<void> {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            sendError(res, 400, "ID inválido.");
            return;
        }

        const body = req.body as Record<string, unknown>;
        const allowed = new Set([
            "FirstName", "LastName", "Senha", "Email", "Data", "Estado",
            "ImagemURL", "GruposID", "Perfil", "NIF", "userMaster",
        ]);

        const data: Partial<Omit<Usuarios, "UsuariosID">> = {};
        for (const key of Object.keys(body)) {
            if (allowed.has(key) && body[key] !== undefined) {
                const value = body[key];
                if (key === "Senha" && typeof value === "string") {
                    (data as Record<string, unknown>)[key] = hashSenha(value);
                } else if (key === "ImagemURL") {
                    if (value === null) (data as Record<string, unknown>)[key] = null;
                    else {
                        const nif = await resolveUsuarioNifForImage(body.NIF, id);
                        (data as Record<string, unknown>)[key] = await saveIncomingImageAsGuidPath(
                            value,
                            "Usuarios",
                            nif,
                        );
                    }
                } else if (key === "userMaster") {
                    (data as Record<string, unknown>)[key] = Boolean(value);
                } else {
                    (data as Record<string, unknown>)[key] = value;
                }
            }
        }

        if (Object.keys(data).length === 0) {
            const existente = await repo.BuscarPorId(id);
            if (!existente) {
                sendError(res, 404, "Utilizador não encontrado.");
                return;
            }
            sendSuccess(res, 200, existente);
            return;
        }

        const atualizado = await repo.Atualizar(id, data);
        sendSuccess(res, 200, atualizado);
    } catch (err) {
        const msg = String(err);
        if (msg.includes("NIF de empresa não encontrado")) {
            sendError(res, 400, msg);
            return;
        }
        sendError(res, 500, `Erro ao atualizar utilizador: ${msg}`);
    }
}

export async function apagarUsuario(req: Request, res: Response): Promise<void> {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            sendError(res, 400, "ID inválido.");
            return;
        }

        const apagado = await repo.Apagar(id);
        if (!apagado) {
            sendError(res, 404, "Utilizador não encontrado.");
            return;
        }
        sendSuccess(res, 200, { apagado: true });
    } catch (err) {
        sendError(res, 500, `Erro ao apagar utilizador: ${String(err)}`);
    }
}

/** PUT /usuarios/:id/senha — corpo: `{ senhaAntiga, senhaNova }` (requer JWT). */
export async function alterarSenha(req: Request, res: Response): Promise<void> {
    try {
        const usuarioID = Number(req.params.id);
        if (!Number.isInteger(usuarioID) || usuarioID < 1) {
            sendError(res, 400, "ID inválido.");
            return;
        }

        const { senhaAntiga, senhaNova } = req.body as {
            senhaAntiga?: string;
            senhaNova?: string;
        };
        if (senhaAntiga === undefined || senhaNova === undefined) {
            sendError(res, 400, "Informe `senhaAntiga` e `senhaNova`.");
            return;
        }

        const atualizado = await repo.AlterarSenha(usuarioID, String(senhaAntiga), String(senhaNova));
        const { Senha: _omit, ...semSenha } = atualizado;
        sendSuccess(res, 200, semSenha);
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg === "Senha atual incorreta.") {
            sendError(res, 403, msg);
            return;
        }
        if (msg === "Utilizador não encontrado.") {
            sendError(res, 404, msg);
            return;
        }
        if (msg.startsWith("Nova senha inválida") || msg.startsWith("Conta sem senha definida")) {
            sendError(res, 400, msg);
            return;
        }
        if (msg.startsWith("Falha ao")) {
            sendError(res, 500, msg);
            return;
        }
        sendError(res, 500, `Erro ao alterar senha: ${msg}`);
    }
}

/** POST /usuarios/:id/registar — completa registo (Email, senha, grupo, nomes); 
 * resto vem do registo existente. */
export async function registarUsuario(req: Request, res: Response): Promise<void> {
    try {
        const usuariosID = Number(req.params.id);
        if (!Number.isInteger(usuariosID) || usuariosID < 1) {
            sendError(res, 400, "ID inválido.");
            return;
        }

        const body = req.body as Record<string, unknown>;
        const senha = body.Senha ?? body.Password;
        const gruposID = body.GruposID ?? body.GrupoID;

        if (
            body.Email === undefined ||
            body.Email === null ||
            senha === undefined ||
            senha === null ||
            gruposID === undefined ||
            gruposID === null ||
            body.FirstName === undefined ||
            body.FirstName === null
        ) {
            sendError(
                res,
                400,
                "Informe `Email`, `Senha` (ou `Password`), `GruposID` (ou `GrupoID`) e `FirstName`. `LastName` é opcional.",
            );
            return;
        }

        const gid = Math.trunc(Number(gruposID));
        if (!Number.isFinite(gid) || gid < 1) {
            sendError(res, 400, "`GruposID` (ou `GrupoID`) inválido.");
            return;
        }
        const senhaStr = String(senha);
        if (senhaStr.length === 0) {
            sendError(res, 400, "Senha inválida.");
            return;
        }

        let imagemURL: string | null | undefined = undefined;
        if (body.ImagemURL !== undefined) {
            if (body.ImagemURL === null) {
                imagemURL = null;
            } else {
                const nif = await resolveUsuarioNifForImage(undefined, usuariosID);
                imagemURL = await saveIncomingImageAsGuidPath(body.ImagemURL, "Usuarios", nif);
            }
        }

        const dados: UsuariosRegistoDados = {
            Email: String(body.Email),
            Senha: senhaStr,
            GruposID: gid,
            FirstName: String(body.FirstName),
            LastName: body.LastName != null && body.LastName !== "" ? String(body.LastName) : "",
            ...(imagemURL !== undefined ? { ImagemURL: imagemURL } : {}),
        };

        const atualizado = await repo.RegistarUsuario(usuariosID, dados);
        const { Senha: _omit, ...semSenha } = atualizado;
        sendSuccess(res, 200, semSenha);
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg === "Utilizador não encontrado.") {
            sendError(res, 404, msg);
            return;
        }
        sendError(res, 500, `Erro ao registar utilizador: ${msg}`);
    }
}

/** PUT /usuarios/:id/licenciamento — `DataInicio`, `DataTermino` e `LicenceEstado` opcional (requer JWT). */
export async function atualizarLicenciamentoUsuario(req: Request, res: Response): Promise<void> {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            sendError(res, 400, "ID inválido.");
            return;
        }

        const body = req.body as Record<string, unknown>;
        if (body.DataInicio === undefined || body.DataInicio === null || body.DataInicio === "") {
            sendError(res, 400, "Campo obrigatório ausente: DataInicio.");
            return;
        }
        if (body.DataTermino === undefined || body.DataTermino === null || body.DataTermino === "") {
            sendError(res, 400, "Campo obrigatório ausente: DataTermino.");
            return;
        }

        const dados: UsuariosLicenciamentoAtualizacao = {
            DataInicio: body.DataInicio as string | Date,
            DataTermino: body.DataTermino as string | Date,
        };
        if (body.LicenceEstado !== undefined && body.LicenceEstado !== null && body.LicenceEstado !== "") {
            dados.LicenceEstado = String(body.LicenceEstado).trim().toUpperCase() as NonNullable<
                UsuariosLicenciamentoAtualizacao["LicenceEstado"]
            >;
        }

        const atualizado = await repo.AtualizarLicenciamento(id, dados);
        const { Senha: _omit, ...semSenha } = atualizado;
        sendSuccess(res, 200, semSenha);
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("não encontrado")) {
            sendError(res, 404, msg);
            return;
        }
        if (
            msg.includes("obrigatórias") ||
            msg.includes("anterior") ||
            msg.includes("LicenceEstado inválido")
        ) {
            sendError(res, 400, msg);
            return;
        }
        sendError(res, 500, `Erro ao atualizar licenciamento: ${msg}`);
    }
}

/** PUT /usuarios/:id/perfil — apenas `FirstName`, `LastName`, `ImagemURL` (requer JWT). */
export async function atualizarPerfilUsuario(req: Request, res: Response): Promise<void> {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            sendError(res, 400, "ID inválido.");
            return;
        }

        const body = req.body as Record<string, unknown>;
        const data: UsuariosPerfilAtualizacao = {};

        if (body.FirstName !== undefined) {
            data.FirstName = String(body.FirstName);
        }
        if (body.LastName !== undefined) {
            data.LastName = body.LastName === null ? null : String(body.LastName);
        }
        if (body.ImagemURL !== undefined) {
            if (body.ImagemURL === null) {
                data.ImagemURL = null;
            } else {
                const nif = await resolveUsuarioNifForImage(undefined, id);
                data.ImagemURL = await saveIncomingImageAsGuidPath(body.ImagemURL, "Usuarios", nif);
            }
        }

        if (Object.keys(data).length === 0) {
            sendError(
                res,
                400,
                "Informe pelo menos um campo: FirstName, LastName ou ImagemURL.",
            );
            return;
        }

        const atualizado = await repo.AtualizarPerfil(id, data);
        sendSuccess(res, 200, atualizado);
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("não encontrado")) {
            sendError(res, 404, "Utilizador não encontrado.");
            return;
        }
        sendError(res, 500, `Erro ao atualizar perfil: ${msg}`);
    }
}

/** POST /usuarios/forgot-password — corpo: `{ email }` (público). */
export async function forgotPassword(req: Request, res: Response): Promise<void> {
    try {
        const email = String((req.body as { email?: unknown })?.email ?? "").trim();
        // Resposta sempre genérica para evitar enumeração de contas
        const generic = "Se o e-mail existir, enviámos um link de redefinição.";

        if (!email) {
            sendSuccess(res, 200, { message: generic });
            return;
        }

        const user = await repo.BuscarPorEmail(email);
        if (!user) {
            sendSuccess(res, 200, { message: generic });
            return;
        }

        const token = createPasswordResetToken(user.Email);
        const link = buildResetPasswordLink(token);
        await sendPasswordResetEmail(user.Email, link);

        sendSuccess(res, 200, { message: generic });
    } catch (err) {
        // Não denunciar existência de conta; ainda assim logar no backend.
        console.error("forgotPassword error:", err);
        sendSuccess(res, 200, { message: "Se o e-mail existir, enviámos um link de redefinição." });
    }
}

/** POST /usuarios/reset-password — corpo: `{ token, senhaNova }` (público). */
export async function resetPassword(req: Request, res: Response): Promise<void> {
    try {
        const { token, senhaNova } = req.body as {
            token?: string;
            senhaNova?: string;
        };

        if (!token || !senhaNova) {
            sendError(res, 400, "Informe `token` e `senhaNova`.");
            return;
        }

        const payload = parsePasswordResetToken(String(token));
        const user = await repo.BuscarPorEmail(payload.email);
        if (!user || !user.UsuariosID) {
            sendError(res, 400, "Token inválido.");
            return;
        }

        await repo.AtualizarSenhaPorUsuarioID(user.UsuariosID, String(senhaNova));
        sendSuccess(res, 200, { ok: true });
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg === "Token expirado." || msg === "Token inválido.") {
            sendError(res, 400, msg);
            return;
        }
        sendError(res, 500, `Erro ao redefinir senha: ${msg}`);
    }
}

/** POST /usuarios/senha/redefinir — corpo: `{ email }` (público; recomendado Basic). */
export async function solicitarRedefinicaoSenha(req: Request, res: Response): Promise<void> {
    try {
        const { email } = req.body as { email?: string };
        const cleanEmail = String(email ?? "").trim().toLowerCase();
        if (!cleanEmail) {
            sendError(res, 400, "Informe `email`.");
            return;
        }

        // Evitar enumeração de utilizadores: resposta 200 sempre que possível.
        const usuario = await repo.BuscarPorEmail(cleanEmail);
        if (usuario) {
            const token = createPasswordResetToken(cleanEmail);
            const link = buildResetPasswordLink(token);
            await sendPasswordResetEmail(cleanEmail, link);
        }

        sendSuccess(res, 200, { enviado: true });
    } catch (err) {
        // Não expor detalhes de SMTP/segredos; devolver resposta genérica.
        console.error("Erro em solicitarRedefinicaoSenha:", err);
        sendSuccess(res, 200, { enviado: true });
    }
}

/** POST /usuarios/senha/redefinir/confirmar — corpo: `{ token, senhaNova }` (público; recomendado Basic). */
export async function confirmarRedefinicaoSenha(req: Request, res: Response): Promise<void> {
    try {
        const { token, senhaNova } = req.body as { token?: string; senhaNova?: string };
        const tokenStr = String(token ?? "").trim();
        const senhaStr = String(senhaNova ?? "");

        if (!tokenStr) {
            sendError(res, 400, "Informe `token`.");
            return;
        }
        if (!senhaStr) {
            sendError(res, 400, "Informe `senhaNova`.");
            return;
        }

        const payload = parsePasswordResetToken(tokenStr);
        const usuario = await repo.BuscarPorEmail(payload.email);
        if (!usuario) {
            sendError(res, 400, "Token inválido.");
            return;
        }

        const usuarioID = Number(usuario.UsuariosID);
        if (!Number.isFinite(usuarioID) || usuarioID < 1) {
            sendError(res, 400, "Token inválido.");
            return;
        }

        await repo.AtualizarSenhaPorUsuarioID(usuarioID, senhaStr);
        sendSuccess(res, 200, { redefinida: true });
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg === "Token expirado." || msg === "Token inválido.") {
            sendError(res, 400, msg);
            return;
        }
        console.error("Erro em confirmarRedefinicaoSenha:", err);
        sendError(res, 500, "Erro ao redefinir senha.");
    }
}
