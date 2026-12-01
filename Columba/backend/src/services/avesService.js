import * as repo from "../repositories/avesRepository.js";
import * as usuarios from "../repositories/usuarioRepository.js";
import { removerArquivoPublico } from "../utils/arquivos.js";
export const listar = () => repo.listar();
export async function listarParaDestinatario(idUsuario) {
  const destinatario = await usuarios.buscarPorId(idUsuario);
  if (!destinatario) throw Object.assign(new Error("Destinatário não encontrado."), { status: 404 });
  if (!destinatario.estado) return [];
  return repo.listarPorEstado(destinatario.estado);
}
export async function salvar(dados,id) {
  if (!dados.nome || !dados.regiao_migracao || !Number.isFinite(Number(dados.velocidade)) || Number(dados.velocidade)<=0) {
    throw Object.assign(new Error("Nome, região de migração e velocidade maior que zero são obrigatórios."),{status:400});
  }
  for (const campo of ["resistencia","orientacao"]) {
    if (!Number.isInteger(Number(dados[campo])) || Number(dados[campo])<1 || Number(dados[campo])>4)
      throw Object.assign(new Error(`${campo} deve ser uma classificação entre 1 e 4.`),{status:400});
  }
  if (dados.estados !== undefined && (!Array.isArray(dados.estados) || dados.estados.some(uf=>! /^[A-Z]{2}$/.test(uf))))
    throw Object.assign(new Error("Informe uma lista de siglas de estados válidas."),{status:400});
  if (!id) return repo.criar(dados);
  const anterior = dados.imagem ? await repo.buscar(id) : null;
  const atualizado = await repo.atualizar(id,dados);
  if (anterior?.imagem && anterior.imagem !== atualizado?.imagem) {
    await removerArquivoPublico(anterior.imagem);
  }
  return atualizado;
}
