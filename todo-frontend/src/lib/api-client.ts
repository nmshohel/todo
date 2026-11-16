import axios, { AxiosError } from 'axios';

interface ApiErrorResponse {
  success?: boolean;
  message?: string;
  errors?: Array<{ path?: string; message: string }>;
}

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://backend-brown-ten-12.vercel.app/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token from localStorage to every outgoing request
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response error handler & automatic token invalidation on 401
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }

    const errorData = error.response?.data;
    const message =
      errorData?.message ||
      error.message ||
      'An unexpected network or server error occurred.';

    return Promise.reject({
      status: error.response?.status,
      message,
      errors: errorData?.errors || [],
    });
  }
);
