import { format } from 'date-fns';

export const userService = {

  changePassword: async ({ userId, oldPassword, newPassword }) => {
    try {
      // Récupérer le token depuis localStorage
      const authData = localStorage.getItem('auth');
      if (!authData) {
        throw new Error('Utilisateur non authentifié');
      }
      
      const user = JSON.parse(authData);
      const token = user.token;
      
      if (!token) {
        throw new Error('Token d\'authentification manquant');
      }

      const res = await fetch(`/api/users/${userId}/change-password`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ 
          oldPassword: oldPassword,
          newPassword: newPassword 
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || 'Erreur lors du changement de mot de passe');
      }

      const result = await res.json();
      return result;
    } catch (err) {
      console.error('Erreur changePassword:', err);
      return { success: false, error: err.message };
    }
  },

  addUser: async ({ name, password, corporateId, adminPassword }) => {
    try {
      // Récupérer le token depuis localStorage
      const authData = localStorage.getItem('auth');
      if (!authData) {
        throw new Error('Utilisateur non authentifié');
      }
      
      const user = JSON.parse(authData);
      const token = user.token;
      
      if (!token) {
        throw new Error('Token d\'authentification manquant');
      }

      const res = await fetch(`/api/users/admin`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          password,
          corporateId,
          adminPassword,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || 'Erreur lors de la création de l\'utilisateur');
      }

      const result = await res.json();
      return { success: true, user: result };
    } catch (err) {
      console.error('Erreur addUser:', err);
      return { success: false, error: err.message };
    }
  },

  getUser: async (userId) => {
    try {
      const res = await fetch(`/api/users/${userId}`);
      return await res.json();
    } catch (err) {
      console.error(err);
      return null;
    }
  },
};
