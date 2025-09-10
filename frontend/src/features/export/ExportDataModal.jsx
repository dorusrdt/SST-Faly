import { useState, useMemo } from "react";
import { format } from "date-fns";
import Modal from "/src/components/Modal";
import Input from "/src/components/Input";
import Button from "/src/components/Button";
import Checkbox from "../../components/Checkbox";
import getFileExportName from "../../utils/getFileExportName";
import { exportService } from "./exportService";
import { useQuickMessage } from "../quickMessage/QuickMessageContext";
import { useDashboardContext } from "../dashboard/context/DashboardContext";
import { useCorporate } from "../corporate/CorporateContext";

export default function ExportDataModal({ className, children }) {
  const [show, setShow] = useState(false);
  const [year, setYear] = useState(new Date().getFullYear());
  const [exportType, setExportType] = useState("parMois");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [downloadedCampagne, setDownloadedCampagne] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);

  const { corporate } = useCorporate();
  const { showMessage } = useQuickMessage();
  const { campagnes } = useDashboardContext();

  const handleTakeAll = () => {
    setStartDate(corporate.startDate);
    setEndDate(format(new Date(), "yyyy-MM-dd"));
    setDownloadedCampagne(null);
  };

  const handleCampaignClick = (campagne) => {
    setStartDate(campagne.startDate);
    setEndDate(campagne.endDate);
    setDownloadedCampagne(campagne);
  };

  const handleExport = async (format) => {
    const fileName = getFileExportName(
      format,
      exportType,
      year,
      startDate,
      endDate,
      downloadedCampagne,
      null
    );

    setLoading(true);
    const startTime = new Date().getTime();

    try {
      if (exportType === "parMois") {
        switch (format) {
          case "excel":
            await exportService.exportMonthlyExcel(year, fileName);
            break;
          case "csv":
            await exportService.exportMonthlyCSV(year, fileName);
            break;
          case "json":
            await exportService.exportMonthlyJSON(year, fileName);
            break;
          default:
            console.warn("Format inconnu");
        }
      } else if (exportType === "parDate") {
        if (!startDate || !endDate) {
          showMessage("Veuillez entrer une date de début et une date de fin", { className: "bg-orange-500" });
          return;
        }
        if (new Date(startDate) > new Date(endDate)) {
          showMessage("La date de début doit être antérieure à la date de fin", { className: "bg-orange-500" });
          return;
        }
        if (new Date(endDate) > new Date()) {
          showMessage("La date de fin ne peut pas être dans le futur", { className: "bg-orange-500" });
          return;
        }

        switch (format) {
          case "excel":
            await exportService.exportDateRangeExcel(startDate, endDate, fileName);
            break;
          case "csv":
            await exportService.exportDateRangeCSV(startDate, endDate, fileName);
            break;
          case "json":
            await exportService.exportDateRangeJSON(startDate, endDate, fileName);
            break;
          default:
            console.warn("Format inconnu");
        }
      }

      const elapsed = new Date().getTime() - startTime;
      const minDelay = 500;
      if (elapsed < minDelay) {
        setTimeout(() => setLoading(false), minDelay - elapsed);
      } else {
        setLoading(false);
      }

      setShow(false);
      showMessage("Export terminé avec succès", { className: "bg-green-500" });
    } catch (err) {
      console.error(err);
      setLoading(false);
      showMessage("Erreur lors de l'exportation", { className: "bg-red-500" });
    }
  };

  const filteredCampaigns = useMemo(() => {
    if (!campagnes || campagnes.length === 0) return [];
    return campagnes
      .filter((c) => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
  }, [campagnes, searchTerm]);

  return (
    <>
      <button onClick={() => setShow(true)} className={className}>
        {children}
      </button>

      <Modal show={show} onClose={() => setShow(false)}>
        <div className="space-y-4 p-6">
          <h3 className="font-semibold text-gray-800 text-lg mb-4">Exporter les historiques</h3>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Type</label>
            <select value={exportType} onChange={(e) => setExportType(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2">
              <option value="parMois">Liste par mois</option>
              <option value="parDate">Liste par date</option>
            </select>
          </div>

          {exportType === "parMois" && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Année</label>
              <Input type="number" value={year} onChange={(e) => setYear(e.target.value)} />
            </div>
          )}

          {exportType === "parDate" && (
            <div>
              <Checkbox label="Tout extraire" type="checkbox" className="mr-2 mb-6" onChange={handleTakeAll} />

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700">Date de début</label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700">Date de fin</label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700">Recherche campagne</label>
                <Input type="text" placeholder="Rechercher par nom" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              </div>

              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Légende des campagnes:</h4>
                {filteredCampaigns.length === 0 ? (
                  <div className="text-center flex items-center justify-center h-24">Aucune campagne trouvée.</div>
                ) : (
                  <div className="mt-2 grid grid-cols-1 gap-3 h-24 overflow-y-auto pr-2">
                    {filteredCampaigns.map((campaign, index) => (
                      <div key={index} className="flex flex-row items-center gap-2 text-sm md:text-lg w-full cursor-pointer" onClick={() => handleCampaignClick(campaign)}>
                        <div className="w-4 h-4 rounded border" style={{ backgroundColor: campaign.color, opacity: 0.9 }} />
                        <span>{campaign.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 mt-4">
            <Button onClick={() => handleExport("excel")} className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={loading}>
              {loading ? "Export en cours..." : "Exporter en Excel"}
            </Button>
            <Button onClick={() => handleExport("csv")} className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={loading}>
              {loading ? "Export en cours..." : "Exporter en CSV"}
            </Button>
            <Button onClick={() => handleExport("json")} className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={loading}>
              {loading ? "Export en cours..." : "Exporter en JSON"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
