import * as service from "../services/notificacoesService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
export const listar = asyncHandler(async(req,res)=>res.json(await service.listar(req.usuario.id)));
export const marcarLida = asyncHandler(async(req,res)=>res.json(await service.marcarLida(req.params.id,req.usuario.id)));
