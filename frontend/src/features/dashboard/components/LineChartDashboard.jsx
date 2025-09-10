import { format } from "date-fns";
import React, { useState, useMemo, useEffect } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, Legend, ResponsiveContainer, Brush, Label
} from "recharts";
import { useDashboardContext } from "../context/DashboardContext";
import { generateTimeSeriesData } from "../services/dashboardService";
import { useCorporate } from "../../corporate/CorporateContext";
import DashboardFilters from "./DashboardFilters";

export default function LineChartDashboard() {
  const { accidents = [], campagnes = [] } = useDashboardContext();
  const { corporate } = useCorporate();

  const [chartFilter, setChartFilter] = useState("parTotal");
  const [rangeDate, setRangeDate] = useState(3);
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);
    handleResize();
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const chartData = useMemo(() => {
    if (!accidents || accidents.length === 0 || !corporate) return [];

    if (chartFilter === "parRecord") {
      const startDate = format(new Date(corporate.startDate), "yyyy-MM-dd");
      const endDate = format(new Date(), "yyyy-MM-dd");
      const timeSeriesData = generateTimeSeriesData(
        accidents,
        startDate,
        endDate
      );

      return timeSeriesData.map(d => {
        const currentDate = new Date(d.date);
        const activeCampaigns = (campagnes || []).filter(c => {
          const start = new Date(c.startDate);
          const end = new Date(c.endDate);
          return currentDate >= start && currentDate <= end;
        });

        return {
          date: currentDate.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }),
          originalDate: d.date,
          currentDaysWithoutAccident: d.currentDays,
          recordDaysWithoutAccident: d.record,
          activeCampaigns
        };
      });
    }

    const allMonths = [];
    let date = new Date(corporate.startDate);
    const today = new Date();

    while (date <= today) {
      const month = date.toLocaleDateString("fr-FR", { month: "short", year: "numeric" });
      allMonths.push({
        month,
        withArret: 0,
        withoutArret: 0,
        total: 0,
        monthDate: new Date(date.getFullYear(), date.getMonth(), 1),
        campaigns: []
      });
      date.setMonth(date.getMonth() + 1);
    }

    const lastMonth = allMonths[allMonths.length - 1];
    const currentMonth = today.toLocaleDateString("fr-FR", { month: "short", year: "numeric" });
    if (!lastMonth || lastMonth.month !== currentMonth) {
      allMonths.push({
        month: currentMonth,
        withArret: 0,
        withoutArret: 0,
        total: 0,
        monthDate: new Date(today.getFullYear(), today.getMonth(), 1),
        campaigns: []
      });
    }

    allMonths.forEach(item => {
      item.campaigns = (campagnes || []).filter(c => {
        const start = new Date(c.startDate);
        const end = new Date(c.endDate);
        const monthStart = new Date(item.monthDate);
        const monthEnd = new Date(item.monthDate.getFullYear(), item.monthDate.getMonth() + 1, 0);
        return start <= monthEnd && end >= monthStart;
      });
    });

    accidents.forEach(a => {
      const d = new Date(a.date);
      const month = d.toLocaleDateString("fr-FR", { month: "short", year: "numeric" });
      const item = allMonths.find(m => m.month === month);
      if (item) {
        item.total++;
        if (a.type === "avec arrêt") item.withArret++;
        else item.withoutArret++;
      }
    });

    return allMonths;
  }, [accidents, campagnes, corporate, chartFilter]);

  const [brushIndices, setBrushIndices] = useState({ startIndex: 0, endIndex: 0 });
  const [brushKey, setBrushKey] = useState(0);

  useEffect(() => {
    if (!chartData || chartData.length === 0) {
      setBrushIndices({ startIndex: 0, endIndex: 0 });
      setBrushKey(k => k + 1);
      return;
    }

    const endIndex = chartData.length - 1;

    if (chartFilter === "parRecord") {
      if (rangeDate === 0) {
        setBrushIndices({ startIndex: 0, endIndex });
      } else {
        const days = Math.max(1, rangeDate * 30); // approx days
        const startIndex = Math.max(0, endIndex - days + 1);
        setBrushIndices({ startIndex, endIndex });
      }
    } else {
      const startIndex = rangeDate === 0 ? 0 : Math.max(0, chartData.length - rangeDate);
      setBrushIndices({ startIndex, endIndex });
    }

    setBrushKey(k => k + 1);
  }, [chartData, chartFilter, rangeDate]);

  const onBrushChange = ({ startIndex, endIndex }) => {
    setBrushIndices({ startIndex, endIndex });
  };

  const filteredCampaigns = useMemo(() => {
    if (!campagnes || campagnes.length === 0) return [];
    if (rangeDate === 0) return campagnes;
    const now = new Date();
    const start = new Date();
    start.setMonth(now.getMonth() - rangeDate + 1);
    return campagnes.filter(c => new Date(c.endDate) >= start);
  }, [campagnes, rangeDate]);

  const COLOR = {
    avecArret: "#ec4899",
    sansArret: "#6366f1",
    total: "#6366f1",
    record: "#ef4444",
    sansAccident: "#14b8a6"
  };

  const UnifiedTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    const data = payload[0].payload;
    const activeCampaigns = chartFilter === "parRecord" ? data.activeCampaigns || [] : data.campaigns || [];
    const labelText = chartFilter === "parRecord" ? `Date: ${label}` : `Mois: ${label}`;

    return (
      <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-medium">{labelText}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color }}>
            {`${entry.name}: ${entry.value}`}
          </p>
        ))}
        {activeCampaigns.length > 0 && (
          <div className="mt-2 pt-2 border-t border-gray-100">
            <p className="text-sm font-medium text-gray-600">Campagnes actives:</p>
            {activeCampaigns.map((campaign, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded" style={{ backgroundColor: campaign.color }} />
                <span>{campaign.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white shadow-md p-4 rounded-2xl w-full">
      <DashboardFilters
        chartFilter={chartFilter}
        setChartFilter={setChartFilter}
        rangeDate={rangeDate}
        setRangeDate={setRangeDate}
      />

      {chartData.length === 0 ? (
        <div className="flex justify-center items-center h-full" style={{height: "56vh"}}>
          <p className="text-gray-500">Aucune donnée disponible</p>
        </div>
      ) : (
        <div className="mt-4 px-2" style={{ height: "40vh" }}>
          <ResponsiveContainer width="100%" height="100%">
            {chartFilter === "parType" ? (
              <BarChart data={chartData} barCategoryGap="20%" margin={{ bottom: 40, left:isSmallScreen ? -40 : 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false}  domain={[0, "dataMax + 2"]}>
                    {!isSmallScreen && (<Label value="Nombre d'accidents" position="insideLeft" angle={-90} style={{ textAnchor: "middle" }} />)}
                </YAxis>
                <Tooltip content={<UnifiedTooltip />} />
                <Legend verticalAlign="top" height={36} />
                <Bar dataKey="withArret" name="Avec arrêt" fill={COLOR.avecArret} />
                <Bar dataKey="withoutArret" name="Sans arrêt" fill={COLOR.sansArret} />
                <Brush
                  key={brushKey}
                  dataKey="month"
                  height={20}
                  stroke={COLOR.sansArret}
                  travellerWidth={10}
                  startIndex={brushIndices.startIndex}
                  endIndex={brushIndices.endIndex}
                  onChange={onBrushChange}
                />
              </BarChart>
            ) : chartFilter === "parTotal" ? (
              <LineChart data={chartData} margin={{ bottom: 40, left: isSmallScreen ? -40 : 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} domain={[0, "dataMax + 2"]}>
                      {!isSmallScreen && (<Label value="Nombre d'accidents" position="insideLeft" angle={-90} style={{ textAnchor: "middle" }} />)}
                </YAxis>
                <Tooltip content={<UnifiedTooltip />} />
                <Legend verticalAlign="top" height={36} />
                <Line type="monotone" dataKey="total" stroke={COLOR.total} strokeWidth={2} dot={rangeDate !== 0} name="Total accidents" />
                <Brush
                  key={brushKey}
                  dataKey="month"
                  stroke={COLOR.total}
                  height={20}
                  travellerWidth={10}
                  startIndex={brushIndices.startIndex}
                  endIndex={brushIndices.endIndex}
                  onChange={onBrushChange}
                />
              </LineChart>
            ) : (
              <LineChart data={chartData} margin={{ bottom: 40, left: isSmallScreen ? -40 : 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis allowDecimals={false}>
                        {!isSmallScreen && (<Label value="Nombre de jours" position="insideLeft" angle={-90} style={{ textAnchor: "middle" }} />)}
                </YAxis>
                <Tooltip content={<UnifiedTooltip />} />
                <Legend verticalAlign="top" height={isSmallScreen ? 70 : 40} />
                <Line yAxisId="left" type="linear" dataKey="currentDaysWithoutAccident" name="Jours actuels sans accident" stroke={COLOR.sansAccident} strokeWidth={3} strokeDasharray="5 5" dot={false} />
                <Line yAxisId="right" type="linear" dataKey="recordDaysWithoutAccident" name="Record jours sans accident" stroke={COLOR.record} strokeWidth={2} dot={false} />
                <Brush
                  key={brushKey}
                  dataKey="date"
                  stroke={COLOR.sansAccident}
                  height={20}
                  travellerWidth={10}
                  startIndex={brushIndices.startIndex}
                  endIndex={brushIndices.endIndex}
                  onChange={onBrushChange}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      )}

      {chartData.length > 0 && (
        <div className="p-3 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Légende des campagnes:</h4>
          {filteredCampaigns.length === 0 ? (
            <div className="text-center flex items-center justify-center h-24">Aucune campagne enregistrée.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 h-24 overflow-y-auto pr-2">
              {filteredCampaigns.slice().sort((a, b) => new Date(b.startDate) - new Date(a.startDate)).map((campaign, index) => (
                <div key={index} className="flex flex-col items-start gap-1 text-sm w-full">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded border" style={{ backgroundColor: campaign.color, opacity: 0.9 }} />
                    <span>{campaign.name}</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    ({new Date(campaign.startDate || campaign.dateDebut).toLocaleDateString("fr-FR")} - {new Date(campaign.endDate || campaign.dateFin).toLocaleDateString("fr-FR")})
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
