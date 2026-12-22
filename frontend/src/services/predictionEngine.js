// ============================================
// MOTEUR DE PRÉDICTION — Système rule-based
// Basé sur : historique, tendance récente, météo
// ============================================

export const computePredictionScore = (convoyeur, weatherRisk) => {
  let score = 0;
  let facteurs = [];

  const tauxCorrectif = convoyeur.totalArrets > 0
    ? (convoyeur.totalCorrective / convoyeur.totalArrets) * 100
    : 0;

  // 1. Taux correctif — poids 30%
  const correctifScore = Math.min(Math.round(tauxCorrectif), 30);
  score += correctifScore;
  if (tauxCorrectif >= 25) {
    facteurs.push({ label: `Taux correctif élevé (${tauxCorrectif.toFixed(0)}%)`, poids: correctifScore });
  }

  // 2. Tendance récente (30j) vs moyenne annuelle — poids 35%
  const moyenneAttendue30j = (convoyeur.totalArrets / 365) * 30;
  const ratioTendance = moyenneAttendue30j > 0
    ? convoyeur.arretsHistorique30j / moyenneAttendue30j
    : 1;
  let tendanceScore = 0;
  if (ratioTendance >= 1.5) tendanceScore = 35;
  else if (ratioTendance >= 1.2) tendanceScore = 22;
  else if (ratioTendance >= 1) tendanceScore = 10;
  score += tendanceScore;
  if (ratioTendance >= 1.2) {
    facteurs.push({
      label: `Accélération des arrêts (${convoyeur.arretsHistorique30j} sur 30j vs ${moyenneAttendue30j.toFixed(1)} attendus)`,
      poids: tendanceScore,
    });
  }

  // 3. Météo live — poids 20%
  const meteoScore = Math.round((weatherRisk?.score || 0) * 0.20);
  score += meteoScore;
  if (weatherRisk?.score >= 40) {
    facteurs.push({ label: `Conditions météo défavorables (${weatherRisk.niveau})`, poids: meteoScore });
  }

  // 4. Sévérité (durée moyenne par arrêt) — poids 15%
  let severiteScore = 0;
  if (convoyeur.dureeMoyenneMin >= 180) severiteScore = 15;
  else if (convoyeur.dureeMoyenneMin >= 120) severiteScore = 10;
  else if (convoyeur.dureeMoyenneMin >= 60) severiteScore = 5;
  score += severiteScore;
  if (convoyeur.dureeMoyenneMin >= 120) {
    facteurs.push({ label: `Durée d'arrêt moyenne élevée (${convoyeur.dureeMoyenneMin} min)`, poids: severiteScore });
  }

  score = Math.min(Math.round(score), 100);

  let niveau, couleur, action, typeMaintenance;
  if (score >= 70) {
    niveau = "Critique";
    couleur = "#ef4444";
    action = "Intervention immédiate recommandée";
    typeMaintenance = "Prédictif urgent";
  } else if (score >= 45) {
    niveau = "Élevé";
    couleur = "#f97316";
    action = "Planifier maintenance sous 7 jours";
    typeMaintenance = "Préventif rapproché";
  } else if (score >= 20) {
    niveau = "Modéré";
    couleur = "#eab308";
    action = "Surveillance renforcée";
    typeMaintenance = "Préventif standard";
  } else {
    niveau = "Faible";
    couleur = "#22c55e";
    action = "Aucune action requise";
    typeMaintenance = "Suivi normal";
  }

  // Estimation intervalle moyen entre arrêts correctifs (jours)
  const intervalleCorrectifJours = convoyeur.totalCorrective > 0
    ? Math.round(365 / convoyeur.totalCorrective)
    : null;

  return {
    score, niveau, couleur, action, typeMaintenance, facteurs,
    tauxCorrectif: tauxCorrectif.toFixed(1),
    intervalleCorrectifJours,
  };
};

export const computeAllPredictions = (convoyeursList, weatherRisk) => {
  return convoyeursList
    .map((c) => ({ ...c, prediction: computePredictionScore(c, weatherRisk) }))
    .sort((a, b) => b.prediction.score - a.prediction.score);
};