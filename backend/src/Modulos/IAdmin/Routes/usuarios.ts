import { Router } from "express";
import { basicLoginMiddleware } from "../../ICore/Auth/basicLoginMiddleware.js";
import {
  forgotPasswordLimiter,
  loginIpLimiter,
  loginStrictLimiter,
  resetPasswordLimiter,
} from "../../ICore/Auth/loginRateLimit.js";
import { refreshTokenLimiter } from "../../ICore/Auth/apiRateLimit.js";
import { authMiddleware } from "../../ICore/Auth/authMiddleware.js";
import {
  login,
  refreshSession,
  logoutSession,
  forgotPassword,
  resetPassword,
  listarUsuarios,
  obterUsuario,
  criarUsuario,
  atualizarUsuario,
  apagarUsuario,
  alterarSenha,
  registarUsuario,
  atualizarPerfilUsuario,
  atualizarLicenciamentoUsuario,
} from "../Controllers/UsuariosControllers.js";

const router = Router();

router.post("/login", loginIpLimiter, loginStrictLimiter, basicLoginMiddleware, login);
router.post("/refresh", refreshTokenLimiter, refreshSession);
router.post("/logout", refreshTokenLimiter, logoutSession);
router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);
router.post("/reset-password", resetPasswordLimiter, resetPassword);
router.use(authMiddleware);
router.get("/", listarUsuarios);
router.put("/:id/senha", alterarSenha);
router.post("/:id/registar", registarUsuario);
router.put("/:id/perfil", atualizarPerfilUsuario);
router.put("/:id/licenciamento", atualizarLicenciamentoUsuario);
router.get("/:id", obterUsuario);
router.post("/", criarUsuario);
router.put("/:id", atualizarUsuario);
router.delete("/:id", apagarUsuario);

export default router;
