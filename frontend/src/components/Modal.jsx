import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function Modal({ show, onClose, children }) {
  const modalRef = useRef(null);

  // Close on ESC
  useEffect(() => {
    if (!show) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [show, onClose]);

  // Focus trap
  useEffect(() => {
    if (!show) return;
    const modal = modalRef.current;

    // focus modal on open
    modal.focus();

    const handleFocus = (e) => {
      if (modal && !modal.contains(e.target)) {
        e.stopPropagation();
        modal.focus();
      }
    };

    document.addEventListener("focusin", handleFocus);
    return () => document.removeEventListener("focusin", handleFocus);
  }, [show]);

  if (!show) return null;

  return (
    <>
      {/* Modal */}
      <div
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
      >
        <div
          ref={modalRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 relative focus:outline-none"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-gray-500 hover:text-gray-700 transition"
          >
            <X size={30} />
          </button>

          {children}
        </div>
      </div>

      {/* Backdrop */}
      <div
        onClick={onClose}
        tabIndex={-1}
        aria-hidden="true"
        className="fixed inset-0 bg-black/50 z-40 transition-opacity"
      />
    </>
  );
}
