import { useMemo } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useDashboardContext } from "../context/DashboardContext";
import { useCorporate } from "../../corporate/CorporateContext";
import { getAccidentsByPeriod } from "../services/dashboardService";
import PieChartTemplate from "../../../components/PieChartTemplate";

export default function PieChartAccidentType() {
  const { accidents } = useDashboardContext();
  const { corporate } = useCorporate();

  const pieData = useMemo(() => {
    const filtered = getAccidentsByPeriod(accidents, corporate);
    const data = [
      { name: "Avec arrêt", value: filtered.filter(a => a.type === "avec arrêt").length },
      { name: "Sans arrêt", value: filtered.filter(a => a.type === "sans arrêt").length }
    ];
    return data;
  }, [accidents, corporate]);

  const COLORS = [ "#ec4899", "#6366f1" ];

  return (
    <PieChartTemplate pieData={pieData} pieLabel="Répartition des accidents par type" colors={COLORS} />
  );
}
