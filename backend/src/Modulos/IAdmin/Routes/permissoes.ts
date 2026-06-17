import { Router } from "express";
import { authMiddleware } from "../../ICore/Auth/authMiddleware.js";
import {
  listarPermissoes,
  obterPermissao,
  criarPermissao,
  atualizarPermissao,
  apagarPermissao,
} from "../Controllers/PermissoesControllers.js";

const router = Router();

router.use(authMiddleware);
router.get("/", listarPermissoes);
router.get("/:id", obterPermissao);
router.post("/", criarPermissao);
router.put("/:id", atualizarPermissao);
router.delete("/:id", apagarPermissao);

export default router;
