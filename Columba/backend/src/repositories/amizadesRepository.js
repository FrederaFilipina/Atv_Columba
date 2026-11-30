
import { pool } from "../config/database.js";

export async function listar(id) {
  const [resultado] = await pool.execute(
    `SELECT
       am.id_amizade,
       am.id_usuario,
       am.id_amigo AS id_destino,
       am.status,
       am.data_criacao,
       u.id_usuario AS id_amigo,
       u.nome,
       u.username,
       CASE
         WHEN am.id_amigo = ? THEN 'RECEBIDA'
         ELSE 'ENVIADA'
       END AS direcao
     FROM amizades am
     JOIN usuarios u
       ON u.id_usuario =
          IF(am.id_usuario = ?, am.id_amigo, am.id_usuario)
     WHERE am.id_usuario = ? OR am.id_amigo = ?
     ORDER BY am.data_criacao DESC`,
    [id, id, id, id]
  );

  return resultado;
}

export async function solicitar(id, amigo) {
  const [resultado] = await pool.execute(
    `INSERT INTO amizades
       (id_usuario, id_amigo, status)
     VALUES (?, ?, 'PENDENTE')`,
    [id, amigo]
  );

  return resultado.insertId;
}

export async function atualizarStatus(id, usuario, status) {
  const [resultado] = await pool.execute(
    `UPDATE amizades
     SET status = ?
     WHERE id_amizade = ?
       AND id_amigo = ?
       AND status = 'PENDENTE'`,
    [status, id, usuario]
  );

  return resultado.affectedRows;
}

export async function excluirPendente(id, usuario) {
  const [resultado] = await pool.execute(
    `DELETE FROM amizades
     WHERE id_amizade = ?
       AND id_amigo = ?
       AND status = 'PENDENTE'`,
    [id, usuario]
  );

  return resultado.affectedRows;
}

export async function excluirConfirmada(idAmizade, usuarioId) {
  const [resultado] = await pool.execute(
    `DELETE FROM amizades
     WHERE id_amizade = ?
       AND (id_usuario = ? OR id_amigo = ?)
       AND status = 'ACEITA'`,
    [idAmizade, usuarioId, usuarioId]
  );
  return resultado.affectedRows > 0;
}
