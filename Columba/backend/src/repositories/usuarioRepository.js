import { pool } from "../config/database.js";

export async function criar(dados) {
  const [r] = await pool.execute(
    `INSERT INTO usuarios (nome, username, email, senha, foto_perfil, cep, rua, numero, bairro, cidade, estado, pais, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [dados.nome, dados.username, dados.email, dados.senha, dados.foto_perfil || null,
     dados.cep || null, dados.rua || null, dados.numero || null, dados.bairro || null,
     dados.cidade || null, dados.estado || null, dados.pais || "Brasil",
     dados.latitude ?? null, dados.longitude ?? null]
  );
  return buscarPorId(r.insertId);
}
export async function buscarPorEmail(email) {
  const [r] = await pool.execute("SELECT * FROM usuarios WHERE email = ?", [email]);
  return r[0] || null;
}
export async function buscarPorId(id) {
  const [r] = await pool.execute(`SELECT id_usuario, nome, username, email, foto_perfil, cep, rua, numero, bairro, cidade, estado, pais, latitude, longitude, data_cadastro
    FROM usuarios WHERE id_usuario = ?`, [id]);
  return r[0] || null;
}
export async function atualizar(id, dados) {
  const campos = Object.keys(dados);
  if (!campos.length) return buscarPorId(id);
  const permitidos = ["nome","username","email","foto_perfil","cep","rua","numero","bairro","cidade","estado","pais","latitude","longitude"];
  const atualizaveis = campos.filter(c => permitidos.includes(c));
  if (!atualizaveis.length) return buscarPorId(id);
  await pool.execute(`UPDATE usuarios SET ${atualizaveis.map(c => `${c} = ?`).join(", ")} WHERE id_usuario = ?`,
    [...atualizaveis.map(c => dados[c]), id]);
  return buscarPorId(id);
}
export async function excluir(id) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [usuarios] = await conn.execute(
      "SELECT email FROM usuarios WHERE id_usuario = ? FOR UPDATE", [id]
    );
    if (!usuarios.length) {
      await conn.rollback();
      return false;
    }
    await conn.execute("DELETE FROM controle_login WHERE email = ?", [usuarios[0].email]);
    const [r] = await conn.execute("DELETE FROM usuarios WHERE id_usuario = ?", [id]);
    await conn.commit();
    return r.affectedRows > 0;
  } catch (erro) {
    await conn.rollback();
    throw erro;
  } finally {
    conn.release();
  }
}
export async function listar() {
  const [r] = await pool.execute("SELECT id_usuario, nome, username, email, data_cadastro FROM usuarios ORDER BY nome");
  return r;
}
export async function emailOuUsernameExiste(email, username) {
  const [r] = await pool.execute("SELECT id_usuario FROM usuarios WHERE email = ? OR username = ? LIMIT 1", [email, username]);
  return r.length > 0;
}
