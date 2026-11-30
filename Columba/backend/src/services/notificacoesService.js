import * as repo from "../repositories/notificacoesRepository.js";
export const listar = id => repo.listar(id);
export const marcarLida = async (id,user) => {
  if (!await repo.marcarLida(id,user)) throw Object.assign(new Error("Notificação não encontrada."),{status:404});
  return { mensagem:"Notificação marcada como lida." };
};
