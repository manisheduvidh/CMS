/**
 * Real-Time Multi-Device CRM Lead Management
 * AuthContext.tsx - User Authentication, RBAC & Session State
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types/crm';
import { api } from '../services/api';
import { useToast } from './ToastContext';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAdmin: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_TOKEN_KEY = 'crm_auth_token';
const STORAGE_USER_KEY = 'crm_auth_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_USER_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_TOKEN_KEY);
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { showToast } = useToast();

  useEffect(() => {
    const checkSession = async () => {
      if (token) {
        try {
          const res = await api.getMe(token);
          if (res.success && res.data?.user) {
            setUser(res.data.user);
            localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(res.data.user));
          } else {
            // Token invalid or expired
            logout();
          }
        } catch (e) {
          // Keep cached user if offline
        }
      }
      setIsLoading(false);
    };

    checkSession();
  }, [token]);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const res = await api.login(username, password);
      if (res.success && res.data) {
        setUser(res.data.user);
        setToken(res.data.token);
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(res.data.user));
        localStorage.setItem(STORAGE_TOKEN_KEY, res.data.token);
        showToast(`Welcome back, ${res.data.user.name}!`, 'success');
        return true;
      } else {
        showToast(res.message || 'Invalid username or password', 'error');
        return false;
      }
    } catch (e: any) {
      showToast(`Login failed: ${e.message}`, 'error');
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_USER_KEY);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    showToast('Logged out successfully', 'info');
  };

  const isAdmin = user?.role === 'Admin';
  const isAuthenticated = !!user && !!token;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAdmin,
        isAuthenticated,
        isLoading,
        login,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
