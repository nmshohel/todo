import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, APP_CONFIG } from '@/constants/config';
import { storage } from '@/utils/storage';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: APP_CONFIG.TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
});

let onUnauthorizedCallback: (() => void) | null = null;

export const setOnUnauthorizedCallback = (callback: () => void) => {
  onUnauthorizedCallback = callback;
};

// Request Interceptor: Attach JWT Bearer Token
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await storage.getToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Ignore token read error on public routes
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Format error message & handle 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ message?: string; errors?: Array<{ message: string }> }>) => {
    if (error.response?.status === 401) {
      await storage.clearAuth();
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
    }

    let message =
      error.response?.data?.message ||
      (error.response?.data?.errors && error.response.data.errors[0]?.message);

    if (!message) {
      if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
        message = `Network Error: Cannot connect to server at ${API_BASE_URL}. Ensure your phone and PC are on the same Wi-Fi.`;
      } else {
        message = error.message || 'An unexpected error occurred.';
      }
    }

    return Promise.reject(new Error(message));
  }
);

