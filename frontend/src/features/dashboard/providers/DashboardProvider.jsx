// features/dashboard/DashboardProvider.jsx
import { useEffect, useState } from "react";
import { DashboardContext } from "../context/DashboardContext";
import { dashboardService } from "../services/dashboardService";

export default function DashboardProvider({ children }) {
  const [accidents, setAccidents] = useState([]);
  const [campagnes, setCampagnes] = useState([]);
  const [chartFiltrer, setChartFiltrer] = useState("histogramme");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [acc, camp] = await Promise.all([
          dashboardService.getAccidents(),
          dashboardService.getCampagnes(),
        ]);
        setAccidents(acc);
        setCampagnes(camp);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const refreshDashboard = async () => {
    try {
      setLoading(true);
      const [acc, camp] = await Promise.all([
        dashboardService.getAccidents(),
        dashboardService.getCampagnes(),
      ]);
      setAccidents(acc);
      setCampagnes(camp);
    } catch (err) {
      throw err;
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addCampagne = async (campagne) => {
    try {
      const newCampagne = await dashboardService.addCampagne(campagne);
      setCampagnes((prev) => [...prev, newCampagne]);
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  const addAccident = async (accident) => {
    try {
      const newAccident = await dashboardService.addAccident(accident);
      setAccidents((prev) => [...prev, newAccident]);
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  return (
    <DashboardContext.Provider
      value={{
        accidents,
        campagnes,
        loading,
        error,
        setAccidents,
        setCampagnes,
        refreshDashboard,
        addCampagne,
        addAccident,
        chartFiltrer,
        setChartFiltrer
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}
