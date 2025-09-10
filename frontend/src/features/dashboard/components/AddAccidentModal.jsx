import { useState } from "react";
import { format } from "date-fns";
import Modal from "/src/components/Modal";
import Input from "/src/components/Input";
import Button from "/src/components/Button";
import { useDashboardContext } from "../context/DashboardContext"
import { useQuickMessage } from "../../quickMessage/QuickMessageContext";
import { useCorporate } from "../../corporate/CorporateContext";

export default function AddAccidentModal({ className, children, onAdded }) {
  const [show, setShow] = useState(false);
  const [date, setDate] = useState("");
  const [type, setType] = useState("avec arrêt");
  const [severity, setSeverity] = useState("faible");
  const [nature, setNature] = useState("coupure");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const {addAccident, refreshDashboard}= useDashboardContext();
  const { showMessage } = useQuickMessage();
  const { corporate } = useCorporate();



  const handleSubmit = async () => {
    if (!date) {
      showMessage("Vous devez entrer une date!", {className:"bg-orange-500"});
      return;
    }

    if(date < corporate.startDate){
      showMessage("La date doit être supérieure à la date d'inscription dans ce platforme", {className:"bg-orange-500"});
      return;
    }

    setLoading(true);

    let desc = description;
    if (!desc){
      desc = `Accident du ${format(new Date(date), 'dd/MM/yyyy')}`;
      setDescription(desc);
    }

    const startTime = new Date().getTime();

    try {
      const accident = { date, type, severity, nature, description:desc };
      await addAccident(accident);
      await refreshDashboard();
      showMessage("Accident ajouté avec succès", {className:"bg-green-500"});
      setShow(false);
      setDate("");
      setType("avec arrêt");
      setSeverity("faible");
      setNature("coupure");
      setDescription("");
      onAdded?.();
    } catch (err) {
      console.error(err);
      showMessage("Erreur lors de l'ajout de l'accident", {className:"bg-red-500"});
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

      <Modal show={show} onClose={() => setShow(false)}>
        <div className="space-y-4 p-6">
          <h3 className="font-semibold text-gray-800 text-lg mb-4">Ajouter un accident</h3>

          <div>
            <label className="block text-sm font-medium text-gray-700">Date</label>
            <Input type="date" value={date} onChange={(e) => {
              if (new Date(e.target.value) > new Date()) {
                showMessage("La date ne peut pas être dans le futur", {className:"bg-orange-500"});
              } else {
                setDate(e.target.value);
              }
            }} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2">
              <option value="avec arrêt">Avec arrêt</option>
              <option value="sans arrêt">Sans arrêt</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Gravité</label>
            <select value={severity} onChange={(e) => setSeverity(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2">
              <option value="faible">Légère</option>
              <option value="moyen">Moyenne</option>
              <option value="grave">Grave</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Nature</label>
            <select value={nature} onChange={(e) => setNature(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2">
              <option value="coupure">Coupure</option>
              <option value="brulures">Brûlures</option>
              <option value="chute">Chute</option>
              <option value="autres">Autres</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              rows={3}
              placeholder="Décrire l'accident"
            />
          </div>

          <Button onClick={handleSubmit} className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={loading}>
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
            {loading ? "Ajout en cours..." : "Ajouter"}
          </Button>

        </div>
      </Modal>
    </>
  );
}
