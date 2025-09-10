export default function getFileExportName(format, exportType, year, startDate, endDate, campagne = null, period = null) {
  if (!format || !exportType) {
    throw new Error('Missing required parameters : format and exportTyppe are mandatory');
  }

  let filename = "";

  if(period){
    return;
  }

  if(campagne) {
    filename += `Données_de_la_campagne_${campagne.name}`;
    switch (format) {
      case "excel":
        filename += '.xlsx';
        break;
      case 'csv':
        filename += '.csv';
        break;
      case 'json':
        filename += '.json';
        break;
      default:
        throw new Error('Unsupported export type');
    }
    return filename;
  }

  if(exportType === "parMois") {
    switch (format) {
      case "excel":
        filename += `Données_par_mois_${year}.xlsx`;
        break;
      case 'csv':
        filename += `Données_par_mois_${year}.csv`;
        break;
      case 'json':
        filename += `Données_par_mois_${year}.json`;
        break;
      default:
        throw new Error('Unsupported export type');
    }
    return filename;
  }

  if(exportType === "parDate") {
    switch (format) {
      case "excel":
        filename += `Données_par_jour_${startDate}_${endDate}.xlsx`;
        break;
      case 'csv':
        filename += `Données_par_jour_${startDate}_${endDate}.csv`;
        break;
      case 'json':
        filename += `Données_par_jour_${startDate}_${endDate}.json`;
        break;
      default:
        throw new Error('Unsupported export type');
    }
    return filename;
  }

  throw new Error('Unsupported export type');
}
