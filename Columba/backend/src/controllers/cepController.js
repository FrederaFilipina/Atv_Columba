import { asyncHandler } from "../utils/asyncHandler.js";
import { consultarCep } from "../services/cepService.js";
export const buscar = asyncHandler(async (req, res) => res.json(await consultarCep(req.params.cep)));
