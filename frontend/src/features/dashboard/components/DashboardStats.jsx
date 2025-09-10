import { useMemo } from "react";
import { Shield, AlertTriangle, Award } from "lucide-react";
import { useDashboardContext } from "../context/DashboardContext";
import { useCorporate } from "../../corporate/CorporateContext";
import { calculateSafetyStats, getAccidentsByPeriod } from "../services/dashboardService";
import StatsCard from "../../../components/StatsCard";

export default function DashboardStats() {
  const { accidents } = useDashboardContext();
  const { corporate } = useCorporate();

  const stats = useMemo(
    () => calculateSafetyStats(accidents, corporate?.startDate),
    [accidents, corporate]
  );

  const accidentsInPeriod = useMemo(
    () => getAccidentsByPeriod(accidents, corporate),
    [accidents, corporate]
  );

  const progress =
    stats.recordDaysWithoutAccident > 0
      ? Math.min(
          (stats.currentDaysWithoutAccident / stats.recordDaysWithoutAccident) * 100,
          100
        )
      : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-6 items-stretch">
      <StatsCard label={"Jours sans accident"} value={stats.currentDaysWithoutAccident} icon={<Shield className="w-8 h-8 text-green-700" />} bg="bg-green-100" progress={progress} badge={`${progress.toFixed(0)}% du record`} badgeColor="bg-green-600 text-white"/>
      <StatsCard label={"Total d'accidents"} value={accidentsInPeriod.length} icon={<AlertTriangle className="w-8 h-8 text-red-700" />} bg="bg-red-100" progress={null} badge={"Par période de référence"} badgeColor="bg-red-600 text-white"/>
      <StatsCard label={"Record de jours sans accident"} value={stats.recordDaysWithoutAccident} icon={<Award className="w-8 h-8 text-yellow-700" />} bg="bg-yellow-100" progress={null} badge={"Meilleur score"} badgeColor="bg-yellow-600 text-white"/>
    </div>
  );
}
