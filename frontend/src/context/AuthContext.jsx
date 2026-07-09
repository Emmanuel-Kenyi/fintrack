import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../api/resources";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("fintrack_access")));

  useEffect(() => {
    if (!localStorage.getItem("fintrack_access")) return;
    authApi
      .me()
      .then(({ data }) => setUser(data))
      .catch(() => {
        localStorage.removeItem("fintrack_access");
        localStorage.removeItem("fintrack_refresh");
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(payload) {
    const { data } = await authApi.login(payload);
    localStorage.setItem("fintrack_access", data.access);
    localStorage.setItem("fintrack_refresh", data.refresh);
    setUser(data.user);
    return data.user;
  }

  async function register(payload) {
    const { data } = await authApi.register(payload);
    localStorage.setItem("fintrack_access", data.access);
    localStorage.setItem("fintrack_refresh", data.refresh);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    const refresh = localStorage.getItem("fintrack_refresh");
    try {
      if (refresh) await authApi.logout(refresh);
    } finally {
      localStorage.removeItem("fintrack_access");
      localStorage.removeItem("fintrack_refresh");
      setUser(null);
    }
  }

  const value = useMemo(
    () => ({ user, setUser, loading, isAuthenticated: Boolean(user), login, register, logout }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
