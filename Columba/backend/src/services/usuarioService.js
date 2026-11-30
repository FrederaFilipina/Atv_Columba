import * as repo from "../repositories/usuarioRepository.js";
import { obterCoordenadas } from "./geolocalizacaoService.js";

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
  return repo.atualizar(id, atualizacao);
}

export async function excluir(id) {
  await perfil(id);
  return repo.excluir(id);
}
