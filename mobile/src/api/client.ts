import axios, { InternalAxiosRequestConfig } from "axios";
import { ENV } from "../config/env";
import { useAuthStore } from "../store/authStore";

export const api = axios.create({
  baseURL: ENV.API_URL,
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const NO_REFRESH_ROUTES = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout"];

// If several requests fail at once, they all wait for ONE refresh call
let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const { refreshToken } = useAuthStore.getState();
  if (!refreshToken) throw new Error("No refresh token");

  const res = await axios.post(
    `${ENV.API_URL}/auth/refresh`,
    { refreshToken },
    { timeout: 60000 }
  );
  const { accessToken, refreshToken: newRefresh } = res.data.data;
  await useAuthStore.getState().updateTokens(accessToken, newRefresh);
  return accessToken;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const skip = NO_REFRESH_ROUTES.some((r) => original?.url?.startsWith(r));

    if (error.response?.status === 401 && original && !original._retry && !skip) {
      original._retry = true;
      try {
        refreshPromise = refreshPromise ?? refreshAccessToken().finally(() => (refreshPromise = null));
        const newToken = await refreshPromise;
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (refreshError) {
        // log out only if the server rejected the session, not on network problems
        if (axios.isAxiosError(refreshError) && [400, 401].includes(refreshError.response?.status ?? 0)) {
          await useAuthStore.getState().logout();
        }
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  }
);