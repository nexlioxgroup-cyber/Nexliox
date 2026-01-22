import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context';

// Public route guard - only allows unauthenticated users
export const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    // Show loading component while checking auth status
    return <div>Loading...</div>;
  }

  // If authenticated, redirect to dashboard or return URL
  if (isAuthenticated) {
    const returnUrl = location.state?.from?.pathname || '/dashboard';
    return <Navigate to={returnUrl} replace />;
  }

  return <>{children}</>;
};

// Protected route guard - requires authentication
export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    // Show loading component while checking auth status
    return <div>Loading...</div>;
  }

  // If not authenticated, redirect to login with return URL
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

// Admin route guard - requires admin role
export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};

// Role-based route guard
export const RoleBasedRoute: React.FC<{ 
  children: React.ReactNode; 
  allowedRoles: string[]; 
}> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!user || !allowedRoles.includes(user.role || '')) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};

// Permission-based route guard
export const PermissionRoute: React.FC<{ 
  children: React.ReactNode; 
  permission: string; 
}> = ({ children, permission }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!user || !user.permissions?.includes(permission)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};

// Subscription-based route guard
export const SubscriptionRoute: React.FC<{ 
  children: React.ReactNode; 
  requiredPlan: string; 
}> = ({ children, requiredPlan }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!user || (user.subscription !== requiredPlan && user.subscription !== 'premium')) {
    return <Navigate to="/upgrade-subscription" replace />;
  }

  return <>{children}</>;
};

// Component wrappers for conditional rendering based on auth status
export const AuthenticatedComponent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();

  return isAuthenticated ? <>{children}</> : null;
};

export const UnauthenticatedComponent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();

  return !isAuthenticated ? <>{children}</> : null;
};

// Higher-order component for protecting components
export const withAuthProtection = <P extends object>(
  Component: React.ComponentType<P>
): React.FC<P> => {
  return (props: P) => {
    const { isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
      return <div>Loading...</div>;
    }

    if (!isAuthenticated) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <Component {...props} />;
  };
};

// Higher-order component for public components
export const withPublicProtection = <P extends object>(
  Component: React.ComponentType<P>
): React.FC<P> => {
  return (props: P) => {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
      return <div>Loading...</div>;
    }

    if (isAuthenticated) {
      return <Navigate to="/dashboard" replace />;
    }

    return <Component {...props} />;
  };
};