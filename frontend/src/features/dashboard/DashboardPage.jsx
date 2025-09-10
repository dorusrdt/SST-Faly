import DashboardStats from "./components/DashboardStats";
import LineChartDashboard from "./components/LineChartDashboard";
import PieChartAccidentType from "./components/PieChartAccidentType";
import PieChartAccidentGravity from "./components/PieChartAccidentGravity";
import AccidentHistory from "./components/AccidentHistory";
import { Database } from "lucide-react";
import Header from "./components/Header";
import DashboardActions from "./components/DashboardActions";
import DashboardProvider from "./providers/DashboardProvider";
import { useCorporate } from "../corporate/CorporateContext";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useEffect, useState } from "react";
import { useDashboardContext } from "./context/DashboardContext";
import LoadingScreen from "../../components/LoadingScreen";

export default function DashboardPage() {
  const { corporate } = useCorporate();
  const { loading, refreshDashboard } = useDashboardContext();

  useEffect(() => {
      const fetshData = async () => {
        const startTime = new Date().getTime();
        await refreshDashboard();
        const elapsed = new Date().getTime() - startTime;
        const minDelay = 500;
        if (elapsed < minDelay) {
          await new Promise((resolve) => setTimeout(resolve, minDelay - elapsed));
        }
      };
      fetshData();
  }, []);


  const currentPeriod =
    corporate?.startPeriod && corporate?.nextPeriod
      ? `${format(new Date(corporate.startPeriod), "dd MMMM yyyy", { locale: fr })} - ${format(new Date(corporate.nextPeriod), "dd MMMM yyyy", { locale: fr })}`
      : "Période non définie";

  if (loading) {
    return <LoadingScreen />
  }

  if (!corporate) {
      return (
        <div className="flex flex-col h-screen items-center justify-center p-10 ">
          <div className="flex flex-col items-center space-y-6 animate-fade-in">
            <Database
              className="w-32 h-32 text-[var(--primary-color)] animate-pulse"
              strokeWidth={1.2}
            />

            <h1 className="text-[var(--text-color)] text-4xl xl:text-6xl font-extrabold text-center">Aucune base de donée</h1>
            <p className="text-xl text-gray-500 text-center">
              Les bases de données de l'entreprise ne sont pas accessibles ou ne sont pas configurées correctement.
            </p>
          </div>
        </div>
      );
    }

  return (
    <div className="min-h-screen bg-gray-100 p-8 flex flex-col gap-6">
        <Header />
        <div className="block md:hidden  bg-white shadow-md py-4 px-8 rounded-2xl">
          Période actuelle : {currentPeriod}
        </div>
        <div className="flex flex-col gap-6 md:flex-row">
          <div className="flex flex-col gap-6 md:w-3/5 h-full">
            <LineChartDashboard />
          </div>
          <div className="flex flex-col-reverse md:flex-col md:justify-between gap-6 md:w-2/5">
            <PieChartAccidentType />
            <PieChartAccidentGravity />
            <DashboardActions />
          </div>
        </div>
        <DashboardStats />
        <AccidentHistory />
    </div>
  );
}
