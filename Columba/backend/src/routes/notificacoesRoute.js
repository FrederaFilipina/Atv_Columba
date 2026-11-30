import { Router } from "express";
import * as c from "../controllers/notificacoesController.js";
import { autenticar, exigirSenhaAtualizada } from "../middlewares/auth.js";
const router=Router();
router.use(autenticar, exigirSenhaAtualizada);
router.get("/",c.listar);
router.patch("/:id/lida",c.marcarLida);
export default router;
