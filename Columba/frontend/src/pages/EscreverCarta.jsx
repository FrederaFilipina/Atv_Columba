import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Feather, Bird, Send } from "lucide-react";
import { amizadeService, aveService, cartaService, erroApi } from "../services/api";

export default function EscreverCarta() {
  const [destinatario, setDestinatario] = useState("");
  const [conteudo, setConteudo] = useState("");
  const [ave, setAve] = useState("");
  const [aves, setAves] = useState([]);
  const [carregandoAves, setCarregandoAves] = useState(false);
  const [amigos, setAmigos] = useState([]);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    amizadeService.listar()
      .then((amizadesResposta) => {
        const lista = Array.isArray(amizadesResposta.data) ? amizadesResposta.data : [];
        setAmigos(lista.filter((item) => item.status === "ACEITA"));
      })
      .catch((error) => setErro(erroApi(error)));
  }, []);

  useEffect(() => {
    setAve("");
    setAves([]);
    if (!destinatario) return;
    let ativo = true;
    setCarregandoAves(true);
    aveService.listarParaDestinatario(destinatario)
      .then(({ data }) => { if (ativo) setAves(Array.isArray(data) ? data : []); })
      .catch(error => { if (ativo) setErro(erroApi(error)); })
      .finally(() => { if (ativo) setCarregandoAves(false); });
    return () => { ativo = false; };
  }, [destinatario]);

  useEffect(() => {
    if (location.state?.destinatarioId) {
      setDestinatario(String(location.state.destinatarioId));
    }
  }, [location.state]);

  async function enviar(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      await cartaService.enviar({
        destinatario: Number(destinatario),
        id_ave: Number(ave),
        conteudo,
      });

      navigate("/enviadas", {
        state: { mensagem: "Sua carta iniciou a viagem!" },
      });
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-title">
        <Feather size={34} />
        <div>
          <h1>Escrever uma carta</h1>
          <p>Prepare uma mensagem para atravessar o reino.</p>
        </div>
      </div>

      <section className="panel parchment letter-editor">
        <div className="letter-heading">
          <span>✦ NOVA CORRESPONDÊNCIA ✦</span>
          <h2>Uma mensagem especial</h2>
        </div>

        {erro && <div className="alert error" role="alert">{erro}</div>}

        <form onSubmit={enviar} className="medieval-form">
          <label htmlFor="destinatario">Destinatário</label>
          <select
            id="destinatario"
            value={destinatario}
            onChange={(e) => setDestinatario(e.target.value)}
            required
          >
            <option value="">Selecione um amigo</option>
            {amigos.map((amigo) => (
              <option key={amigo.id_amizade} value={amigo.id_amigo}>
                {amigo.nome} (@{amigo.username})
              </option>
            ))}
          </select>
          {amigos.length === 0 && (
            <p className="form-hint">
              Você precisa de uma amizade aceita para escolher um destinatário. <Link to="/amizades">Ver amizades</Link>
            </p>
          )}

          <label htmlFor="ave">Escolha sua ave mensageira</label>
          <select id="ave" value={ave} onChange={(e) => setAve(e.target.value)} required>
            <option value="">{carregandoAves ? "Consultando aves..." : "Selecione uma ave"}</option>
            {aves.map((item) => (
              <option key={item.id_ave} value={item.id_ave}>
                {item.nome} — {item.velocidade} km/h
              </option>
            ))}
          </select>
          {destinatario && aves.length === 0 && !carregandoAves && <p className="form-hint">Não há aves cadastradas com ocorrência no Estado do destinatário. Confira o Estado no perfil dele.</p>}
          {!destinatario && <p className="form-hint">Selecione o destinatário para consultar as aves compatíveis com o Estado dele.</p>}

          <label htmlFor="conteudo">Conteúdo da carta</label>
          <textarea
            id="conteudo"
            rows="12"
            placeholder="Escreva sua mensagem..."
            value={conteudo}
            onChange={(e) => setConteudo(e.target.value)}
            maxLength={10000}
            required
          />
          <small className="form-hint">{conteudo.length}/10.000 caracteres</small>

          <div className="letter-footer">
            <span><Bird size={18} /> Entrega calculada pela distância e pela ave escolhida</span>
            <button className="btn-medieval" disabled={carregando || carregandoAves || aves.length === 0 || amigos.length === 0 || !destinatario}>
              <Send size={18} />
              {carregando ? "Enviando..." : "Enviar carta"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
