import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * Backend API Configuration for Todo & Bill Management System
 * 
 * Auto-detects:
 * 1. EXPO_PUBLIC_API_URL environment variable
 * 2. Host machine Wi-Fi IP automatically from Expo Metro connection (Constants.expoConfig.hostUri)
 * 3. Default fallback to the PC's LAN IP (192.168.0.102)
 */
const getDevApiBaseUrl = (): string => {
  // 1. Explicit environment variable override
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // 2. On Web browser running on PC:
  if (Platform.OS === 'web') {
    return 'http://localhost:5000/api/v1';
  }

  // 3. Auto-detect PC IP from Expo bundler hostUri when running on a physical phone or simulator
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const hostIp = hostUri.split(':')[0];
    if (hostIp && hostIp !== 'localhost' && hostIp !== '127.0.0.1') {
      return `http://${hostIp}:5000/api/v1`;
    }
  }

  // 4. Fallback to PC Wi-Fi LAN IP
  const DEFAULT_LAN_IP = '192.168.0.102';
  return `http://${DEFAULT_LAN_IP}:5000/api/v1`;
};

export const API_BASE_URL = getDevApiBaseUrl();

export const APP_CONFIG = {
  APP_NAME: 'Todo & Bill Management',
  API_BASE_URL,
  TIMEOUT_MS: 15000,
  TOKEN_KEY: '@todo_bill_auth_token',
  USER_KEY: '@todo_bill_auth_user',
};
