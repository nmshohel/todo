import AsyncStorage from '@react-native-async-storage/async-storage';
import { APP_CONFIG } from '@/constants/config';
import { User } from '@/types';

/**
 * Token and Auth session storage for React Native
 */
export const storage = {
  async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(APP_CONFIG.TOKEN_KEY);
    } catch {
      return null;
    }
  },

  async setToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(APP_CONFIG.TOKEN_KEY, token);
    } catch (error) {
      console.error('Failed to save token to storage', error);
    }
  },

  async removeToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem(APP_CONFIG.TOKEN_KEY);
    } catch (error) {
      console.error('Failed to remove token from storage', error);
    }
  },

  async getUser(): Promise<User | null> {
    try {
      const json = await AsyncStorage.getItem(APP_CONFIG.USER_KEY);
      return json ? (JSON.parse(json) as User) : null;
    } catch {
      return null;
    }
  },

  async setUser(user: User): Promise<void> {
    try {
      await AsyncStorage.setItem(APP_CONFIG.USER_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Failed to save user profile', error);
    }
  },

  async clearAuth(): Promise<void> {
    try {
      await Promise.all([
        AsyncStorage.removeItem(APP_CONFIG.TOKEN_KEY),
        AsyncStorage.removeItem(APP_CONFIG.USER_KEY),
      ]);
    } catch (error) {
      console.error('Failed to clear auth session', error);
    }
  },
};
