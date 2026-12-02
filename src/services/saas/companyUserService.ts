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
 * Loads all sub-users under a specific customer company
 */
export async function getCompanySubUsers(organizationId: string): Promise<CompanySubUser[]> {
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

  // Fallback to company-scoped local storage
  try {
    const key = `nm_company_users_${organizationId}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }

  return [];
}

/**
 * Creates a new Sub-User under a company (by the Company Admin)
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
      id: `usr-${Date.now()}`,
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

    // 1. Try writing to Supabase profiles
    try {
      await supabase.from('profiles').insert({
        id: newUser.id,
        organization_id: organizationId,
        email: newUser.email,
        full_name: newUser.fullName,
        title: newUser.title,
        role: newUser.role,
        assigned_business_ids: newUser.assignedBusinessIds,
      });
    } catch {
      // ignore
    }

    // 2. Persist to company local storage
    const key = `nm_company_users_${organizationId}`;
    const updated = [newUser, ...existing];
    localStorage.setItem(key, JSON.stringify(updated));

    return { success: true, user: newUser };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to create sub-user';
    return { success: false, error: msg };
  }
}

/**
 * Deletes a sub-user from the company
 */
export async function deleteCompanySubUser(organizationId: string, userId: string): Promise<boolean> {
  try {
    await supabase.from('profiles').delete().eq('id', userId);
  } catch {
    // ignore
  }

  try {
    const key = `nm_company_users_${organizationId}`;
    const existing = await getCompanySubUsers(organizationId);
    const updated = existing.filter((u) => u.id !== userId);
    localStorage.setItem(key, JSON.stringify(updated));
    return true;
  } catch {
    return false;
  }
}

/**
 * Updates permissions for a specific company sub-user
 */
export async function updateCompanySubUserPermissions(
  organizationId: string,
  userId: string,
  permissions: PermissionKey[]
): Promise<boolean> {
  try {
    const key = `nm_company_users_${organizationId}`;
    const existing = await getCompanySubUsers(organizationId);
    const updated = existing.map((u) => (u.id === userId ? { ...u, customPermissions: permissions } : u));
    localStorage.setItem(key, JSON.stringify(updated));
    return true;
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
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: pass,
    });
    if (error || !data.user) {
      return {
        success: false,
        error:
          error?.message ||
          'Invalid Super Admin credentials. Please check your password in Supabase Auth (naman@namanmishra.in).',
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
  }

  // 2. Search across registered companies and their sub-users
  for (let i = 0; i < localStorage.length; i++) {
    const storageKey = localStorage.key(i);
    if (!storageKey?.startsWith('nm_company_users_')) continue;
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) continue;
      const users: CompanySubUser[] = JSON.parse(raw);
      if (!Array.isArray(users)) continue;
      const found = users.find((u) => u?.email?.trim().toLowerCase() === cleanEmail);
      if (found) {
        // Verify password if hash stored
        if (found.passwordHash && found.passwordHash !== btoa(pass)) {
          return { success: false, error: 'Incorrect password for this company account.' };
        }

        // Check organization approval status
        try {
          const orgsRaw = localStorage.getItem('nm_saas_organizations_list');
          if (orgsRaw) {
            const orgs = JSON.parse(orgsRaw);
            const companyOrg = orgs.find((o: any) => o.id === found.organizationId);
            if (companyOrg && companyOrg.status === 'PENDING_APPROVAL') {
              return {
                success: false,
                error: 'Your company registration is pending approval by Founder Naman Mishra. You will receive access once approved.',
              };
            }
            if (companyOrg && companyOrg.status === 'SUSPENDED') {
              return {
                success: false,
                error: 'This company account has been suspended. Please contact platform support.',
              };
            }
          }
        } catch {
          // ignore
        }

        return {
          success: true,
          user: {
            id: found.id,
            organizationId: found.organizationId,
            fullName: found.fullName,
            email: found.email,
            title: found.title,
            role: found.role,
            isSuperAdmin: false,
            isCompanyAdmin: found.isCompanyAdmin,
            assignedBusinessIds: found.assignedBusinessIds,
            customPermissions: found.customPermissions,
          },
        };
      }
    } catch {
      // skip malformed storage entry and continue searching
    }
  }

  // 3. Fallback: check organizations registry (in case nm_company_users_{orgId} was cleared or created from Supabase)
  try {
    const orgsRaw = localStorage.getItem('nm_saas_organizations_list');
    const orgs = orgsRaw ? JSON.parse(orgsRaw) : [];
    let matchedOrg = orgs.find((o: any) => o?.ownerEmail?.trim().toLowerCase() === cleanEmail);

    if (!matchedOrg) {
      const { data: sbOrgs } = await supabase
        .from('organizations')
        .select('id,name,slug,settings,created_at')
        .order('created_at', { ascending: false });
      const sbOrg = Array.isArray(sbOrgs)
        ? sbOrgs.find((o: any) => o?.settings?.ownerEmail?.trim().toLowerCase() === cleanEmail)
        : null;
      if (sbOrg) {
        const s = (sbOrg.settings && typeof sbOrg.settings === 'object' ? sbOrg.settings : {}) as Record<string, any>;
        matchedOrg = {
          id: sbOrg.id,
          name: sbOrg.name,
          ownerName: s.ownerName || sbOrg.name,
          ownerEmail: s.ownerEmail || cleanEmail,
          status: s.status || 'ACTIVE',
          passwordHash: s.passwordHash,
        };
      }
    }

    if (matchedOrg) {
      let passwordVerified = Boolean(matchedOrg.passwordHash && matchedOrg.passwordHash === btoa(pass));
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
      if (matchedOrg.status === 'PENDING_APPROVAL') {
        return {
          success: false,
          error: 'Your company registration is pending approval by Founder Naman Mishra.',
        };
      }
      if (matchedOrg.status === 'SUSPENDED') {
        return {
          success: false,
          error: 'This company account has been suspended. Please contact platform support.',
        };
      }
      // Provision missing admin record with the provided password if none existed yet
      const provisionedAdmin: CompanySubUser = {
        id: `usr-${Date.now()}`,
        organizationId: matchedOrg.id,
        email: cleanEmail,
        passwordHash: btoa(pass),
        fullName: matchedOrg.ownerName || matchedOrg.name || 'Company Admin',
        title: 'Company Administrator',
        role: 'business_manager',
        isCompanyAdmin: true,
        assignedBusinessIds: ['all'],
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(`nm_company_users_${matchedOrg.id}`, JSON.stringify([provisionedAdmin]));
      return {
        success: true,
        user: {
          id: provisionedAdmin.id,
          organizationId: provisionedAdmin.organizationId,
          fullName: provisionedAdmin.fullName,
          email: provisionedAdmin.email,
          title: provisionedAdmin.title,
          role: provisionedAdmin.role,
          isSuperAdmin: false,
          isCompanyAdmin: true,
          assignedBusinessIds: ['all'],
        },
      };
    }
  } catch {
    // ignore
  }

  return { success: false, error: 'No account found with this email. Please register or contact your Company Admin.' };
}
