import * as service from "../services/avesService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { removerArquivoPublico } from "../utils/arquivos.js";

export const listar = asyncHandler(async (req, res) => res.json(await service.listar()));
export const criar = asyncHandler(async (req, res) => {
  const dados = { ...req.body };
  if (req.file) dados.imagem = `/uploads/aves/${req.file.filename}`;
  try {
    res.status(201).json(await service.salvar(dados));
  } catch (erro) {
    if (req.file) await removerArquivoPublico(dados.imagem);
    throw erro;
  }
});
export const atualizar = asyncHandler(async (req, res) => {
  const dados = { ...req.body };
  if (req.file) dados.imagem = `/uploads/aves/${req.file.filename}`;
  try {
    res.json(await service.salvar(dados, req.params.id));
  } catch (erro) {
    if (req.file) await removerArquivoPublico(dados.imagem);
    throw erro;
  }
});
export const listarParaDestinatario = asyncHandler(async (req, res) =>
  res.json(await service.listarParaDestinatario(req.params.id_usuario))
);
