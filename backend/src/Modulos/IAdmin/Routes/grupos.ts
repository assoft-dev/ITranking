import { Router } from "express";
import { authMiddleware } from "../../ICore/Auth/authMiddleware.js";
import {
  listarGrupos,
  obterGrupo,
  criarGrupo,
  atualizarGrupo,
  apagarGrupo,
} from "../Controllers/GruposControllers.js";

const router = Router();

router.use(authMiddleware);
router.get("/", listarGrupos);
router.get("/:id", obterGrupo);
router.post("/", criarGrupo);
router.put("/:id", atualizarGrupo);
router.delete("/:id", apagarGrupo);

export default router;
