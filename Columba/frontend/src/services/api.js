
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("columba_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export function erroApi(error) {
  const data = error.response?.data;
  return (
    data?.mensagem ||
    data?.erro ||
    data?.error ||
    error.message ||
    "Ocorreu um erro inesperado."
  );
}

export const cepService = {
  consultar: (cep) => api.get(`/api/cep/${String(cep).replace(/\D/g, "")}`),
};

export const authService = {
  login: (dados) => api.post("/api/auth/login", dados),
  cadastro: (dados) => api.post("/api/auth/cadastro", dados),
  recuperar: (email) =>
    api.post("/api/auth/recuperar-senha", { email }),
  alterarSenha: (novaSenha) =>
    api.patch("/api/auth/alterar-senha", { novaSenha }),
};

export const usuarioService = {
  perfil: () => api.get("/api/usuarios/perfil"),
  atualizar: (dados) => api.put("/api/usuarios/perfil", dados),
};

export const cartaService = {
  listar: (tipo) =>
    api.get("/api/cartas", {
      params: tipo ? { tipo } : {},
    }),
  enviar: (dados) => api.post("/api/cartas", dados),
};

export const aveService = {
  listar: () => api.get("/api/aves"),
  listarParaDestinatario: (id) => api.get(`/api/aves/destinatario/${id}`),
};


export const amizadeService = {
  listar: () => api.get("/api/amizades"),

  solicitar: (username) =>
    api.post("/api/amizades", { username }),

  aceitar: (id_amizade) =>
    api.patch(`/api/amizades/${id_amizade}/aceitar`),

  recusar: (id_amizade) =>
    api.delete(`/api/amizades/${id_amizade}/recusar`),

  desfazer: (id_amizade) =>
    api.delete(`/api/amizades/${id_amizade}`),

  bloquear: (id_usuario) =>
    api.post(`/api/amizades/${id_usuario}/bloquear`),

  desbloquear: (id_usuario) =>
    api.delete(`/api/amizades/${id_usuario}/bloquear`),
};


export const notificacaoService = {
  listar: () => api.get("/api/notificacoes"),
  marcarLida: (id) =>
    api.patch(`/api/notificacoes/${id}/lida`),
};


export default api;

