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
      { name: "Faible", value: filtered.filter(accident => accident.severity === "faible").length },
      { name: "Moyen", value: filtered.filter(accident => accident.severity === "moyen").length },
      { name: "Élevé", value: filtered.filter(accident => accident.severity === "grave").length }
    ];
    return data;
  }, [accidents, corporate]);

  const COLORS = [
    "#10b981",
    "#fbbf24",
    "#ef4444"
  ];

  return (
    <PieChartTemplate pieData={pieData} pieLabel="Répartition des accidents par gravité" colors={COLORS} />
  );

}
