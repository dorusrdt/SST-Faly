import { format } from 'date-fns';
import { useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { useCorporate } from "../corporate/CorporateContext";
import { useQuickMessage } from "../quickMessage/QuickMessageContext";
import { useNavigate } from "react-router-dom";
import { CircleCheck ,ArrowLeft } from "lucide-react";
import Input from "../../components/Input";
import Button from "../../components/Button";
import Checkbox from "../../components/Checkbox";
import Tooltip from "../../components/ToolTip";
import LoadingScreen from "../../components/LoadingScreen";
import checkValidPassword from "../../utils/checkValidPassword";

function RegisterPage() {
  const [corporateName, setCorporateName] = useState("");
  const [period, setPeriod] = useState("");
  const [lastAccidentDate, setLastAccidentDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [superAdminName, setSuperAdminName] = useState("");
  const [superAdminMdp, setSuperAdminMdp] = useState("");
  const [superAdminMdpConfirm, setSuperAdminMdpConfirm] = useState("");

  const [initialLoading, setInitialLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const { showMessage } = useQuickMessage();
  const navigate = useNavigate();
  const { corporate } = useCorporate();
  const auth = useAuth();

  useEffect(() => {
    setInitialLoading(true);
    setTimeout(() => setInitialLoading(false), 500);
  }, []);

  const handleSignUp = async (e) => {
    e.preventDefault();

    if (submitting) return;

    if (
      corporateName === "" ||
      period === "" ||
      lastAccidentDate === "" ||
      superAdminName === "" ||
      superAdminMdp === "" ||
      superAdminMdpConfirm === ""
    ) {
      showMessage("Veuillez remplir tous les champs", {className:"bg-orange-500"});
      return;
    }

    if (superAdminMdp !== superAdminMdpConfirm) {
      showMessage("Les mots de passe ne correspondent pas", {className:"bg-orange-500"});
      return;
    }

    if(!checkValidPassword(superAdminMdp)) {
      showMessage("Mot de passe invalide, assurez vous que le mot de passe contient au moins 8 caractères, une majuscule, une minuscule et un chiffre", {className:"bg-orange-500"});
      return;
    }

    setSubmitting(true);
    const startTime = new Date().getTime();
    try {
      const result = await auth.register({
        corporateName: corporateName.trim(),
        period: parseInt(period),
        lastAccidentDate,
        superAdminName: superAdminName.trim(),
        superAdminMdp,
      });

      if (result.success) {
        showMessage("Inscription réussie !", {className:"bg-green-500"});
        setTimeout(() => {
          navigate("/login");
        }, 1000);
      } else {
        showMessage("Une erreur est survenue lors de l'inscription", {className:"bg-red-500"});
        console.error(result.error);
      }
    } catch (error) {
      showMessage("Une erreur est survenue lors de l'inscription", {className:"bg-red-500"});
      console.error(error);
    } finally {
      const elapsed = new Date().getTime() - startTime;
      const minDelay = 500;
      if (elapsed < minDelay) {
        setTimeout(() => {
          setSubmitting(false);
        }, minDelay - elapsed);
      } else {
        setSubmitting(false);
      }
    }
  };

  if(initialLoading || submitting) return <LoadingScreen />

  if (auth.superAdminExists && !auth.isAuthenticated) {
    return (
      <div className="flex h-screen max-w-screen">
        <div className="w-full flex flex-col justify-center items-center bg-white p-8">
          <CircleCheck
            className="w-32 h-32 text-[var(--primary-color)] animate-pulse"
            strokeWidth={1.2}
          />
          <h1 className="mt-8 text-4xl xl:text-6xl text-[var(--h1-color)] font-[Jost] font-bold mb-4 text-center">
            Inscription réussie
          </h1>
          <p className="mb-5 text-center whitespace-wrap">
            Inscription réussie pour l'entreprise{" "}
            <span className="text-[var(--text-color)] font-bold">
              {corporate?.name || ""}
            </span>
            .
          </p>
          <p className="mt-1 mb-5 text-center whitespace-wrap w-1/2 md:w-1/4">
            Demander à l'administrateur du platforme de vous créer un compte.
          </p>

          <Button onClick={() => navigate("/login")} className="flex items-center space-x-2">
            <ArrowLeft className="w-5 h-5 mr-2 md:mr-4" /> Se connecter
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen max-w-screen">
      <div className="hidden w-1/2 lg:flex items-center justify-center fixed left-0 h-screen">
        <div className="relative bg-gray-200 w-17/18 h-17/18 flex items-center justify-center rounded-2xl">
          <div className="h-full w-full">
            <img src="/src/assets/img/img2.jpg" alt="" className="object-cover h-full w-full rounded-2xl"/>
          </div>
          <div className="absolute bg-gradient-to-t from-indigo-500 from-5% to-transparent to-50% p-10 top-0 left-0 bottom-0 right-0 rounded-2xl flex flex-col justify-end-safe">
            <p className="block font-medium font-[Rubik] text-lg text-white w-3/4">
              « Donnez plus de valeur à votre organisation en anticipant et en suivant vos accidents. »
            </p>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex flex-col justify-between items-start bg-white md:p-8 mt-6 absolute right-0">
        <form
          onSubmit={handleSignUp}
          className="w-3/4 max-w-md flex flex-col items-center self-center"
        >
          <h1 className="text-4xl xl:text-6xl text-[var(--h1-color)] font-[Jost] font-bold mb-4">
            S'inscrire
          </h1>
          <p className="mb-8 md:mb-16 text-center whitespace-wrap">
            Commencez par créer un compte pour accéder à toutes les
            fonctionnalités du plateforme.
          </p>

          <div className="mb-6 w-full">
            <label className="block font-semibold font-[Rubik] text-lg xl:text-2xl text-[var(--h2-color)]">
              Nom de l'entreprise
            </label>
            <Input
              type="text"
              placeholder="Signa Tech"
              tabIndex={1}
              onChange={(e) => setCorporateName(e.target.value)}
            />
          </div>

          <div className="mb-6 w-full">
            <p className="block font-semibold font-[Rubik] text-lg xl:text-2xl text-[var(--h2-color)]">
              Information sur la campagne
            </p>

            <div className="flex md:flex-row flex-col justify-between items-start">
              <div className="w-full">
                <Tooltip message="Les données en relation seront synchronisées automatiquement">
                  <p className="my-3">Période de référence</p>
                </Tooltip>
                <input
                  type="radio"
                  name="period"
                  value="1"
                  id="period-1"
                  className="mr-2"
                  tabIndex={2}
                  onClick={(e) => {
                    if (e.target.checked) {
                      setPeriod(1);
                    }
                  }}
                />
                <label htmlFor="period-1">1 mois</label>
                <br />
                <input
                  type="radio"
                  name="period"
                  value="3"
                  id="period-3"
                  className="mr-2 mt-2"
                  tabIndex={3}
                  onClick={(e) => {
                    if (e.target.checked) {
                      setPeriod(3);
                    }
                  }}
                />
                <label htmlFor="period-3">3 mois</label>
              </div>

              <div className="w-full mt-2 md:mt-0">
                <Tooltip message="La date de début des comptes et de rafraîchissement de la période de référence">
                  <p className="my-3">Date du dernier accident</p>
                </Tooltip>
                <div className="flex flex-col justify-between items-start">
                  <div>
                    <Checkbox
                      label="Oublié"
                      type="checkbox"
                      id="last-accident"
                      className="mr-2"
                      tabIndex={4}
                      onChange={(e) => {
                        disableDateInput(e.target.checked);
                        setLastAccidentDate(format(new Date(), 'yyyy-MM-dd'));
                      }}
                    />
                  </div>
                  <Input
                    label="Date"
                    type="date"
                    value={lastAccidentDate}
                    tabIndex={5}
                    placeholder="Date du dernier accident"
                    id="last-accident-date"
                    onChange={(e) => {
                      setLastAccidentDate(format(new Date(e.target.value), 'yyyy-MM-dd'));
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mb-6 w-full">
            <label className="block font-semibold font-[Rubik] text-lg xl:text-2xl text-[var(--h2-color)]">
              Nom de l'administrateur
            </label>
            <Input
              type="text"
              placeholder="John Doe"
              tabIndex={6}
              onChange={(e) => {
                setSuperAdminName(e.target.value);
              }}
            />
          </div>

          <div className="mb-6 w-full">
            <label className="block font-semibold font-[Rubik] text-lg xl:text-2xl text-[var(--h2-color)]">
              Mot de passe
            </label>
            <Input
              type="password"
              placeholder="********"
              tabIndex={7}
              onChange={(e) => {
                setSuperAdminMdp(e.target.value);
              }}
            />
          </div>

          <div className="mb-6 w-full">
            <label className="block font-semibold font-[Rubik] text-lg xl:text-2xl text-[var(--h2-color)]">
              Confirmation du mot de passe
            </label>
            <Input
              type="password"
              placeholder="********"
              tabIndex={8}
              onChange={(e) => {
                setSuperAdminMdpConfirm(e.target.value);
              }}
            />
          </div>

          <div className="mb-6 w-full flex flex-row gap-10">
            <Button type="submit" className="w-full mb-6" tabIndex={9}>
              S'inscrire
            </Button>
            <Button type="reset" className="w-full mb-6" color="red" tabIndex={10}>
              Réinitialiser
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RegisterPage;

function disableDateInput(isChecked) {
  const dateInput = document.querySelector("#last-accident-date");
  if (isChecked) {
    dateInput.style.opacity = 0.2;
    dateInput.disabled = true;
  } else {
    dateInput.style.opacity = 1;
    dateInput.disabled = false;
  }
}
