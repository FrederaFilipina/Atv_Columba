import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Feather, Bird, Send, Gauge, Shield, Compass } from "lucide-react";
import {
  amizadeService,
  aveService,
  cartaService,
  erroApi,
  urlImagem,
} from "../services/api";

const classificacao = {
  1: "Baixa",
  2: "Média",
  3: "Alta",
  4: "Muito alta",
};

function CartaoAve({ item, selecionada, onSelecionar }) {
  const [imagemComErro, setImagemComErro] = useState(false);
  const imagem = urlImagem(item.imagem);

  useEffect(() => {
    setImagemComErro(false);
  }, [imagem]);

  return (
    <button
      type="button"
      className={`ave-card ${selecionada ? "selecionada" : ""}`}
      onClick={onSelecionar}
      aria-pressed={selecionada}
      aria-label={`Selecionar ${item.nome}`}
    >
      <div className="ave-card-imagem">
        {imagem && !imagemComErro ? (
          <img
            src={imagem}
            alt={item.nome}
            loading="lazy"
            onError={() => setImagemComErro(true)}
          />
        ) : (
          <div className="ave-card-sem-imagem" aria-hidden="true">
            <Bird size={48} />
            <span>Imagem indisponível</span>
          </div>
        )}
        {selecionada && <span className="ave-card-selo">Selecionada</span>}
      </div>

      <div className="ave-card-conteudo">
        <h3>{item.nome}</h3>
        <div className="ave-card-atributo">
          <Gauge size={17} />
          <span>Velocidade média</span>
          <strong>{item.velocidade} km/h</strong>
        </div>
        <div className="ave-card-atributo">
          <Shield size={17} />
          <span>Resistência</span>
          <strong>{classificacao[item.resistencia] || item.resistencia}</strong>
        </div>
        <div className="ave-card-atributo">
          <Compass size={17} />
          <span>Orientação</span>
          <strong>{classificacao[item.orientacao] || item.orientacao}</strong>
        </div>
      </div>
    </button>
  );
}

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
        const lista = Array.isArray(amizadesResposta.data)
          ? amizadesResposta.data
          : [];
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
    setErro("");

    aveService.listarParaDestinatario(destinatario)
      .then(({ data }) => {
        if (ativo) setAves(Array.isArray(data) ? data : []);
      })
      .catch((error) => {
        if (ativo) setErro(erroApi(error));
      })
      .finally(() => {
        if (ativo) setCarregandoAves(false);
      });

    return () => {
      ativo = false;
    };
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
              Você precisa de uma amizade aceita para escolher um destinatário.{" "}
              <Link to="/amizades">Ver amizades</Link>
            </p>
          )}

          <div className="ave-selecao-cabecalho">
            <div>
              <label>Escolha sua ave mensageira</label>
              <p className="form-hint">
                Selecione uma ave para conhecer suas características e iniciar a viagem.
              </p>
            </div>
            {ave && <span className="ave-selecionada-indicador">Ave selecionada</span>}
          </div>

          {!destinatario && (
            <p className="form-hint">
              Selecione o destinatário para consultar as aves compatíveis com o Estado dele.
            </p>
          )}

          {destinatario && carregandoAves && (
            <p className="form-hint">Consultando aves disponíveis...</p>
          )}

          {destinatario && !carregandoAves && aves.length > 0 && (
            <div className="aves-carrossel" aria-label="Aves mensageiras disponíveis">
              <div className="aves-lista">
                {aves.map((item) => (
                  <CartaoAve
                    key={item.id_ave}
                    item={item}
                    selecionada={ave === String(item.id_ave)}
                    onSelecionar={() => setAve(String(item.id_ave))}
                  />
                ))}
              </div>
            </div>
          )}

          {destinatario && aves.length === 0 && !carregandoAves && (
            <p className="form-hint">
              Não há aves cadastradas com ocorrência no Estado do destinatário. Confira o Estado no perfil dele.
            </p>
          )}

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
            <button
              className="btn-medieval"
              disabled={
                carregando ||
                carregandoAves ||
                !ave ||
                amigos.length === 0 ||
                !destinatario
              }
            >
              <Send size={18} />
              {carregando ? "Enviando..." : "Enviar carta"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
