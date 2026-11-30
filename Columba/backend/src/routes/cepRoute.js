import { Router } from "express";
import { buscar } from "../controllers/cepController.js";
const router = Router();
router.get("/:cep", buscar);
export default router;
