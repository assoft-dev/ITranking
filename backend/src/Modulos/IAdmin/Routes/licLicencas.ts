import { Router } from "express";
import { authMiddleware } from "../../ICore/Auth/authMiddleware.js";
import { licEstadosCronMiddleware } from "../Helps/licEstadosCronMiddleware.js";
import {
  listarLicLicencas,
  listarLicVistaCompleta,
  listarLicReceitaMensal,
  listarLicAExpirar,
  atualizarLicEstadosAutomatico,
  obterLicLicenca,
  criarLicLicenca,
  atualizarLicLicenca,
  apagarLicLicenca,
} from "../Controllers/LicLicencasControllers.js";

const router = Router();

router.post("/atualizar-estados", licEstadosCronMiddleware, atualizarLicEstadosAutomatico);

router.use(authMiddleware);
router.get("/vista-completa", listarLicVistaCompleta);
router.get("/receita-mensal", listarLicReceitaMensal);
router.get("/a-expirar", listarLicAExpirar);
router.get("/", listarLicLicencas);
router.get("/:id", obterLicLicenca);
router.post("/", criarLicLicenca);
router.put("/:id", atualizarLicLicenca);
router.delete("/:id", apagarLicLicenca);

export default router;
