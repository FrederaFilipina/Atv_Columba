
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bird, ScrollText } from "lucide-react";
import { authService, cepService, erroApi } from "../services/api";

const inicial = {
  nome: "",
  username: "",
  email: "",
  senha: "",
  cep: "",
  rua: "",
  numero: "",
  bairro: "",
  cidade: "",
  estado: "",
  pais: "Brasil",
};

function formatarCep(valor) {
  const numeros = valor.replace(/\D/g, "").slice(0, 8);

  if (numeros.length > 5) {
    return `${numeros.slice(0, 5)}-${numeros.slice(5)}`;
  }

  return numeros;
}

export default function Cadastro() {
  const [form, setForm] = useState(inicial);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [consultandoCep, setConsultandoCep] = useState(false);
  const [foto, setFoto] = useState(null);
  const [fotoPreview, setFotoPreview] = useState("");
  const navigate = useNavigate();

  function alterar(e) {
    const { name, value } = e.target;

    let novoValor = value;

    if (name === "email") {
      novoValor = value.toLowerCase();
    }

    if (name === "cep") {
      novoValor = formatarCep(value);
    }

    setForm(anterior => ({
      ...anterior,
      [name]: novoValor,
    }));
  }

  useEffect(() => {
    const cep = form.cep.replace(/\D/g, "");
    if (cep.length !== 8) return;
    let ativo = true;
    setConsultandoCep(true);
    cepService.consultar(cep)
      .then(({ data }) => {
        if (!ativo) return;
        setForm(anterior => ({ ...anterior, ...data, cep: formatarCep(data.cep || cep) }));
      })
      .catch(error => { if (ativo) setErro(erroApi(error)); })
      .finally(() => { if (ativo) setConsultandoCep(false); });
    return () => { ativo = false; };
  }, [form.cep]);

  async function cadastrar(e) {
    e.preventDefault();
    setErro("");

    const cepNumerico = form.cep.replace(/\D/g, "");

    if (cepNumerico.length !== 8) {
      setErro("O CEP deve conter exatamente 8 números.");
      return;
    }

    setCarregando(true);

    try {
      const dados = new FormData();
      Object.entries({
        ...form,
        email: form.email.trim().toLowerCase(),
        cep: cepNumerico,
      }).forEach(([chave, valor]) => dados.append(chave, valor));
      if (foto) dados.append("foto_perfil", foto);
      await authService.cadastro(dados);

      navigate("/login");
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-box auth-wide parchment">
        <div className="auth-logo">
          <Bird size={48} />
          <h1>Columba</h1>
        </div>

        <h2>Registro de novo viajante</h2>

        <p className="auth-description">
          Inscreva seu nome nos registros do reino.
        </p>

        {erro && (
          <div className="alert error" role="alert">
            {erro}
          </div>
        )}

        <form onSubmit={cadastrar} className="medieval-form">
          <div className="profile-photo-field">
            <div className="profile-photo-preview">
              {fotoPreview ? <img src={fotoPreview} alt="Prévia da foto de perfil" /> : <Bird size={34} />}
            </div>
            <div>
              <label htmlFor="foto_perfil">Foto de perfil (opcional)</label>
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
            <div>
              <label htmlFor="nome">Nome completo</label>
              <input
                id="nome"
                name="nome"
                value={form.nome}
                onChange={alterar}
                required
              />
            </div>

            <div>
              <label htmlFor="username">Nome de usuário</label>
              <input
                id="username"
                name="username"
                value={form.username}
                onChange={alterar}
                required
              />
            </div>

            <div>
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                name="email"
                value={form.email}
                onChange={alterar}
                autoCapitalize="none"
                autoComplete="email"
                spellCheck={false}
                required
              />
              <small className="form-hint">
                Somente letras minúsculas.
              </small>
            </div>

            <div>
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                type="password"
                name="senha"
                value={form.senha}
                onChange={alterar}
                minLength={12}
                required
              />
            </div>
          </div>

          <p className="form-hint">
            A senha deve ter pelo menos 12 caracteres,
            uma letra maiúscula, um número e um símbolo.
          </p>

          <h3 className="section-subtitle">
            Seu endereço no reino
          </h3>

          <div className="form-grid">
            <div>
              <label htmlFor="cep">CEP</label>
              <input
                id="cep"
                name="cep"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                placeholder="00000-000"
                maxLength={9}
                pattern="[0-9]{5}-[0-9]{3}"
                title="Informe os 8 números do CEP"
                value={form.cep}
                onChange={alterar}
                required
              />
              <small className="form-hint">
                {consultandoCep ? "Consultando CEP..." : "Ao informar os 8 números, o endereço será preenchido automaticamente."}
              </small>
            </div>

            {[
              ["rua", "Rua"],
              ["numero", "Número"],
              ["bairro", "Bairro"],
              ["cidade", "Cidade"],
              ["estado", "Estado"],
              ["pais", "País"],
            ].map(([campo, titulo]) => (
              <div key={campo}>
                <label htmlFor={campo}>{titulo}</label>
                <input
                  id={campo}
                  name={campo}
                  value={form[campo]}
                  onChange={alterar}
                  readOnly={campo === "estado"}
                  maxLength={campo === "estado" ? 2 : undefined}
                  required={["rua", "cidade", "estado"].includes(campo)}
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="btn-medieval"
            disabled={carregando}
          >
            <ScrollText size={19} />
            {carregando
              ? "Registrando..."
              : "Criar minha conta"}
          </button>
        </form>

        <p className="auth-footer">
          Já possui uma conta?{" "}
          <Link to="/login">Entrar</Link>
        </p>
      </div>
    </div>
  );
}
