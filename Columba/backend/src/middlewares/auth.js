import jwt from "jsonwebtoken";
import { pool } from "../config/database.js";

export async function autenticar(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ mensagem: "Token não informado." });
  }

  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET, {
      algorithms: ["HS256"]
    });
    // Consulta o estado atual no banco para que uma recuperação de senha
    // também restrinja tokens emitidos antes da redefinição.
    const [rows] = await pool.execute(
      "SELECT id_usuario, tipo, deve_trocar_senha FROM usuarios WHERE id_usuario = ?",
      [payload.id]
    );
    if (!rows.length) {
      return res.status(401).json({ mensagem: "Usuário do token não existe mais." });
    }
    req.usuario = {
      id: rows[0].id_usuario,
      tipo: rows[0].tipo,
      deveTrocarSenha: Boolean(rows[0].deve_trocar_senha)
    };
    return next();
  } catch {
    return res.status(401).json({ mensagem: "Token inválido ou expirado." });
  }
}

export function exigirSenhaAtualizada(req, res, next) {
  if (req.usuario?.deveTrocarSenha) {
    return res.status(403).json({
      codigo: "TROCA_DE_SENHA_OBRIGATORIA",
      mensagem: "Altere sua senha antes de acessar esta funcionalidade.",
      rota: "/api/auth/alterar-senha"
    });
  }
  return next();
}

export function apenasAdmin(req, res, next) {
  if (req.usuario?.tipo !== "ADMIN") {
    return res.status(403).json({ mensagem: "Acesso permitido apenas ao administrador." });
  }
  return next();
}
