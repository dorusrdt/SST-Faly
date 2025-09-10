import { Ghost, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Button from "./components/Button";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-screen items-center justify-center p-10 ">
      <div className="flex flex-col items-center space-y-6 animate-fade-in">
        <Ghost
          className="w-32 h-32 text-[var(--primary-color)] animate-bounce"
          strokeWidth={1.2}
        />

        <h1 className="text-[var(--text-color)] text-4xl xl:text-6xl font-extrabold tracking-widest">404</h1>
        <p className="text-xl text-gray-500 text-center">
          Oops... La page que vous cherchez n'existe pas.
        </p>

        <Button onClick={() => navigate(-1)} className="flex items-center space-x-2">
          <ArrowLeft className="w-5 h-5 mr-2 md:mr-4" /> Retour
        </Button>

      </div>
    </div>
  );
}
