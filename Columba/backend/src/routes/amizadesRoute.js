
import { Router } from "express";
import * as c from "../controllers/amizadesController.js";
import {
  autenticar,
  exigirSenhaAtualizada
} from "../middlewares/auth.js";

const router = Router();

router.use(autenticar, exigirSenhaAtualizada);

router.get("/", c.listar);
router.post("/", c.solicitar);

router.patch("/:id/aceitar", c.aceitar);
router.delete("/:id/recusar", c.recusar);
router.delete("/:id", c.desfazer);

router.post("/:id/bloquear", c.bloquear);
router.delete("/:id/bloquear", c.desbloquear);

export default router;
