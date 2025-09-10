import { createContext, useContext } from "react";

export const DashboardContext = createContext();

export const useDashboardContext = () => {
  const context = useContext(DashboardContext);
  if (!context)
    throw new Error("useCorporate must be used within a CorporateProvider");
  return context;
};
