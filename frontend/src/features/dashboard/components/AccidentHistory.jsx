import { useState, useMemo } from "react";
import { useDashboardContext } from "../context/DashboardContext";
import { useCorporate } from "../../corporate/CorporateContext";
import { NotebookIcon } from "lucide-react";
import ExportDataModal from "../../export/ExportDataModal";

export default function AccidentHistory() {
  const { accidents = [], loading } = useDashboardContext();
  const { corporate } = useCorporate();
  const [sortBy, setSortBy] = useState("dateDesc");
  const [filterRange, setFilterRange] = useState(0);

  const filteredAccidents = useMemo(() => {

    if(filterRange === 0) {
      const startPeriod = new Date(corporate.startPeriod);
      const nextPeriod = new Date(corporate.nextPeriod);

      return accidents.filter(a => new Date(a.date) >= startPeriod && new Date(a.date) < nextPeriod);
    }

    const now = new Date();
    const startDate = new Date();
    startDate.setMonth(now.getMonth() - filterRange);

    return accidents.filter(a => new Date(a.date) >= startDate);
  }, [accidents, filterRange, corporate]);

  const sortedAccidents = useMemo(() => {
    const order = { faible: 1, moyen: 2, grave: 3 };
    const arr = [...filteredAccidents];

    return arr.sort((a, b) => {
      if (sortBy === "dateAsc") return new Date(a.date) - new Date(b.date);
      if (sortBy === "dateDesc") return new Date(b.date) - new Date(a.date);
      if (sortBy === "severity") return (order[b.severity] || 0) - (order[a.severity] || 0);
      return 0;
    });
  }, [filteredAccidents, sortBy]);

  const SEVERITY_COLORS = {
    faible: "#10b981",
    moyen: "#fbbf24",
    grave: "#ef4444"
  };

  const TYPE_COLORS = {
    "avec arrêt": "#ec4899",
    "sans arrêt": "#6366f1"
  };

  return (
    <div className="bg-white shadow-md p-6 rounded-2xl flex flex-col max-h-[calc(100vh-200px)]">
      <div className="md:flex-row flex-col gap-6 flex justify-between mb-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <NotebookIcon className="w-6 h-6 text-red-500" />
          Historique
        </h2>

        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <ExportDataModal className="px-4 py-2 rounded-lg border font-medium hover:bg-blue-500 hover:text-white hover:border-blue-500">
            Exporter
          </ExportDataModal>

          <select
            className="border rounded-md px-2 py-3 text-sm"
            value={filterRange}
            onChange={(e) => setFilterRange(Number(e.target.value))}
          >
            <option value={0}>Période actuelle</option>
            <option value={3}>Derniers 3 mois</option>
            <option value={6}>Derniers 6 mois</option>
            <option value={12}>Dernière année</option>
          </select>

          <select
            className="border rounded-md px-2 py-3 text-sm"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="dateDesc">Date (récent → ancien)</option>
            <option value="dateAsc">Date (ancien → récent)</option>
            <option value="severity">Gravité</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="p-4">Chargement...</div>
      ) : (
        <ul className="divide-y divide-gray-200 overflow-y-auto flex-1">
          {sortedAccidents.map((a) => (
            <li
              key={a.id}
              className="py-3 flex flex-col sm:flex-row sm:justify-between sm:items-center"
            >
              <div className="flex flex-col gap-1">
                <p className="text-sm text-gray-500">
                  {new Date(a.date).toLocaleDateString("fr-FR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
                <p className="text-gray-900 font-medium text-lg">{a.description}</p>
                <p className="text-s text-gray-500">
                  Gravité :{" "}
                  <span className="font-semibold" style={{ color:`${SEVERITY_COLORS[a.severity]}`}}>
                    {a.severity === "faible"
                      ? "Légère"
                      : a.severity === "moyen"
                      ? "Moyenne"
                      : "Grave"}
                  </span>{" "}
                  | Type :{" "} <span className="font-semibold" style={{ color:`${TYPE_COLORS[a.type]}`}}>{a.type} </span>
                  | Nature : <span className="font-semibold">{a.nature}</span>
                </p>
              </div>
              <span className="mt-2 sm:mt-0 bg-gray-100 text-gray-700 text-xs px-3 py-1 rounded-full">
                #{(a.id || "").toString().slice(0, 6)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
