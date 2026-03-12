import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserUpdateInput } from '../types/user';
import {
  login as loginService,
  register as registerService,
  logout as logoutService,
  getStoredSession,
  updateProfile as updateProfileService,
  changePassword as changePasswordService,
} from '../services/authService';
import { getDatabase } from '../database/connection';
import { runMigrations } from '../database/migrations';
import { seedHarvEkerAccounts } from '../database/seed';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    username: string,
    email: string,
    password: string,
    currency?: string,
    createHarvEker?: boolean
  ) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: UserUpdateInput) => Promise<void>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = user !== null;

  useEffect(() => {
    initApp();
  }, []);

  async function initApp() {
    try {
      setIsLoading(true);
      const db = await getDatabase();
      await runMigrations(db);
      console.log('[AuthContext] Database initialized');

      const storedUser = await getStoredSession();
      if (storedUser) {
        setUser(storedUser);
        console.log(`[AuthContext] Session restored: ${storedUser.username}`);
      }
    } catch (error) {
      console.error('[AuthContext] Init failed:', error);
    } finally {
      setIsLoading(false);
    }
  }

  const login = useCallback(async (email: string, password: string) => {
    const loggedInUser = await loginService(email, password);
    setUser(loggedInUser);
  }, []);

  const register = useCallback(
    async (
      username: string,
      email: string,
      password: string,
      currency: string = 'MGA',
      createHarvEker: boolean = true
    ) => {
      const newUser = await registerService(username, email, password, currency);

      if (createHarvEker) {
        const db = await getDatabase();
        await seedHarvEkerAccounts(db, newUser.id);
        console.log('[AuthContext] Harv Eker accounts created');
      }

      setUser(newUser);
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await logoutService();
    } catch (error) {
      console.error('[AuthContext] Logout failed:', error);
    }
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (data: UserUpdateInput) => {
      if (!user) throw new Error('Non connecté');
      const updatedUser = await updateProfileService(user.id, data);
      setUser(updatedUser);
    },
    [user]
  );

  const changePassword = useCallback(
    async (oldPassword: string, newPassword: string) => {
      if (!user) throw new Error('Non connecté');
      await changePasswordService(user.id, oldPassword, newPassword);
    },
    [user]
  );

  const refreshUser = useCallback(async () => {
    if (!user) return;
    const freshUser = await getStoredSession();
    if (freshUser) {
      setUser(freshUser);
    }
  }, [user]);

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;