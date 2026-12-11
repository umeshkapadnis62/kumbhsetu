import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { User } from '../types';
import { reconnectSocketWithToken, disconnectSocket } from '../services/socket';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginWithTokens: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const cached = localStorage.getItem('kumbhsetu_user');
    return cached ? JSON.parse(cached) : null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchCurrentUser = async () => {
    const token = localStorage.getItem('kumbhsetu_access_token');
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      if (res.data?.success && res.data.data) {
        setUser(res.data.data);
        localStorage.setItem('kumbhsetu_user', JSON.stringify(res.data.data));
        reconnectSocketWithToken(token);
      }
    } catch (err) {
      console.warn('Failed to fetch me with stored token', err);
      // Let refresh interceptor handle or clear if dead
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const loginWithTokens = (userData: User, accessToken: string, refreshToken: string) => {
    localStorage.setItem('kumbhsetu_access_token', accessToken);
    localStorage.setItem('kumbhsetu_refresh_token', refreshToken);
    localStorage.setItem('kumbhsetu_user', JSON.stringify(userData));
    setUser(userData);
    reconnectSocketWithToken(accessToken);
  };

  const logout = () => {
    localStorage.removeItem('kumbhsetu_access_token');
    localStorage.removeItem('kumbhsetu_refresh_token');
    localStorage.removeItem('kumbhsetu_user');
    setUser(null);
    disconnectSocket();
    window.location.href = '/';
  };

  const refreshUserProfile = async () => {
    await fetchCurrentUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        loginWithTokens,
        logout,
        refreshUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
