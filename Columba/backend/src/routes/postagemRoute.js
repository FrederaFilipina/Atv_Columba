import { Router } from "express";
import * as c from "../controllers/postagemController.js";
import { autenticar, apenasAdmin, exigirSenhaAtualizada } from "../middlewares/auth.js";
const router=Router();
router.get("/:id/acompanhar",autenticar,exigirSenhaAtualizada,c.acompanhar);
router.post("/processar-entregas",autenticar,exigirSenhaAtualizada,apenasAdmin,c.processar);
export default router;
