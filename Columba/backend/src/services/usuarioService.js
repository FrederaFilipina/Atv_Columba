import * as repo from "../repositories/usuarioRepository.js";
import { obterCoordenadas } from "./geolocalizacaoService.js";
import { removerArquivoPublico } from "../utils/arquivos.js";

function erro(mensagem, status = 400) {
  return Object.assign(new Error(mensagem), { status });
}

export async function perfil(id) {
  const usuario = await repo.buscarPorId(id);
  if (!usuario) throw erro("Usuário não encontrado.", 404);
  return usuario;
}

export async function atualizar(id, dados) {
  const permitidos = ["nome", "username", "email", "foto_perfil", "cep", "rua", "numero", "bairro", "cidade", "estado", "pais"];
  const atualizacao = Object.fromEntries(Object.entries(dados).filter(([k]) => permitidos.includes(k)));
  const camposEndereco = ["rua", "numero", "bairro", "cidade", "estado", "cep", "pais"];
  if (camposEndereco.some(k => k in atualizacao)) {
    const atual = await perfil(id);
    const endereco = { ...atual, ...atualizacao };
    if (!endereco.rua || !endereco.cidade || !endereco.estado) {
      throw erro("Para atualizar a localização, informe rua, cidade e estado.");
    }
    Object.assign(atualizacao, await obterCoordenadas(endereco));
  }
  const anterior = "foto_perfil" in atualizacao ? await perfil(id) : null;
  const atualizado = await repo.atualizar(id, atualizacao);
  if (anterior?.foto_perfil && anterior.foto_perfil !== atualizado?.foto_perfil) {
    await removerArquivoPublico(anterior.foto_perfil);
  }
  return atualizado;
}

export async function excluir(id) {
  const usuario = await perfil(id);
  const excluido = await repo.excluir(id);
  if (excluido && usuario.foto_perfil) await removerArquivoPublico(usuario.foto_perfil);
  return excluido;
}
