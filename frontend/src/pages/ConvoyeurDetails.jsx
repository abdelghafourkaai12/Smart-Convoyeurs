import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Truck } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { getConvoyeurs, getArrets } from "../services/api";

export default function ConvoyeurDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [convoyeur, setConvoyeur] = useState(null);
  const [arretsConv, setArretsConv] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [convList, arretsList] = await Promise.all([getConvoyeurs(), getArrets()]);
      const conv = convList.find((c) => c.id === id);
      setConvoyeur(conv);
      const filtered = arretsList.filter((a) => a.convoyeurId === id);
      setArretsConv(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="convd-loading">Chargement...</div>;
  if (!convoyeur) return <div className="convd-error">Convoyeur introuvable</div>;

  const causeCount = {};
  arretsConv.forEach((a) => {
    if (a.cause) causeCount[a.cause] = (causeCount[a.cause] || 0) + 1;
  });
  const topCauses = Object.entries(causeCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([cause, count]) => ({ cause: cause.length > 20 ? cause.slice(0, 20) + "…" : cause, count }));

  const derniers = [...arretsConv].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 20);

  return (
    <div className="convd-page">
      <button className="convd-back" onClick={() => navigate("/convoyeurs")}>
        <ArrowLeft size={16} /> Retour
      </button>

      <div className="convd-header">
        <Truck size={28} />
        <div>
          <h1>{convoyeur.id} — {convoyeur.nom}</h1>
          <p>Dernier arrêt : {convoyeur.dernierArret}</p>
        </div>
      </div>

      <div className="convd-kpis">
        <div className="convd-kpi"><span>{convoyeur.totalArrets.toLocaleString()}</span><p>Total arrêts</p></div>
        <div className="convd-kpi"><span className="text-corrective">{convoyeur.totalCorrective}</span><p>Correctifs</p></div>
        <div className="convd-kpi"><span className="text-preventif">{convoyeur.totalPreventif}</span><p>Préventifs</p></div>
        <div className="convd-kpi"><span>{convoyeur.dureeMoyenneMin} min</span><p>Durée moyenne</p></div>
        <div className="convd-kpi"><span>{convoyeur.arretsHistorique30j}</span><p>Arrêts / 30j</p></div>
      </div>

      <div className="convd-row">
        <div className="convd-chart-card">
          <h3>Top causes d'arrêt</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topCauses} layout="vertical" margin={{ left: 120 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis type="number" />
              <YAxis type="category" dataKey="cause" tick={{ fontSize: 11 }} width={120} />
              <Tooltip contentStyle={{ background: "#26263a", border: "none", color: "#fff" }} />
              <Bar dataKey="count" fill="#f97316" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="convd-table-card">
        <h3>20 derniers arrêts</h3>
        <table className="convd-table">
          <thead>
            <tr><th>Date</th><th>Début</th><th>Fin</th><th>Durée</th><th>Cause</th><th>Type</th></tr>
          </thead>
          <tbody>
            {derniers.map((a) => (
              <tr key={a.id}>
                <td>{a.date}</td>
                <td>{a.debut}</td>
                <td>{a.fin}</td>
                <td>{a.dureeMin >= 60 ? `${(a.dureeMin / 60).toFixed(1)}h` : `${a.dureeMin}min`}</td>
                <td>{a.cause}</td>
                <td>{a.typeMaintenance}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}