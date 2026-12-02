import { UserRole, PermissionKey, ROLE_PERMISSIONS } from '@/types/auth';
import { supabase } from '@/services/supabase/client';

export interface CompanySubUser {
  id: string;
  organizationId: string;
  email: string;
  passwordHash?: string;
  fullName: string;
  title: string;
  role: UserRole;
  isCompanyAdmin: boolean;
  assignedBusinessIds: string[]; // List of workspace IDs or ['all']
  customPermissions?: PermissionKey[];
  avatarUrl?: string;
  phone?: string;
  createdAt: string;
}

/**
 * Loads all sub-users under a specific customer company from Supabase (`organizations.settings.subUsers` + `profiles`)
 */
export async function getCompanySubUsers(organizationId: string): Promise<CompanySubUser[]> {
  try {
    const { data: orgRow } = await supabase
      .from('organizations')
      .select('settings')
      .eq('id', organizationId)
      .maybeSingle();
    const s = (orgRow?.settings && typeof orgRow.settings === 'object' ? orgRow.settings : {}) as Record<string, any>;
    if (Array.isArray(s.subUsers)) {
      return s.subUsers as CompanySubUser[];
    }
  } catch {
    // ignore
  }

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('organization_id', organizationId);

    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((d) => ({
        id: d.id,
        organizationId: d.organization_id,
        email: d.email,
        fullName: d.full_name,
        title: d.title || 'Team Member',
        role: d.role as UserRole,
        isCompanyAdmin: d.role === 'business_manager' || d.role === 'director' || d.role === 'super_admin',
        assignedBusinessIds: d.assigned_business_ids || ['all'],
        avatarUrl: d.avatar_url,
        phone: d.phone,
        createdAt: d.created_at,
      }));
    }
  } catch {
    // ignore
  }

  return [];
}

async function saveSubUsersToSupabase(organizationId: string, subUsers: CompanySubUser[]): Promise<boolean> {
  try {
    const { data: orgRow } = await supabase
      .from('organizations')
      .select('settings')
      .eq('id', organizationId)
      .maybeSingle();
    const currentSettings =
      orgRow?.settings && typeof orgRow.settings === 'object'
        ? (orgRow.settings as Record<string, unknown>)
        : {};
    const { error } = await supabase
      .from('organizations')
      .update({ settings: { ...currentSettings, subUsers, usersCount: subUsers.length + 1 } })
      .eq('id', organizationId);
    return !error;
  } catch {
    return false;
  }
}

/**
 * Creates a new Sub-User under a company (persisted in Supabase, never localStorage)
 */
export async function createCompanySubUser(
  organizationId: string,
  data: {
    fullName: string;
    email: string;
    password: string;
    title: string;
    role: UserRole;
    assignedBusinessIds: string[];
    customPermissions?: PermissionKey[];
  }
): Promise<{ success: boolean; user?: CompanySubUser; error?: string }> {
  try {
    const cleanEmail = data.email.trim().toLowerCase();
    const existing = await getCompanySubUsers(organizationId);

    if (existing.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, error: 'A team member with this email already exists in your company.' };
    }

    const newUser: CompanySubUser = {
      id: typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `usr-${Date.now()}`,
      organizationId,
      email: cleanEmail,
      passwordHash: btoa(data.password),
      fullName: data.fullName,
      title: data.title,
      role: data.role,
      isCompanyAdmin: false,
      assignedBusinessIds: data.assignedBusinessIds.length > 0 ? data.assignedBusinessIds : ['all'],
      customPermissions: data.customPermissions || ROLE_PERMISSIONS[data.role],
      createdAt: new Date().toISOString(),
    };

    try {
      await supabase.auth.signUp({
        email: cleanEmail,
        password: data.password,
        options: { data: { full_name: data.fullName, organization_id: organizationId, role: data.role } },
      });
    } catch {
      // ignore
    }

    const updated = [newUser, ...existing];
    const ok = await saveSubUsersToSupabase(organizationId, updated);
    if (!ok) {
      return { success: false, error: 'Could not save sub-user to Supabase database.' };
    }

    return { success: true, user: newUser };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to create sub-user';
    return { success: false, error: msg };
  }
}

/**
 * Deletes a sub-user from Supabase
 */
export async function deleteCompanySubUser(organizationId: string, userId: string): Promise<boolean> {
  try {
    const existing = await getCompanySubUsers(organizationId);
    const updated = existing.filter((u) => u.id !== userId);
    return await saveSubUsersToSupabase(organizationId, updated);
  } catch {
    return false;
  }
}

/**
 * Updates permissions for a specific company sub-user in Supabase
 */
export async function updateCompanySubUserPermissions(
  organizationId: string,
  userId: string,
  permissions: PermissionKey[]
): Promise<boolean> {
  try {
    const existing = await getCompanySubUsers(organizationId);
    const updated = existing.map((u) => (u.id === userId ? { ...u, customPermissions: permissions } : u));
    return await saveSubUsersToSupabase(organizationId, updated);
  } catch {
    return false;
  }
}

/**
 * Authenticates any registered user (Super Admin, Company Admin, or Sub-User)
 */
