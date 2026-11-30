import * as repo from "../repositories/postagemRepository.js";
export async function acompanhar(idCarta,usuarioId) {
  const postagem = await repo.acompanhar(idCarta,usuarioId);
  if (!postagem) throw Object.assign(new Error("Envio não encontrado."),{status:404});
  const agora = Date.now(), previsao = new Date(postagem.previsao_entrega).getTime();
  const total = Number(postagem.tempo_estimado_min)*60000;
  const decorrido = Math.max(0,total-(previsao-agora));
  const progresso = postagem.status==="ENTREGUE" ? 100 : Math.min(99,Math.floor(decorrido/total*100));
  return { ...postagem, progresso_percentual:progresso };
}
export const processarEntregas = () => repo.entregarVencidas();
