import * as service from "../services/avesService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
export const listar = asyncHandler(async(req,res)=>res.json(await service.listar()));
export const criar = asyncHandler(async(req,res)=>res.status(201).json(await service.salvar(req.body)));
export const atualizar = asyncHandler(async(req,res)=>res.json(await service.salvar(req.body,req.params.id)));

export const listarParaDestinatario = asyncHandler(async(req,res)=>res.json(await service.listarParaDestinatario(req.params.id_usuario)));
