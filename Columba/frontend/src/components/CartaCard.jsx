
import { Mail, Bird, Clock } from "lucide-react";
import TemporizadorCarta from "./TemporizadorCarta";

export default function CartaCard({
  carta,
  tipo = "recebidas",
  aoVencer,
}) {
  const recebida = tipo === "recebidas";
  const nome = recebida ? carta.remetente : carta.destinatario;

  const entregue = carta.status === "ENTREGUE";
  const podeLer = carta.conteudo != null;

  const data = carta.data_criacao
    ? new Date(carta.data_criacao).toLocaleDateString("pt-BR")
    : "Data desconhecida";

  return (
    <article className="carta-card">
      <div className="carta-card-icon">
        <Mail size={24} />
      </div>

      <div className="carta-card-body">
        <div className="carta-card-top">
          <h3>
            {podeLer
              ? carta.conteudo.slice(0, 65)
              : "Carta a caminho..."}
          </h3>

          <span className={`selo-status ${entregue ? "entregue" : ""}`}>
            {entregue ? "Entregue" : "Em viagem"}
          </span>
        </div>

        <p>
          {recebida ? "De" : "Para"}: {nome}
        </p>

        <div className="carta-meta">
          <span><Clock size={14} /> {data}</span>
          <span><Bird size={14} /> {carta.ave}</span>
        </div>

        {!recebida && carta.previsao_entrega && (
          <TemporizadorCarta
            carta={carta}
            aoVencer={aoVencer}
          />
        )}

        {podeLer && (
          <p className="carta-conteudo">
            {carta.conteudo}
          </p>
        )}

        {!podeLer && (
          <p className="carta-aviso">
            O conteúdo será liberado quando
            a ave entregar a carta.
          </p>
        )}
      </div>
    </article>
  );
}
