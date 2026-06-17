import { Router } from "express";
import { authMiddleware } from "../../ICore/Auth/authMiddleware.js";
import {
  listarLicPlanos,
  obterLicPlano,
  criarLicPlano,
  atualizarLicPlano,
  apagarLicPlano,
} from "../Controllers/LicPlanosControllers.js";

const router = Router();

router.use(authMiddleware);
router.get("/", listarLicPlanos);
router.get("/:id", obterLicPlano);
router.post("/", criarLicPlano);
router.put("/:id", atualizarLicPlano);
router.delete("/:id", apagarLicPlano);

export default router;
