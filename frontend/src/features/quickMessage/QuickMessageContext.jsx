import { createContext, useContext } from "react";

export const QuickMessageContext = createContext();

export const useQuickMessage = () => {
  const context = useContext(QuickMessageContext);
  if (!context)
    throw new Error("useQuickMessage must be used within a QuickMessageProvider");
  return context;
}
