import { createContext, useContext, useState, useEffect } from "react";
import api from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await api.get("/me");
        setUser(res.data.user);
      } catch (err) {
        if (err.response?.status === 401) {
          // Not logged in → normal situation
          setUser(null);
        } else {
          console.error("Auth check failed:", err);
        }
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (username, password) => {
    const res = await api.post("/login", { username, password });
    setUser(res.data.user);
    return res.data;
  };

  const signup = async (username, email, password) => {
    const res = await api.post("/signup", { username, email, password });
    setUser(res.data.user);
    return res.data;
  };

  const logout = async () => {
    await api.get("/logout");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, login, signup, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
