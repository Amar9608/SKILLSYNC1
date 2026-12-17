import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";

const API_BASE = `${(process.env.REACT_APP_API_URL || "http://localhost:5000").replace(/\/$/, "")}/api`;
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUser = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const { data } = await axios.get(`${API_BASE}/auth/me`);
      setUser(data.user);
      return data.user;
    } catch (requestError) {
      if ([401, 403].includes(requestError.response?.status)) {
        setUser(null);
        return null;
      }
      setUser(null);
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Could not verify your session."
      );
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    localStorage.removeItem("user");
    loadUser();
  }, [loadUser]);

  const value = useMemo(
    () => ({ user, setUser, isLoading, error, reload: loadUser }),
    [user, isLoading, error, loadUser]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}

export { API_BASE };
