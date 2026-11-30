import { pool } from "../config/database.js";

export async function buscarControleLogin(email) {
  const [rows] = await pool.execute(
    "SELECT tentativas, bloqueado_ate FROM controle_login WHERE email = ?",
    [email]
  );
  return rows[0] || null;
}

export async function registrarFalha(email) {
  const controle = await buscarControleLogin(email);
  const agora = new Date();
  let tentativas = controle?.tentativas || 0;
  if (controle?.bloqueado_ate && new Date(controle.bloqueado_ate) > agora) {
    return { bloqueado: true, bloqueadoAte: controle.bloqueado_ate };
  }
  tentativas += 1;
  const bloqueadoAte = tentativas >= 5 ? new Date(agora.getTime() + 10 * 60 * 1000) : null;
  await pool.execute(
    `INSERT INTO controle_login (email, tentativas, bloqueado_ate) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE tentativas = VALUES(tentativas), bloqueado_ate = VALUES(bloqueado_ate)`,
    [email, tentativas >= 5 ? 0 : tentativas, bloqueadoAte]
  );
  return { bloqueado: Boolean(bloqueadoAte), bloqueadoAte };
}

export async function limparFalhas(email) {
  await pool.execute("DELETE FROM controle_login WHERE email = ?", [email]);
}

export async function definirSenhaTemporaria(idUsuario, hash) {
  const [resultado] = await pool.execute(
    "UPDATE usuarios SET senha = ?, deve_trocar_senha = TRUE WHERE id_usuario = ?",
    [hash, idUsuario]
  );
  return resultado.affectedRows > 0;
}

export async function alterarSenha(idUsuario, hash) {
  const [resultado] = await pool.execute(
    "UPDATE usuarios SET senha = ?, deve_trocar_senha = FALSE WHERE id_usuario = ?",
    [hash, idUsuario]
  );
  return resultado.affectedRows > 0;
}
