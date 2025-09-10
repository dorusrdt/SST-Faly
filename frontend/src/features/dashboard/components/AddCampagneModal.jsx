import { useState } from "react";
import { HexColorPicker } from "react-colorful";
import Modal from "/src/components/Modal";
import Input from "/src/components/Input";
import Button from "/src/components/Button";
import getRandomColor from "/src/utils/getRandomColor";
import { useDashboardContext } from "../context/DashboardContext";
import { useQuickMessage } from "../../quickMessage/QuickMessageContext";

export default function AddCampagneModal({ className, children, onAdded }) {
  const [show, setShow] = useState(false);
  const [name, setName] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [color, setColor] = useState(getRandomColor());
  const [loading, setLoading] = useState(false);
  const { addCampagne, refreshDashboard } = useDashboardContext();
  const { showMessage } = useQuickMessage();


  const handleSubmit = async () => {
    if (!name || !dateDebut || !dateFin) {
      showMessage("Veuillez remplir tous les champs !", {className: "bg-orange-500"});
      return;
    }
    setLoading(true);

    const startTime = new Date().getTime();

    try {
      const campagne = { name, startDate: dateDebut, endDate: dateFin, color: color};
      await addCampagne(campagne);
      await refreshDashboard();
      showMessage("Campagne ajoutée avec succès", {className: "bg-green-500"});
      setShow(false);
      setName("");
      setDateDebut("");
      setDateFin("");
      setColor(getRandomColor());
      onAdded?.();
    } catch (err) {
      console.error(err);
      showMessage("Erreur lors de l'ajout de la campagne", {className: "bg-red-500"});
    } finally {
      const elapsed = new Date().getTime() - startTime;
      const minDelay = 500;
      if (elapsed < minDelay) {
        setTimeout(()=> setLoading(false), minDelay - elapsed);
      } else {
         setLoading(false);
      }
    }
  };

  return (
    <>
      <button onClick={() => setShow(true)} className={className}>
        {children}
      </button>

      <Modal show={show} onClose={() => {
        setShow(false);
        setName("");
        setDateDebut("");
        setDateFin("");
        setColor(getRandomColor());
        onAdded?.();
      }}>
        <div className="p-6 space-y-6">
          <h3 className="text-2xl font-bold text-gray-800">Ajouter une campagne</h3>
          <p className="text-sm text-gray-500">Renseignez les informations concernant la campagne.</p>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom de la campagne</label>
              <Input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="La terre verte"/>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de début</label>
              <Input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)}/>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin</label>
              <Input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)}/>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Couleur</label>
              <div className="flex justify-center items-center space-x-4">
                  <div
                    className="w-10 h-10 rounded-lg border"
                    style={{ backgroundColor: color }}
                  ></div>

                  <HexColorPicker color={color} onChange={setColor} />
                </div>
            </div>
          </div>

          <Button
            onClick={handleSubmit}
            className="w-full text-white font-semibold"
            disabled={loading}
          >
            {loading && (
              <svg
                className="animate-spin h-5 w-5 text-white absolute"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 100 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z"
                ></path>
              </svg>
            )}
            {loading ? "Ajout en cours..." : "Ajouter la campagne"}
          </Button>
        </div>
      </Modal>
    </>
  );
}
