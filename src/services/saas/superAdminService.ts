import { supabase } from '@/services/supabase/client';
import { DEFAULT_SAAS_PLANS } from '@/services/saas/plansService';
import { sendWelcomePlanEmail } from '@/services/saas/emailAutomationService';

export interface RegisteredOrganization {
  id: string;
  name: string;
  slug: string;
  industry: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone?: string;
  planId: string;
  planName: string;
  planCode: string;
  billingCycle: 'MONTHLY' | 'YEARLY';
  mrr: number;
  status: 'ACTIVE' | 'TRIALING' | 'PENDING_APPROVAL' | 'SUSPENDED' | 'CANCELLED';
  workspacesCount: number;
  usersCount: number;
  createdAt: string;
  trialEndsAt?: string;
  subscriptionExpiresAt?: string;
  isTrial?: boolean;
}

export interface SuperAdminDashboardStats {
  totalOrganizations: number;
  activeSubscriptions: number;
  totalMrr: number;
  totalWorkspaces: number;
  totalUsers: number;
  systemStatus: 'ALL_SYSTEMS_OPERATIONAL' | 'DEGRADED';
}

const SUPER_ADMIN_CREDENTIALS_KEY = 'nm_super_admin_credentials';
const ORGANIZATIONS_STORAGE_KEY = 'nm_saas_organizations_list';

export const SUPER_ADMIN_IDENTITY = {
  id: 'super-admin-naman',
  name: 'Naman Mishra',
  email: 'naman@namanmishra.in',
  role: 'super_admin' as const,
  title: 'Founder & Super Administrator',
};

// Initial Registered Client Companies (Zero hardcoded demo companies — real registered companies only)
export const INITIAL_ORGANIZATIONS: RegisteredOrganization[] = [];

/**
 * Checks if Naman Mishra has set his Super Admin master password
 */
export function isSuperAdminPasswordSet(): boolean {
  try {
    const creds = localStorage.getItem(SUPER_ADMIN_CREDENTIALS_KEY);
    return Boolean(creds);
  } catch {
    return false;
  }
}

/**
 * Sets or updates Naman Mishra's Super Admin master password
 */
