import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { API_ENDPOINTS } from "@/constants";
import { useAuthStore } from "@/store/authStore";
import { handleDemoRequest, isDemoSession } from "@/utils/demoAdapter";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const defaultAdapter = axios.getAdapter(axios.defaults.adapter);

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
  adapter: async (config) => {
    if (isDemoSession()) {
      return handleDemoRequest(config);
    }
    return defaultAdapter(config);
  },
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const { refreshToken, setTokens, logout } = useAuthStore.getState();
  if (!refreshToken) {
    logout();
    return null;
  }

  try {
    const response = await axios.post<{
      access?: string;
      access_token?: string;
      refresh?: string;
      refresh_token?: string;
    }>(
      `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"}${API_ENDPOINTS.AUTH.REFRESH}`,
      { refresh: refreshToken, refresh_token: refreshToken }
    );

    const nextAccess = response.data.access || response.data.access_token || null;
    const nextRefresh = response.data.refresh || response.data.refresh_token || null;

    if (!nextAccess) {
      logout();
      return null;
    }

    setTokens(nextAccess, nextRefresh);
    return nextAccess;
  } catch {
    logout();
    return null;
  }
}

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes(API_ENDPOINTS.AUTH.LOGIN) &&
      !originalRequest.url?.includes(API_ENDPOINTS.AUTH.REFRESH)
    ) {
      originalRequest._retry = true;

      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }

      const newToken = await refreshPromise;
      if (newToken && originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
