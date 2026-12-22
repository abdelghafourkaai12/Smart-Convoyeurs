import axios from "axios";

// Coordonnées du site de démonstration
const LAT = 33.57;
const LON = -7.59;

const BASE_URL = "https://api.open-meteo.com/v1/forecast";

export const getWeatherData = async () => {
  const params = {
    latitude: LAT,
    longitude: LON,
    current: "temperature_2m,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,precipitation,weather_code",
    hourly: "temperature_2m,wind_speed_10m,wind_gusts_10m,precipitation_probability,precipitation",
    daily: "temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,precipitation_sum,precipitation_probability_max",
    timezone: "Africa/Casablanca",
    forecast_days: 7,
  };

  const response = await axios.get(BASE_URL, { params });
  return response.data;
};

// ---- Calcul du Risque Météo pour convoyeur ----
// Seuils basés sur l'impact réel sur convoyeurs à l'air libre :
// - Vent fort → vibrations, déport de bande, arrêt sécurité
// - Pluie forte → glissement bande, corrosion, humidité produit
// - Rafales → risque structurel

export const computeWeatherRisk = (current) => {
  const wind = current.wind_speed_10m; // km/h
  const gusts = current.wind_gusts_10m; // km/h
  const rain = current.precipitation; // mm
  const humidity = current.relative_humidity_2m; // %

  let score = 0;
  let facteurs = [];

  // Vent
  if (wind >= 60) { score += 40; facteurs.push("Vent très fort"); }
  else if (wind >= 40) { score += 25; facteurs.push("Vent fort"); }
  else if (wind >= 25) { score += 10; facteurs.push("Vent modéré"); }

  // Rafales
  if (gusts >= 80) { score += 30; facteurs.push("Rafales dangereuses"); }
  else if (gusts >= 50) { score += 15; facteurs.push("Rafales notables"); }

  // Pluie
  if (rain >= 10) { score += 25; facteurs.push("Pluie forte"); }
  else if (rain >= 2) { score += 12; facteurs.push("Pluie légère"); }

  // Humidité (corrosion / produit collant)
  if (humidity >= 85) { score += 10; facteurs.push("Humidité élevée"); }

  score = Math.min(score, 100);

  let niveau = "Faible";
  let couleur = "#22c55e"; // vert
  if (score >= 70) { niveau = "Critique"; couleur = "#ef4444"; }
  else if (score >= 40) { niveau = "Élevé"; couleur = "#f97316"; }
  else if (score >= 15) { niveau = "Modéré"; couleur = "#eab308"; }

  return { score, niveau, couleur, facteurs };
};