export async function authenticateSaaSUser(
  email: string,
  pass: string
): Promise<{
  success: boolean;
  user?: {
    id: string;
    organizationId: string;
    fullName: string;
    email: string;
    title: string;
    role: UserRole;
    isSuperAdmin: boolean;
    isCompanyAdmin: boolean;
    assignedBusinessIds: string[];
    customPermissions?: PermissionKey[];
  };
  error?: string;
}> {
  const cleanEmail = email.trim().toLowerCase();

  // 1. Authenticate Super Admin (Naman Mishra) directly via Supabase Auth database (zero hardcoded passwords)
  if (cleanEmail === 'naman@namanmishra.in') {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: pass,
      });
      if (error || !data.user) {
        const msg = error?.message || 'Invalid Super Admin credentials.';
        if (msg.toLowerCase().includes('failed to fetch')) {
          return {
            success: false,
            error:
              'Network error: Could not reach Supabase Auth. Restart `npm run dev` if .env changed, or check VPN/AdBlocker/DNS.',
          };
        }
        return {
          success: false,
          error: msg,
        };
      }
      return {
        success: true,
        user: {
          id: data.user.id,
          organizationId: 'master-nm-infotech',
          fullName: 'Naman Mishra',
          email: cleanEmail,
          title: 'Founder & Super Administrator',
          role: 'super_admin',
          isSuperAdmin: true,
          isCompanyAdmin: true,
          assignedBusinessIds: ['all'],
        },
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error';
      return {
        success: false,
        error: msg.toLowerCase().includes('failed to fetch')
          ? 'Network error: Could not reach Supabase Auth. Restart `npm run dev` or check DNS/AdBlocker.'
          : msg,
      };
    }
  }

  // 2. Check live Supabase `organizations` FIRST so approved status & passwordHash always override stale localStorage
  try {
    const { data: sbOrgs, error: sbErr } = await supabase
      .from('organizations')
      .select('id,name,slug,settings,created_at')
      .order('created_at', { ascending: false });

    if (!sbErr && Array.isArray(sbOrgs)) {
      const sbOrg = sbOrgs.find(
        (o: any) => o?.settings?.ownerEmail?.trim().toLowerCase() === cleanEmail
      );
      if (sbOrg) {
        const s = (sbOrg.settings && typeof sbOrg.settings === 'object' ? sbOrg.settings : {}) as Record<string, any>;
        const status = s.status || 'ACTIVE';
        if (status === 'PENDING_APPROVAL') {
          return {
            success: false,
            error: 'Your company registration is pending approval by Founder Naman Mishra. You will receive access once approved.',
          };
        }
        if (status === 'SUSPENDED' || status === 'CANCELLED') {
          return {
            success: false,
            error: 'This company account has been suspended. Please contact platform support.',
          };
        }

        let passwordVerified = Boolean(s.passwordHash && s.passwordHash === btoa(pass));
        if (!passwordVerified) {
          try {
            const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
              email: cleanEmail,
              password: pass,
            });
            if (!authErr && authData.user) {
              passwordVerified = true;
            }
          } catch {
            // ignore
          }
        }
        if (!passwordVerified) {
          return {
            success: false,
            error: 'Incorrect password for this company account.',
          };
        }

        return {
          success: true,
          user: {
            id: `usr-${sbOrg.id}`,
            organizationId: sbOrg.id,
            fullName: s.ownerName || sbOrg.name || 'Company Admin',
            email: cleanEmail,
            title: 'Company Administrator',
            role: 'business_manager',
            isSuperAdmin: false,
            isCompanyAdmin: true,
            assignedBusinessIds: ['all'],
          },
        };
      }

      // Check sub-users inside Supabase `organizations.settings.subUsers`
      for (const orgRow of sbOrgs) {
        const s = (orgRow?.settings && typeof orgRow.settings === 'object' ? orgRow.settings : {}) as Record<string, any>;
        const subUsers: CompanySubUser[] = Array.isArray(s.subUsers) ? s.subUsers : [];
        const sub = subUsers.find((u) => u?.email?.trim().toLowerCase() === cleanEmail);
        if (sub) {
          const status = s.status || 'ACTIVE';
          if (status === 'PENDING_APPROVAL') {
            return {
              success: false,
              error: 'Your company registration is pending approval by Founder Naman Mishra.',
            };
          }
          if (status === 'SUSPENDED' || status === 'CANCELLED') {
            return {
              success: false,
              error: 'This company account has been suspended. Please contact platform support.',
            };
          }
          if (sub.passwordHash && sub.passwordHash !== btoa(pass)) {
            return { success: false, error: 'Incorrect password for this account.' };
          }
          return {
            success: true,
            user: {
              id: sub.id,
              organizationId: orgRow.id,
              fullName: sub.fullName,
              email: sub.email,
              title: sub.title,
              role: sub.role,
              isSuperAdmin: false,
              isCompanyAdmin: sub.isCompanyAdmin,
              assignedBusinessIds: sub.assignedBusinessIds,
              customPermissions: sub.customPermissions,
            },
          };
        }
      }
    }
  } catch {
    return {
      success: false,
      error: 'Network error connecting to Supabase database. Please check your connection.',
    };
  }

  return { success: false, error: 'No account found with this email in database. Please register or contact your Company Admin.' };
}
