import { UserRole, PermissionKey, ROLE_PERMISSIONS } from '@/types/auth';
import { supabase } from '@/services/supabase/client';

export interface CompanySubUser {
  id: string;
  organizationId: string;
  email: string;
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

export interface OrganizationInvitation {
  id: string;
  organizationId: string;
  email: string;
  fullName?: string;
  role: UserRole;
  assignedBusinessIds: string[];
  status: 'PENDING' | 'ACCEPTED' | 'REVOKED' | 'EXPIRED';
  expiresAt: string;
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
      fullName: data.fullName,
      title: data.title,
      role: data.role,
      isCompanyAdmin: false,
      assignedBusinessIds: data.assignedBusinessIds.length > 0 ? data.assignedBusinessIds : ['all'],
      customPermissions: data.customPermissions || ROLE_PERMISSIONS[data.role],
      createdAt: new Date().toISOString(),
    };

    const { error: signUpError } = await supabase.auth.signUp({
      email: cleanEmail,
      password: data.password,
      options: { data: { full_name: data.fullName, organization_id: organizationId, role: data.role } },
    });
    if (signUpError && !signUpError.message.toLowerCase().includes('already registered')) {
      return { success: false, error: signUpError.message };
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

  // 2. Sign in through Supabase Auth first; company records are only read by a signed-in user.
  const { data: signIn, error: signInError } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password: pass,
  });
  if (signInError || !signIn.user) {
    return { success: false, error: signInError?.message || 'Incorrect email or password.' };
  }
  const reject = async (error: string) => {
    await supabase.auth.signOut();
    return { success: false as const, error };
  };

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
          return reject('Your company registration is pending approval by Founder Naman Mishra. You will receive access once approved.');
        }
        if (status === 'SUSPENDED' || status === 'CANCELLED') {
          return reject('This company account has been suspended. Please contact platform support.');
        }

        return {
          success: true,
          user: {
            id: signIn.user.id,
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
            return reject('Your company registration is pending approval by Platform Admin.');
          }
          if (status === 'SUSPENDED' || status === 'CANCELLED') {
            return reject('This company account has been suspended. Please contact platform support.');
          }
          return {
            success: true,
            user: {
              id: signIn.user.id || sub.id,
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
    return reject('Network error connecting to Supabase database. Please check your connection.');
  }

  return { success: false, error: 'No account found with this email in database. Please register or contact your Company Admin.' };
}

/**
 * Fetches pending & historical invitations for an organization
 */
export async function getOrganizationInvitations(organizationId: string): Promise<OrganizationInvitation[]> {
  try {
    const { data, error } = await supabase
      .from('organization_invitations')
      .select('id, organization_id, email, full_name, role, assigned_business_ids, status, expires_at, created_at')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });

    if (error || !Array.isArray(data)) return [];
    return data.map((row: any) => ({
      id: row.id,
      organizationId: row.organization_id,
      email: row.email,
      fullName: row.full_name || undefined,
      role: (row.role as UserRole) || 'marketing_manager',
      assignedBusinessIds: Array.isArray(row.assigned_business_ids) ? row.assigned_business_ids : ['all'],
      status: row.status || 'PENDING',
      expiresAt: row.expires_at,
      createdAt: row.created_at,
    }));
  } catch {
    return [];
  }
}

/**
 * Creates a team invitation in `organization_invitations` (Edge Function / DB backed)
 */
export async function createOrganizationInvitation(
  organizationId: string,
  payload: {
    email: string;
    fullName?: string;
    role: UserRole;
    assignedBusinessIds: string[];
  }
): Promise<{ success: boolean; invitation?: OrganizationInvitation; error?: string }> {
  const cleanEmail = payload.email.trim().toLowerCase();
  if (!cleanEmail) {
    return { success: false, error: 'Valid email is required.' };
  }
  try {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase
      .from('organization_invitations')
      .insert({
        organization_id: organizationId,
        email: cleanEmail,
        full_name: payload.fullName?.trim() || null,
        role: payload.role,
        assigned_business_ids: payload.assignedBusinessIds.length > 0 ? payload.assignedBusinessIds : ['all'],
        status: 'PENDING',
        expires_at: expiresAt,
      })
      .select('id, organization_id, email, full_name, role, assigned_business_ids, status, expires_at, created_at')
      .single();

    if (error || !data) {
      return { success: false, error: error?.message || 'Could not create invitation. Ensure Phase 3 SQL migration is applied.' };
    }

    return {
      success: true,
      invitation: {
        id: data.id,
        organizationId: data.organization_id,
        email: data.email,
        fullName: data.full_name || undefined,
        role: data.role as UserRole,
        assignedBusinessIds: Array.isArray(data.assigned_business_ids) ? data.assigned_business_ids : ['all'],
        status: data.status,
        expiresAt: data.expires_at,
        createdAt: data.created_at,
      },
    };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to create invitation' };
  }
}

/**
 * Revokes a pending organization invitation
 */
export async function revokeOrganizationInvitation(invitationId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('organization_invitations')
      .update({ status: 'REVOKED' })
      .eq('id', invitationId);
    return !error;
  } catch {
    return false;
  }
}
