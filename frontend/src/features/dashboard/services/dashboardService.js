import { format } from 'date-fns';

export const dashboardService = {
  getAccidents: async () => {
    const res = await fetch(`/api/accidents`);
    return await res.json();
  },
  addAccident: async (accident) => {

    const formattedAccident = {
      ...accident,
      date: format(new Date(accident.date), 'yyyy-MM-dd')
    }

    const res = await fetch(`/api/accidents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formattedAccident),
    });
    return await res.json();
  },

  getCampagnes: async () => {
    const res = await fetch(`/api/campagnes`);
    return await res.json();
  },

  addCampagne: async (campagne) => {
    const formattedCampagne = {
      ...campagne,
      startDate: format(new Date(campagne.startDate), 'yyyy-MM-dd'),
      endDate: format(new Date(campagne.endDate), 'yyyy-MM-dd')
    };

    const res = await fetch(`/api/campagnes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formattedCampagne),
    });
    return await res.json();
  },
  // getStats: async () => {
  //   const res = await fetch(`${API_URL}/stats`);
  //   return await res.json();
  // },

  // // Nouvelles méthodes pour l'approche optimisée
  // getSafetyMetrics: async () => {
  //   const res = await fetch(`${API_URL}/safetyMetrics`);
  //   return await res.json();
  // },

  // getTimeSeriesData: async (startDate, endDate) => {
  //   const res = await fetch(
  //     `${API_URL}/safety-timeline?start=${startDate}&end=${endDate}`
  //   );
  //   return await res.json();
  // },

  // refreshMetrics: async () => {
  //   const res = await fetch(`${API_URL}/safety-metrics/refresh`, {
  //     method: 'POST'
  //   });
  //   return await res.json();
  // }
};

export const calculateSafetyStats = (accidents, startDate, baseDate = new Date()) => {
  if (!accidents || accidents.length === 0) {
    const totalDays = Math.floor((baseDate - new Date(startDate)) / (1000 * 60 * 60 * 24));
    return {
      currentDaysWithoutAccident: totalDays,
      recordDaysWithoutAccident: totalDays,
      totalAccidents: 0
    };
  }

  const sortedAccidents = accidents
    .map(a => ({ ...a, date: new Date(a.date) }))
    .sort((a, b) => a.date - b.date);

  let currentDays = 0;
  let record = 0;
  let lastDate = new Date(startDate);

  sortedAccidents.forEach(acc => {
    const accDate = acc.date;
    for (let d = new Date(lastDate); d < accDate; d.setDate(d.getDate() + 1)) {
      currentDays++;
      if (currentDays > record) record = currentDays;
    }

    currentDays = 0;

    lastDate = new Date(accDate);
    lastDate.setDate(lastDate.getDate() + 1);
  });

  for (let d = new Date(lastDate); d <= baseDate; d.setDate(d.getDate() + 1)) {
    currentDays++;
    if (currentDays > record) record = currentDays;
  }

  return {
    currentDaysWithoutAccident: currentDays,
    recordDaysWithoutAccident: record,
    totalAccidents: accidents.length
  };
};


export const generateTimeSeriesData = (accidents, startDate, endDate) => {
  const data = [];
  const start = new Date(startDate);
  const end = new Date(endDate);

  const sortedAccidents = accidents
    .map(a => ({ ...a, date: new Date(a.date) }))
    .sort((a, b) => a.date - b.date);

  let currentDays = 0;
  let record = 0;

  for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    // Vérifier s'il y a un accident ce jour
    const hasAccident = sortedAccidents.some(acc =>
      acc.date.toDateString() === date.toDateString()
    );

    if (hasAccident) {
      currentDays = 0;
    } else {
      currentDays++;
    }

    if (!hasAccident && currentDays > record) {
      record = currentDays;
    }

    data.push({
      date: date.toISOString().split('T')[0],
      currentDays,
      record,
      hasAccident
    });
  }

  return data;
};

export function getAccidentsByPeriod(accidents, corporate) {
  if(!corporate) return accidents;

  const start = new Date(corporate.startPeriod);
  const end = new Date(corporate.nextPeriod);

  return accidents.filter(a => {
    const date = new Date(a.date);
    return date >= start && date < end;
  })
}
