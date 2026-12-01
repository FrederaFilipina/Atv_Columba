import { useEffect, useState } from "react";
import { UserRound, Save, Lock, Trash2, Camera } from "lucide-react";
import {
  usuarioService,
  authService,
  erroApi,
  cepService,
  urlImagem,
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
  const [foto, setFoto] = useState(null);
  const [fotoPreview, setFotoPreview] = useState("");
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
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
    setForm(anterior => ({ ...anterior, [e.target.name]: e.target.value }));
  }

  async function salvar(e) {
    e.preventDefault();
    setErro("");
    setMensagem("");
    setSalvando(true);

    try {
      const dados = new FormData();
      campos.forEach(([campo]) => dados.append(campo, form[campo] ?? ""));
      if (foto) dados.append("foto_perfil", foto);

      const { data } = await usuarioService.atualizar(dados);
      setForm(data);
      setFoto(null);
      setFotoPreview("");
      atualizarUsuario?.(data);
      setMensagem("Perfil atualizado com sucesso!");
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setSalvando(false);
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

  async function excluirConta() {
    const confirmado = window.confirm(
      "Tem certeza de que deseja excluir sua conta? Essa ação é permanente e removerá seus dados, cartas, amizades e notificações."
    );
    if (!confirmado) return;

    setErro("");
    try {
      await usuarioService.excluir();
      sair();
    } catch (error) {
      setErro(erroApi(error));
    }
  }

  const fotoAtual = fotoPreview || urlImagem(form.foto_perfil);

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

        {erro && <div className="alert error" role="alert">{erro}</div>}
        {mensagem && <div className="alert success">{mensagem}</div>}

        {!modoSenha && (
          <section className="panel parchment">
            <h2>Informações pessoais</h2>

            {carregando ? (
              <p>Carregando perfil...</p>
            ) : (
              <form onSubmit={salvar} className="medieval-form">
                {consultandoCep && <p className="form-hint">Consultando CEP...</p>}

                <div className="profile-photo-field">
                  <div className="profile-photo-preview">
                    {fotoAtual
                      ? <img src={fotoAtual} alt="Foto de perfil" />
                      : <UserRound size={34} />}
                  </div>
                  <div>
                    <label htmlFor="foto_perfil"><Camera size={17} /> Foto de perfil</label>
                    <input
                      id="foto_perfil"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) => {
                        const arquivo = e.target.files?.[0] || null;
                        setFoto(arquivo);
                        setFotoPreview(arquivo ? URL.createObjectURL(arquivo) : "");
                      }}
                    />
                    <small className="form-hint">JPG, PNG, WEBP ou GIF. Tamanho máximo: 5 MB.</small>
                  </div>
                </div>

                <div className="form-grid">
                  {campos.map(([campo, titulo]) => (
                    <div key={campo}>
                      <label htmlFor={campo}>{titulo}</label>
                      <input
                        id={campo}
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

                <button className="btn-medieval" disabled={salvando}>
                  <Save size={18} /> {salvando ? "Salvando..." : "Salvar alterações"}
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

            <button className="btn-medieval">Alterar senha</button>
          </form>
        </section>

        {!modoSenha && (
          <section className="panel account-danger">
            <h2><Trash2 size={22} /> Excluir conta</h2>
            <p>Essa ação é permanente. Seus dados pessoais, cartas, amizades e notificações vinculadas serão removidos.</p>
            <button type="button" className="btn-delete-account" onClick={excluirConta}>
              <Trash2 size={18} /> Excluir minha conta
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
