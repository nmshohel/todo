import { Platform } from 'react-native';

/**
 * Backend API Configuration for Todo & Bill Management System
 * 
 * Supports:
 * - EXPO_PUBLIC_API_URL env var override (e.g. for LAN IP or production)
 * - Android Emulator host mapping (10.0.2.2)
 * - iOS Simulator / Web (localhost)
 */
const getDevApiBaseUrl = (): string => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // Android emulator maps 10.0.2.2 to host machine's localhost
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api/v1';
  }

  // iOS simulator or web
  return 'http://localhost:5000/api/v1';
};

export const API_BASE_URL = getDevApiBaseUrl();

export const APP_CONFIG = {
  APP_NAME: 'Todo & Bill Management',
  API_BASE_URL,
  TIMEOUT_MS: 15000,
  TOKEN_KEY: '@todo_bill_auth_token',
  USER_KEY: '@todo_bill_auth_user',
};

