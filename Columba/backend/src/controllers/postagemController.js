import * as service from "../services/postagemService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
export const acompanhar = asyncHandler(async(req,res)=>res.json(await service.acompanhar(req.params.id,req.usuario.id)));
export const processar = asyncHandler(async(req,res)=>res.json({ entregasAtualizadas:await service.processarEntregas() }));
