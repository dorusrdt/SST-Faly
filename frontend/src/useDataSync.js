import { useEffect, useCallback } from 'react';
import { useAuth } from "./features/auth/AuthContext";
import { useCorporate } from './features/corporate/CorporateContext';
import { useDashboardContext } from './features/dashboard/context/DashboardContext';

export const useDataSync = () => {
  const { isAuthenticated, user } = useAuth();
  const { corporate, refetchCorporate, loading } = useCorporate();
  const { refreshDashboard } = useDashboardContext();

  const syncAllData = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      if (refetchCorporate) {
        await refetchCorporate();
      }

      if (refreshDashboard) {
        await refreshDashboard();
      }
    } catch (error) {
      console.error('Error syncing data:', error);
    }
  }, [isAuthenticated, refetchCorporate, refreshDashboard]);

  useEffect(() => {
    if (isAuthenticated && user) {
      syncAllData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!corporate || loading) return;

    const today = new Date();
    let corporateNextPeriod = null;

    try {
      if (corporate?.nextPeriod) {
        corporateNextPeriod = new Date(corporate.nextPeriod);
      }
    } catch (err) {
      console.warn("Invalid period date in corporate:", err);
    }
    if (corporateNextPeriod && corporateNextPeriod <= today) {
      syncAllData();
    }
  }, [corporate, loading, syncAllData, refetchCorporate]);

  return {
    syncAllData,
    isDataLoading: loading,
  };
};
