import { useAuth } from "../../auth/AuthContext";
import { LogOut, BellIcon, Settings } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import { useCorporate } from "../../corporate/CorporateContext";
import { useQuickMessage } from "../../quickMessage/QuickMessageContext";
import HeaderSettingsModal from "./HeaderSettingsModal";
import HeaderNotifications from "./HeaderNotifications";
import Tooltip from "../../../components/ToolTip";

export default function Header() {
  const today = format(new Date(), "PPPP", { locale: fr }).toUpperCase();
  const auth = useAuth();
  const { corporate } = useCorporate();
  const navigate = useNavigate();
  const { showMessage } = useQuickMessage();

  const currentPeriod =
    corporate?.startDate && corporate?.nextPeriod
      ? `${format(new Date(corporate.startPeriod), "dd MMMM yyyy", { locale: fr })} - ${format(new Date(corporate.nextPeriod), "dd MMMM yyyy", { locale: fr })}`
      : "Période non définie";

  return (
    <header className="md:flex-row flex flex-col gap-5 items-center justify-between bg-white shadow-md py-4 px-8 rounded-2xl">
      <div className="flex items-center gap-2 text-gray-700">
        <p>
          Bonjour <span className="font-semibold text-gray-900">{auth.user.name}</span>
        </p>
      </div>

      <span className="text-[var(--h1-color)] text-lg md:text-2xl font-semibold font-[Jost] text-center">
        {today}
      </span>

      <span className="hidden md:inline">
        Période actuelle : {currentPeriod}
      </span>

      <div className="flex items-center gap-2">

        <HeaderNotifications>
          <Tooltip message="Notifications" position="bottom">
            <BellIcon size={20} />
          </Tooltip>
        </HeaderNotifications>

        <HeaderSettingsModal>
          <Tooltip message="Paramètres" position="bottom">
            <Settings size={20} />
          </Tooltip>
        </HeaderSettingsModal>

        <Tooltip message="Se déconnecter" position="bottom">
          <button
            className="p-2 rounded-full bg-red-500 hover:bg-red-600 text-white transition"
            onClick={() => {
              auth.logout();
              navigate("/login");
              showMessage("Vous êtes déconnecté", {className: "bg-blue-500"});
            }}
            title="Se déconnecter"
          >
            <LogOut size={20} />
          </button>
        </Tooltip>
      </div>
    </header>
  );
}
