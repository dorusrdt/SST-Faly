import AddAccidentModal from "./AddAccidentModal";
import AddCampagneModal from "./AddCampagneModal";

export default function DashboardActions() {

  return (
    <div className="flex justify-center gap-6">
      <AddAccidentModal className="w-full px-4 py-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold text-lg">
          Ajouter un accident
      </AddAccidentModal>
      <AddCampagneModal className="w-full px-4 py-4 bg-green-500 text-white rounded-lg hover:bg-green-600 font-semibold text-lg">
          Ajouter une campagne
      </AddCampagneModal>
    </div>
  );
}
