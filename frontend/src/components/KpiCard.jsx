function KpiCard({ title, value, subtitle, icon, type }) {
  return (
    <div className={`kpi-card ${type || ""}`}>
      <div className="kpi-top">
        <span>{title}</span>
        <div className="kpi-icon">{icon}</div>
      </div>

      <div className="kpi-value">{value}</div>

      <div className="kpi-subtitle">{subtitle}</div>
    </div>
  );
}

export default KpiCard;