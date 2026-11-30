import { pool } from "../config/database.js";
export async function enviar({ remetente, destinatario, conteudo, ave, distancia, minutos, resposta }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [c] = await conn.execute("INSERT INTO cartas (id_remetente,id_destinatario,id_carta_resposta,conteudo) VALUES (?,?,?,?)",
      [remetente,destinatario,resposta || null,conteudo]);
    const previsao = new Date(Date.now() + minutos * 60000);
    const [p] = await conn.execute(`INSERT INTO postagens (id_carta,id_ave,status,distancia_km,tempo_estimado_min,previsao_entrega)
      VALUES (?,?,'EM_VIAGEM',?,?,?)`, [c.insertId,ave,distancia,minutos,previsao]);
    await conn.execute(`INSERT INTO notificacoes (id_usuario,id_carta,id_postagem,titulo,mensagem)
      VALUES (?, ?, ?, 'Nova carta a caminho', 'Uma carta foi enviada para você.')`, [destinatario,c.insertId,p.insertId]);
    await conn.commit();
    return { id_carta:c.insertId, id_postagem:p.insertId, distancia_km:Number(distancia), tempo_estimado_min:minutos, previsao_entrega:previsao };
  } catch(e) { await conn.rollback(); throw e; } finally { conn.release(); }
}
export async function listarDoUsuario(id, tipo) {
  const where = tipo === "enviadas" ? "c.id_remetente = ?" : tipo === "recebidas" ? "c.id_destinatario = ?" : "(c.id_remetente = ? OR c.id_destinatario = ?)";
  const [r] = await pool.execute(`SELECT c.id_carta,c.id_remetente,c.id_destinatario,c.id_carta_resposta,
    CASE WHEN c.id_remetente = ? OR p.status = 'ENTREGUE' THEN c.conteudo ELSE NULL END AS conteudo,c.data_criacao,
    p.id_postagem,p.status,p.distancia_km,p.tempo_estimado_min,p.previsao_entrega,p.data_entrega,
    a.nome AS ave, u.nome AS remetente, d.nome AS destinatario
    FROM cartas c JOIN postagens p ON p.id_carta=c.id_carta JOIN aves a ON a.id_ave=p.id_ave
    JOIN usuarios u ON u.id_usuario=c.id_remetente JOIN usuarios d ON d.id_usuario=c.id_destinatario
    WHERE ${where} ORDER BY c.data_criacao DESC`,
    tipo === "enviadas" || tipo === "recebidas" ? [id,id] : [id,id,id]);
  return r;
}
export async function buscarParaDestinatario(idCarta,idUsuario) {
  const [r] = await pool.execute(`SELECT c.*,p.status,p.data_entrega FROM cartas c JOIN postagens p ON p.id_carta=c.id_carta
    WHERE c.id_carta=? AND c.id_destinatario=?`,[idCarta,idUsuario]);
  return r[0] || null;
}
