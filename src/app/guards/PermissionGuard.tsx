import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { PermissionKey } from '@/types/auth';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

interface PermissionGuardProps {
  permission: PermissionKey;
  children: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({ permission, children }) => {
  const { hasPermission, user } = useAuth();

  if (!hasPermission(permission)) {
    return (
      <div className="p-8 max-w-2xl mx-auto mt-12 text-center">
        <div className="fluent-card p-8 space-y-4 border border-rose-100 shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Access Restricted</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            Your current assigned role (
            <strong className="text-slate-800 font-semibold">{user?.title || user?.role}</strong>) does
            not possess the required permission <code className="text-xs bg-slate-100 text-[#5B5BF6] px-2 py-0.5 rounded font-mono font-bold">[{permission}]</code> to access this operational module.
          </p>
          <div className="pt-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold tracking-wide transition-all shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Return to Authorized Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
