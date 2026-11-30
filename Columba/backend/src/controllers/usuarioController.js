import * as service from "../services/usuarioService.js";
import * as repo from "../repositories/usuarioRepository.js";
import { asyncHandler } from "../utils/asyncHandler.js";
export const perfil = asyncHandler(async(req,res)=>res.json(await service.perfil(req.usuario.id)));
export const atualizar = asyncHandler(async(req,res)=>res.json(await service.atualizar(req.usuario.id,req.body)));
export const excluir = asyncHandler(async(req,res)=>{ await service.excluir(req.usuario.id); res.status(204).end(); });
export const listar = asyncHandler(async(req,res)=>res.json(await repo.listar()));
