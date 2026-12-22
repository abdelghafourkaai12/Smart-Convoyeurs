import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Truck, AlertTriangle, CheckCircle, Clock, Search } from "lucide-react";
import { getConvoyeurs } from "../services/api";

export default function Convoyeurs() {
  const [convoyeurs, setConvoyeurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getConvoyeurs();
      setConvoyeurs(data);
      setError(null);
    } catch (err) {
      setError("Impossible de charger les convoyeurs");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatut = (c) => {
    const tauxCorrectif = c.totalArrets > 0 ? (c.totalCorrective / c.totalArrets) * 100 : 0;
    if (c.arretsHistorique30j >= 15 || tauxCorrectif >= 30) {
      return { label: "Critique", color: "#ef4444", icon: AlertTriangle };
    }
    if (c.arretsHistorique30j >= 8 || tauxCorrectif >= 20) {
      return { label: "Surveillance", color: "#f59e0b", icon: Clock };
    }
    return { label: "Stable", color: "#22c55e", icon: CheckCircle };
  };

  if (loading) return <div className="conv-loading">Chargement des convoyeurs...</div>;
  if (error) return <div className="conv-error">{error}</div>;

  const filtered = convoyeurs.filter(
    (c) =>
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      c.nom.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="conv-page">
      <div className="conv-header">
        <Truck size={28} />
        <div>
          <h1>Convoyeurs</h1>
          <p>{convoyeurs.length} convoyeurs actifs — Vue d'ensemble</p>
        </div>
      </div>

      <div className="conv-search-bar">
        <Search size={18} />
        <input
          type="text"
          placeholder="Rechercher un convoyeur..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="conv-grid">
        {filtered.map((c) => {
          const statut = getStatut(c);
          const StatutIcon = statut.icon;
          const tauxCorrectif = c.totalArrets > 0 ? ((c.totalCorrective / c.totalArrets) * 100).toFixed(0) : 0;

          return (
            <div
              key={c.id}
              className="conv-card"
              style={{ borderTopColor: statut.color }}
              onClick={() => navigate(`/convoyeurs/${c.id}`)}
            >
              <div className="conv-card-top">
                <h3>{c.id}</h3>
                <span className="conv-statut-badge" style={{ background: statut.color + "22", color: statut.color }}>
                  <StatutIcon size={14} /> {statut.label}
                </span>
              </div>
              <p className="conv-nom">{c.nom}</p>

              <div className="conv-stats">
                <div className="conv-stat">
                  <span>{c.totalArrets.toLocaleString()}</span>
                  <p>Arrêts totaux</p>
                </div>
                <div className="conv-stat">
                  <span className="text-corrective">{c.totalCorrective}</span>
                  <p>Correctifs</p>
                </div>
                <div className="conv-stat">
                  <span className="text-preventif">{c.totalPreventif}</span>
                  <p>Préventifs</p>
                </div>
              </div>

              <div className="conv-bar-row">
                <span>Taux correctif</span>
                <div className="conv-bar">
                  <div
                    className="conv-bar-fill"
                    style={{
                      width: `${tauxCorrectif}%`,
                      background: tauxCorrectif >= 30 ? "#ef4444" : tauxCorrectif >= 20 ? "#f59e0b" : "#22c55e",
                    }}
                  />
                </div>
                <span>{tauxCorrectif}%</span>
              </div>

              <div className="conv-footer">
                <span>Dernier arrêt : {c.dernierArret}</span>
                <span>{c.arretsHistorique30j} arrêt(s) / 30j</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}