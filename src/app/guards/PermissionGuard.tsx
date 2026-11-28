import React from 'react';

interface PermissionGuardProps {
  permission?: string;
  children: React.ReactNode;
}

/**
 * Phase 1 Placeholder PermissionGuard
 * In Phase 2, this evaluates user_business_access and role_permissions
 */
export const PermissionGuard: React.FC<PermissionGuardProps> = ({ children }) => {
  return <>{children}</>;
};
