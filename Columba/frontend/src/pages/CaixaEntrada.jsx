
import { useCallback, useEffect, useState } from "react";
import { Inbox, RefreshCw } from "lucide-react";
import CartaCard from "../components/CartaCard";
import { cartaService, erroApi } from "../services/api";

export default function CaixaEntrada() {
  const [cartas, setCartas] = useState([]);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async (mostrarCarregando = false) => {
    if (mostrarCarregando) setCarregando(true);
    setErro("");

    try {
      const { data } = await cartaService.listar("recebidas");
      setCartas(Array.isArray(data) ? data : []);
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar(true);
    const intervalo = setInterval(() => carregar(), 15000);
    return () => clearInterval(intervalo);
  }, [carregar]);

  return (
    <div className="page-container">
      <div className="page-title">
        <Inbox size={34} />
        <div>
          <h1>Caixa de entrada</h1>
          <p>Correspondências destinadas a você.</p>
        </div>
      </div>

      <section className="panel parchment">
        <div className="panel-header">
          <h2>Cartas recebidas</h2>
          <button className="btn-outline" onClick={() => carregar(true)}>
            <RefreshCw size={17} /> Atualizar
          </button>
        </div>

        {erro && <div className="alert error">{erro}</div>}

        {carregando ? (
          <p>Consultando as cartas...</p>
        ) : cartas.length === 0 ? (
          <div className="empty-state">
            <Inbox size={42} />
            <p>Sua caixa de entrada está vazia.</p>
          </div>
        ) : (
          cartas.map(carta => (
            <CartaCard
              key={carta.id_carta}
              carta={carta}
              tipo="recebidas"
            />
          ))
        )}
      </section>
    </div>
  );
}
