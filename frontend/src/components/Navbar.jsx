import { Bell, Search } from "lucide-react";
import { useLocation } from "react-router-dom";

const PAGE_TITLES = {
  "/": { title: "Dashboard", subtitle: "Surveillance intelligente des convoyeurs" },
  "/convoyeurs": { title: "Convoyeurs", subtitle: "État et performance des équipements" },
  "/arrets": { title: "Arrêts & Incidents", subtitle: "Historique complet des arrêts" },
  "/maintenance": { title: "Maintenance", subtitle: "Vue unifiée des interventions" },
  "/prediction": { title: "Prédiction", subtitle: "Analyse prédictive intelligente" },
  "/meteo": { title: "Météo", subtitle: "Conditions en temps réel — Site de démonstration" },
};

function Navbar() {
  const location = useLocation();
  const isConvDetails = location.pathname.startsWith("/convoyeurs/") && location.pathname !== "/convoyeurs";
  const page = isConvDetails
    ? { title: "Détails Convoyeur", subtitle: location.pathname.split("/").pop() }
    : PAGE_TITLES[location.pathname] || PAGE_TITLES["/"];

  return (
    <header className="navbar">
      <div>
        <h1>{page.title}</h1>
        <p>{page.subtitle}</p>
      </div>

      <div className="navbar-right">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Rechercher..." />
        </div>

        <button className="notification">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="user">
          <div className="avatar">AD</div>
          <div>
            <strong>Admin</strong>
            <small>Maintenance</small>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;