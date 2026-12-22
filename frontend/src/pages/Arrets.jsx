import { useEffect, useState, useMemo } from "react";
import { Search, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { getArrets } from "../services/api";

const PAGE_SIZE = 50;

export default function Arrets() {
  const [arrets, setArrets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);

  // Filtres
  const [search, setSearch] = useState("");
  const [filterConvoyeur, setFilterConvoyeur] = useState("");
  const [filterCause, setFilterCause] = useState("");
  const [filterNature, setFilterNature] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterHall, setFilterHall] = useState("");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getArrets();
      setArrets(data);
      setError(null);
    } catch (err) {
      setError("Impossible de charger les arrêts");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Listes uniques pour les dropdowns (calculées une seule fois)
  const options = useMemo(() => {
    const convoyeurs = [...new Set(arrets.map((a) => a.convoyeurId))].filter(Boolean).sort();
    const causes = [...new Set(arrets.map((a) => a.cause))].filter(Boolean).sort();
    const natures = [...new Set(arrets.map((a) => a.nature))].filter(Boolean).sort();
    const types = [...new Set(arrets.map((a) => a.typeMaintenance))].filter(Boolean).sort();
    const halls = [...new Set(arrets.map((a) => a.hall))].filter(Boolean).sort();
    return { convoyeurs, causes, natures, types, halls };
  }, [arrets]);

  // Filtrage
  const filtered = useMemo(() => {
    return arrets.filter((a) => {
      if (search) {
        const q = search.toLowerCase();
        const match =
          a.convoyeurId?.toLowerCase().includes(q) ||
          a.cause?.toLowerCase().includes(q) ||
          a.navire?.toLowerCase().includes(q) ||
          a.hall?.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (filterConvoyeur && a.convoyeurId !== filterConvoyeur) return false;
      if (filterCause && a.cause !== filterCause) return false;
      if (filterNature && a.nature !== filterNature) return false;
      if (filterType && a.typeMaintenance !== filterType) return false;
      if (filterHall && a.hall !== filterHall) return false;
      if (filterDateFrom && a.date < filterDateFrom) return false;
      if (filterDateTo && a.date > filterDateTo) return false;
      return true;
    });
  }, [arrets, search, filterConvoyeur, filterCause, filterNature, filterType, filterHall, filterDateFrom, filterDateTo]);

  const totalPages = Math.max(Math.ceil(filtered.length / PAGE_SIZE), 1);
  const pageData = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const resetFilters = () => {
    setSearch("");
    setFilterConvoyeur("");
    setFilterCause("");
    setFilterNature("");
    setFilterType("");
    setFilterHall("");
    setFilterDateFrom("");
    setFilterDateTo("");
    setPage(1);
  };

  // Reset page quand filtres changent
  useEffect(() => setPage(1), [search, filterConvoyeur, filterCause, filterNature, filterType, filterHall, filterDateFrom, filterDateTo]);

  if (loading) return <div className="arr-loading">Chargement des arrêts...</div>;
  if (error) return <div className="arr-error">{error}</div>;

  const typeColor = {
    Corrective: "#ef4444",
    Preventif: "#22c55e",
    Externe: "#f59e0b",
    Exploitation: "#3b82f6",
    NonApplicable: "#6b7280",
  };

  return (
    <div className="arr-page">
      <div className="arr-header">
        <h1>Arrêts & Incidents</h1>
        <p>{filtered.length.toLocaleString()} arrêt(s) sur {arrets.length.toLocaleString()} au total</p>
      </div>

      {/* Barre de recherche */}
      <div className="arr-search-bar">
        <Search size={18} />
        <input
          type="text"
          placeholder="Rechercher (convoyeur, cause, navire, hall)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="arr-reset-btn" onClick={resetFilters}>
          <RotateCcw size={16} /> Réinitialiser
        </button>
      </div>

      {/* Filtres */}
      <div className="arr-filters">
        <select value={filterConvoyeur} onChange={(e) => setFilterConvoyeur(e.target.value)}>
          <option value="">Tous les convoyeurs</option>
          {options.convoyeurs.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="">Tous les types</option>
          {options.types.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>

        <select value={filterHall} onChange={(e) => setFilterHall(e.target.value)}>
          <option value="">Tous les halls</option>
          {options.halls.map((h) => <option key={h} value={h}>{h}</option>)}
        </select>

        <select value={filterNature} onChange={(e) => setFilterNature(e.target.value)}>
          <option value="">Toutes natures</option>
          {options.natures.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>

        <select value={filterCause} onChange={(e) => setFilterCause(e.target.value)}>
          <option value="">Toutes causes</option>
          {options.causes.slice(0, 100).map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <input
          type="date"
          value={filterDateFrom}
          onChange={(e) => setFilterDateFrom(e.target.value)}
        />
        <input
          type="date"
          value={filterDateTo}
          onChange={(e) => setFilterDateTo(e.target.value)}
        />
      </div>

      {/* Tableau */}
      <div className="arr-table-wrapper">
        <table className="arr-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Convoyeur</th>
              <th>Hall</th>
              <th>Début</th>
              <th>Fin</th>
              <th>Durée</th>
              <th>Cause</th>
              <th>Nature</th>
              <th>Type</th>
              <th>Navire</th>
              <th>Qualité</th>
            </tr>
          </thead>
          <tbody>
            {pageData.map((a) => (
              <tr key={a.id}>
                <td>{a.date}</td>
                <td><strong>{a.convoyeurId}</strong></td>
                <td>{a.hall || "-"}</td>
                <td>{a.debut}</td>
                <td>{a.fin}</td>
                <td>{a.dureeMin >= 60 ? `${(a.dureeMin / 60).toFixed(1)}h` : `${a.dureeMin}min`}</td>
                <td>{a.cause}</td>
                <td>{a.nature}</td>
                <td>
                  <span
                    className="arr-type-badge"
                    style={{ background: (typeColor[a.typeMaintenance] || "#6b7280") + "22", color: typeColor[a.typeMaintenance] || "#6b7280" }}
                  >
                    {a.typeMaintenance}
                  </span>
                </td>
                <td>{a.navire || "-"}</td>
                <td>{a.qualite || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="arr-pagination">
        <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
          <ChevronLeft size={16} /> Précédent
        </button>
        <span>Page {page} / {totalPages}</span>
        <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
          Suivant <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}