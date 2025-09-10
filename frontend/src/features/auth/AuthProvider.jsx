import { useReducer, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import { authService } from "./authService";

const initialState = {
  isAuthenticated: false,
  user: null,
  loading: true,
  error: null,
  superAdminExists: false,
};

const AUTH_ACTIONS = {
  LOGIN_START: "LOGIN_START",
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGIN_FAILURE: "LOGIN_FAILURE",
  LOGOUT: "LOGOUT",
  INIT_AUTH: "INIT_AUTH",
  UPDATE_USER: "UPDATE_USER",
};

function authReducer(state, action) {
  switch (action.type) {
    case AUTH_ACTIONS.LOGIN_START:
      return { ...state, loading: true, error: null };

    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return { ...state, isAuthenticated: true, user: action.payload.user, loading: false, error: null, superAdminExists: true };

    case AUTH_ACTIONS.LOGIN_FAILURE:
      return { ...state, isAuthenticated: false, user: null, loading: false, error: action.payload.error };

    case AUTH_ACTIONS.LOGOUT:
      return { ...initialState, loading: false, superAdminExists: state.superAdminExists };

    case AUTH_ACTIONS.INIT_AUTH:
      return { ...state, isAuthenticated: action.payload.isAuthenticated, user: action.payload.user, superAdminExists: action.payload.superAdminExists, loading: false };

    case AUTH_ACTIONS.UPDATE_USER:
      return { ...state, user: action.payload.user };

    default:
      return state;
  }
}

export default function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const initAuth = async () => {
      try{
        const user = authService.getCurrentUser();
        const superAdminExists = await authService.isSuperAdminExists();

        let isAuthenticated = false;
        if (user?.token) {
          isAuthenticated = await authService.isAuthenticated();
        }

        if (isAuthenticated && user) {
          dispatch({
            type: AUTH_ACTIONS.INIT_AUTH,
            payload: {
              isAuthenticated: true,
              user,
              superAdminExists
            }
          });
        } else {
          authService.logout();
          dispatch({
            type: AUTH_ACTIONS.INIT_AUTH,
            payload: {
              isAuthenticated: false,
              user: null,
              superAdminExists
            }
          });
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
        authService.logout();
        dispatch({
          type:AUTH_ACTIONS.INIT_AUTH,
          payload: {
            isAuthenticated: false,
            user:null,
            superAdminExists: false
          }
        })
      }
    };

    initAuth();
  }, []);

  const login = async (username, password) => {
    dispatch({ type: AUTH_ACTIONS.LOGIN_START });

    try {
      const result = await authService.login(username, password);

      if (result.success) {
        dispatch({
          type: AUTH_ACTIONS.LOGIN_SUCCESS,
          payload: { user: result.user }
        });
      } else {
        dispatch({
          type: AUTH_ACTIONS.LOGIN_FAILURE,
          payload: { error: result.error }
        });
      }

      return result;
    } catch (error) {
      const errorResult = { success: false, error: error.message };
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: {error: error.message}
      });
      return errorResult;
    }
  };

  const logout = () => {
    authService.logout();
    dispatch({ type: AUTH_ACTIONS.LOGOUT });
  };

  const register = async (data) => {
    dispatch({
      type: AUTH_ACTIONS.INIT_AUTH,
      payload: {
        isAuthenticated: false,
        user:null,
        superAdminExists: false
      }
    });
    try {
      const result = await authService.register(data);
      return result;
    } catch (error) {
      const errorResult = { success: false, error: error.message };
      dispatch({
        type: AUTH_ACTIONS.INIT_AUTH,
        payload: {
          isAuthenticated: false,
          user:null,
          superAdminExists: false,
          error: error.message
        }
      });
      return errorResult;
    }
  };

  const updateUser = (newUserData) => {
    authService.updateUser(newUserData);
    dispatch({
      type: AUTH_ACTIONS.UPDATE_USER,
      payload: { user: newUserData }
    });
  };

  return (
    <AuthContext.Provider value={{
      ...state,
      login,
      logout,
      register,
      updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
