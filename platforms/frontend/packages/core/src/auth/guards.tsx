'use client';

import React, { ReactNode } from 'react';
import { useAuth } from './hooks';
import { useRouter } from 'next/navigation';

type AuthGuardProps = {
  children: ReactNode;
  redirectTo?: string;
  fallback?: ReactNode; // e.g., a loading spinner
};

/**
 * Protects a route, redirecting unauthenticated users.
 */
export const AuthGuard = ({ children, redirectTo = '/login', fallback = null }: AuthGuardProps) => {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return <>{fallback}</>;
  }

  if (!isAuthenticated) {
    router.push(redirectTo);
    return null; // Render nothing while redirecting
  }

  return <>{children}</>;
};

type GuestGuardProps = {
  children: ReactNode;
  redirectTo?: string;
  fallback?: ReactNode;
};

/**
 * Protects a route from authenticated users (e.g., login page).
 */
export const GuestGuard = ({ children, redirectTo = '/', fallback = null }: GuestGuardProps) => {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return <>{fallback}</>;
  }

  if (isAuthenticated) {
    router.push(redirectTo);
    return null;
  }

  return <>{children}</>;
};
