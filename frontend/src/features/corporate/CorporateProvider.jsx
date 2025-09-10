// features/corporate/CorporateProvider.jsx
import { useEffect, useState } from "react";
import { CorporateContext } from "./CorporateContext";
import { corporateService } from "./corporateService";
import { useAuth } from "../auth/AuthContext";

export default function CorporateProvider({ children }) {
  const [corporate, setCorporate] = useState(null);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, user } = useAuth();

  const fetchCorporate = async () => {
    try {
      setLoading(true);
      const data = await corporateService.getCorporate();
      setCorporate(data);
    } catch (err) {
      console.error("Erreur CorporateProvider:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCorporate();
  }, []);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchCorporate();
    } else if (!isAuthenticated) {
      setCorporate(null);
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  const refreshCorporate = async () => {
    try {
      setLoading(true);
      const data = await corporateService.refreshCorporate();
      setCorporate(data);
    } catch (err) {
      console.log("Erreur CorporateProvider:", err);
    } finally {
      setLoading(false);
    }
  };

  const refetchCorporate = async () => {
    await fetchCorporate();
  };

  return (
    <CorporateContext.Provider value={{
      corporate,
      setCorporate,
      refreshCorporate,
      refetchCorporate,
      loading }}>
      {children}
    </CorporateContext.Provider>
  );
}
