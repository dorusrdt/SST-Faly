import { useState, useCallback } from "react";
import QuickMessage from "./QuickMessage";
import { QuickMessageContext } from "./QuickMessageContext";

export default function QuickMessageProvider({ children }) {
  const [message, setMessage] = useState("");
  const [show, setShow] = useState(false);
  const [className, setClassName] = useState("");

  const showMessage = useCallback((msg, options = {}) => {
    setMessage(msg);
    setClassName(options.className || "bg-blue-500");
    setShow(true);
  }, []);

  const handleClose = () => {
    setShow(false);
  };

  return (
    <QuickMessageContext.Provider value={{ showMessage }}>
      {children}
      <QuickMessage
        message={message}
        show={show}
        onClose={handleClose}
        className={className}
      />
    </QuickMessageContext.Provider>
  );
}
