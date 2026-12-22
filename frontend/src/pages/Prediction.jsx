import { useEffect, useState } from "react";
import { Brain, AlertTriangle, TrendingUp, Clock, Wrench } from "lucide-react";
import { getConvoyeurs } from "../services/api";
import { getWeatherData, computeWeatherRisk } from "../services/weatherApi";
import { computeAllPredictions } from "../services/predictionEngine";

import { loadMLModel, predictMLProbability, computeRecentFeatures } from "../services/mlPredictor";
import { getArrets } from "../services/api";
export default function Prediction() {
  const [predictions, setPredictions] = useState([]);
  const [weatherRisk, setWeatherRisk] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    loadPredictions();
  }, []);

 const loadPredictions = async () => {
  try {
    setLoading(true);
    const convoyeurs = await getConvoyeurs();
    const allArrets = await getArrets();

    let risk = { score: 0, niveau: "Inconnu" };
    try {
      const weatherData = await getWeatherData();
      risk = computeWeatherRisk(weatherData.current);
    } catch (e) {}
    setWeatherRisk(risk);

    const mlModel = await loadMLModel();

    const results = computeAllPredictions(convoyeurs, risk).map((c) => {
      const arretsConv = allArrets.filter((a) => a.convoyeurId === c.id);
      const { roll7, roll30, joursSansCorrectif } = computeRecentFeatures(arretsConv);
      const mlProba = predictMLProbability(c.id, roll7, roll30, joursSansCorrectif, mlModel);
      return { ...c, mlProbability: mlProba, mlModel };
    });

    setPredictions(results);
    setSelected(results[0]);
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};

  if (loading) return <div className="pred-loading">Analyse prédictive en cours...</div>;

  const critiques = predictions.filter((p) => p.prediction.score >= 70).length;
  const eleves = predictions.filter((p) => p.prediction.score >= 45 && p.prediction.score < 70).length;

  return (
    <div className="pred-page">
      <div className="pred-header">
        <Brain size={28} />
        <div>
          <h1>Prédiction & Maintenance Intelligente</h1>
          <p>Analyse basée sur historique (données de démo), tendance récente et conditions météo live</p>
        </div>
      </div>

      <div className="pred-summary">
        <div className="pred-summary-card critique">
          <AlertTriangle size={22} />
          <span>{critiques}</span>
          <p>Convoyeurs Critiques</p>
        </div>
        <div className="pred-summary-card eleve">
          <TrendingUp size={22} />
          <span>{eleves}</span>
          <p>Risque Élevé</p>
        </div>
        <div className="pred-summary-card meteo">
          <Clock size={22} />
          <span>{weatherRisk?.niveau || "N/A"}</span>
          <p>Impact Météo</p>
        </div>
      </div>

      <div className="pred-body">
        <div className="pred-list">
          <h3>Convoyeurs — Trié par risque</h3>
          {predictions.map((c) => (
            <div
              key={c.id}
              className={`pred-item ${selected?.id === c.id ? "active" : ""}`}
              onClick={() => setSelected(c)}
              style={{ borderLeftColor: c.prediction.couleur }}
            >
              <div className="pred-item-top">
                <strong>{c.id}</strong>
                <span className="pred-score" style={{ color: c.prediction.couleur }}>
                  {c.prediction.score}%
                </span>
                <div className="pred-ml-mini">
  <span>IA :</span>
  <strong>{(c.mlProbability * 100).toFixed(0)}%</strong>
</div>
              </div>
              <p>{c.nom}</p>
              <span className="pred-badge" style={{ background: c.prediction.couleur + "22", color: c.prediction.couleur }}>
                {c.prediction.niveau}
              </span>
            </div>
          ))}
        </div>

        {selected && (
          <div className="pred-details">
            <div className="pred-details-header" style={{ borderColor: selected.prediction.couleur }}>
              <h2>{selected.nom} ({selected.id})</h2>
              <span className="pred-badge-lg" style={{ background: selected.prediction.couleur }}>
                {selected.prediction.niveau} — {selected.prediction.score}%
              </span>
            </div>

            <div className="pred-info-grid">
              <div className="pred-info-box">
                <Wrench size={18} />
                <div>
                  <p className="label">Type de maintenance recommandé</p>
                  <p className="value">{selected.prediction.typeMaintenance}</p>
                </div>
              </div>
              <div className="pred-info-box">
                <Clock size={18} />
                <div>
                  <p className="label">Intervalle moyen entre correctifs</p>
                 <p className="value">
  {selected.prediction.intervalleCorrectifJours === null
    ? "N/A"
    : selected.prediction.intervalleCorrectifJours < 1
    ? "Quasi quotidien"
    : `~${selected.prediction.intervalleCorrectifJours} jour(s)`}
</p>
                </div>
              </div>
            </div>

            <div className="pred-action">
              <strong>Action recommandée :</strong> {selected.prediction.action}
            </div>

            <h4>Facteurs de risque identifiés</h4>
            {selected.prediction.facteurs.length > 0 ? (
              <ul className="pred-facteurs">
                {selected.prediction.facteurs.map((f, i) => (
                  <li key={i}>
                    <span>{f.label}</span>
                    <span className="poids">+{f.poids} pts</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="pred-no-risk">Aucun facteur de risque significatif détecté.</p>
            )}
<div className="pred-ml-section">
  <h4><Brain size={16} /> Prédiction par Intelligence Artificielle</h4>
  <div className="pred-ml-box">
    <div className="pred-ml-score-circle" style={{
      background: `conic-gradient(#3b82f6 ${selected.mlProbability * 360}deg, #26263a 0deg)`
    }}>
      <div className="pred-ml-score-inner">
        {(selected.mlProbability * 100).toFixed(0)}%
      </div>
    </div>
    <div className="pred-ml-info">
      <p>Probabilité d'un arrêt correctif le jour suivant, calculée par un modèle de <strong>Régression Logistique</strong> entraîné sur {selected.mlModel.metadata.nbLignesEntrainement.toLocaleString()} observations réelles.</p>
      <div className="pred-ml-metrics">
        <span>AUC-ROC : {selected.mlModel.metadata.metriques.aucRoc}</span>
        <span>Précision : {(selected.mlModel.metadata.metriques.precision * 100).toFixed(0)}%</span>
      </div>
    </div>
  </div>
</div>
            <div className="pred-meta">
              <p>Total arrêts : {selected.totalArrets.toLocaleString()} — Correctifs : {selected.totalCorrective} ({selected.prediction.tauxCorrectif}%)</p>
              <p>Arrêts sur 30 derniers jours : {selected.arretsHistorique30j}</p>
              <p>Cause fréquente : {selected.causeTopFrequente}</p>
              <p>Dernier arrêt enregistré : {selected.dernierArret}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}