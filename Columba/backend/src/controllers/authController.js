import * as service from "../services/authService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { removerArquivoPublico } from "../utils/arquivos.js";

export const cadastrar = asyncHandler(async (req, res) => {
  try {
    const dados = { ...req.body };
    if (req.file) dados.foto_perfil = `/uploads/usuarios/${req.file.filename}`;
    res.status(201).json(await service.cadastrar(dados));
  } catch (erro) {
    if (req.file) await removerArquivoPublico(`/uploads/usuarios/${req.file.filename}`);
    throw erro;
  }
});
export const login = asyncHandler(async (req, res) =>
  res.json(await service.login(req.body.email, req.body.senha))
);
export const recuperarSenha = asyncHandler(async (req, res) =>
  res.json(await service.recuperarSenha(req.body.email))
);
export const alterarSenha = asyncHandler(async (req, res) =>
  res.json(await service.alterarSenha(req.usuario.id, req.body.novaSenha))
);
