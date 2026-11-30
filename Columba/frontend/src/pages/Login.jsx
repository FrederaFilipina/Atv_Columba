
import { useState } from "react";
import { Link } from "react-router-dom";
import { Bird, Lock, Mail, Feather } from "lucide-react";
import { authService, erroApi } from "../services/api";

export default function Login({ entrar }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      const { data } = await authService.login({ email, senha });
      entrar(data);
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setCarregando(false);
    }
  }

  async function recuperar() {
    if (!email) {
      setErro("Informe seu e-mail para recuperar a senha.");
      return;
    }

    setErro("");
    setMensagem("");

    try {
      const { data } = await authService.recuperar(email);
      setMensagem(
        data.mensagem +
        (data.senha_temporaria
          ? ` Senha temporária (ambiente de desenvolvimento): ${data.senha_temporaria}`
          : "")
      );
    } catch (error) {
      setErro(erroApi(error));
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-box parchment">
        <div className="auth-logo">
          <Bird size={55} />
          <h1>Columba</h1>
          <p>Correspondência Virtual</p>
        </div>

        <div className="ornamento">❧ ─── ✦ ─── ❧</div>

        <h2>Bem-vindo, viajante</h2>
        <p className="auth-description">
          Entre em nosso reino e descubra as cartas
          que aguardam sua chegada.
        </p>

        {erro && <div className="alert error">{erro}</div>}
        {mensagem && <div className="alert success">{mensagem}</div>}

        <form onSubmit={enviar} className="medieval-form">
          <label>E-mail</label>
          <div className="input-icon">
            <Mail size={19} />
            <input
              type="email"
              placeholder="Seu e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Senha</label>
          <div className="input-icon">
            <Lock size={19} />
            <input
              type="password"
              placeholder="Sua senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </div>

          <button className="btn-medieval" disabled={carregando}>
            <Feather size={18} />
            {carregando ? "Entrando..." : "Entrar no reino"}
          </button>
        </form>

        <button
          type="button"
          className="text-button"
          onClick={recuperar}
        >
          Esqueceu sua senha?
        </button>

        <p className="auth-footer">
          Ainda não possui uma conta?{" "}
          <Link to="/cadastro">Cadastre-se</Link>
        </p>
      </div>
    </div>
  );
}
