import React, { createContext, useState, useEffect } from "react";
import { api } from "../api/client";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("sentinelpii_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("sentinelpii_token") || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      if (token) {
        try {
          const res = await api.get("/auth/me");
          setUser(res.data.user);
          localStorage.setItem("sentinelpii_user", JSON.stringify(res.data.user));
        } catch (err) {
          console.error("Auth check failed:", err);
          logout();
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    }
    checkAuth();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    const { token: authToken, user: authUser } = res.data;
    setToken(authToken);
    setUser(authUser);
    localStorage.setItem("sentinelpii_token", authToken);
    localStorage.setItem("sentinelpii_user", JSON.stringify(authUser));
    return authUser;
  };

  const register = async (email, password, confirmPassword) => {
    const res = await api.post("/auth/register", { email, password, confirmPassword });
    const { token: authToken, user: authUser } = res.data;
    setToken(authToken);
    setUser(authUser);
    localStorage.setItem("sentinelpii_token", authToken);
    localStorage.setItem("sentinelpii_user", JSON.stringify(authUser));
    return authUser;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("sentinelpii_token");
    localStorage.removeItem("sentinelpii_user");
  };

  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAdmin,
        isAuthenticated: Boolean(user && token)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
