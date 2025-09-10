// src/services/exportService.js
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import Papa from "papaparse";

export const exportService = {

  // --- Récupérer tous les accidents ---
  getAccidents: async () => {
    const res = await fetch(`/api/accidents`);
    if (!res.ok) throw new Error("Erreur lors de la récupération des accidents");
    return await res.json();
  },

  // --- Récupérer toutes les campagnes ---
  getCampagnes: async () => {
    const res = await fetch(`/api/campagnes`);
    if (!res.ok) throw new Error("Erreur lors de la récupération des campagnes");
    return await res.json();
  },

  // --- Grouper tous les mois de l'année ---
  groupByMonth: (accidents, year) => {
    const months = {};
    for (let m = 0; m < 12; m++) {
      const key = `${m + 1}-${year}`;
      months[key] = [];
    }

    accidents.forEach(a => {
      const d = new Date(a.date);
      if (d.getFullYear() === year) {
        const key = `${d.getMonth() + 1}-${year}`;
        months[key].push(a);
      }
    });

    return months;
  },

  // --- Résumer un mois ---
  summarizeMonth: (accidentsInMonth, campagnes, monthIndex, year) => {
    const monthStart = new Date(year, monthIndex, 1);
    const monthEnd = new Date(year, monthIndex + 1, 0);

    const summary = {
      totalAccidents: accidentsInMonth.length,
      accidentsAvecArret: accidentsInMonth.filter(a => a.stopWork).length,
      accidentsSansArret: accidentsInMonth.filter(a => !a.stopWork).length,
      nature: {
        chutes: accidentsInMonth.filter(a => a.nature === "chute").length,
        coupures: accidentsInMonth.filter(a => a.nature === "coupure").length,
        brulures: accidentsInMonth.filter(a => a.nature === "brulure").length,
        autres: accidentsInMonth.filter(a => !["chute","coupure","brulure"].includes(a.nature)).length
      },
      gravite: {
        legere: accidentsInMonth.filter(a => a.severity === "faible").length,
        moyenne: accidentsInMonth.filter(a => a.severity === "moyen").length,
        grave: accidentsInMonth.filter(a => a.severity === "grave").length
      },
      dernierAccident: accidentsInMonth.length > 0
        ? new Date(Math.max(...accidentsInMonth.map(a => new Date(a.date))))
        : null,
      joursSansAccident: 0,
      recordJoursSansAccident: 0,
      campagne: { nombre: 0, debut: null, fin: null }
    };

    // --- Calcul record et jours sans accident ---
    if (accidentsInMonth.length) {
      const sorted = accidentsInMonth.map(a => new Date(a.date)).sort((a,b) => a-b);
      let max = 0;
      let start = new Date(monthStart);
      sorted.forEach(date => {
        const diff = Math.floor((date - start)/(1000*60*60*24));
        if(diff > max) max = diff;
        start = new Date(date.getTime() + 24*60*60*1000);
      });

      const lastDiff = Math.floor((monthEnd - start)/(1000*60*60*24));
      if(lastDiff > max) max = lastDiff;

      summary.joursSansAccident = Math.floor((new Date() - sorted[sorted.length-1])/(1000*60*60*24));
      summary.recordJoursSansAccident = max;
    }

    // --- Campagnes du mois ---
    const campagnesMois = campagnes.filter(c => {
      const start = new Date(c.startDate);
      const end = new Date(c.endDate);
      return start <= monthEnd && end >= monthStart;
    });

    if (campagnesMois.length) {
      summary.campagne.nombre = campagnesMois.length;
      summary.campagne.debut = new Date(Math.min(...campagnesMois.map(c => new Date(c.startDate))));
      summary.campagne.fin = new Date(Math.max(...campagnesMois.map(c => new Date(c.endDate))));
    }

    return summary;
  },

  // --- Tri des mois ---
  sortMonthKeys: (grouped) => {
    return Object.keys(grouped).sort((a, b) => {
      const [monthA, yearA] = a.split("-").map(Number);
      const [monthB, yearB] = b.split("-").map(Number);
      return new Date(yearA, monthA - 1) - new Date(yearB, monthB - 1);
    });
  },

  // --- Export Excel par mois ---
  exportMonthlyExcel: async (year, filename = "export.xlsx") => {
    const accidents = await exportService.getAccidents();
    const campagnes = await exportService.getCampagnes();
    const grouped = exportService.groupByMonth(accidents, year);
    const sortedKeys = exportService.sortMonthKeys(grouped);

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Accidents par mois");

    sheet.columns = [
      { header: "Mois/Année", key: "mois", width: 15 },
      { header: "Nombre Total d'accidents", key: "totalAccidents", width: 20 },
      { header: "Accidents avec arret", key: "avecArret", width: 20 },
      { header: "Accidents sans arret", key: "sansArret", width: 20 },
      { header: "Nature - Chutes", key: "natureChutes", width: 12 },
      { header: "Nature - Coupures", key: "natureCoupures", width: 12 },
      { header: "Nature - Brulures", key: "natureBrulures", width: 12 },
      { header: "Nature - Autres", key: "natureAutres", width: 12 },
      { header: "Gravité - Légère", key: "graviteLegere", width: 12 },
      { header: "Gravité - Moyenne", key: "graviteMoyenne", width: 12 },
      { header: "Gravité - Grave", key: "graviteGrave", width: 12 },
      { header: "Date du dernier accident", key: "dernierAccident", width: 20 },
      { header: "Nombre de jours sans accident", key: "joursSansAccident", width: 20 },
      { header: "Record de jours sans accident", key: "recordJours", width: 20 },
      { header: "Campagne - Nombre", key: "campagneNombre", width: 15 },
      { header: "Campagne - Début", key: "campagneDebut", width: 15 },
      { header: "Campagne - Fin", key: "campagneFin", width: 15 },
    ];

    sortedKeys.forEach(key => {
      const [monthIndex] = key.split("-").map(Number);
      const summary = exportService.summarizeMonth(grouped[key], campagnes, monthIndex - 1, year);
      sheet.addRow({
        mois: key,
        totalAccidents: summary.totalAccidents,
        avecArret: summary.accidentsAvecArret,
        sansArret: summary.accidentsSansArret,
        natureChutes: summary.nature.chutes,
        natureCoupures: summary.nature.coupures,
        natureBrulures: summary.nature.brulures,
        natureAutres: summary.nature.autres,
        graviteLegere: summary.gravite.legere,
        graviteMoyenne: summary.gravite.moyenne,
        graviteGrave: summary.gravite.grave,
        dernierAccident: summary.dernierAccident ? summary.dernierAccident.toLocaleDateString() : "",
        joursSansAccident: summary.joursSansAccident,
        recordJours: summary.recordJoursSansAccident,
        campagneNombre: summary.campagne.nombre,
        campagneDebut: summary.campagne.debut ? summary.campagne.debut.toLocaleDateString() : "",
        campagneFin: summary.campagne.fin ? summary.campagne.fin.toLocaleDateString() : ""
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, filename);
  },

  // --- Export CSV par mois ---
  exportMonthlyCSV: async (year, filename = "export.csv") => {
    const accidents = await exportService.getAccidents();
    const campagnes = await exportService.getCampagnes();
    const grouped = exportService.groupByMonth(accidents, year);
    const sortedKeys = exportService.sortMonthKeys(grouped);

    const rows = sortedKeys.map(key => {
      const [monthIndex] = key.split("-").map(Number);
      const summary = exportService.summarizeMonth(grouped[key], campagnes, monthIndex - 1, year);
      return {
        "Mois/Année": key,
        "Nombre Total d'accidents": summary.totalAccidents,
        "Accidents avec arret": summary.accidentsAvecArret,
        "Accidents sans arret": summary.accidentsSansArret,
        "Nature - Chutes": summary.nature.chutes,
        "Nature - Coupures": summary.nature.coupures,
        "Nature - Brulures": summary.nature.brulures,
        "Nature - Autres": summary.nature.autres,
        "Gravité - Légère": summary.gravite.legere,
        "Gravité - Moyenne": summary.gravite.moyenne,
        "Gravité - Grave": summary.gravite.grave,
        "Date du dernier accident": summary.dernierAccident ? summary.dernierAccident.toLocaleDateString() : "",
        "Nombre de jours sans accident": summary.joursSansAccident,
        "Record de jours sans accident": summary.recordJoursSansAccident,
        "Campagne - Nombre": summary.campagne.nombre,
        "Campagne - Début": summary.campagne.debut ? summary.campagne.debut.toLocaleDateString() : "",
        "Campagne - Fin": summary.campagne.fin ? summary.campagne.fin.toLocaleDateString() : ""
      };
    });

    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, filename);
  },

  // --- Export JSON par mois ---
  exportMonthlyJSON: async (year, filename = "export.json") => {
    const accidents = await exportService.getAccidents();
    const campagnes = await exportService.getCampagnes();
    const grouped = exportService.groupByMonth(accidents, year);
    const sortedKeys = exportService.sortMonthKeys(grouped);

    const json = sortedKeys.map(key => {
      const [monthIndex] = key.split("-").map(Number);
      const summary = exportService.summarizeMonth(grouped[key], campagnes, monthIndex - 1, year);
      return {
        mois: key,
        totalAccidents: summary.totalAccidents,
        accidentsAvecArret: summary.accidentsAvecArret,
        accidentsSansArret: summary.accidentsSansArret,
        nature: summary.nature,
        gravite: summary.gravite,
        dernierAccident: summary.dernierAccident ? summary.dernierAccident.toISOString().split("T")[0] : null,
        joursSansAccident: summary.joursSansAccident,
        recordJoursSansAccident: summary.recordJoursSansAccident,
        campagne: {
          nombre: summary.campagne.nombre,
          debut: summary.campagne.debut ? summary.campagne.debut.toISOString().split("T")[0] : null,
          fin: summary.campagne.fin ? summary.campagne.fin.toISOString().split("T")[0] : null
        }
      };
    });

    const blob = new Blob([JSON.stringify(json, null, 2)], { type: "application/json" });
    saveAs(blob, filename);
  },

  // --- Export Excel par plage de dates ---
  exportDateRangeExcel: async (startDate, endDate, filename = "export.xlsx") => {
    const accidents = await exportService.getAccidents();
    const campagnes = await exportService.getCampagnes();

    // Filtrer et trier du plus récent au plus ancien
    const filteredAccidents = accidents
      .filter(a => {
        const d = new Date(a.date);
        return d >= new Date(startDate) && d <= new Date(endDate);
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Accidents par date");

    sheet.columns = [
      { header: "Numero", key: "id", width: 10 },
      { header: "Date", key: "date", width: 15 },
      { header: "Type de l'accident", key: "type", width: 20 },
      { header: "Nature de l'accident", key: "nature", width: 20 },
      { header: "Gravité", key: "severity", width: 12 },
      { header: "Jours sans accidents écoulé", key: "joursSansAccident", width: 25 },
      { header: "Campagne active", key: "campagne", width: 25 },
    ];

    filteredAccidents.forEach(acc => {
      const activeCampagnes = campagnes
        .filter(c => new Date(c.startDate) <= new Date(acc.date) && new Date(c.endDate) >= new Date(acc.date))
        .map(c => c.name)
        .join(", ") || "Aucune";

      const accidentDate = new Date(acc.date);
      const previousAccidents = accidents
        .filter(a => new Date(a.date) < accidentDate)
        .map(a => new Date(a.date))
        .sort((a,b) => b - a);
      const lastAccDate = previousAccidents[0] || accidentDate;
      const joursSans = Math.floor((accidentDate - lastAccDate) / (1000 * 60 * 60 * 24));

      sheet.addRow({
        id: acc.id,
        date: accidentDate.toLocaleDateString("fr-FR"),
        type: acc.type,
        nature: acc.nature,
        severity: acc.severity,
        joursSansAccident: joursSans,
        campagne: activeCampagnes
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, filename);
  },

  // --- Export CSV par plage de dates ---
  exportDateRangeCSV: async (startDate, endDate, filename = "export.csv") => {
    const accidents = await exportService.getAccidents();
    const campagnes = await exportService.getCampagnes();

    const filteredAccidents = accidents
      .filter(a => {
        const d = new Date(a.date);
        return d >= new Date(startDate) && d <= new Date(endDate);
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    const rows = filteredAccidents.map(acc => {
      const activeCampagnes = campagnes
        .filter(c => new Date(c.startDate) <= new Date(acc.date) && new Date(c.endDate) >= new Date(acc.date))
        .map(c => c.name)
        .join(", ") || "Aucune";

      const accidentDate = new Date(acc.date);
      const previousAccidents = accidents
        .filter(a => new Date(a.date) < accidentDate)
        .map(a => new Date(a.date))
        .sort((a,b) => b - a);
      const lastAccDate = previousAccidents[0] || accidentDate;
      const joursSans = Math.floor((accidentDate - lastAccDate)/(1000*60*60*24));

      return {
        Numero: acc.id,
        Date: accidentDate.toLocaleDateString("fr-FR"),
        "Type de l'accident": acc.type,
        "Nature de l'accident": acc.nature,
        Gravité: acc.severity,
        "Jours sans accidents écoulé": joursSans,
        "Campagne active": activeCampagnes
      };
    });

    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, filename);
  },

  // --- Export JSON par plage de dates ---
  exportDateRangeJSON: async (startDate, endDate, filename = "export.json") => {
    const accidents = await exportService.getAccidents();
    const campagnes = await exportService.getCampagnes();

    const filteredAccidents = accidents
      .filter(a => {
        const d = new Date(a.date);
        return d >= new Date(startDate) && d <= new Date(endDate);
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    const json = filteredAccidents.map(acc => {
      const activeCampagnes = campagnes
        .filter(c => new Date(c.startDate) <= new Date(acc.date) && new Date(c.endDate) >= new Date(acc.date))
        .map(c => c.name);

      const accidentDate = new Date(acc.date);
      const previousAccidents = accidents
        .filter(a => new Date(a.date) < accidentDate)
        .map(a => new Date(a.date))
        .sort((a,b) => b - a);
      const lastAccDate = previousAccidents[0] || accidentDate;
      const joursSans = Math.floor((accidentDate - lastAccDate)/(1000*60*60*24));

      return {
        id: acc.id,
        date: accidentDate.toISOString().split("T")[0],
        type: acc.type,
        nature: acc.nature,
        severity: acc.severity,
        joursSansAccident: joursSans,
        campagnesActives: activeCampagnes
      };
    });

    const blob = new Blob([JSON.stringify(json, null, 2)], { type: "application/json" });
    saveAs(blob, filename);
  }

};
