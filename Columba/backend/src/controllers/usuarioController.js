import * as service from "../services/usuarioService.js";
import * as repo from "../repositories/usuarioRepository.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { removerArquivoPublico } from "../utils/arquivos.js";

export const perfil = asyncHandler(async (req, res) => res.json(await service.perfil(req.usuario.id)));
export const atualizar = asyncHandler(async (req, res) => {
  const dados = { ...req.body };
  if (req.file) dados.foto_perfil = `/uploads/usuarios/${req.file.filename}`;
  try {
    res.json(await service.atualizar(req.usuario.id, dados));
  } catch (erro) {
    if (req.file) await removerArquivoPublico(dados.foto_perfil);
    throw erro;
  }
});
export const excluir = asyncHandler(async (req, res) => {
  await service.excluir(req.usuario.id);
  res.status(204).end();
});
export const excluirPorId = asyncHandler(async (req, res) => {
  await service.excluir(Number(req.params.id));
  res.status(204).end();
});
export const listar = asyncHandler(async (req, res) => res.json(await repo.listar()));
