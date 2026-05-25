import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../lib/api";
import { buildFullName } from "../lib/formatters";
import { clearSession, getStoredSession, saveAuthFlashMessage, saveSession } from "../lib/session";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getStoredSession());
  const [isBootstrapping, setIsBootstrapping] = useState(Boolean(getStoredSession()?.token));

  async function hydrateSession(token, fallbackUser = null) {
    try {
      const response = await apiRequest("/api/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return {
        token,
        user: response.data || fallbackUser,
      };
    } catch (error) {
      return {
        token,
        user: fallbackUser,
      };
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      if (!session?.token) {
        setIsBootstrapping(false);
        return;
      }

      try {
        const response = await apiRequest("/api/auth/me");
        if (!cancelled) {
          const nextSession = {
            token: session.token,
            user: response.data,
          };
          setSession(nextSession);
          saveSession(nextSession);
        }
      } catch (error) {
        if (!cancelled) {
          clearSession();
          setSession(null);
        }
      } finally {
        if (!cancelled) {
          setIsBootstrapping(false);
        }
      }
    }

    bootstrap();

    return () => {
      cancelled = true;
    };
  }, [session?.token]);

  async function login(credentials) {
    const response = await apiRequest("/api/auth/login", {
      method: "POST",
      body: credentials,
    });

    const nextSession = await hydrateSession(response.token, response.data);
    setSession(nextSession);
    saveSession(nextSession);
    saveAuthFlashMessage(`Bienvenue ${buildFullName(nextSession.user)}.`);
    return nextSession;
  }

  async function register(payload) {
    const response = await apiRequest("/api/auth/register", {
      method: "POST",
      body: payload,
    });

    const nextSession = await hydrateSession(response.token, response.data);
    setSession(nextSession);
    saveSession(nextSession);
    saveAuthFlashMessage(`Compte cree avec succes. Bienvenue ${buildFullName(nextSession.user)}.`);
    return nextSession;
  }

  async function refreshProfile() {
    const response = await apiRequest("/api/auth/me");
    const nextSession = {
      token: session.token,
      user: response.data,
    };
    setSession(nextSession);
    saveSession(nextSession);
    return nextSession;
  }

  function updateStoredUser(user) {
    setSession((current) => {
      const nextSession = {
        ...current,
        user,
      };
      saveSession(nextSession);
      return nextSession;
    });
  }

  function logout() {
    clearSession();
    setSession(null);
  }

  const value = {
    isAuthenticated: Boolean(session?.token && session?.user),
    isBootstrapping,
    login,
    logout,
    refreshProfile,
    register,
    session,
    token: session?.token || "",
    updateStoredUser,
    user: session?.user || null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
