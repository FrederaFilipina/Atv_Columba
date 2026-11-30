
import { NavLink } from "react-router-dom";
import {
  Bird,
  House,
  Feather,
  Mail,
  Send,
  Users,
  UserRound,
  LogOut,
} from "lucide-react";

const itens = [
  { caminho: "/", nome: "Início", Icone: House },
  { caminho: "/escrever", nome: "Escrever carta", Icone: Feather },
  { caminho: "/entrada", nome: "Caixa de entrada", Icone: Mail },
  { caminho: "/enviadas", nome: "Enviadas", Icone: Send },
  { caminho: "/amizades", nome: "Amizades", Icone: Users },
  { caminho: "/perfil", nome: "Meu perfil", Icone: UserRound },
];

export default function Sidebar({ sair }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-emblem">
          <Bird size={43} strokeWidth={1.5} />
        </div>
        <h1>Columba</h1>
        <p>Correspondência Virtual</p>
        <div className="ornamento">❧ ─── ✦ ─── ❧</div>
      </div>

      <nav className="sidebar-nav">
        {itens.map(({ caminho, nome, Icone }) => (
          <NavLink
            key={caminho}
            to={caminho}
            end={caminho === "/"}
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`
            }
          >
            <Icone size={21} />
            <span>{nome}</span>
          </NavLink>
        ))}
      </nav>

      
    </aside>
  );
}
