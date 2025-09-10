import { createContext, useContext } from "react";

export const CorporateContext = createContext();

export const useCorporate = () => {
  const context = useContext(CorporateContext);
  if (!context)
    throw new Error("useCorporate must be used within a CorporateProvider");
  return context;
};
