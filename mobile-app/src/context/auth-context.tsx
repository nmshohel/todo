import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '@/types';
import { authService, LoginPayload, RegisterPayload } from '@/services/auth.service';
import { storage } from '@/utils/storage';
import { setOnUnauthorizedCallback } from '@/services/api-client';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginPayload) => Promise<void>;
  register: (data: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore
    } finally {
      await storage.clearAuth();
      setUser(null);
      setToken(null);
    }
  }, []);

  useEffect(() => {
    setOnUnauthorizedCallback(() => {
      logout();
    });
  }, [logout]);

  const loadSession = useCallback(async () => {
    try {
      setIsLoading(true);
      const savedToken = await storage.getToken();
      if (!savedToken) {
        setIsLoading(false);
        return;
      }

      setToken(savedToken);

      // Fast hydration: restore user from storage immediately
      const cachedUser = await storage.getUser();
      if (cachedUser) {
        setUser(cachedUser);
      }

      try {
        const me = await authService.getMe();
        setUser(me);
        await storage.setUser(me);
      } catch (err: unknown) {
        // If 401 Unauthorized, clear session
        if (
          err &&
          typeof err === 'object' &&
          'message' in err &&
          String((err as { message: string }).message).includes('401')
        ) {
          await storage.clearAuth();
          setUser(null);
          setToken(null);
        }
      }
    } catch {
      await storage.clearAuth();
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = async (data: LoginPayload) => {
    const result = await authService.login(data);
    if (result.token) {
      await storage.setToken(result.token);
      setToken(result.token);
    }
    await storage.setUser(result.user);
    setUser(result.user);
  };

  const registerUser = async (data: RegisterPayload) => {
    const result = await authService.register(data);
    if (result.token) {
      await storage.setToken(result.token);
      setToken(result.token);
    }
    await storage.setUser(result.user);
    setUser(result.user);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user,
        login,
        register: registerUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

