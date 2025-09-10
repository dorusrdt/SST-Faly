import { useState, useEffect } from "react";

export default function Tooltip({ message, children, position = "top", className }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer;
    if (visible) {
      timer = setTimeout(() => setVisible(false), 2000);
    }
    return () => clearTimeout(timer);
  }, [visible]);

  // Detect if device is touch (mobile)
  const isTouchDevice = () => {
    return "ontouchstart" in window || navigator.maxTouchPoints > 0;
  };

  const handleClick = () => {
    if (isTouchDevice()) {
      setVisible(true);
    }
  };

  // Dynamically choose position classes
  const positionClasses =
    position === "top"
      ? "bottom-full mb-0 md:mb-3 left-1/2 -translate-x-1/2 -translate-y-1"
      : "top-full -mt-0 md:-mt-3 left-1/2 -translate-x-1/2 translate-y-1";

  return (
    <div
      className="relative flex"
      onClick={handleClick}
      onMouseEnter={() => !isTouchDevice() && setVisible(true)} // hover desktop
      onMouseLeave={() => !isTouchDevice() && setVisible(false)}
    >
      {children}

      <div
        className={`max-w-xs absolute ${positionClasses}
                    px-3 py-2 rounded-md shadow-lg ${className ? className : "bg-gray-700 text-white"} text-sm
                    transition-all duration-300 z-50
                    ${visible ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      >
        {message}
      </div>
    </div>
  );
}
