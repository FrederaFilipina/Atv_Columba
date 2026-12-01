import { Router } from "express";
import * as controller from "../controllers/authController.js";
import { autenticar } from "../middlewares/auth.js";
import { uploadFotoUsuario } from "../middlewares/upload.js";

const router = Router();
router.post("/cadastro", uploadFotoUsuario.single("foto_perfil"), controller.cadastrar);
router.post("/login", controller.login);
router.post("/recuperar-senha", controller.recuperarSenha);
// A rota de alteração precisa aceitar JWT marcado para troca obrigatória.
router.patch("/alterar-senha", autenticar, controller.alterarSenha);
export default router;
