import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, setToken } from "../lib/api";
import { useToast } from "./ToastContext";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { notify } = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState({ demoMode: false, demoAccounts: [] });

  useEffect(() => {
    let active = true;

    async function boot() {
      try {
        const appConfig = await api("/config");
        if (active) setConfig(appConfig);

        if (getToken()) {
          try {
            const data = await api("/auth/me");
            if (active) setUser(data.user);
          } catch {
            setToken(null);
          }
        }
      } catch {
        // The pages show their own connection error if the API is offline.
      } finally {
        if (active) setLoading(false);
      }
    }

    boot();

    function handleUnauthorized() {
      if (!getToken()) return;
      setToken(null);
      setUser(null);
      notify("Сесията ви изтече. Моля, влезте отново.", "info");
    }

    window.addEventListener("pawhaven:unauthorized", handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener("pawhaven:unauthorized", handleUnauthorized);
    };
  }, [notify]);

  async function login(email, password) {
    const data = await api("/auth/login", { method: "POST", body: { email, password } });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {
      // Clearing the local session is enough if the API is unavailable.
    }
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        config,
        login,
        logout,
        updateUser: setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
