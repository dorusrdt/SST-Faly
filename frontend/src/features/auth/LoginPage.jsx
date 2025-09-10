import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { useQuickMessage } from "../quickMessage/QuickMessageContext";
import Input from "../../components/Input";
import Button from "../../components/Button";
import ToolTip from "../../components/ToolTip";
import LoadingScreen from "../../components/LoadingScreen";

function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [initialLoading, setInitialLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const auth = useAuth();
  const navigate = useNavigate();
  const { showMessage } = useQuickMessage();

  useEffect(()=>{
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (auth.isAuthenticated) {
      navigate("/dashboard");
    }
  }, [auth.isAuthenticated, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      showMessage("Nom d'utilisateur et mot de passe requis", { className: "bg-orange-500" });
      return;
    }

    setSubmitting(true);
    const startTime = new Date().getTime();

    try {
      const result = await auth.login(username, password);
      if (result.success) {
        navigate("/dashboard");
      } else if (result.code === "NETWORK_ERROR") {
        console.error("Connexion failed:", result.error);
        showMessage("Connexion impossible, assurez-vous d'être en ligne", { className: "bg-red-500" });
      } else {
        showMessage("Nom d'utilisateur ou mot de passe incorrect", { className: "bg-red-500" });
      }
    } catch (err) {
      console.error(err);
      showMessage("Une erreur est survenue lors de la connexion", { className: "bg-red-500" });
    } finally {
      const elapsed = new Date().getTime() - startTime;
      const minDelay = 500;
      if (elapsed < minDelay) {
        setTimeout(() => setSubmitting(false), minDelay - elapsed);
      } else {
        setSubmitting(false);
      }
    }
  };

  if (initialLoading || submitting) return <LoadingScreen />

  return (
    <div className="flex h-screen max-w-screen relative">

      <div className="w-full lg:w-1/2 flex flex-col justify-between items-start bg-white md:p-8">
        <div className="mt-4">
          <img
            src="/src/assets/img/logo.svg"
            alt="Signa Tech"
            className="ml-8 mt-8 h-10 md:h-12 w-auto"
          />
        </div>

        <form
          onSubmit={handleLogin}
          className="w-3/4 max-w-md flex flex-col items-center self-center"
        >
          <h1 className="text-4xl xl:text-6xl text-[var(--h1-color)] font-[Jost] font-bold mt-10 mb-6">
            Bienvenue
          </h1>
          <p className="mb-12 xl:mb-28 text-center md:whitespace-nowrap">
            Connectez-vous avec votre nom d'utilisateur et mot de passe.
          </p>

          <div className="mb-6 w-full">
            <label className="block font-semibold font-[Rubik] text-lg xl:text-2xl text-[var(--h2-color)]">
              Nom d'utilisateur
            </label>
            <Input
              type="text"
              value={username}
              tabIndex={1}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Entrez votre nom d'utilisateur"
            />
          </div>

          <div className="mb-6 w-full">
            <label className="block font-semibold font-[Rubik] text-lg xl:text-2xl text-[var(--h2-color)]">
              Mot de passe
            </label>
            <Input
              type="password"
              value={password}
              tabIndex={2}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="********"
            />
          </div>

          <ToolTip message="Demander à l'administrateur" position="top">
            <div data-tooltip-id="my-tooltip" className="mb-6 w-full flex justify-center">
              Mot de passe oublié ?
            </div>
          </ToolTip>

          <Button type="submit" className="w-full mb-6" tabIndex={3}>
            Se connecter
          </Button>

          <p className="mb-10 md:mb-32 text-center whitespace-nowrap">
            Une nouvelle entreprise ?{" "}
            <a href="/register" className="text-blue-500 hover:underline" tabIndex={4}>
              S'inscrire
            </a>
          </p>
        </form>

        <div className="self-center md:self-start mb-8 md:mb-0 text-gray-400 text-sm">
          &copy; 2025 Signa Tech. Tous droits réservés.
        </div>
      </div>

      <div className="hidden w-1/2 lg:flex items-center justify-center h-screen fixed right-0">
        <div className="relative bg-gray-200 w-17/18 h-17/18 flex items-center justify-center rounded-2xl">
          <div className="h-full w-full">
            <img src="/src/assets/img/img1.jpg" alt="" className="object-cover h-full w-full rounded-2xl"/>
          </div>
          <div className="absolute bg-gradient-to-t from-indigo-500 from-5% to-transparent to-50% p-10 top-0 left-0 bottom-0 right-0 rounded-2xl flex flex-col justify-end-safe">
            <p className="block font-medium font-[Rubik] text-lg text-white w-3/4">
              « Suivre vos accidents, c’est renforcer la sécurité et créer de la valeur durable. »
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
