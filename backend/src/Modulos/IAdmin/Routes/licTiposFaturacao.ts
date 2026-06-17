import { Router } from "express";
import { authMiddleware } from "../../ICore/Auth/authMiddleware.js";
import {
  listarLicTiposFaturacao,
  obterLicTipoFaturacao,
  criarLicTipoFaturacao,
  atualizarLicTipoFaturacao,
  apagarLicTipoFaturacao,
} from "../Controllers/LicTiposFaturacaoControllers.js";

const router = Router();

router.use(authMiddleware);
router.get("/", listarLicTiposFaturacao);
router.get("/:id", obterLicTipoFaturacao);
router.post("/", criarLicTipoFaturacao);
router.put("/:id", atualizarLicTipoFaturacao);
router.delete("/:id", apagarLicTipoFaturacao);

export default router;
