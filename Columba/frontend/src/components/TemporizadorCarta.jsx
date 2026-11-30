
import { useEffect, useRef, useState } from "react";
import {
  Bird,
  Clock,
  MapPin,
  Hourglass,
  CheckCircle2,
} from "lucide-react";

function formatarTempo(segundos) {
  const dias = Math.floor(segundos / 86400);
  const horas = Math.floor((segundos % 86400) / 3600);
  const minutos = Math.floor((segundos % 3600) / 60);
  const segs = segundos % 60;

  const dois = (n) => String(n).padStart(2, "0");

  return (
    (dias > 0 ? `${dias}d ` : "") +
    `${dois(horas)}:${dois(minutos)}:${dois(segs)}`
  );
}

export default function TemporizadorCarta({
  carta,
  aoVencer,
}) {
  const [agora, setAgora] = useState(Date.now());
  const notificou = useRef(false);

  const entregue = carta.status === "ENTREGUE";

  const previsao = carta.previsao_entrega
    ? new Date(carta.previsao_entrega).getTime()
    : NaN;

  const previsaoValida = Number.isFinite(previsao);

  const duracao =
    Number(carta.tempo_estimado_min) * 60 * 1000;

  const restante = previsaoValida
    ? Math.max(0, Math.ceil((previsao - agora) / 1000))
    : 0;

  const aguardando =
    !entregue && previsaoValida && restante === 0;

  const progresso =
    previsaoValida && duracao > 0
      ? Math.min(
          100,
          Math.max(
            0,
            ((duracao - (previsao - agora)) / duracao) * 100
          )
        )
      : 0;

  useEffect(() => {
    if (entregue || !previsaoValida || restante === 0) {
      return;
    }

    const intervalo = setInterval(() => {
      setAgora(Date.now());
    }, 1000);

    return () => clearInterval(intervalo);
  }, [entregue, previsaoValida, restante === 0]);

  useEffect(() => {
    notificou.current = false;
  }, [carta.id_carta, carta.previsao_entrega]);

  useEffect(() => {
    if (aguardando && !notificou.current) {
      notificou.current = true;
      aoVencer?.();
    }
  }, [aguardando, aoVencer]);

  // ENTREGA CONFIRMADA PELO BACKEND
  if (entregue) {
    return (
      <div className="columba-entrega-resumo concluida">
        <CheckCircle2 size={19} />
        <span>
          <strong>Carta entregue</strong>
          <small>A correspondência chegou ao destino.</small>
        </span>
      </div>
    );
  }

  // PREVISÃO TERMINOU, MAS BACKEND AINDA NÃO CONFIRMOU
  if (aguardando) {
    return (
      <div className="columba-entrega-resumo pendente">
        <Hourglass size={19} />
        <span>
          <strong>Previsão concluída</strong>
          <small>Aguardando confirmação da entrega.</small>
        </span>
      </div>
    );
  }

  if (!previsaoValida) {
    return (
      <div className="columba-entrega-resumo pendente">
        <Clock size={19} />
        <span>Previsão de entrega indisponível.</span>
      </div>
    );
  }

  // CARTA EM VIAGEM
  return (
    <div className="rastreamento-carta">
      <div className="rastreamento-titulo">
        <Bird size={21} />
        <strong>Sua ave está em viagem</strong>
      </div>

      <div className="rastreamento-dados">
        <span>
          <MapPin size={16} />
          {carta.distancia_km} km
        </span>

        <span>
          <Clock size={16} />
          {carta.tempo_estimado_min} min estimados
        </span>
      </div>

      <div className="temporizador">
        <Hourglass size={23} />
        <div>
          <small>Tempo restante</small>
          <strong>{formatarTempo(restante)}</strong>
        </div>
      </div>

      <div
        className="barra-progresso"
        role="progressbar"
        aria-label="Progresso estimado da entrega"
        aria-valuenow={Math.round(progresso)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="barra-preenchimento"
          style={{ width: `${progresso}%` }}
        />
      </div>

      <div className="rastreamento-rodape">
        <span>{Math.round(progresso)}% estimado</span>
        <span>
          Previsão:{" "}
          {new Date(previsao).toLocaleString("pt-BR", {
            dateStyle: "short",
            timeStyle: "short",
          })}
        </span>
      </div>
    </div>
  );
}
