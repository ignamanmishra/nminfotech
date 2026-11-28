import React from 'react';

interface AuthGuardProps {
  children: React.ReactNode;
}

/**
 * Phase 1 Placeholder AuthGuard
 * In Phase 2, this will check the active Supabase session and redirect to /login
 */
export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  return <>{children}</>;
};
