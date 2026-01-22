import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api, setupAuthInterceptors, apiClient } from '../api/client';
import { AUTH_ENDPOINTS } from '../api/endpoints';
import { User } from '../types';
import { getAuthToken, removeAuthToken, setAuthToken } from './index';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<boolean>;
  updateProfile: (profileData: Partial<User>) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize auth interceptors and check if user is authenticated on mount
  useEffect(() => {
    // Set up auth interceptors
    setupAuthInterceptors(getAuthToken, setAuthToken, removeAuthToken);
    
    const token = localStorage.getItem('accessToken');
    if (token) {
      // Verify token and get user data
      verifyTokenAndLoadUser(token);
    } else {
      setIsLoading(false);
    }
  }, []);

  const verifyTokenAndLoadUser = async (token: string) => {
    try {
      // Set the token in the API client
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      // Fetch user profile
      const response = await api.get<{ data: User }>(AUTH_ENDPOINTS.GET_PROFILE);
      setUser(response.data.data);
      setIsAuthenticated(true);
    } catch (error) {
      // Token is invalid, clear it
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      delete apiClient.defaults.headers.common['Authorization'];
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await api.post<{
        data: {
          user: User;
          tokens: {
            accessToken: string;
            refreshToken: string;
          };
        };
      }>(AUTH_ENDPOINTS.LOGIN, { email, password });

      const { user: userData, tokens } = response.data.data;

      // Store tokens
      localStorage.setItem('accessToken', tokens.accessToken);
      localStorage.setItem('refreshToken', tokens.refreshToken);

      // Set token in API client
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${tokens.accessToken}`;

      // Set user state
      setUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) => {
    try {
      const response = await api.post<{
        data: {
          user: User;
          tokens: {
            accessToken: string;
            refreshToken: string;
          };
        };
      }>(AUTH_ENDPOINTS.REGISTER, userData);

      const { user: registeredUser, tokens } = response.data.data;

      // Store tokens
      localStorage.setItem('accessToken', tokens.accessToken);
      localStorage.setItem('refreshToken', tokens.refreshToken);

      // Set token in API client
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${tokens.accessToken}`;

      // Set user state
      setUser(registeredUser);
      setIsAuthenticated(true);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    // Remove tokens
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');

    // Remove authorization header
    delete apiClient.defaults.headers.common['Authorization'];

    // Reset state
    setUser(null);
    setIsAuthenticated(false);
  };

  const refreshToken = async (): Promise<boolean> => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        return false;
      }

      const response = await api.post<{
        data: {
          tokens: {
            accessToken: string;
          };
        };
      }>(AUTH_ENDPOINTS.REFRESH, { refreshToken });

      const { accessToken } = response.data.data.tokens;

      // Update token
      localStorage.setItem('accessToken', accessToken);
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

      return true;
    } catch (error) {
      // Refresh failed, user needs to log in again
      logout();
      return false;
    }
  };

  const updateProfile = async (profileData: Partial<User>) => {
    try {
      const response = await api.put<{ data: User }>(AUTH_ENDPOINTS.UPDATE_PROFILE, profileData);
      setUser(response.data.data);
    } catch (error) {
      throw error;
    }
  };

  const forgotPassword = async (email: string) => {
    try {
      await api.post(AUTH_ENDPOINTS.FORGOT_PASSWORD, { email });
    } catch (error) {
      throw error;
    }
  };

  const resetPassword = async (token: string, newPassword: string) => {
    try {
      await api.post(AUTH_ENDPOINTS.RESET_PASSWORD, { token, newPassword });
    } catch (error) {
      throw error;
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    try {
      await api.post(AUTH_ENDPOINTS.CHANGE_PASSWORD, { currentPassword, newPassword });
    } catch (error) {
      throw error;
    }
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    refreshToken,
    updateProfile,
    forgotPassword,
    resetPassword,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};