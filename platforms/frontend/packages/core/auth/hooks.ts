import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context';
import { User } from '../types';

// Hook to check if user is authenticated
export const useIsAuthenticated = (): boolean => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return false; // Return false while loading
  }
  
  return isAuthenticated;
};

// Hook to get current user
export const useCurrentUser = (): User | null => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return null;
  }
  
  return user;
};

// Hook for protected routes - redirects if not authenticated
export const useRequireAuth = (redirectPath: string = '/login'): boolean => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate(redirectPath, { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, redirectPath]);
  
  return isAuthenticated;
};

// Hook for guest-only routes - redirects if authenticated
export const useGuestOnly = (redirectPath: string = '/dashboard'): boolean => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate(redirectPath, { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, redirectPath]);
  
  return !isAuthenticated;
};

// Hook to get user roles/permissions
export const useUserPermissions = () => {
  const user = useCurrentUser();
  
  return {
    isAdmin: user?.role === 'admin',
    isModerator: user?.role === 'moderator',
    isPremium: user?.subscription === 'premium',
    hasPermission: (permission: string) => {
      // Check if user has a specific permission
      return user?.permissions?.includes(permission) || false;
    },
    canAccess: (resource: string, action: string) => {
      // Check if user can access a resource with a specific action
      const permission = `${resource}:${action}`;
      return user?.permissions?.includes(permission) || false;
    },
  };
};

// Hook for authentication status with loading state
export const useAuthStatus = () => {
  const { isAuthenticated, isLoading, user } = useAuth();
  
  return {
    isAuthenticated,
    isLoading,
    user,
    isUnauthenticated: !isAuthenticated && !isLoading,
  };
};

// Hook to check if user has completed profile setup
export const useProfileCompletion = () => {
  const user = useCurrentUser();
  
  if (!user) {
    return {
      isComplete: false,
      completionPercentage: 0,
      missingFields: [],
    };
  }
  
  const requiredFields = ['email', 'firstName', 'lastName', 'avatar'];
  const missingFields = requiredFields.filter(field => !user[field as keyof User]);
  const completionPercentage = ((requiredFields.length - missingFields.length) / requiredFields.length) * 100;
  
  return {
    isComplete: missingFields.length === 0,
    completionPercentage,
    missingFields,
  };
};

// Hook for authentication callbacks
export const useAuthCallbacks = () => {
  const { login, register, logout, refreshToken } = useAuth();
  
  const handleLogin = async (
    email: string, 
    password: string, 
    onSuccess?: () => void, 
    onError?: (error: any) => void
  ) => {
    try {
      await login(email, password);
      onSuccess?.();
    } catch (error) {
      onError?.(error);
      throw error;
    }
  };
  
  const handleRegister = async (
    userData: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
    },
    onSuccess?: () => void,
    onError?: (error: any) => void
  ) => {
    try {
      await register(userData);
      onSuccess?.();
    } catch (error) {
      onError?.(error);
      throw error;
    }
  };
  
  const handleLogout = async (
    onCompleted?: () => void
  ) => {
    logout();
    onCompleted?.();
  };
  
  return {
    handleLogin,
    handleRegister,
    handleLogout,
    refreshToken,
  };
};