export function setSuperAdminPassword(password: string): boolean {
  if (!password || password.length < 6) return false;
  try {
    const payload = {
      name: SUPER_ADMIN_IDENTITY.name,
      email: SUPER_ADMIN_IDENTITY.email,
      passwordHash: btoa(password),
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(SUPER_ADMIN_CREDENTIALS_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/**
 * Verifies Naman Mishra's Super Admin credentials
 */
export function verifySuperAdminPassword(password: string): boolean {
  try {
    const creds = localStorage.getItem(SUPER_ADMIN_CREDENTIALS_KEY);
    if (!creds) return false;
    const parsed = JSON.parse(creds);
    return parsed.passwordHash === btoa(password);
  } catch {
    return false;
  }
}

/**
 * Retrieves all registered organizations across the SaaS platform (merging Supabase & local persistence)
 */
export async function getAllOrganizations(): Promise<RegisteredOrganization[]> {
  const mergedMap = new Map<string, RegisteredOrganization>();

  // 1. Initial baseline organizations
  INITIAL_ORGANIZATIONS.forEach((o) => mergedMap.set(o.id, o));

  // 2. Try loading from Supabase
  try {
    const { data, error } = await supabase.from('organizations').select('*').order('created_at', { ascending: false });
    if (!error && Array.isArray(data) && data.length > 0) {
      data.forEach((d) => {
        const s = (d.settings && typeof d.settings === 'object' ? d.settings : {}) as Record<string, any>;
        mergedMap.set(d.id, {
          id: d.id,
          name: d.name,
          slug: d.slug,
          industry: s.industry || d.industry || 'Business Services',
          ownerName: s.ownerName || d.owner_name || 'Business Administrator',
          ownerEmail: s.ownerEmail || d.owner_email || 'admin@company.com',
          ownerPhone: s.ownerPhone || d.owner_phone,
          planId: s.planId || d.plan_id || 'plan-pro',
          planName: s.planName || d.plan_name || 'Basic Business',
          planCode: s.planCode || d.plan_code || 'PROFESSIONAL',
          billingCycle: s.billingCycle || d.billing_cycle || 'MONTHLY',
          mrr: Number(s.mrr ?? d.mrr) || 999,
          status: s.status || d.status || 'ACTIVE',
          workspacesCount: Number(s.workspacesCount ?? d.workspaces_count) || 1,
          usersCount: Number(s.usersCount ?? d.users_count) || 1,
          createdAt: d.created_at,
          trialEndsAt: s.trialEndsAt || d.trial_ends_at,
          subscriptionExpiresAt: s.subscriptionExpiresAt || d.subscription_expires_at,
          isTrial: Boolean(s.isTrial ?? d.is_trial),
        });
      });
    }
  } catch {
    // ignore
  }

  // 3. Load from localStorage (persisted additions and edits)
  try {
    const saved = localStorage.getItem(ORGANIZATIONS_STORAGE_KEY);
    if (saved) {
      const parsed: RegisteredOrganization[] = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        parsed.forEach((o) => mergedMap.set(o.id, o));
      }
    }
  } catch {
    // ignore
  }

  const LEGACY_DUMMY_ORG_IDS = new Set([
    'org-sbh-group',
    'org-apex-health',
    'org-growth-agency',
    'fad56284-9cc8-4158-a8a0-0bed8bae9139',
  ]);
  const LEGACY_DUMMY_SLUGS = new Set(['sbh-group']);
  let deletedIds = new Set<string>();
  try {
    const rawDel = localStorage.getItem('nm_deleted_org_ids');
    if (rawDel) deletedIds = new Set(JSON.parse(rawDel));
  } catch {
    // ignore
  }

  const list = Array.from(mergedMap.values()).filter(
    (o) => !LEGACY_DUMMY_ORG_IDS.has(o.id) && !LEGACY_DUMMY_SLUGS.has(o.slug) && !deletedIds.has(o.id)
  );
  // Persist cleaned list back to localStorage so legacy dummy companies never reappear
  try {
    localStorage.setItem(ORGANIZATIONS_STORAGE_KEY, JSON.stringify(list));
    localStorage.removeItem('nm_google_access_token');
  } catch {
    // ignore
  }
  // Sort with pending first, then newest
  return list.sort((a, b) => {
    if (a.status === 'PENDING_APPROVAL' && b.status !== 'PENDING_APPROVAL') return -1;
    if (b.status === 'PENDING_APPROVAL' && a.status !== 'PENDING_APPROVAL') return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

/**
 * Registers a brand-new Company / Organization
 */
export async function registerNewCompany(data: {
  companyName: string;
  industry: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone?: string;
  password: string;
  planId: string;
  billingCycle: 'MONTHLY' | 'YEARLY';
  initialWorkspaceName?: string;
  status?: 'ACTIVE' | 'PENDING_APPROVAL' | 'TRIALING';
  isTrial?: boolean;
}): Promise<{ success: boolean; organization?: RegisteredOrganization; error?: string }> {
  try {
    const orgId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            const v = c === 'x' ? r : (r & 0x3) | 0x8;
            return v.toString(16);
          });
    const slug = `${data.companyName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now().toString(36).slice(-4)}`;
    const selectedPlan = DEFAULT_SAAS_PLANS.find((p) => p.id === data.planId) || DEFAULT_SAAS_PLANS[1];
    const mrr = data.billingCycle === 'YEARLY' ? Math.round(selectedPlan.priceAnnual / 12) : selectedPlan.priceMonthly;

    const now = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(now.getDate() + (data.isTrial ? 14 : 30));

    const newOrg: RegisteredOrganization = {
      id: orgId,
      name: data.companyName.trim(),
      slug,
      industry: data.industry,
      ownerName: data.ownerName.trim(),
      ownerEmail: data.ownerEmail.trim().toLowerCase(),
      ownerPhone: data.ownerPhone?.trim(),
      planId: selectedPlan.id,
      planName: selectedPlan.name,
      planCode: selectedPlan.code,
      billingCycle: data.billingCycle,
      mrr,
      status: data.status || 'PENDING_APPROVAL',
      workspacesCount: 1,
      usersCount: 1,
      createdAt: now.toISOString(),
      subscriptionExpiresAt: expiryDate.toISOString(),
      trialEndsAt: data.isTrial ? expiryDate.toISOString() : undefined,
      isTrial: Boolean(data.isTrial),
    };

    // 1. Try persisting to Supabase using actual `organizations` schema (`settings` JSONB)
    try {
      const { error: orgInsertError } = await supabase.from('organizations').insert({
        id: newOrg.id,
        name: newOrg.name,
        slug: newOrg.slug,
        timezone: 'Asia/Kolkata',
        settings: {
          industry: newOrg.industry,
          ownerName: newOrg.ownerName,
          ownerEmail: newOrg.ownerEmail,
          ownerPhone: newOrg.ownerPhone,
          planId: newOrg.planId,
          planName: newOrg.planName,
          planCode: newOrg.planCode,
          billingCycle: newOrg.billingCycle,
          mrr: newOrg.mrr,
          status: newOrg.status,
          workspacesCount: newOrg.workspacesCount,
          usersCount: newOrg.usersCount,
          subscriptionExpiresAt: newOrg.subscriptionExpiresAt,
          trialEndsAt: newOrg.trialEndsAt,
          isTrial: newOrg.isTrial,
          passwordHash: btoa(data.password),
        },
      });
      if (orgInsertError) {
        console.warn('Supabase organizations insert failed (falling back to local registry):', orgInsertError.message);
      }

      await supabase.from('workspaces').insert({
        organization_id: newOrg.id,
        name: data.initialWorkspaceName || `${data.companyName} Primary Workspace`,
        slug: `${newOrg.slug}-primary`,
        is_default: true,
      });
    } catch {
      // ignore
    }

    // 1b. Also register Company Admin in Supabase Auth so credentials live in Supabase database
    try {
      await supabase.auth.signUp({
        email: newOrg.ownerEmail,
        password: data.password,
        options: {
          data: {
            full_name: newOrg.ownerName,
            organization_id: newOrg.id,
            role: 'business_manager',
          },
        },
      });
    } catch {
      // ignore if signUp already exists or email rate-limited
    }

    // 2. Persist to localStorage
    const existing = await getAllOrganizations();
    const updated = [newOrg, ...existing.filter((o) => o.id !== newOrg.id)];
    localStorage.setItem(ORGANIZATIONS_STORAGE_KEY, JSON.stringify(updated));

    // 3. Register default Workspace in isolated company workspace key
    const defaultWorkspace = {
      id: `ws-${newOrg.id}-main`,
      organizationId: newOrg.id,
      name: data.initialWorkspaceName || `${data.companyName} Main Desk`,
      slug: `${newOrg.slug}-main`,
      industry: data.industry,
      isDefault: true,
      createdAt: now.toISOString(),
    };
    localStorage.setItem(`nm_workspaces_${newOrg.id}`, JSON.stringify([defaultWorkspace]));

    // 4. Register Company Admin in isolated user storage
    const adminUser = {
      id: `usr-${Date.now()}`,
      organizationId: newOrg.id,
      email: data.ownerEmail.trim().toLowerCase(),
      passwordHash: btoa(data.password),
      fullName: data.ownerName.trim(),
      title: 'Company Administrator',
      role: 'business_manager',
      isCompanyAdmin: true,
      assignedBusinessIds: ['all'],
      createdAt: now.toISOString(),
    };
    localStorage.setItem(`nm_company_users_${newOrg.id}`, JSON.stringify([adminUser]));

    // 5. Send automated HTML Welcome + Plan Email from info@namanmishra.in
    sendWelcomePlanEmail({
      to: newOrg.ownerEmail,
      companyName: newOrg.name,
      ownerName: newOrg.ownerName,
      planName: newOrg.planName,
      priceMonthly: newOrg.mrr,
      billingCycle: newOrg.billingCycle,
      renewalDate: newOrg.subscriptionExpiresAt || expiryDate.toISOString(),
      isApproved: newOrg.status === 'ACTIVE',
    }).catch(() => {});

    return { success: true, organization: newOrg };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to register company';
    return { success: false, error: msg };
  }
}

export const registerNewOrganization = registerNewCompany;

/**
 * Permanently deletes an Organization and cleans up all isolated company assets
 */
export async function deleteOrganization(orgId: string): Promise<boolean> {
  // 1. Record tombstone immediately so deleted org never re-appears even if Supabase RLS blocks DELETE
  try {
    const rawDel = localStorage.getItem('nm_deleted_org_ids');
    const delSet = new Set<string>(rawDel ? JSON.parse(rawDel) : []);
    delSet.add(orgId);
    localStorage.setItem('nm_deleted_org_ids', JSON.stringify(Array.from(delSet)));
  } catch {
    // ignore
  }

  try {
    // 2. Supabase deletion (delete child rows first to satisfy foreign keys)
    await supabase.from('profiles').delete().eq('organization_id', orgId);
    await supabase.from('workspaces').delete().eq('organization_id', orgId);
    await supabase.from('organizations').delete().eq('id', orgId);
  } catch {
    // ignore
  }

  try {
    // 3. Local storage deletion
    const raw = localStorage.getItem(ORGANIZATIONS_STORAGE_KEY);
    if (raw) {
      const parsed: RegisteredOrganization[] = JSON.parse(raw);
      const updated = parsed.filter((o) => o.id !== orgId);
      localStorage.setItem(ORGANIZATIONS_STORAGE_KEY, JSON.stringify(updated));
    }

    // 4. Clean up all child assets & tokens
    localStorage.removeItem(`nm_workspaces_${orgId}`);
    localStorage.removeItem(`nm_company_users_${orgId}`);
    localStorage.removeItem(`nm_facebook_pages_${orgId}`);
    localStorage.removeItem(`nm_instagram_accounts_${orgId}`);
    localStorage.removeItem(`nm_youtube_channels_${orgId}`);
    localStorage.removeItem(`nm_gmb_locations_${orgId}`);
    localStorage.removeItem(`nm_gmb_reviews_${orgId}`);
    localStorage.removeItem(`nm_google_access_token_${orgId}`);
    localStorage.removeItem(`nm_meta_token_${orgId}`);
    if (localStorage.getItem('nm_active_desk_org_id') === orgId) {
      localStorage.removeItem('nm_active_desk_org_id');
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Merges SaaS metadata fields into Supabase `organizations.settings` JSONB.
 */
async function syncOrgSettingsToSupabase(orgId: string, patch: Record<string, unknown>): Promise<void> {
  try {
    const { data: existingRow } = await supabase
      .from('organizations')
      .select('settings')
      .eq('id', orgId)
      .maybeSingle();
    const currentSettings =
      existingRow?.settings && typeof existingRow.settings === 'object'
        ? (existingRow.settings as Record<string, unknown>)
        : {};
    await supabase
      .from('organizations')
      .update({ settings: { ...currentSettings, ...patch } })
      .eq('id', orgId);
  } catch {
    // ignore if offline or RLS blocks anon update
  }
}

/**
 * Toggles company status (Activate / Suspend)
 */
export async function updateOrganizationStatus(
  orgId: string,
  newStatus: 'ACTIVE' | 'PENDING_APPROVAL' | 'SUSPENDED' | 'CANCELLED' | 'TRIALING'
): Promise<boolean> {
  await syncOrgSettingsToSupabase(orgId, { status: newStatus });

  try {
    const existing = await getAllOrganizations();
    const updated = existing.map((o) => (o.id === orgId ? { ...o, status: newStatus } : o));
    localStorage.setItem(ORGANIZATIONS_STORAGE_KEY, JSON.stringify(updated));
    return true;
  } catch {
    return false;
  }
}

export async function approveOrganization(orgId: string): Promise<boolean> {
  const ok = await updateOrganizationStatus(orgId, 'ACTIVE');
  if (ok) {
    try {
      const orgs = await getAllOrganizations();
      const org = orgs.find((o) => o.id === orgId);
      if (org) {
        sendWelcomePlanEmail({
          to: org.ownerEmail,
          companyName: org.name,
          ownerName: org.ownerName,
          planName: org.planName,
          priceMonthly: org.mrr,
          billingCycle: org.billingCycle,
          renewalDate: org.subscriptionExpiresAt || new Date().toISOString(),
          isApproved: true,
        }).catch(() => {});
      }
    } catch {
      // ignore
    }
  }
  return ok;
}

/**
 * Expires or cancels a company subscription
 */
export async function expireOrganizationSubscription(orgId: string): Promise<boolean> {
  return updateOrganizationStatus(orgId, 'SUSPENDED');
}

/**
 * Updates a company's plan with custom founder pricing / terms (Monthly/Yearly)
 */
export async function updateOrganizationCustomPlan(
  orgId: string,
  data: {
    planName: string;
    mrr: number;
    billingCycle: 'MONTHLY' | 'YEARLY';
    status: 'ACTIVE' | 'TRIALING' | 'PENDING_APPROVAL' | 'SUSPENDED' | 'CANCELLED';
    subscriptionExpiresAt?: string;
  }
): Promise<boolean> {
  await syncOrgSettingsToSupabase(orgId, {
    planName: data.planName,
    mrr: data.mrr,
    billingCycle: data.billingCycle,
    status: data.status,
    ...(data.subscriptionExpiresAt ? { subscriptionExpiresAt: data.subscriptionExpiresAt } : {}),
  });

  try {
    const existing = await getAllOrganizations();
    const updated = existing.map((o) => (o.id === orgId ? { ...o, ...data } : o));
    localStorage.setItem(ORGANIZATIONS_STORAGE_KEY, JSON.stringify(updated));
    return true;
  } catch {
    return false;
  }
}

/**
 * Sets or resets the Company Admin's password for an organization (Super Admin governance)
 */
export async function resetCompanyAdminPassword(
  orgId: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  if (!newPassword || newPassword.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters.' };
  }
  try {
    const key = `nm_company_users_${orgId}`;
    const raw = localStorage.getItem(key);
    let users: any[] = raw ? JSON.parse(raw) : [];

    if (users.length > 0) {
      const orgs = await getAllOrganizations();
      const org = orgs.find((o) => o.id === orgId);
      const adminIdx = users.findIndex((u) => u.isCompanyAdmin);
      const targetIdx = adminIdx >= 0 ? adminIdx : 0;
      users[targetIdx] = {
        ...users[targetIdx],
        email: (org?.ownerEmail || users[targetIdx].email || '').trim().toLowerCase(),
        passwordHash: btoa(newPassword),
      };
    } else {
      const orgs = await getAllOrganizations();
      const org = orgs.find((o) => o.id === orgId);
      if (!org) return { success: false, error: 'Organization not found.' };
      users = [
        {
          id: `usr-${Date.now()}`,
          organizationId: org.id,
          email: org.ownerEmail.trim().toLowerCase(),
          passwordHash: btoa(newPassword),
          fullName: org.ownerName,
          title: 'Company Administrator',
          role: 'business_manager',
          isCompanyAdmin: true,
          assignedBusinessIds: ['all'],
          createdAt: new Date().toISOString(),
        },
      ];
    }

    localStorage.setItem(key, JSON.stringify(users));
    await syncOrgSettingsToSupabase(orgId, { passwordHash: btoa(newPassword) });
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update password.' };
  }
}

export interface ActiveDeskOrgMeta {
  id: string;
  name: string;
  ownerName?: string;
  ownerEmail?: string;
}

/**
 * Returns the active client organization metadata when Super Admin is inspecting a client workspace.
 */
export function getActiveDeskOrgMeta(isSuperAdmin?: boolean): ActiveDeskOrgMeta | null {
  if (!isSuperAdmin) return null;
  try {
    const deskId = localStorage.getItem('nm_active_desk_org_id');
    if (!deskId || deskId === 'all') return null;
    const raw = localStorage.getItem('nm_active_desk_org_meta');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.id === deskId) return parsed as ActiveDeskOrgMeta;
    }
    const orgsRaw = localStorage.getItem(ORGANIZATIONS_STORAGE_KEY);
    if (orgsRaw) {
      const orgs = JSON.parse(orgsRaw);
      const found = Array.isArray(orgs) ? orgs.find((o: any) => o.id === deskId) : null;
      if (found) {
        return {
          id: found.id,
          name: found.name,
          ownerName: found.ownerName,
          ownerEmail: found.ownerEmail,
        };
      }
    }
    return { id: deskId, name: 'Client Workspace', ownerName: 'Company Admin', ownerEmail: '' };
  } catch {
    return null;
  }
}

/**
 * Computes live SaaS metrics for Naman Mishra's Super Admin Overview
 */
export async function getSuperAdminDashboardStats(): Promise<SuperAdminDashboardStats> {
  const orgs = await getAllOrganizations();
  const activeOrgs = orgs.filter((o) => o.status === 'ACTIVE' || o.status === 'TRIALING');
  const totalMrr = activeOrgs.reduce((acc, o) => acc + o.mrr, 0);
  const totalWorkspaces = orgs.reduce((acc, o) => acc + o.workspacesCount, 0);
  const totalUsers = orgs.reduce((acc, o) => acc + o.usersCount, 0);

  return {
    totalOrganizations: orgs.length,
    activeSubscriptions: activeOrgs.length,
    totalMrr,
    totalWorkspaces,
    totalUsers,
    systemStatus: 'ALL_SYSTEMS_OPERATIONAL',
  };
}
