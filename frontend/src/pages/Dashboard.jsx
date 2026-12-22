import { useEffect, useState } from "react";
import { AlertTriangle, Clock, Wrench, TrendingUp, Activity } from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { getDashboardKpis, getConvoyeurs } from "../services/api";

const COLORS = {
  Corrective: "#ef4444",
  Preventif: "#22c55e",
  Externe: "#f59e0b",
  Exploitation: "#3b82f6",
  NonApplicable: "#6b7280",
};

export default function Dashboard() {
  const [kpis, setKpis] = useState(null);
  const [convoyeurs, setConvoyeurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [kpisData, convData] = await Promise.all([
        getDashboardKpis(),
        getConvoyeurs(),
      ]);
      setKpis(kpisData);
      setConvoyeurs(convData);
      setError(null);
    } catch (err) {
      setError("Impossible de charger les données du dashboard");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="dash-loading">Chargement du dashboard...</div>;
  if (error) return <div className="dash-error">{error}</div>;

  // Préparer données pour graphes
  const evolutionData = kpis.evolutionMensuelle.map((m) => ({
    mois: m.Mois,
    arrets: m.totalArrets,
    heures: Math.round(m.dureeTotale / 60),
  }));

  const causesData = Object.entries(kpis.top10Causes).map(([cause, count]) => ({
    cause: cause.length > 22 ? cause.slice(0, 22) + "…" : cause,
    count,
  }));

  const typeData = Object.entries(kpis.repartitionParType)
    .filter(([type]) => type !== "NonApplicable")
    .map(([type, count]) => ({ name: type, value: count }));

  const totalConvArrets = convoyeurs.reduce((s, c) => s + c.totalArrets, 0);

  return (
    <div className="dash-page">
      <div className="dash-header">
        <Activity size={28} />
        <div>
          <h1>Dashboard — Vue d'ensemble</h1>
          <p>Période : {kpis.periode.debut} → {kpis.periode.fin}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="dash-kpis">
        <div className="dash-kpi-card">
          <AlertTriangle color="#ef4444" size={24} />
          <span>{kpis.totalArrets.toLocaleString()}</span>
          <p>Total Arrêts</p>
        </div>
        <div className="dash-kpi-card">
          <Clock color="#f59e0b" size={24} />
          <span>{kpis.dureeTotaleHeures.toLocaleString()} h</span>
          <p>Temps d'arrêt cumulé</p>
        </div>
        <div className="dash-kpi-card">
          <Wrench color="#ef4444" size={24} />
          <span>{kpis.repartitionParType.Corrective?.toLocaleString() || 0}</span>
          <p>Interventions Correctives</p>
        </div>
        <div className="dash-kpi-card">
          <TrendingUp color="#22c55e" size={24} />
          <span>{kpis.repartitionParType.Preventif?.toLocaleString() || 0}</span>
          <p>Interventions Préventives</p>
        </div>
        <div className="dash-kpi-card">
          <Clock color="#3b82f6" size={24} />
          <span>{kpis.dureeMoyenneMin} min</span>
          <p>Durée moyenne / arrêt</p>
        </div>
      </div>

      <div className="dash-charts-row">
        {/* Évolution mensuelle */}
        <div className="dash-chart-card wide">
          <h3>Évolution mensuelle des arrêts</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={evolutionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="mois" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="arrets" stroke="#ef4444" name="Nb arrêts" strokeWidth={2} />
              <Line type="monotone" dataKey="heures" stroke="#3b82f6" name="Heures perdues" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Répartition par type */}
       {/* Répartition par type */}
<div className="dash-chart-card">
  <h3>Répartition par type</h3>
  <ResponsiveContainer width="100%" height={300}>
    <PieChart>
      <Pie
        data={typeData}
        dataKey="value"
        nameKey="name"
        cx="50%"
        cy="48%"
        outerRadius={85}
        innerRadius={45}
        paddingAngle={2}
        label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
        labelLine={false}
      >
        {typeData.map((entry, i) => (
          <Cell key={i} fill={COLORS[entry.name] || "#8884d8"} stroke="#1e1e2f" strokeWidth={2} />
        ))}
      </Pie>
      <Tooltip
        contentStyle={{ background: "#26263a", border: "none", borderRadius: 8, color: "#fff" }}
        formatter={(value, name) => [`${value.toLocaleString()} arrêts`, name]}
      />
      <Legend
        layout="horizontal"
        align="center"
        verticalAlign="bottom"
        wrapperStyle={{ fontSize: 13, color: "#e5e7eb", paddingTop: 20 }}
      />
    </PieChart>
  </ResponsiveContainer>
</div>
      </div>

      <div className="dash-charts-row">
        {/* Top causes */}
        <div className="dash-chart-card wide">
          <h3>Top 10 causes d'arrêt</h3>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={causesData} layout="vertical" margin={{ left: 140 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis type="number" />
              <YAxis type="category" dataKey="cause" tick={{ fontSize: 11 }} width={140} />
              <Tooltip />
              <Bar dataKey="count" fill="#f97316" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table Convoyeurs */}
      <div className="dash-conv-table-card">
        <h3>État par Convoyeur</h3>
        <table className="dash-conv-table">
          <thead>
            <tr>
              <th>Convoyeur</th>
              <th>Total Arrêts</th>
              <th>Corrective</th>
              <th>Préventif</th>
              <th>Durée moy. (min)</th>
              <th>Cause fréquente</th>
              <th>Dernier arrêt</th>
              <th>Part du total</th>
            </tr>
          </thead>
          <tbody>
            {convoyeurs.map((c) => (
              <tr key={c.id}>
                <td><strong>{c.id}</strong> — {c.nom}</td>
                <td>{c.totalArrets.toLocaleString()}</td>
                <td className="text-corrective">{c.totalCorrective}</td>
                <td className="text-preventif">{c.totalPreventif}</td>
                <td>{c.dureeMoyenneMin}</td>
                <td>{c.causeTopFrequente}</td>
                <td>{c.dernierArret}</td>
                <td>
                  <div className="dash-bar-mini">
                    <div
                      className="dash-bar-mini-fill"
                      style={{ width: `${((c.totalArrets / totalConvArrets) * 100).toFixed(0)}%` }}
                    />
                  </div>
                  {((c.totalArrets / totalConvArrets) * 100).toFixed(1)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}