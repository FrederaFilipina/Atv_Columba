import dotenv from "dotenv";
import app from "./app.js";
import { pool } from "./config/database.js";
import { processarEntregas } from "./services/postagemService.js";
dotenv.config();

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("Configure JWT_SECRET com pelo menos 32 caracteres no arquivo .env.");
}
const PORT=process.env.PORT || 3000;
const server=app.listen(PORT,()=>console.log(`API Columba rodando na porta ${PORT}`));

// Atualiza automaticamente as entregas cujo horário previsto já chegou.
const job=setInterval(()=>processarEntregas().catch(err=>console.error("Falha ao processar entregas:",err)),60_000);
processarEntregas().catch(err=>console.error("Falha ao processar entregas iniciais:",err));
async function encerrar() {
  clearInterval(job);
  server.close(async()=>{ await pool.end(); process.exit(0); });
}
process.on("SIGINT",encerrar);
process.on("SIGTERM",encerrar);
