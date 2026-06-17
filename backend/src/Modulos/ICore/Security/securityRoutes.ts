import { Router } from "express";
import { obterCsrfToken } from "./securityController.js";

const router = Router();

router.get("/csrf", obterCsrfToken);

export default router;
