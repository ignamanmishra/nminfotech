import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { AuthGuard } from './AuthGuard';

interface SuperAdminGuardProps {
  children: React.ReactNode;
}

export const SuperAdminGuard: React.FC<SuperAdminGuardProps> = ({ children }) => {
  const { user, isLoading } = useAuth();

  return (
    <AuthGuard>
      {!isLoading && !(user?.isSuperAdmin || user?.role === 'super_admin') ? (
        <Navigate to="/dashboard" replace />
      ) : (
        <>{children}</>
      )}
    </AuthGuard>
  );
};
