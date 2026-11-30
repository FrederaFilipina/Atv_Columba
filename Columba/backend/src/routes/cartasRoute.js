import { Router } from "express";
import * as c from "../controllers/cartasController.js";
import { autenticar, exigirSenhaAtualizada } from "../middlewares/auth.js";
const router=Router();
router.use(autenticar, exigirSenhaAtualizada);
router.post("/",c.enviar);
router.get("/",c.listar);
export default router;
