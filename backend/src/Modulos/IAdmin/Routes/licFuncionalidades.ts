import { Router } from "express";
import { authMiddleware } from "../../ICore/Auth/authMiddleware.js";
import {
  listarLicFuncionalidades,
  obterLicFuncionalidade,
  criarLicFuncionalidade,
  atualizarLicFuncionalidade,
  apagarLicFuncionalidade,
} from "../Controllers/LicFuncionalidadesControllers.js";

const router = Router();

router.use(authMiddleware);
router.get("/", listarLicFuncionalidades);
router.get("/:id", obterLicFuncionalidade);
router.post("/", criarLicFuncionalidade);
router.put("/:id", atualizarLicFuncionalidade);
router.delete("/:id", apagarLicFuncionalidade);

export default router;
