import { format } from 'date-fns';
import { addMonths } from 'date-fns';

const STORAGE_KEY = "auth";

export const authService = {
  login: async (username, password) => {
    try {
      const res = await fetch(`/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username,
          password: password
        })
      });

      if (res.ok) {
        const result = await res.json();
        const userData = result.user;

        const user = { ...userData };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        return { success: true, user };
      } else {
        const error = await res.json();
        return { success: false, error: error.detail || "Identifiants incorrects" };
      }
    } catch (err) {
      return { success: false, error: err.messag, code: "NETWORK_ERROR" };
    }
  },

  register: async ({ corporateName, period, lastAccidentDate, superAdminName, superAdminMdp }) => {
    try {
      const formattedLastAccidentDate = format(lastAccidentDate, 'yyyy-MM-dd');
      const corporateRes = await fetch(`/api/corporate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: corporateName,
          refPeriod: parseInt(period),
          startDate: formattedLastAccidentDate,
          startPeriod: formattedLastAccidentDate,
          nextPeriod: format(addMonths(formattedLastAccidentDate, period), 'yyyy-MM-dd'),
        }),
      });

      if(!corporateRes.ok) {
        throw new Error("Failed to create corporate");
      }

      const corporate = await corporateRes.json();

      if(!corporate.id) {
        throw new Error("Failed to create corporate - no ID returned");
      }

      const userRes = await fetch(`/api/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: superAdminName,
          password: superAdminMdp,
          role: "superadmin",
          createAt: format(new Date(), 'yyyy-MM-dd'),
          lastLogin: new Date().toISOString(),
        }),
      });

      if (!userRes.ok) {
        throw new Error(`Failed to create user: ${userRes.statusText}`);
      }

      return { success: true };
    } catch (err) {
      console.error("Register error:", err);
      return { success: false, error: err.message };
    }
  },

  getCurrentUser: () => {
    try {
      const user = localStorage.getItem(STORAGE_KEY);
      return user ? JSON.parse(user) : null;
    } catch (err) {
      console.error("Error getting current user:", err);
      return null;
    }
  },

  updateUser: (userData) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    } catch (err) {
      console.error("Error updating user:", err);
    }
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY);
  },

  isAuthenticated: async () => {
    const user = authService.getCurrentUser();
    if (!user?.token) return false;

    try {
      const res = await fetch(`/api/verify-token?token=${user.token}`);

      if (!res.ok) {
        console.log("Token invalide ou expiré, déconnexion...");
        authService.logout();
        return false;
      }

      const result = await res.json();
      if (result.valid) {
        console.log("Token valide, utilisateur authentifié");
        return true;
      } else {
        console.log("Token invalide selon le serveur");
        authService.logout();
        return false;
      }
    } catch (err) {
      console.error("Erreur lors de la vérification du token:", err);
      return false;
    }
  },

  isSuperAdminExists: async () => {
    try {
      const res = await fetch(`/api/users?role=superadmin`);
      if (!res.ok) {
        return false;
      }

      const users = await res.json();
      return Array.isArray(users) && users.length > 0;
    } catch (err) {
      console.error("Super admin check error:", err);
      return false;
    }
  },
};
