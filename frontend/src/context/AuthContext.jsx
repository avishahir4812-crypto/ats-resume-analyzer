/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { getToken, removeToken as removeTokenFromStorage, setToken as saveToken } from "../utils/auth";
import { loginUser, registerUser } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const [loading] = useState(false);

  const login = useCallback(async (email, password) => {
    const data = await loginUser(email, password);
    saveToken(data.access_token);
    setTokenState(data.access_token);
    return data;
  }, []);

  const logout = useCallback(() => {
    removeTokenFromStorage();
    setTokenState(null);
  }, []);

  const register = useCallback(async (full_name, email, password) => {
    return registerUser(full_name, email, password);
  }, []);

  const value = useMemo(
    () => ({
      token,
      isAuthenticated: !!token,
      loading,
      login,
      logout,
      register,
    }),
    [token, loading, login, logout, register]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
