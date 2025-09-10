import { useEffect, useState } from "react";

export default function QuickMessage({ message, show, onClose, className }) {
  const [visible, setVisible] = useState(show);

  useEffect(() => {
    if (show) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onClose, 400); // attendre la fin de l’animation
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  return (
    <div
      className={`text-center font-semibold fixed top-4 left-1/2 transform -translate-x-1/2
                  px-6 py-3 rounded-xl shadow-lg z-50 transition-all duration-300
                  ${visible ? "translate-y-0 opacity-100" : "-translate-y-20 opacity-0"}
                  ${className} text-white`}
    >
      {message}
    </div>
  );
}
