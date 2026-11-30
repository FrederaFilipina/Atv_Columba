
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bird,
  Mail,
  Send,
  Users,
  Feather,
  ArrowRight,
  Clock,
} from "lucide-react";

import {
  cartaService,
  amizadeService,
  aveService,
  erroApi,
} from "../services/api";

export default function Dashboard({ usuario }) {
  const [dados, setDados] = useState({
    cartas: [],
    amizades: [],
    aves: [],
  });

  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      const resultados = await Promise.allSettled([
        cartaService.listar(),
        amizadeService.listar(),
        aveService.listar(),
      ]);

      if (!ativo) return;

      const [cartas, amizades, aves] = resultados;

      setDados({
        cartas:
          cartas.status === "fulfilled" &&
          Array.isArray(cartas.value.data)
            ? cartas.value.data
            : [],
        amizades:
          amizades.status === "fulfilled" &&
          Array.isArray(amizades.value.data)
            ? amizades.value.data
            : [],
        aves:
          aves.status === "fulfilled" &&
          Array.isArray(aves.value.data)
            ? aves.value.data
            : [],
      });

      const falha = resultados.find(
        resultado => resultado.status === "rejected"
      );

      if (falha) {
        setErro(erroApi(falha.reason));
      }

      setCarregando(false);
    }

    carregar();

    return () => {
      ativo = false;
    };
  }, []);

  const idUsuario = Number(usuario?.id);

  const recebidas = dados.cartas.filter(
    carta => Number(carta.id_destinatario) === idUsuario
  );

  const enviadas = dados.cartas.filter(
    carta => Number(carta.id_remetente) === idUsuario
  );

  const amizadesConfirmadas = dados.amizades.filter(
    amizade => amizade.status === "ACEITA"
  );

  const pendentes = dados.amizades.filter(
    amizade =>
      amizade.status === "PENDENTE" &&
      amizade.direcao === "RECEBIDA"
  );

  const estatisticas = [
    {
      titulo: "Cartas recebidas",
      valor: recebidas.length,
      Icone: Mail,
    },
    {
      titulo: "Cartas enviadas",
      valor: enviadas.length,
      Icone: Send,
    },
    {
      titulo: "Amizades",
      valor: amizadesConfirmadas.length,
      Icone: Users,
    },
    {
      titulo: "Aves disponíveis",
      valor: dados.aves.length,
      Icone: Bird,
    },
  ];

  const cartasRecentes = [...dados.cartas]
    .sort((a, b) =>
      new Date(b.data_criacao || 0) -
      new Date(a.data_criacao || 0)
    )
    .slice(0, 5);

  return (
    <div className="dashboard dashboard-renovado">
      <section className="welcome-banner parchment">
        <div className="welcome-content">
          <span className="eyebrow">
            ✦ REINO DAS CORRESPONDÊNCIAS ✦
          </span>

          <h1>
            Bem-vindo ao Columba,{" "}
            {usuario?.nome?.split(" ")[0] || "Viajante"}!
          </h1>

          <div className="ornamento">
            ❧ ───── ✦ ───── ❧
          </div>

          <p>
            Suas cartas atravessam distâncias,
            aproximando pessoas e construindo histórias.
          </p>

          <Link to="/escrever" className="btn-medieval">
            <Feather size={18} />
            Escrever uma carta
          </Link>
        </div>

        <div className="welcome-bird">
          <Bird size={120} strokeWidth={1.2} />
          <Mail size={48} />
        </div>
      </section>

      {erro && (
        <div className="alert error">
          {erro}
        </div>
      )}

      <section className="stats-grid">
        {estatisticas.map(({ titulo, valor, Icone }) => (
          <div
            className="stat-card parchment"
            key={titulo}
          >
            <div className="stat-icon">
              <Icone size={27} />
            </div>

            <div className="stat-content">
              <strong>
                {carregando ? "..." : valor}
              </strong>
              <p>{titulo}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="home-content-grid">
        <section className="panel parchment home-panel">
          <div className="panel-header">
            <h2>
              <Mail size={22} />
              Cartas recentes
            </h2>

            <Link to="/entrada" className="panel-link">
              Caixa de entrada
              <ArrowRight size={17} />
            </Link>
          </div>

          {carregando ? (
            <p>Consultando correspondências...</p>
          ) : cartasRecentes.length === 0 ? (
            <div className="empty-state">
              <Mail size={38} />
              <p>Nenhuma correspondência encontrada.</p>
            </div>
          ) : (
            <div className="recent-list">
              {cartasRecentes.map(carta => {
                const enviada =
                  Number(carta.id_remetente) === idUsuario;

                return (
                  <div
                    className="recent-item"
                    key={carta.id_carta}
                  >
                    <span className="recent-icon">
                      <Mail size={20} />
                    </span>

                    <div className="recent-info">
                      <strong>
                        {carta.conteudo
                          ? carta.conteudo.slice(0, 55)
                          : "Carta a caminho"}
                      </strong>

                      <small>
                        {enviada ? "Para" : "De"}:{" "}
                        {enviada
                          ? carta.destinatario
                          : carta.remetente}
                      </small>
                    </div>

                    <span className={`selo-status ${
                      carta.status === "ENTREGUE"
                        ? "entregue"
                        : ""
                    }`}>
                      {carta.status === "ENTREGUE"
                        ? "Entregue"
                        : "Em viagem"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="panel parchment home-panel">
          <div className="panel-header">
            <h2>
              <Users size={22} />
              Amizades
            </h2>

            <Link to="/amizades" className="panel-link">
              Ver amizades
              <ArrowRight size={17} />
            </Link>
          </div>

          
<div className="home-friend-summary">
  <div className="home-friend-number">
    <div className="home-friend-icon">
      <Users size={26} />
    </div>

    <div className="home-friend-info">
      <strong>{amizadesConfirmadas.length}</strong>
      <span>Amigos</span>
    </div>
  </div>

  <div className="home-friend-number">
    <div className="home-friend-icon">
      <Clock size={26} />
    </div>

    <div className="home-friend-info">
      <strong>{pendentes.length}</strong>
      <span>Solicitações recebidas</span>
    </div>
  </div>
</div>


          {pendentes.length > 0 && (
            <Link
              to="/amizades"
              className="btn-outline home-friend-link"
            >
              Responder solicitações
              <ArrowRight size={17} />
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
