import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("fitforge_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("fitforge_token") || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && !user) {
      api.getMe()
        .then((res) => {
          setUser(res.user);
          localStorage.setItem("fitforge_user", JSON.stringify(res.user));
        })
        .catch(() => {
          logout();
        });
    }
  }, [token]);

  const handleAuthSuccess = (data) => {
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem("fitforge_token", data.token);
    localStorage.setItem("fitforge_user", JSON.stringify(data.user));
  };

  const login = async (identifier, password, role) => {
    setLoading(true);
    try {
      const data = await api.login(identifier, password, role);
      handleAuthSuccess(data);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async (role) => {
    setLoading(true);
    try {
      const data = await api.demoLogin(role);
      handleAuthSuccess(data);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("fitforge_token");
    localStorage.removeItem("fitforge_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        token,
        loading,
        login,
        demoLogin,
        logout,
        isAuthenticated: Boolean(token && user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
