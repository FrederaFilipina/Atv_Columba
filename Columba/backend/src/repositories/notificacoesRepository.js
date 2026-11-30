import { pool } from "../config/database.js";
export async function listar(id) {
  const [r] = await pool.execute("SELECT * FROM notificacoes WHERE id_usuario=? ORDER BY data_criacao DESC",[id]);
  return r;
}
export async function marcarLida(id,idUsuario) {
  const [r] = await pool.execute("UPDATE notificacoes SET lida=TRUE WHERE id_notificacao=? AND id_usuario=?",[id,idUsuario]);
  return r.affectedRows;
}
