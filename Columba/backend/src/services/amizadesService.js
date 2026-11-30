import { pool } from "../config/database.js";
import * as repo from "../repositories/amizadesRepository.js";
export const listar = id => repo.listar(id);
export async function solicitarPorUsername(id, usernameInformado) {
  const username = String(usernameInformado || "").trim().replace(/^@/, "");
  if (!username || username.length > 50) {
    throw Object.assign(new Error("Informe um nome de usuário válido."), { status: 400 });
  }
  const [usuarios] = await pool.execute(
    "SELECT id_usuario FROM usuarios WHERE LOWER(username) = LOWER(?) LIMIT 1",
    [username]
  );
  if (!usuarios.length) {
    throw Object.assign(new Error("Nome de usuário não encontrado."), { status: 404 });
  }
  return solicitar(id, usuarios[0].id_usuario);
}

export async function solicitar(id, amigo) {
  if (!amigo || Number(amigo)===Number(id)) throw Object.assign(new Error("Informe outro usuário para adicionar."),{status:400});
  const [u] = await pool.execute("SELECT id_usuario FROM usuarios WHERE id_usuario=?",[amigo]);
  if (!u.length) throw Object.assign(new Error("Usuário não encontrado."),{status:404});
  const [bloqueio] = await pool.execute("SELECT id_bloqueio FROM bloqueios WHERE (id_bloqueador=? AND id_bloqueado=?) OR (id_bloqueador=? AND id_bloqueado=?)",[id,amigo,amigo,id]);
  if (bloqueio.length) throw Object.assign(new Error("Não é possível criar amizade devido a uma restrição de recebimento."),{status:403});
  return repo.solicitar(id,amigo);
}
export async function bloquear(id, alvo) {
  await pool.execute("INSERT IGNORE INTO bloqueios (id_bloqueador,id_bloqueado) VALUES (?,?)",[id,alvo]);
  await pool.execute("DELETE FROM amizades WHERE (id_usuario=? AND id_amigo=?) OR (id_usuario=? AND id_amigo=?)",[id,alvo,alvo,id]);
  return { mensagem:"Usuário bloqueado." };
}
export async function desbloquear(id, alvo) {
  await pool.execute("DELETE FROM bloqueios WHERE id_bloqueador=? AND id_bloqueado=?",[id,alvo]);
  return { mensagem:"Usuário desbloqueado." };
}


export async function aceitar(usuarioId, amizadeId) {
  const atualizado = await repo.atualizarStatus(
    amizadeId,
    usuarioId,
    "ACEITA"
  );

  if (!atualizado) {
    throw Object.assign(
      new Error(
        "Solicitação não encontrada, já respondida ou não destinada a você."
      ),
      { status: 404 }
    );
  }

  return {
    mensagem: "Solicitação de amizade aceita!",
  };
}

export async function recusar(usuarioId, amizadeId) {
  const excluido = await repo.excluirPendente(
    amizadeId,
    usuarioId
  );

  if (!excluido) {
    throw Object.assign(
      new Error(
        "Solicitação não encontrada, já respondida ou não destinada a você."
      ),
      { status: 404 }
    );
  }

  return {
    mensagem: "Solicitação de amizade recusada.",
  };
}

export async function desfazer(usuarioId, amizadeId) {
  const excluida = await repo.excluirConfirmada(amizadeId, usuarioId);
  if (!excluida) {
    throw Object.assign(
      new Error("Amizade não encontrada ou já desfeita."),
      { status: 404 }
    );
  }
  return { mensagem: "Amizade desfeita." };
}
