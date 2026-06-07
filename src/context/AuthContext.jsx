import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("taskflow_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("taskflow_token"));
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    if (user) localStorage.setItem("taskflow_user", JSON.stringify(user));
    else localStorage.removeItem("taskflow_user");
  }, [user]);

  async function login(email, password) {
    setAuthLoading(true);
    try {
      const result = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      const receivedToken = result.token || result.data?.token;
      const receivedUser = result.user || result.data?.user || result.data;
      if (!receivedToken) throw new Error("Сервер не вернул JWT token");
      localStorage.setItem("taskflow_token", receivedToken);
      setToken(receivedToken);
      setUser(receivedUser);
      return result;
    } finally {
      setAuthLoading(false);
    }
  }

  async function register(formData) {
    setAuthLoading(true);
    try {
      const result = await apiRequest("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(formData),
      });
      const receivedToken = result.token || result.data?.token;
      const receivedUser = result.user || result.data?.user || result.data;
      if (receivedToken) {
        localStorage.setItem("taskflow_token", receivedToken);
        setToken(receivedToken);
      }
      if (receivedUser) setUser(receivedUser);
      return result;
    } finally {
      setAuthLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("taskflow_token");
    localStorage.removeItem("taskflow_user");
    setToken(null);
    setUser(null);
  }

  const value = useMemo(() => ({
    user,
    token,
    isAuthenticated: Boolean(token),
    authLoading,
    login,
    register,
    logout,
  }), [user, token, authLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
