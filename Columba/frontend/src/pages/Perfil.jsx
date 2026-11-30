
import { useEffect, useState } from "react";
import { UserRound, Save, Lock } from "lucide-react";
import {
  usuarioService,
  authService,
  erroApi,
  cepService,
} from "../services/api";

const campos = [
  ["nome", "Nome"],
  ["username", "Nome de usuário"],
  ["email", "E-mail"],
  ["cep", "CEP"],
  ["rua", "Rua"],
  ["numero", "Número"],
  ["bairro", "Bairro"],
  ["cidade", "Cidade"],
  ["estado", "Estado"],
  ["pais", "País"],
];

export default function Perfil({
  atualizarUsuario,
  sair,
  modoSenha = false,
}) {
  const [form, setForm] = useState({});
  const [novaSenha, setNovaSenha] = useState("");
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [consultandoCep, setConsultandoCep] = useState(false);

  useEffect(() => {
    if (modoSenha) {
      setCarregando(false);
      return;
    }

    usuarioService.perfil()
      .then(({ data }) => setForm(data))
      .catch(error => setErro(erroApi(error)))
      .finally(() => setCarregando(false));
  }, [modoSenha]);

  useEffect(() => {
    const cep = String(form.cep || "").replace(/\D/g, "");
    if (cep.length !== 8) return;
    let ativo = true;
    setConsultandoCep(true);
    cepService.consultar(cep)
      .then(({ data }) => { if (ativo) setForm(anterior => ({ ...anterior, ...data, numero: anterior.numero || "" })); })
      .catch(error => { if (ativo) setErro(erroApi(error)); })
      .finally(() => { if (ativo) setConsultandoCep(false); });
    return () => { ativo = false; };
  }, [form.cep]);

  function alterar(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function salvar(e) {
    e.preventDefault();
    setErro("");
    setMensagem("");

    try {
      const dados = Object.fromEntries(
        campos.map(([campo]) => [campo, form[campo] ?? ""])
      );

      await usuarioService.atualizar(dados);
      atualizarUsuario?.(dados);
      setMensagem("Perfil atualizado com sucesso!");
    } catch (error) {
      setErro(erroApi(error));
    }
  }

  async function trocarSenha(e) {
    e.preventDefault();
    setErro("");

    try {
      await authService.alterarSenha(novaSenha);
      alert("Senha alterada. Entre novamente.");
      sair();
    } catch (error) {
      setErro(erroApi(error));
    }
  }

  return (
    <div className={modoSenha ? "auth-page" : "page-container"}>
      <div className={modoSenha ? "auth-box parchment" : ""}>
        <div className="page-title">
          <UserRound size={34} />
          <div>
            <h1>{modoSenha ? "Alterar senha" : "Meu perfil"}</h1>
            <p>Os registros pessoais do viajante.</p>
          </div>
        </div>

        {erro && <div className="alert error">{erro}</div>}
        {mensagem && <div className="alert success">{mensagem}</div>}

        {!modoSenha && (
          <section className="panel parchment">
            <h2>Informações pessoais</h2>

            {carregando ? (
              <p>Carregando perfil...</p>
            ) : (
              <form onSubmit={salvar} className="medieval-form">
                {consultandoCep && <p className="form-hint">Consultando CEP...</p>}
                <div className="form-grid">
                  {campos.map(([campo, titulo]) => (
                    <div key={campo}>
                      <label>{titulo}</label>
                      <input
                        name={campo}
                        type={campo === "email" ? "email" : "text"}
                        value={form[campo] ?? ""}
                        onChange={alterar}
                        readOnly={campo === "estado"}
                        maxLength={campo === "estado" ? 2 : undefined}
                      />
                    </div>
                  ))}
                </div>

                <button className="btn-medieval">
                  <Save size={18} /> Salvar alterações
                </button>
              </form>
            )}
          </section>
        )}

        <section className="panel parchment">
          <h2><Lock size={22} /> Segurança da conta</h2>

          <form onSubmit={trocarSenha} className="medieval-form">
            <label>Nova senha</label>
            <input
              type="password"
              value={novaSenha}
              onChange={e => setNovaSenha(e.target.value)}
              minLength={12}
              required
              placeholder="Digite sua nova senha"
            />

            <p className="form-hint">
              Mínimo de 12 caracteres, com letra maiúscula,
              número e caractere especial.
            </p>

            <button className="btn-medieval">
              Alterar senha
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
