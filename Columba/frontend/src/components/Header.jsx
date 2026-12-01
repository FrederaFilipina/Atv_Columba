
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Bird,
  LogOut,
  UserRound,
} from "lucide-react";

import { notificacaoService, erroApi, urlImagem } from "../services/api";

export default function Header({ usuario, sair }) {
  const navigate = useNavigate();

  const [notificacoes, setNotificacoes] = useState([]);
  const [abrindo, setAbrindo] = useState(false);
  const [erro, setErro] = useState("");

  const carregarNotificacoes = useCallback(async () => {
    try {
      const { data } = await notificacaoService.listar();

      const lista = Array.isArray(data)
        ? data
        : Array.isArray(data?.notificacoes)
          ? data.notificacoes
          : [];

      setNotificacoes(lista);
    } catch (error) {
      console.error("Erro ao carregar notificações:", error);
    }
  }, []);

  useEffect(() => {
    carregarNotificacoes();

    // Verifica se chegaram novas notificações a cada 30 segundos
    const intervalo = setInterval(
      carregarNotificacoes,
      30000
    );

    return () => clearInterval(intervalo);
  }, [carregarNotificacoes]);

  function naoFoiLida(notificacao) {
    return (
      notificacao.lida === false ||
      notificacao.lida === 0 ||
      notificacao.lida === "0"
    );
  }

  const notificacoesNaoLidas =
    notificacoes.filter(naoFoiLida);

  const quantidadeNaoLidas =
    notificacoesNaoLidas.length;

  async function abrirCaixaEntrada() {
    if (abrindo) return;

    setAbrindo(true);
    setErro("");

    try {
      // Marca como lidas as notificações pendentes
      if (notificacoesNaoLidas.length > 0) {
        await Promise.all(
          notificacoesNaoLidas.map((notificacao) =>
            notificacaoService.marcarLida(
              notificacao.id_notificacao
            )
          )
        );

        // Atualiza o contador imediatamente
        setNotificacoes((anteriores) =>
          anteriores.map((notificacao) =>
            naoFoiLida(notificacao)
              ? { ...notificacao, lida: true }
              : notificacao
          )
        );
      }

      // Abre a caixa de entrada
      navigate("/entrada");
    } catch (error) {
      setErro(erroApi(error));
      await carregarNotificacoes();
    } finally {
      setAbrindo(false);
    }
  }

  function fazerLogout() {
    if (typeof sair === "function") {
      sair();
      navigate("/login", { replace: true });
      return;
    }

    sessionStorage.removeItem("columba_token");
    sessionStorage.removeItem("columba_usuario");

    window.location.replace("/login");
  }

  return (
    <header className="columba-header">
      <div className="columba-header-inner">

        {/* MARCA */}
        <div className="columba-header-brand">
          <div className="columba-brand-icon">
            <Bird size={25} strokeWidth={1.7} />
          </div>

          <div className="columba-brand-text">
            <strong>COLUMBA</strong>
            <small>Mensagens que cruzam reinos</small>
          </div>
        </div>

        {/* LADO DIREITO */}
        <div className="columba-header-actions">

          {/* NOTIFICAÇÕES */}
          <button
            type="button"
            className="columba-header-bell"
            title="Abrir caixa de entrada"
            aria-label={`Abrir caixa de entrada. ${quantidadeNaoLidas} notificações não lidas`}
            onClick={abrirCaixaEntrada}
            disabled={abrindo}
          >
            <Bell size={19} />

            {quantidadeNaoLidas > 0 && (
              <span className="columba-bell-count">
                {quantidadeNaoLidas > 99
                  ? "99+"
                  : quantidadeNaoLidas}
              </span>
            )}
          </button>

          <span className="columba-header-divider" />

          {/* USUÁRIO */}
          <div className="columba-header-user">
            <div className="columba-user-text">
              <strong>
                {usuario?.nome || "Viajante"}
              </strong>
              <small>Viajante do reino</small>
            </div>

            <div className="columba-user-avatar">
              {usuario?.foto_perfil
                ? <img src={urlImagem(usuario.foto_perfil)} alt="Foto de perfil" />
                : <UserRound size={19} />}
            </div>
          </div>

          {/* SAIR */}
          <button
            type="button"
            className="columba-header-logout"
            onClick={fazerLogout}
            title="Sair da conta"
          >
            <LogOut size={17} />
            <span>Sair</span>
          </button>
        </div>
      </div>

      {erro && (
        <div
          role="alert"
          className="columba-header-erro"
        >
          {erro}
        </div>
      )}
    </header>
  );
}
