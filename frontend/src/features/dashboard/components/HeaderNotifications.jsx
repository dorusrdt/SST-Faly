// HeaderNotifications.jsx
import { useState, useRef, useEffect } from "react";
import { useQuickMessage } from "../../quickMessage/QuickMessageContext";

export default function HeaderNotifications({ children }) {
  const { showMessage } = useQuickMessage();
  const [show, setShow] = useState(false);

  const [notifications, setNotifications] = useState([
    { id: 1, message: "Nouvelle campagne lancée", date: new Date().toLocaleString() },
    { id: 2, message: "Mot de passe modifié avec succès", date: new Date().toLocaleString() },
  ]);

  const popupRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setShow(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = (id) => {
    setNotifications((prev) => prev.filter(n => n.id !== id));
    showMessage("Notification marquée comme lue", { className: "bg-green-500" });
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShow(!show)}
        className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition"
      >
        {children || "🔔"}
      </button>

      {show && (
        <div
          ref={popupRef}
          className="absolute right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg z-50
                     w-80 max-w-[90vw] sm:w-80 sm:right-0"
        >
          <div className="p-4">
            <h4 className="font-semibold text-gray-700 mb-2">Notifications</h4>
            {notifications.length === 0 ? (
              <p className="text-gray-500 text-sm">Aucune notification</p>
            ) : (
              <ul className="space-y-2 max-h-60 overflow-y-auto">
                {notifications.map((notif) => (
                  <li
                    key={notif.id}
                    className="flex justify-between items-center bg-gray-50 p-2 rounded hover:bg-gray-100"
                  >
                    <div>
                      <p className="text-sm text-gray-700">{notif.message}</p>
                      <p className="text-xs text-gray-400">{notif.date}</p>
                    </div>
                    <button
                      onClick={() => handleMarkAsRead(notif.id)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Marquer lu
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
