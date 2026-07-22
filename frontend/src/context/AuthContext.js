import React, { createContext, useContext, useState, useEffect } from "react";
import { authService } from "../api/services";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const login = async (username, password, role) => {
    const { data } = await authService.login({ username, password, role });
    const payload = data.data;
    persistSession(payload);
    return payload;
  };

  const register = async (formData) => {
    const { data } = await authService.register(formData);
    const payload = data.data;
    persistSession(payload);
    return payload;
  };

  const persistSession = (payload) => {
    const userInfo = {
      userId: payload.userId,
      username: payload.username,
      email: payload.email,
      role: payload.role,
      fullName: payload.fullName,
    };
    localStorage.setItem("accessToken", payload.accessToken);
    localStorage.setItem("refreshToken", payload.refreshToken);
    localStorage.setItem("user", JSON.stringify(userInfo));
    setUser(userInfo);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (e) {
      // ignore network errors on logout
    }
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
