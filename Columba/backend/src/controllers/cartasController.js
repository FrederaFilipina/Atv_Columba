import * as service from "../services/cartasService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
export const enviar = asyncHandler(async(req,res)=>res.status(201).json(await service.enviar(req.usuario.id,req.body)));
export const listar = asyncHandler(async(req,res)=>res.json(await service.listar(req.usuario.id,req.query.tipo)));
