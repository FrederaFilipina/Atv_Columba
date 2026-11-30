
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useNavigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import Dashboard from "./pages/Dashboard";
import EscreverCarta from "./pages/EscreverCarta";
import CaixaEntrada from "./pages/CaixaEntrada";
import Enviadas from "./pages/Enviadas";
import Amizades from "./pages/Amizades";
import Perfil from "./pages/Perfil";

import "./App.css";

function Estrutura({ usuario, sair }) {
  return (
    <div className="app-layout">
      <Sidebar sair={sair} />
      <div className="main-area">
        <Header usuario={usuario} sair={sair} />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function AppRoutes() {
  const [token, setToken] = useState(
    sessionStorage.getItem("columba_token")
  );

  const [usuario, setUsuario] = useState(() => {
    try {
      return JSON.parse(
        sessionStorage.getItem("columba_usuario") || "null"
      );
    } catch {
      return null;
    }
  });

  const navigate = useNavigate();

  function entrar(dados) {
    const usuarioSessao = {
      ...dados.usuario,
      deve_trocar_senha: Boolean(dados.deve_trocar_senha),
    };
    sessionStorage.setItem("columba_token", dados.token);
    sessionStorage.setItem(
      "columba_usuario",
      JSON.stringify(usuarioSessao)
    );

    setToken(dados.token);
    setUsuario(usuarioSessao);

    if (dados.deve_trocar_senha) {
      navigate("/alterar-senha", { replace: true });
    } else {
      navigate("/", { replace: true });
    }
  }

  function sair() {
    sessionStorage.removeItem("columba_token");
    sessionStorage.removeItem("columba_usuario");
    setToken(null);
    setUsuario(null);
    navigate("/login", { replace: true });
  }

  function atualizarUsuario(dados) {
    const atualizado = { ...usuario, ...dados };
    setUsuario(atualizado);
    sessionStorage.setItem(
      "columba_usuario",
      JSON.stringify(atualizado)
    );
  }

  const autenticado = Boolean(token);
  const deveTrocarSenha = Boolean(usuario?.deve_trocar_senha);

  return (
    <Routes>
      <Route
        path="/login"
        element={
          autenticado
            ? <Navigate to="/" replace />
            : <Login entrar={entrar} />
        }
      />

      <Route
        path="/cadastro"
        element={
          autenticado
            ? <Navigate to="/" replace />
            : <Cadastro />
        }
      />

      <Route
        path="/alterar-senha"
        element={
          autenticado
            ? <Perfil modoSenha sair={sair} />
            : <Navigate to="/login" replace />
        }
      />

      <Route
        element={
          autenticado && !deveTrocarSenha
            ? <Estrutura usuario={usuario} sair={sair} />
            : <Navigate to={autenticado ? "/alterar-senha" : "/login"} replace />
        }
      >
        <Route path="/" element={<Dashboard usuario={usuario} />} />
        <Route path="/escrever" element={<EscreverCarta />} />
        <Route path="/entrada" element={<CaixaEntrada />} />
        <Route path="/enviadas" element={<Enviadas />} />
        <Route path="/amizades" element={<Amizades />} />
        <Route
          path="/perfil"
          element={
            <Perfil
              atualizarUsuario={atualizarUsuario}
              sair={sair}
            />
          }
        />
      </Route>

      <Route
        path="*"
        element={<Navigate to={autenticado ? (deveTrocarSenha ? "/alterar-senha" : "/") : "/login"} replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
