import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";
import { TOKEN_KEY, USER_KEY } from "./constants";

// Auth endpoints get 90s: on a Render free-tier cold start the first
// request can wait 15-50s before the server even wakes. A timeout here
// must not be mistaken for a genuine failure — especially registration,
// where a client-side abort can still leave the account created
// server-side while the UI reports an error.
const AUTH_TIMEOUT_MS = 90000;

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [isLoading, setIsLoading] = useState(true);

  // Restore the session whenever a token appears (login/register/reload).
  useEffect(() => {
    let cancelled = false;
    const restore = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const res = await api.get("/auth/me");
        if (!cancelled) setUser(res.data.user);
      } catch (err) {
        // Only a genuine 401 proves the token is invalid/expired. Any
        // other failure (timeout, network blip, 5xx — e.g. Render still
        // waking) is transient: keep the stored token and fall back to
        // the locally cached user instead of destroying a valid session.
        // No response at all (network/timeout) on a cold start likewise
        // says nothing about token validity, so the session is kept.
        const status = err?.response?.status;
        if (status === 401) {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
          if (!cancelled) {
            setToken(null);
            setUser(null);
          }
        } else if (!cancelled) {
          try {
            const cached = JSON.parse(localStorage.getItem(USER_KEY));
            if (cached?.email) setUser(cached);
          } catch {
            // No usable cached user; leave state as-is.
          }
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    restore();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const persistSession = (data) => {
    localStorage.setItem(TOKEN_KEY, data.token);
    // Cache the user too, so a transient /auth/me failure after reload
    // (cold start, network blip) can restore the session without
    // destroying the stored token.
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password }, { timeout: AUTH_TIMEOUT_MS });
    persistSession(res.data);
  };

  const register = async (name, email, password) => {
    const res = await api.post("/auth/register", { name, email, password }, { timeout: AUTH_TIMEOUT_MS });
    persistSession(res.data);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, register, logout, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export default AuthContext;
