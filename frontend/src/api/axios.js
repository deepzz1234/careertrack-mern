import axios from "axios";
import { TOKEN_KEY } from "../context/constants";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
  // 60s: the deployed backend runs on the Render free tier and can take
  // 15-50s to wake from sleep (cold start) before it can answer at all.
  // A shorter deadline aborts the request client-side while the server is
  // still starting — for registration that meant the account was created
  // but the UI reported failure. Auth calls use an even longer per-request
  // timeout (see AuthContext).
  timeout: 60000,
});

// Attach the JWT (if any) to every request.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error),
);

/**
 * Expired/invalid token handling.
 * A 401 from an auth endpoint means "wrong credentials" — that message must
 * reach the login/register form untouched, so we never redirect from here.
 * A 401 anywhere else means the stored session is dead: clear it and send
 * the user to /login (unless we are already on an auth page).
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";
    const isAuthCall =
      url.includes("/auth/login") || url.includes("/auth/register");
    const onAuthPage = ["/login", "/register"].some((p) =>
      window.location.pathname.startsWith(p),
    );

    if (status === 401 && !isAuthCall && !onAuthPage) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.assign("/login");
    }
    return Promise.reject(error);
  },
);

export default api;
