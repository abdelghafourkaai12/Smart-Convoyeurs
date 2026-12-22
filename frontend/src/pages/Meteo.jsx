import { useEffect, useState } from "react";
import { Wind, Droplets, Thermometer, AlertTriangle, CloudRain } from "lucide-react";
import { getWeatherData, computeWeatherRisk } from "../services/weatherApi";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

export default function Meteo() {
  const [data, setData] = useState(null);
  const [risk, setRisk] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15 * 60 * 1000); // refresh /15min
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await getWeatherData();
      setData(res);
      setRisk(computeWeatherRisk(res.current));
      setError(null);
    } catch (err) {
      setError("Impossible de charger les données météo");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="meteo-loading">Chargement météo Site de démonstration...</div>;
  if (error) return <div className="meteo-error">{error}</div>;

  const forecastChart = data.hourly.time.slice(0, 24).map((t, i) => ({
    heure: new Date(t).getHours() + "h",
    vent: data.hourly.wind_speed_10m[i],
    rafales: data.hourly.wind_gusts_10m[i],
    pluie: data.hourly.precipitation[i],
  }));

  return (
    <div className="meteo-page">
      <h1>🌦️ Météo — Site de démonstration</h1>

      {/* Bandeau Risque */}
      <div className="risk-banner" style={{ borderColor: risk.couleur }}>
        <AlertTriangle size={32} color={risk.couleur} />
        <div>
          <h2 style={{ color: risk.couleur }}>Risque Météo : {risk.niveau}</h2>
          <p>Score : {risk.score}/100</p>
          {risk.facteurs.length > 0 && (
            <ul>
              {risk.facteurs.map((f, i) => <li key={i}>⚠️ {f}</li>)}
            </ul>
          )}
        </div>
      </div>

      {/* KPIs actuels */}
      <div className="meteo-kpis">
        <div className="meteo-kpi">
          <Thermometer color="#f97316" />
          <span>{data.current.temperature_2m}°C</span>
          <p>Température</p>
        </div>
        <div className="meteo-kpi">
          <Wind color="#3b82f6" />
          <span>{data.current.wind_speed_10m} km/h</span>
          <p>Vent (rafales {data.current.wind_gusts_10m} km/h)</p>
        </div>
        <div className="meteo-kpi">
          <Droplets color="#06b6d4" />
          <span>{data.current.relative_humidity_2m}%</span>
          <p>Humidité</p>
        </div>
        <div className="meteo-kpi">
          <CloudRain color="#6366f1" />
          <span>{data.current.precipitation} mm</span>
          <p>Précipitation</p>
        </div>
      </div>

      {/* Graph prévision 24h */}
      <div className="meteo-chart-card">
        <h3>Prévision Vent & Pluie — 24h</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={forecastChart}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="heure" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="vent" stroke="#3b82f6" name="Vent (km/h)" />
            <Line type="monotone" dataKey="rafales" stroke="#ef4444" name="Rafales (km/h)" />
            <Line type="monotone" dataKey="pluie" stroke="#06b6d4" name="Pluie (mm)" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Prévision 7 jours */}
      <div className="meteo-daily-card">
        <h3>Prévision 7 jours</h3>
        <div className="meteo-daily-grid">
          {data.daily.time.map((day, i) => (
            <div className="meteo-day" key={day}>
              <p>{new Date(day).toLocaleDateString("fr-FR", { weekday: "short" })}</p>
              <p>{data.daily.temperature_2m_max[i]}° / {data.daily.temperature_2m_min[i]}°</p>
              <p>💨 {data.daily.wind_gusts_10m_max[i]} km/h</p>
              <p>🌧️ {data.daily.precipitation_probability_max[i]}%</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}