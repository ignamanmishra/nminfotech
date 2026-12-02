import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile, PermissionKey, ROLE_PERMISSIONS } from '@/types/auth';
import { supabase } from '@/services/supabase/client';
import { queryClient } from '@/app/providers';
import { authenticateSaaSUser } from '@/services/saas/companyUserService';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  switchUser: (profile: UserProfile) => void;
  hasPermission: (permission: PermissionKey) => boolean;
  hasBusinessAccess: (businessId: string) => boolean;
  availableProfiles: UserProfile[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_USER_PROFILE_KEY = 'sbh_auth_user_profile';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_USER_PROFILE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Purge any legacy localStorage account/password keys so credentials live strictly in Supabase
  useEffect(() => {
    try {
      localStorage.removeItem('nm_super_admin_credentials');
      localStorage.removeItem('nm_saas_organizations_list');
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (
          k?.startsWith('nm_company_users_') ||
          k?.startsWith('nm_gmb_locations_') ||
          k?.startsWith('nm_gmb_reviews_') ||
          k?.startsWith('nm_google_access_token_')
        ) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore
    }
  }, []);

  // Synchronize active user state to persistent storage
  useEffect(() => {
    if (user) {
      localStorage.setItem(AUTH_USER_PROFILE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_USER_PROFILE_KEY);
    }
  }, [user]);

  // Initial Supabase Session & Profile Hydration
  useEffect(() => {
    let isMounted = true;

    async function hydrateSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && isMounted) {
          // Check if profile exists in database
          const { data: dbProfile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle();

          const isFounderEmail = (session.user.email || '').trim().toLowerCase() === 'naman@namanmishra.in';
          if (dbProfile) {
            setUser({
              id: dbProfile.id,
              email: dbProfile.email || session.user.email || '',
              fullName: dbProfile.full_name || (isFounderEmail ? 'Naman Mishra' : 'Company Operator'),
              title: dbProfile.title || (isFounderEmail ? 'Founder & Super Administrator' : 'Director'),
              role: isFounderEmail ? 'super_admin' : ((dbProfile.role as any) || 'director'),
              isSuperAdmin: isFounderEmail || dbProfile.role === 'super_admin',
              assignedBusinessIds: dbProfile.assigned_business_ids || ['all'],
              organizationId: isFounderEmail ? 'master-nm-infotech' : dbProfile.organization_id,
              avatarUrl: dbProfile.avatar_url,
              phone: dbProfile.phone,
            });
          } else if (isFounderEmail) {
            setUser({
              id: session.user.id,
              email: session.user.email || 'naman@namanmishra.in',
              fullName: 'Naman Mishra',
              title: 'Founder & Super Administrator',
              role: 'super_admin',
              isSuperAdmin: true,
              isCompanyAdmin: true,
              assignedBusinessIds: ['all'],
              organizationId: 'master-nm-infotech',
            });
          }
        }
      } catch (err) {
        console.warn('Session hydration notice:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    hydrateSession();

    // Listen for auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
        localStorage.removeItem(AUTH_USER_PROFILE_KEY);
      } else if (event === 'SIGNED_IN' && session?.user) {
        const { data: dbProfile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle();

        if (dbProfile) {
          setUser({
            id: dbProfile.id,
            email: dbProfile.email || session.user.email || '',
            fullName: dbProfile.full_name || 'Healthcare Operator',
            title: dbProfile.title || 'Director',
            role: (dbProfile.role as any) || 'director',
            assignedBusinessIds: dbProfile.assigned_business_ids || ['all'],
            avatarUrl: dbProfile.avatar_url,
            phone: dbProfile.phone,
          });
        }
      }
    });

    return () => {
      isMounted = false;
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, pass?: string): Promise<boolean> => {
    const cleanEmail = email.trim().toLowerCase();

    // 1. Authenticate with SaaS User & Multi-Tenant Registry (Super Admin, Company Admin, or Sub-User)
    if (pass) {
      const saasAuth = await authenticateSaaSUser(cleanEmail, pass);
      if (saasAuth.success && saasAuth.user) {
        const u = saasAuth.user;
        const resolvedUser: UserProfile = {
          id: u.id,
          email: u.email,
          fullName: u.fullName,
          title: u.title,
          role: u.role,
          assignedBusinessIds: u.assignedBusinessIds,
          organizationId: u.organizationId,
          isSuperAdmin: u.isSuperAdmin,
          isCompanyAdmin: u.isCompanyAdmin,
          customPermissions: u.customPermissions,
        };
        localStorage.removeItem('nm_active_desk_org_id');
        setUser(resolvedUser);
        return true;
      }

      // If SaaS registry explicitly rejected (e.g. PENDING_APPROVAL, SUSPENDED, wrong password),
      // surface the exact error instead of falling through to demo/custom login.
      if (saasAuth.error && !saasAuth.error.startsWith('No account found')) {
        throw new Error(saasAuth.error);
      }
    }

    // 2. Attempt Supabase Auth Password Login if credentials provided
    if (pass && pass !== '••••••••••••') {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: pass,
        });

        if (!error && data.user) {
          const { data: dbProfile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .maybeSingle();

          const resolvedUser: UserProfile = {
            id: data.user.id,
            email: data.user.email || cleanEmail,
            fullName: dbProfile?.full_name || cleanEmail.split('@')[0].toUpperCase(),
            title: dbProfile?.title || 'Company Administrator',
            role: dbProfile?.role || 'director',
            assignedBusinessIds: dbProfile?.assigned_business_ids || ['all'],
            organizationId: dbProfile?.organization_id || `org-${data.user.id}`,
          };
          localStorage.removeItem('nm_active_desk_org_id');
          setUser(resolvedUser);
          return true;
        }
      } catch (authErr) {
        console.warn('Supabase password auth fallback:', authErr);
      }
    }

    return false;
  };

  const logout = useCallback(async () => {
    // 1. Sign out of Supabase Auth
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn('Supabase sign-out notice:', e);
    }

    // 2. Clear queryClient cache completely to isolate customer sessions
    queryClient.clear();

    // 3. Clear user profile state and all session/tenant keys
    setUser(null);
    localStorage.removeItem(AUTH_USER_PROFILE_KEY);
    localStorage.removeItem('sbh_auth_user_id');
    localStorage.removeItem('sbh_selected_business_id');
    localStorage.removeItem('nm_selected_business_id');
    localStorage.removeItem('nm_active_desk_org_id');
  }, []);

  const switchUser = (profile: UserProfile) => {
    setUser(profile);
  };

  const hasPermission = (permission: PermissionKey): boolean => {
    if (!effectiveUser) return false;
    if (
      effectiveUser.isSuperAdmin ||
      effectiveUser.isCompanyAdmin ||
      effectiveUser.role === 'super_admin' ||
      effectiveUser.role === 'director'
    ) {
      return true;
    }
    if (Array.isArray(effectiveUser.customPermissions)) {
      return effectiveUser.customPermissions.includes(permission);
    }
    const permissions = ROLE_PERMISSIONS[effectiveUser.role] || [];
    return permissions.includes(permission);
  };

  const hasBusinessAccess = (businessId: string): boolean => {
    if (!user) return false;
    if (user.assignedBusinessIds.includes('all')) return true;
    return user.assignedBusinessIds.includes(businessId);
  };

  // Enforce live suspension / pending approval check on active company sessions
  useEffect(() => {
    if (!user || user.isSuperAdmin || user.role === 'super_admin' || !user.organizationId) return;
    try {
      const orgsRaw = localStorage.getItem('nm_saas_organizations_list');
      if (!orgsRaw) return;
      const orgs = JSON.parse(orgsRaw);
      const companyOrg = orgs.find((o: any) => o.id === user.organizationId);
      if (companyOrg && (companyOrg.status === 'SUSPENDED' || companyOrg.status === 'PENDING_APPROVAL')) {
        logout();
      }
    } catch {
      // ignore
    }
  }, [user, logout]);

  const activeDeskOrgId =
    user && (user.isSuperAdmin || user.role === 'super_admin')
      ? localStorage.getItem('nm_active_desk_org_id')
      : null;

  const effectiveUser: UserProfile | null = user
    ? activeDeskOrgId && activeDeskOrgId !== 'all'
      ? { ...user, organizationId: activeDeskOrgId }
      : user
    : null;

  const isAuthenticated = Boolean(effectiveUser);

  return (
    <AuthContext.Provider
      value={{
        user: effectiveUser,
        isAuthenticated,
        isLoading,
        login,
        logout,
        switchUser,
        hasPermission,
        hasBusinessAccess,
        availableProfiles: [],
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
