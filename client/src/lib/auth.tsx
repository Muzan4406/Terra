import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { ClientUser } from "@shared/schema";
import { apiRequest, fetchWithTimeout } from "./queryClient";

interface AuthContextType {
  user: ClientUser | null;
  isLoading: boolean;
  authError: string | null;
  login: (phone: string, country: string, password: string) => Promise<void>;
  register: (data: { fullName: string; phone: string; country: string; password: string; invitationCode?: string }) => Promise<void>;
  logout: () => Promise<void>;
  refetchUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

async function fetchSessionStatus() {
  return fetchWithTimeout("/api/auth/me", {
    credentials: "include",
  });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ClientUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const fetchUser = async (silent = false) => {
    if (!silent) setAuthError(null);
    try {
      const res = await fetchSessionStatus();

      if (res.status === 401) {
        setUser(null);
        return;
      }

      if (!res.ok) {
        throw new Error(
          "Le serveur ne peut pas vérifier votre session pour le moment.",
        );
      }

      const data = await res.json();
      setUser(data.user);
      setAuthError(null);
    } catch (error) {
      if (!silent) {
        setAuthError(
          error instanceof Error
            ? error.message
            : "Le serveur ne peut pas vérifier votre session pour le moment.",
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchUser();
  }, []);

  useEffect(() => {
    if (!user) return;

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        void fetchUser(true);
      }
    };
    const timer = window.setInterval(refreshWhenVisible, 60_000);
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [user?.id]);

  const login = async (phone: string, country: string, password: string) => {
    const res = await apiRequest("POST", "/api/auth/login", { phone, country, password });
    const data = await res.json();
    if (!res.ok) {
      const diagnostic = data.diagnosticCode ? ` (${data.diagnosticCode})` : "";
      throw new Error(`${data.message || "Erreur de connexion"}${diagnostic}`);
    }
    setUser(data.user);
    setAuthError(null);
  };

  const register = async (data: { fullName: string; phone: string; country: string; password: string; invitationCode?: string }) => {
    const res = await apiRequest("POST", "/api/auth/register", data);
    const resData = await res.json();
    if (!res.ok) throw new Error(resData.message || "Erreur d'inscription");
    setUser(resData.user);
    setAuthError(null);
  };

  const logout = async () => {
    await apiRequest("POST", "/api/auth/logout", {});
    setUser(null);
    setAuthError(null);
  };

  const refetchUser = async () => {
    setIsLoading(true);
    await fetchUser();
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, authError, login, register, logout, refetchUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
