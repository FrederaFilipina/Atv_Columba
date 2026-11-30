import { Router } from "express";
import * as c from "../controllers/avesController.js";
import { autenticar, apenasAdmin, exigirSenhaAtualizada } from "../middlewares/auth.js";
const router=Router();
router.get("/",autenticar,exigirSenhaAtualizada,c.listar);
router.get("/destinatario/:id_usuario",autenticar,exigirSenhaAtualizada,c.listarParaDestinatario);
router.post("/",autenticar,exigirSenhaAtualizada,apenasAdmin,c.criar);
router.put("/:id",autenticar,exigirSenhaAtualizada,apenasAdmin,c.atualizar);
export default router;
