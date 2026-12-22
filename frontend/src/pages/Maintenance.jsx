import { useEffect, useState } from "react";
import { Wrench, Calendar, AlertTriangle, Shield, Brain } from "lucide-react";
import { getArrets, getConvoyeurs } from "../services/api";
import { getWeatherData, computeWeatherRisk } from "../services/weatherApi";
import { computeAllPredictions } from "../services/predictionEngine";

export default function Maintenance() {
  const [arrets, setArrets] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("toutes");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [arretsData, convoyeurs] = await Promise.all([getArrets(), getConvoyeurs()]);
      setArrets(arretsData);

      let risk = { score: 0, niveau: "Inconnu" };
      try {
        const weatherData = await getWeatherData();
        risk = computeWeatherRisk(weatherData.current);
      } catch (e) {}

      setPredictions(computeAllPredictions(convoyeurs, risk));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="maint-loading">Chargement...</div>;

  // KPIs par type
  const corrective = arrets.filter((a) => a.typeMaintenance === "Corrective");
  const preventif = arrets.filter((a) => a.typeMaintenance === "Preventif");
  const predictifRecommande = predictions.filter((p) => p.prediction.score >= 45);

  // Historique récent (30 derniers, mélange corrective+préventif)
  const historique = [...arrets]
    .filter((a) => a.typeMaintenance === "Corrective" || a.typeMaintenance === "Preventif")
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 30);

  const filteredHistorique =
    tab === "toutes" ? historique : historique.filter((a) => a.typeMaintenance.toLowerCase() === tab);

  const typeColor = { Corrective: "#ef4444", Preventif: "#22c55e" };
  const typeLabel = { Corrective: "Corrective", Preventif: "Préventif" };

  return (
    <div className="maint-page">
      <div className="maint-header">
        <Wrench size={28} />
        <div>
          <h1>Maintenance</h1>
          <p>Vue unifiée — Corrective, Préventive et Prédictive</p>
        </div>
      </div>

      {/* 3 KPI cards par type */}
      <div className="maint-kpis">
        <div className="maint-kpi-card corrective">
          <AlertTriangle size={26} />
          <span>{corrective.length.toLocaleString()}</span>
          <p>Interventions Correctives</p>
          <small>Réactives — après panne</small>
        </div>
        <div className="maint-kpi-card preventif">
          <Shield size={26} />
          <span>{preventif.length.toLocaleString()}</span>
          <p>Interventions Préventives</p>
          <small>Planifiées — calendrier fixe</small>
        </div>
        <div className="maint-kpi-card predictif">
          <Brain size={26} />
          <span>{predictifRecommande.length}</span>
          <p>Interventions Prédictives recommandées</p>
          <small>Anticipées — basées sur data + météo</small>
        </div>
      </div>

      {/* Planning prédictif prioritaire */}
      <div className="maint-section">
        <h3><Brain size={18} /> Planning Prédictif — À traiter en priorité</h3>
        {predictifRecommande.length > 0 ? (
          <div className="maint-predictif-list">
            {predictifRecommande.map((p) => (
              <div key={p.id} className="maint-predictif-item" style={{ borderLeftColor: p.prediction.couleur }}>
                <div>
                  <strong>{p.id}</strong> — {p.nom}
                  <p>{p.prediction.action}</p>
                </div>
                <span className="maint-score" style={{ color: p.prediction.couleur }}>
                  {p.prediction.score}%
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="maint-empty">Aucun convoyeur ne nécessite d'intervention prioritaire actuellement.</p>
        )}
      </div>

      {/* Historique Corrective + Préventif */}
      <div className="maint-section">
        <div className="maint-section-header">
          <h3><Calendar size={18} /> Historique des interventions</h3>
          <div className="maint-tabs">
            <button className={tab === "toutes" ? "active" : ""} onClick={() => setTab("toutes")}>Toutes</button>
            <button className={tab === "corrective" ? "active" : ""} onClick={() => setTab("corrective")}>Correctives</button>
            <button className={tab === "preventif" ? "active" : ""} onClick={() => setTab("preventif")}>Préventives</button>
          </div>
        </div>

        <div className="maint-table-wrapper">
          <table className="maint-table">
            <thead>
              <tr><th>Date</th><th>Convoyeur</th><th>Cause</th><th>Durée</th><th>Type</th></tr>
            </thead>
            <tbody>
              {filteredHistorique.map((a) => (
                <tr key={a.id}>
                  <td>{a.date}</td>
                  <td><strong>{a.convoyeurId}</strong></td>
                  <td>{a.cause}</td>
                  <td>{a.dureeMin >= 60 ? `${(a.dureeMin / 60).toFixed(1)}h` : `${a.dureeMin}min`}</td>
                  <td>
                    <span className="maint-type-badge" style={{ background: typeColor[a.typeMaintenance] + "22", color: typeColor[a.typeMaintenance] }}>
                      {typeLabel[a.typeMaintenance]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}