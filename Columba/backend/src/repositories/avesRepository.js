import { pool } from "../config/database.js";

const SELECT_AVE = `SELECT a.id_ave, a.nome, a.regiao_migracao, a.imagem,
  a.velocidade, a.resistencia, a.orientacao, a.disponivel,
  GROUP_CONCAT(ae.sigla_estado ORDER BY ae.sigla_estado SEPARATOR ',') AS estados
  FROM aves a LEFT JOIN aves_estados ae ON ae.id_ave = a.id_ave`;

export async function listar() {
  const [r] = await pool.execute(`${SELECT_AVE} WHERE a.disponivel = TRUE GROUP BY a.id_ave ORDER BY a.nome`);
  return r.map(item => ({ ...item, estados: item.estados ? item.estados.split(',') : [] }));
}
export async function listarPorEstado(estado) {
  const [r] = await pool.execute(`${SELECT_AVE} JOIN aves_estados filtro ON filtro.id_ave=a.id_ave AND filtro.sigla_estado=? WHERE a.disponivel=TRUE GROUP BY a.id_ave ORDER BY a.nome`, [estado]);
  return r.map(item => ({ ...item, estados: item.estados ? item.estados.split(',') : [] }));
}
export async function buscar(id) {
  const [r] = await pool.execute(`${SELECT_AVE} WHERE a.id_ave=? GROUP BY a.id_ave`, [id]);
  if (!r[0]) return null;
  return { ...r[0], estados: r[0].estados ? r[0].estados.split(',') : [] };
}
export async function criar(d) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [r] = await conn.execute("INSERT INTO aves (nome,regiao_migracao,imagem,velocidade,resistencia,orientacao,disponivel) VALUES (?,?,?,?,?,?,?)",
      [d.nome,d.regiao_migracao,d.imagem || null,d.velocidade,d.resistencia,d.orientacao,d.disponivel ?? true]);
    for (const estado of d.estados || []) await conn.execute("INSERT INTO aves_estados (id_ave,sigla_estado) VALUES (?,?)",[r.insertId,estado]);
    await conn.commit(); return buscar(r.insertId);
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
}
export async function atualizar(id,d) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const keys=["nome","regiao_migracao","imagem","velocidade","resistencia","orientacao","disponivel"].filter(k=>d[k]!==undefined);
    if(keys.length) await conn.execute(`UPDATE aves SET ${keys.map(k=>`${k}=?`).join(",")} WHERE id_ave=?`,[...keys.map(k=>d[k]),id]);
    if (d.estados !== undefined) {
      await conn.execute("DELETE FROM aves_estados WHERE id_ave=?",[id]);
      for (const estado of d.estados) await conn.execute("INSERT INTO aves_estados (id_ave,sigla_estado) VALUES (?,?)",[id,estado]);
    }
    await conn.commit(); return buscar(id);
  } catch(e) { await conn.rollback(); throw e; } finally { conn.release(); }
}
