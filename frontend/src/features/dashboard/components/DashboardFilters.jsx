export default function DashboardFilters({ chartFilter, setChartFilter, rangeDate, setRangeDate}) {
  return (
    <div className="flex xl:flex-row flex-col justify-between">
      <div className="sm:p-4 flex gap-4 justify-center sm:justify-start items-center">
        <span className="hidden sm:inline sm:text-sm font-medium text-gray-700">Graphe :</span>
        {["parType", "parTotal", "parRecord"].map((filter) => (
          <button
            key={filter}
            onClick={() => setChartFilter(filter)}
            className={`text-sm md:text-md px-4 py-2 rounded-lg border font-medium transition ${
              chartFilter === filter
                ? "bg-blue-500 text-white border-blue-500"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
            }`}
          >
            {filter === "parType" ? "Type" :
            filter === "parTotal" ? "Total" :
            "Record"}
          </button>
        ))}
      </div>
        <div className="p-4 flex gap-2 mb-2 items-center justify-center sm:justify-start">
            <span className="hidden sm:inline sm:text-sm font-medium text-gray-700">Rangée :</span>
            <button className={`text-xs sm:text-sm px-2 py-1 rounded ${rangeDate===3?"bg-blue-500 text-white":""}`} onClick={() => setRangeDate(3)}>3 mois</button>
            <button className={`text-xs sm:text-sm px-2 py-1 rounded ${rangeDate===6?"bg-blue-500 text-white":""}`} onClick={() => setRangeDate(6)}>6 mois</button>
            <button className={`text-xs sm:text-sm px-2 py-1 rounded ${rangeDate===12?"bg-blue-500 text-white":""}`} onClick={() => setRangeDate(12)}>1 an</button>
            <button className={`text-xs sm:text-sm px-2 py-1 rounded ${rangeDate===0?"bg-blue-500 text-white":""}`} onClick={() => setRangeDate(0)}>Tout</button>
        </div>
    </div>
  );
}
