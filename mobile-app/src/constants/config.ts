import Constants from 'expo-constants';

/**
 * Backend API Configuration for Todo & Bill Management System
 * Live Production Backend deployed on Vercel
 */
export const VERCEL_PRODUCTION_API_URL = 'https://backend-brown-ten-12.vercel.app/api/v1';

const getApiBaseUrl = (): string => {
  // 1. Environment variable if provided
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // 2. Expo extra config if provided
  const extraApiUrl = Constants.expoConfig?.extra?.apiUrl;
  if (extraApiUrl) {
    return extraApiUrl;
  }

  // 3. Default to live Vercel production API
  return VERCEL_PRODUCTION_API_URL;
};

export const API_BASE_URL = getApiBaseUrl();

export const APP_CONFIG = {
  APP_NAME: 'Todo & Bill Management',
  API_BASE_URL,
  TIMEOUT_MS: 15000,
  TOKEN_KEY: 'todo_bill_auth_token',
  USER_KEY: 'todo_bill_auth_user',
};
