import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as api from "../api.js";
import { AuthContext } from "./useAuth.js";

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [sessionError, setSessionError] = useState(null);

  useEffect(() => {
    api.setUnauthorizedHandler(() => setUser(null));
    api
      .fetchMe()
      .then(setUser)
      .catch((err) => {
        if (err.status !== 401) setSessionError(err.message);
      })
      .finally(() => setChecking(false));
  }, []);

  async function login(email, password, code) {
    const result = await api.login(email, password, code);
    if (result.mfaRequired) return { mfaRequired: true };
    setSessionError(null);
    setUser(result.user);
    return { mfaRequired: false };
  }

  async function register(name, email, password) {
    const { user } = await api.register(name, email, password);
    setSessionError(null);
    setUser(user);
  }

  async function logout() {
    await api.logout();
    setUser(null);
    navigate("/login");
  }

  return (
    <AuthContext.Provider
      value={{ user, setUser, checking, sessionError, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
