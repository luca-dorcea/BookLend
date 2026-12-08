import { useCallback, useEffect, useState } from "react";
import * as api from "../api.js";
import { AuthContext } from "./useAuth.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(api.getToken()));
  const [sessionError, setSessionError] = useState(null);

  const logout = useCallback(() => {
    api.setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    api.setUnauthorizedHandler(logout);
    if (!api.getToken()) return;
    api
      .fetchMe()
      .then(setUser)
      .catch((err) => {
        if (err.status === 401) logout();
        else setSessionError(err.message);
      })
      .finally(() => setChecking(false));
  }, [logout]);

  async function login(email, password) {
    const { token, user } = await api.login(email, password);
    api.setToken(token);
    setSessionError(null);
    setUser(user);
  }

  async function register(name, email, password) {
    const { token, user } = await api.register(name, email, password);
    api.setToken(token);
    setSessionError(null);
    setUser(user);
  }

  return (
    <AuthContext.Provider value={{ user, checking, sessionError, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
