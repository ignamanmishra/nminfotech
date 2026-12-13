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

const LEGACY_AUTH_PROFILE_KEY = 'sbh_auth_user_profile';

export async function resolveAuthenticatedUser(sessionUser: {
  id: string;
  email?: string;
  app_metadata?: Record<string, any>;
  user_metadata?: Record<string, any>;
}): Promise<UserProfile | null> {
  const cleanEmail = sessionUser.email?.trim().toLowerCase() || '';

  const { data: dbProfile } = await supabase
    .from('profiles')
    .select('*')
    .or(`id.eq.${sessionUser.id},auth_user_id.eq.${sessionUser.id}`)
    .maybeSingle();

  const { data: membership } = await supabase
    .from('organization_members')
    .select('organization_id, role, assigned_business_ids, custom_permissions, status')
    .eq('auth_user_id', sessionUser.id)
    .eq('status', 'ACTIVE')
    .limit(1)
    .maybeSingle();

  const { data: platformAdminRow } = cleanEmail
    ? await supabase
        .from('platform_admins')
        .select('id, email, full_name')
        .or(`auth_user_id.eq.${sessionUser.id},email.eq.${cleanEmail}`)
        .maybeSingle()
    : { data: null };

  const isPlatformAdmin =
    sessionUser.app_metadata?.platform_role === 'super_admin' ||
    sessionUser.app_metadata?.role === 'super_admin' ||
    sessionUser.app_metadata?.is_super_admin === true ||
    dbProfile?.role === 'super_admin' ||
    Boolean(platformAdminRow);

  if (dbProfile || membership || isPlatformAdmin) {
    const resolvedRole = isPlatformAdmin
      ? 'super_admin'
      : ((membership?.role || dbProfile?.role || 'viewer') as UserProfile['role']);

    return {
      id: dbProfile?.id || sessionUser.id,
      email: dbProfile?.email || sessionUser.email || '',
      fullName:
        dbProfile?.full_name ||
        platformAdminRow?.full_name ||
        (isPlatformAdmin
          ? 'Platform Administrator'
          : sessionUser.user_metadata?.full_name || 'Workspace Member'),
      title:
        dbProfile?.title ||
        (isPlatformAdmin
          ? 'Founder & Super Administrator'
          : resolvedRole),
      role: resolvedRole,
      isSuperAdmin: isPlatformAdmin,
      isCompanyAdmin: isPlatformAdmin || resolvedRole === 'director',
      assignedBusinessIds: membership?.assigned_business_ids || dbProfile?.assigned_business_ids || ['all'],
      organizationId: isPlatformAdmin
        ? 'master-nm-infotech'
        : membership?.organization_id || dbProfile?.organization_id,
      customPermissions: Array.isArray(membership?.custom_permissions)
        ? membership.custom_permissions
        : undefined,
      avatarUrl: dbProfile?.avatar_url,
      phone: dbProfile?.phone,
    };
  }

  // Fallback for SaaS Company Owners & Sub-Users stored in organizations.settings
  if (cleanEmail) {
    try {
      const { data: sbOrgs } = await supabase
        .from('organizations')
        .select('id, name, settings');

      if (Array.isArray(sbOrgs)) {
        for (const org of sbOrgs) {
          const s = (org.settings && typeof org.settings === 'object' ? org.settings : {}) as Record<string, any>;
          if (String(s.ownerEmail || '').trim().toLowerCase() === cleanEmail) {
            if (s.status === 'PENDING_APPROVAL' || s.status === 'SUSPENDED') {
              return null;
            }
            return {
              id: sessionUser.id,
              email: cleanEmail,
              fullName: String(s.ownerName || org.name || cleanEmail.split('@')[0].toUpperCase()),
              title: 'Company Administrator',
              role: 'director',
              isSuperAdmin: false,
              isCompanyAdmin: true,
              assignedBusinessIds: ['all'],
              organizationId: org.id,
            };
          }

          if (Array.isArray(s.subUsers)) {
            const matchedSub = s.subUsers.find(
              (su: any) => String(su?.email || '').trim().toLowerCase() === cleanEmail
            );
            if (matchedSub) {
              if (s.status === 'PENDING_APPROVAL' || s.status === 'SUSPENDED') {
                return null;
              }
              return {
                id: matchedSub.id || sessionUser.id,
                email: matchedSub.email || cleanEmail,
                fullName: matchedSub.fullName || cleanEmail.split('@')[0].toUpperCase(),
                title: matchedSub.title || matchedSub.role || 'Team Member',
                role: (matchedSub.role || 'viewer') as UserProfile['role'],
                isSuperAdmin: false,
                isCompanyAdmin: Boolean(matchedSub.isCompanyAdmin || matchedSub.role === 'director'),
                assignedBusinessIds: Array.isArray(matchedSub.assignedBusinessIds)
                  ? matchedSub.assignedBusinessIds
                  : ['all'],
                organizationId: org.id,
                customPermissions: Array.isArray(matchedSub.customPermissions)
                  ? matchedSub.customPermissions
                  : undefined,
                avatarUrl: matchedSub.avatarUrl,
                phone: matchedSub.phone,
              };
            }
          }
        }
      }
    } catch (err) {
      console.warn('Organization fallback resolution notice:', err);
    }
  }

  // Final fallback for authenticated Supabase Auth users with metadata or direct signup
  if (sessionUser.id && cleanEmail) {
    return {
      id: sessionUser.id,
      email: cleanEmail,
      fullName: sessionUser.user_metadata?.full_name || cleanEmail.split('@')[0].toUpperCase(),
      title: 'Company Administrator',
      role: (sessionUser.user_metadata?.role || 'director') as UserProfile['role'],
      isSuperAdmin: false,
      isCompanyAdmin: true,
      assignedBusinessIds: ['all'],
      organizationId: sessionUser.user_metadata?.organization_id || `org-${sessionUser.id}`,
    };
  }

  return null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Memory-only authenticated user state (never hydrated from localStorage)
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Purge any legacy localStorage account/password/profile keys
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_AUTH_PROFILE_KEY);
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

  // Initial Supabase Session & Profile Hydration
  useEffect(() => {
    let isMounted = true;

    async function hydrateSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && isMounted) {
          const resolved = await resolveAuthenticatedUser(session.user);
          if (isMounted) setUser(resolved);
        } else if (isMounted) {
          setUser(null);
        }
      } catch (err) {
        console.warn('Session hydration notice:', err);
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    hydrateSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        queryClient.clear();
        if (isMounted) setUser(null);
      } else if (
        (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') &&
        session?.user
      ) {
        const resolved = await resolveAuthenticatedUser(session.user);
        if (isMounted && resolved) {
          setUser(resolved);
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

    // 3. Clear user profile state and all legacy session/tenant keys
    setUser(null);
    Object.keys(localStorage)
      .filter((key) => /(token|api_key|meta_user|meta_logged_in)/i.test(key) && /^(nm|sbh)_/.test(key))
      .forEach((key) => localStorage.removeItem(key));
    localStorage.removeItem(LEGACY_AUTH_PROFILE_KEY);
    localStorage.removeItem('sbh_auth_user_id');
    localStorage.removeItem('sbh_selected_business_id');
    localStorage.removeItem('nm_selected_business_id');
    localStorage.removeItem('nm_active_desk_org_id');
  }, []);

  const switchUser = (_profile: UserProfile) => {
    console.warn('Client-side user impersonation is disabled.');
  };

  const hasPermission = (permission: PermissionKey): boolean => {
    if (!effectiveUser) return false;
    if (effectiveUser.isSuperAdmin || effectiveUser.role === 'super_admin') {
      return true;
    }
    if (Array.isArray(effectiveUser.customPermissions)) {
      return effectiveUser.customPermissions.includes(permission);
    }
    const permissions = ROLE_PERMISSIONS[effectiveUser.role] || [];
    return permissions.includes(permission);
  };

  const hasBusinessAccess = (businessId: string): boolean => {
    if (!effectiveUser) return false;
    if (effectiveUser.assignedBusinessIds.includes('all')) return true;
    return effectiveUser.assignedBusinessIds.includes(businessId);
  };

  // Enforce live suspension check against Supabase organizations table
  useEffect(() => {
    if (!user || user.isSuperAdmin || user.role === 'super_admin' || !user.organizationId) return;
    let cancelled = false;
    (async () => {
      try {
        const { data } = await supabase
          .from('organizations')
          .select('settings')
          .eq('id', user.organizationId)
          .maybeSingle();
        if (cancelled) return;
        const st = (data?.settings as Record<string, any> | undefined)?.status;
        if (st === 'SUSPENDED' || st === 'PENDING_APPROVAL') {
          logout();
        }
      } catch {
        // ignore transient network error
      }
    })();
    return () => {
      cancelled = true;
    };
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
