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

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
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
