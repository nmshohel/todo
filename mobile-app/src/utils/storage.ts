import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { APP_CONFIG } from '@/constants/config';
import { User } from '@/types';

// In-memory fallback map
const memoryStore = new Map<string, string>();

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch {
      // Fallback
    }
    memoryStore.set(key, value);
    return;
  }

  try {
    await SecureStore.setItemAsync(key, value);
  } catch {
    memoryStore.set(key, value);
  }
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {
      // Fallback
    }
    return memoryStore.get(key) || null;
  }

  try {
    const val = await SecureStore.getItemAsync(key);
    return val !== null ? val : memoryStore.get(key) || null;
  } catch {
    return memoryStore.get(key) || null;
  }
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Fallback
    }
    memoryStore.delete(key);
    return;
  }

  try {
    await SecureStore.deleteItemAsync(key);
  } catch {
    memoryStore.delete(key);
  }
}

/**
 * Robust token and auth storage using Expo SecureStore with memory fallback
 */
export const storage = {
  async getToken(): Promise<string | null> {
    return getItem(APP_CONFIG.TOKEN_KEY);
  },

  async setToken(token: string): Promise<void> {
    await setItem(APP_CONFIG.TOKEN_KEY, token);
  },

  async removeToken(): Promise<void> {
    await deleteItem(APP_CONFIG.TOKEN_KEY);
  },

  async getUser(): Promise<User | null> {
    try {
      const json = await getItem(APP_CONFIG.USER_KEY);
      return json ? (JSON.parse(json) as User) : null;
    } catch {
      return null;
    }
  },

  async setUser(user: User): Promise<void> {
    await setItem(APP_CONFIG.USER_KEY, JSON.stringify(user));
  },

  async clearAuth(): Promise<void> {
    await Promise.all([
      deleteItem(APP_CONFIG.TOKEN_KEY),
      deleteItem(APP_CONFIG.USER_KEY),
    ]);
  },
};
