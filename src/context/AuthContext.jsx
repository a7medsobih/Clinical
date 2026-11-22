// The logged-in user, shared with every page. Use it with: const { user, login, logout } = useAuth();
import { createContext, useContext, useEffect, useState } from "react";
import api from "@/services/api";
import { authStorage } from "@/services/auth.storage";

const AuthContext = createContext(null);

// The first page of each role after login
export const homeOf = { patient: "/search", doctor: "/doctor", admin: "/admin" };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(authStorage.get()));

  // Reads the current user from the server (with patient / doctor details)
  async function loadUser() {
    const res = await api.get("/auth/me");
    setUser(res.data.data);
    return res.data.data;
  }

  // On page load: if we have a token, get the user
  useEffect(() => {
    if (!authStorage.get()) return;
    api
      .get("/auth/me")
      .then((res) => setUser(res.data.data))
      .catch(() => authStorage.remove())
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const res = await api.post("/auth/login", { email, password });
    authStorage.set(res.data.data.token);
    return loadUser();
  }

  async function register(form) {
    const res = await api.post("/auth/register", form);
    authStorage.set(res.data.data.token);
    return loadUser();
  }

  function logout() {
    authStorage.remove();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, reloadUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
