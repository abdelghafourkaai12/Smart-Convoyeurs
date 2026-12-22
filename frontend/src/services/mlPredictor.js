// ============================================
// ML PREDICTOR — Inference d'un modèle Logistic Regression
// entraîné sur des données fictives (démo)
// ============================================

let modelCache = null;

export const loadMLModel = async () => {
  if (modelCache) return modelCache;
  const res = await fetch("/data/ml_model.json");
  modelCache = await res.json();
  return modelCache;
};

const sigmoid = (z) => 1 / (1 + Math.exp(-z));

// Construit le vecteur de features pour un convoyeur à une date donnée
const buildFeatureVector = (convoyeurId, roll7, roll30, joursSansCorrectif, date, model) => {
  const dow = date.getDay(); // 0=dimanche en JS, différent de Python mais cohérent tant que c'est utilisé pareil
  const mois = date.getMonth() + 1;

  const featureMap = {
    roll7,
    roll30,
    jours_sans_correctif: Math.min(joursSansCorrectif, 60),
    dow,
    mois,
  };
  // One-hot convoyeur
  model.features.forEach((f) => {
    if (f.startsWith("cv_")) {
      featureMap[f] = f === `cv_${convoyeurId}` ? 1 : 0;
    }
  });

  return model.features.map((f) => featureMap[f]);
};

// Prédit la probabilité (0-1) d'au moins un arrêt correctif demain
export const predictMLProbability = (convoyeurId, roll7, roll30, joursSansCorrectif, model, date = new Date()) => {
  const x = buildFeatureVector(convoyeurId, roll7, roll30, joursSansCorrectif, date, model);
  // Standardisation (mêmes moyennes/écarts-types que l'entraînement)
  const xScaled = x.map((val, i) => (val - model.scaler_mean[i]) / model.scaler_scale[i]);
  // Régression logistique : sigmoid(w·x + b)
  const z = xScaled.reduce((sum, val, i) => sum + val * model.coefficients[i], model.intercept);
  return sigmoid(z);
};

// Calcule les features réelles (roll7, roll30, jours sans correctif) à partir des arrêts historiques
export const computeRecentFeatures = (arretsConvoyeur) => {
  const today = new Date("2026-01-01"); // dernière date connue du dataset
  const correctifs = arretsConvoyeur
    .filter((a) => a.typeMaintenance === "Corrective")
    .map((a) => new Date(a.date))
    .sort((a, b) => b - a);

  const msPerDay = 1000 * 60 * 60 * 24;
  const roll7 = correctifs.filter((d) => (today - d) / msPerDay <= 7).length;
  const roll30 = correctifs.filter((d) => (today - d) / msPerDay <= 30).length;
  const joursSansCorrectif = correctifs.length > 0
    ? Math.round((today - correctifs[0]) / msPerDay)
    : 60;

  return { roll7, roll30, joursSansCorrectif };
};