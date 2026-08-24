import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/", label: "Panel", icon: "dashboard", end: true },
  { to: "/dependientes", label: "Dependientes", icon: "family_restroom" },
  { to: "/medicacion", label: "Medicación", icon: "medication" },
  { to: "/tareas", label: "Tareas", icon: "checklist" },
  { to: "/citas", label: "Citas", icon: "event" },
];

/** Iniciales para el avatar del usuario (no hay fotos en el modelo de datos). */
const initials = (name = "") =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";

/** Estructura común: barra lateral de navegación + contenido (Outlet). */
export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-wrap">
          <div className="brand-mark">
            <span className="material-symbols-outlined">cottage</span>
          </div>
          <div>
            <div className="brand">Nidara</div>
            <div className="brand-sub">Coordinación familiar</div>
          </div>
        </div>

        <nav>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>
              <span className="material-symbols-outlined">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="user-box">
          <div className="user-row">
            <div className="user-avatar">{initials(user?.nombre)}</div>
            <div>
              <div className="user-name">{user?.nombre}</div>
              <div className="user-role">{user?.rol}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>
            <span className="material-symbols-outlined">logout</span>
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
