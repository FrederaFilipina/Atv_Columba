import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as usuarios from "../repositories/usuarioRepository.js";
import * as authRepo from "../repositories/authRepository.js";
import { obterCoordenadas } from "./geolocalizacaoService.js";

function erro(mensagem, status = 400) {
  return Object.assign(new Error(mensagem), { status });
}

export function validarSenha(senha) {
  if (typeof senha !== "string" || senha.trim() !== senha || senha.length < 12 ||
      !/[A-Z]/.test(senha) || !/[0-9]/.test(senha) || !/[^A-Za-z0-9]/.test(senha)) {
    throw erro("A senha deve ter pelo menos 12 caracteres, uma letra maiúscula, um número e um caractere especial, sem espaços nas extremidades.");
  }
}

function gerarToken(usuario) {
  return jwt.sign({
    id: usuario.id_usuario,
    tipo: usuario.tipo || "USER",
    deveTrocarSenha: Boolean(usuario.deve_trocar_senha)
  }, process.env.JWT_SECRET, { expiresIn: "2h", algorithm: "HS256" });
}

export async function cadastrar(dados) {

if (typeof dados.email === "string") {
  dados.email = dados.email.trim().toLowerCase();
}

if (dados.cep !== undefined && dados.cep !== null) {
  dados.cep = String(dados.cep).replace(/\D/g, "");

  if (!/^\d{8}$/.test(dados.cep)) {
    throw erro("O CEP deve conter exatamente 8 números.");
  }
}

  if (!dados.nome || !dados.username || !dados.email || !dados.senha) {
    throw erro("Nome, username, e-mail e senha são obrigatórios.");
  }
  if (!/^\S+@\S+\.\S+$/.test(dados.email)) throw erro("E-mail inválido.");
  validarSenha(dados.senha);
  if (await usuarios.emailOuUsernameExiste(dados.email, dados.username)) {
    throw erro("E-mail ou nome de usuário já cadastrado.", 409);
  }
  const coordenadas = dados.rua && dados.cidade && dados.estado ? await obterCoordenadas(dados) : {};
  const senha = await bcrypt.hash(dados.senha, 12);
  return usuarios.criar({ ...dados, senha, ...coordenadas });
}

export async function login(email, senha) {
  if (!email || !senha) throw erro("E-mail e senha são obrigatórios.");
  const existente = await usuarios.buscarPorEmail(email);
  const controle = await authRepo.buscarControleLogin(email);
  if (controle?.bloqueado_ate && new Date(controle.bloqueado_ate) > new Date()) {
    throw erro("Conta temporariamente bloqueada por excesso de tentativas. Tente novamente em 10 minutos.", 429);
  }
  if (!existente || !(await bcrypt.compare(senha, existente.senha))) {
    await authRepo.registrarFalha(email);
    throw erro("E-mail ou senha incorretos.", 401);
  }
  await authRepo.limparFalhas(email);
  const token = gerarToken(existente);
  return {
    token,
    deve_trocar_senha: Boolean(existente.deve_trocar_senha),
    mensagem: existente.deve_trocar_senha ? "Altere sua senha para continuar." : undefined,
    usuario: {
      id: existente.id_usuario,
      nome: existente.nome,
      username: existente.username,
      email: existente.email,
      foto_perfil: existente.foto_perfil,
      tipo: existente.tipo || "USER"
    }
  };
}

// Recuperação automática com senha padrão disponível somente em desenvolvimento.
// Em produção, a recuperação deve ser integrada a um canal de verificação de identidade.
export async function recuperarSenha(email) {
  if (process.env.NODE_ENV === "production") {
    throw erro("Recuperação de senha indisponível: configure um mecanismo seguro de verificação de identidade.", 503);
  }
  const senhaPadrao = process.env.SENHA_PADRAO_RECUPERACAO;
  if (!senhaPadrao) throw erro("Configure SENHA_PADRAO_RECUPERACAO no arquivo .env.", 500);
  validarSenha(senhaPadrao);

  const usuario = await usuarios.buscarPorEmail(email);
  // Resposta genérica para não revelar se um e-mail está cadastrado.
  if (!usuario) return { mensagem: "Se o e-mail estiver cadastrado, a senha temporária foi configurada.", senha_temporaria: senhaPadrao };

  const hash = await bcrypt.hash(senhaPadrao, 12);
  await authRepo.definirSenhaTemporaria(usuario.id_usuario, hash);
  await authRepo.limparFalhas(email);
  return {
    mensagem: "Se o e-mail estiver cadastrado, a senha temporária foi configurada. Entre com ela e altere sua senha para continuar.",
    senha_temporaria: senhaPadrao
  };
}

export async function alterarSenha(usuarioId, novaSenha) {
  validarSenha(novaSenha);
  const hash = await bcrypt.hash(novaSenha, 12);
  const atualizado = await authRepo.alterarSenha(usuarioId, hash);
  if (!atualizado) throw erro("Usuário não encontrado.", 404);
  return { mensagem: "Senha alterada com sucesso. Faça login novamente." };
}
