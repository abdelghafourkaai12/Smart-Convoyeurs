// ---- ARRÊTS ----
export const getArrets = async () => {
  const res = await fetch("/data/arrets.json");
  return res.json();
};

// ---- CONVOYEURS (agrégats) ----
export const getConvoyeurs = async () => {
  const res = await fetch("/data/convoyeurs.json");
  return res.json();
};

// ---- DASHBOARD KPIs ----
export const getDashboardKpis = async () => {
  const res = await fetch("/data/dashboard_kpis.json");
  return res.json();
};
export const getArretsByConvoyeur = async (convoyeurId) => {
  const all = await getArrets();
  return all.filter((a) => a.convoyeurId === convoyeurId);
};