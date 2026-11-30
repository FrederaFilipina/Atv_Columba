
import { useCallback, useEffect, useRef, useState } from "react";
import { Send, RefreshCw } from "lucide-react";
import { useLocation } from "react-router-dom";

import CartaCard from "../components/CartaCard";
import { cartaService, erroApi } from "../services/api";

export default function Enviadas() {
  const [cartas, setCartas] = useState([]);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  const location = useLocation();
  const ultimaConsulta = useRef(0);

  const carregar = useCallback(async (mostrarLoading = false) => {
    if (mostrarLoading) setCarregando(true);

    try {
      const { data } = await cartaService.listar("enviadas");

      setCartas(Array.isArray(data) ? data : []);
      setErro("");
      ultimaConsulta.current = Date.now();
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setCarregando(false);
    }
  }, []);

  const verificarEntrega = useCallback(() => {
    if (Date.now() - ultimaConsulta.current >= 15000) {
      carregar();
    }
  }, [carregar]);

  useEffect(() => {
    carregar(true);

    const intervalo = setInterval(() => {
      carregar();
    }, 30000);

    return () => clearInterval(intervalo);
  }, [carregar]);

  return (
    <div className="page-container">
      <div className="page-title">
        <Send size={34} />
        <div>
          <h1>Cartas enviadas</h1>
          <p>
            Acompanhe a jornada das suas aves mensageiras.
          </p>
        </div>
      </div>

      {location.state?.mensagem && (
        <div className="alert success">
          {location.state.mensagem}
        </div>
      )}

      <section className="panel parchment">
        <div className="panel-header">
          <h2>Correspondências em viagem</h2>

          <button
            type="button"
            className="btn-outline"
            onClick={() => carregar(true)}
          >
            <RefreshCw size={17} />
            Atualizar
          </button>
        </div>

        {erro && (
          <div className="alert error">
            {erro}
          </div>
        )}

        {carregando ? (
          <p>Consultando as cartas...</p>
        ) : cartas.length === 0 ? (
          <div className="empty-state">
            <Send size={42} />
            <p>Você ainda não enviou cartas.</p>
          </div>
        ) : (
          cartas.map((carta) => (
            <CartaCard
              key={carta.id_carta}
              carta={carta}
              tipo="enviadas"
              aoVencer={verificarEntrega}
            />
          ))
        )}
      </section>
    </div>
  );
}
