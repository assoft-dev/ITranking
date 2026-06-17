import { Router } from "express";
import { authMiddleware } from "../../ICore/Auth/authMiddleware.js";
import {
  listarEmpresas,
  obterEmpresaDoTenant,
  visualizarEmpresaPorNif,
  obterEmpresa,
  criarEmpresa,
  atualizarEmpresa,
  apagarEmpresa,
} from "../Controllers/EmpresaController.js";

const router = Router();
router.use(authMiddleware);
router.get("/", listarEmpresas);
router.get("/tenant", obterEmpresaDoTenant);
router.get("/visualizar/:nif", visualizarEmpresaPorNif);
router.get("/:id", obterEmpresa);
router.post("/", criarEmpresa);
router.put("/:id", atualizarEmpresa);
router.delete("/:id", apagarEmpresa);

export default router;
