'use client';

import { useContext } from 'react';
import { AuthContext } from './context';

/**
 * Hook to access authentication status and user information.
 * @returns The authentication context.
 * @throws Will throw an error if used outside of an `AuthProvider`.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

/**
 * Hook to get the current authenticated user.
 * @returns The user object or null if not authenticated.
 */
export const useUser = () => {
  const { user } = useAuth();
  return user;
};
