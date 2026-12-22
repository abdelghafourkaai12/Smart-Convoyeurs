import {
  LayoutDashboard,
  Truck,
  AlertTriangle,
  Wrench,
  Brain,
  CloudSun,
} from "lucide-react";

import { NavLink } from "react-router-dom";

function Sidebar() {
  const linkClass = ({ isActive }) => `menu-item${isActive ? " active" : ""}`;

  return (
    <aside className="sidebar">
    <div className="logo">
  <img src="/logo.svg" alt="Logo" className="logo-img" />
  <div>
    <h2>Smart <span className="logo-accent">Convoyeurs</span></h2>
    <span className="logo-sub">Maintenance System</span>
  </div>
</div>
      <nav>
        <p className="menu-title">MAIN MENU</p>

        <NavLink to="/" end className={linkClass}>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/convoyeurs" className={linkClass}>
          <Truck size={20} />
          <span>Convoyeurs</span>
        </NavLink>

        <NavLink to="/arrets" className={linkClass}>
          <AlertTriangle size={20} />
          <span>Arrêts & Incidents</span>
        </NavLink>

        <NavLink to="/maintenance" className={linkClass}>
          <Wrench size={20} />
          <span>Maintenance</span>
        </NavLink>

        <NavLink to="/prediction" className={linkClass}>
          <Brain size={20} />
          <span>Prédiction</span>
        </NavLink>

        <NavLink to="/meteo" className={linkClass}>
          <CloudSun size={20} />
          <span>Météo</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <span className="status-dot"></span>
        <span>System Online</span>
      </div>
    </aside>
  );
}

export default Sidebar;