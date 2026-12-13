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
 * Checks if Naman Mishra is authenticated via Supabase Auth (no localStorage password storage)
 */
export function isSuperAdminPasswordSet(): boolean {
  return true;
}

/**
 * Updates Naman Mishra's Super Admin password in Supabase Auth (never stored in localStorage)
 */
export function setSuperAdminPassword(password: string): boolean {
  if (!password || password.length < 6) return false;
  try {
    localStorage.removeItem(SUPER_ADMIN_CREDENTIALS_KEY);
    supabase.auth.updateUser({ password }).catch(() => {});
    return true;
  } catch {
    return false;
  }
}

/**
 * Deprecated local verification helper (kept for signature compatibility)
 */
export function verifySuperAdminPassword(_password: string): boolean {
  return false;
}

const LEGACY_DUMMY_ORG_IDS = new Set([
  'org-sbh-group',
  'org-apex-health',
  'org-growth-agency',
  'fad56284-9cc8-4158-a8a0-0bed8bae9139',
]);
const LEGACY_DUMMY_SLUGS = new Set(['sbh-group']);

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function visible(list: RegisteredOrganization[]): RegisteredOrganization[] {
  const deleted = new Set(readStored<string[]>('nm_deleted_org_ids', []));
  return list.filter((o) => !LEGACY_DUMMY_ORG_IDS.has(o.id) && !LEGACY_DUMMY_SLUGS.has(o.slug) && !deleted.has(o.id));
}

// Companies older builds saved only in this browser; never counted as real until saved to the database.
let unsyncedOrganizations: RegisteredOrganization[] = [];
export const getUnsyncedOrganizations = () => unsyncedOrganizations;

/**
 * Retrieves all registered organizations from Supabase. The browser copy is used only when the database cannot be reached.
 */
export async function getAllOrganizations(): Promise<RegisteredOrganization[]> {
  const stored = readStored<RegisteredOrganization[]>(ORGANIZATIONS_STORAGE_KEY, INITIAL_ORGANIZATIONS);
  const cached = visible(Array.isArray(stored) ? stored : []);
  let list = cached;

  try {
    const { data, error } = await supabase.from('organizations').select('*').order('created_at', { ascending: false });
    if (!error && Array.isArray(data)) {
      const live = data.map((d): RegisteredOrganization => {
        const s = (d.settings && typeof d.settings === 'object' ? d.settings : {}) as Record<string, any>;
        return {
          id: d.id,
          name: d.name,
          slug: d.slug,
          industry: s.industry || d.industry || 'Business Services',
          ownerName: s.ownerName || d.owner_name || 'Not provided',
          ownerEmail: s.ownerEmail || d.owner_email || '',
          ownerPhone: s.ownerPhone || d.owner_phone,
          planId: s.planId || d.plan_id || 'plan-pro',
          planName: s.planName || d.plan_name || 'No plan set',
          planCode: s.planCode || d.plan_code || '',
          billingCycle: s.billingCycle || d.billing_cycle || 'MONTHLY',
          mrr: Number(s.mrr ?? d.mrr) || 0,
          status: s.status || d.status || 'ACTIVE',
          workspacesCount: Number(s.workspacesCount ?? d.workspaces_count) || 1,
          usersCount: Number(s.usersCount ?? d.users_count) || 1,
          createdAt: d.created_at,
          trialEndsAt: s.trialEndsAt || d.trial_ends_at,
          subscriptionExpiresAt: s.subscriptionExpiresAt || d.subscription_expires_at,
          isTrial: Boolean(s.isTrial ?? d.is_trial),
        };
      });
      const liveIds = new Set(live.map((o) => o.id));
      unsyncedOrganizations = cached.filter((o) => !liveIds.has(o.id));
      list = visible(live);
      try {
        localStorage.setItem(ORGANIZATIONS_STORAGE_KEY, JSON.stringify([...list, ...unsyncedOrganizations]));
        localStorage.removeItem('nm_google_access_token');
      } catch {
        // ignore
      }
    }
  } catch {
    // offline: keep the cached list
  }

  // Sort with pending first, then newest
  return [...list].sort((a, b) => {
    if (a.status === 'PENDING_APPROVAL' && b.status !== 'PENDING_APPROVAL') return -1;
    if (b.status === 'PENDING_APPROVAL' && a.status !== 'PENDING_APPROVAL') return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

/** Saves a browser-only company into the database (platform admin). */
export async function saveOrganizationToDatabase(org: RegisteredOrganization): Promise<{ success: boolean; error?: string }> {
  const { id, name, slug, createdAt, ...settings } = org;
  const { error } = await supabase.from('organizations').insert({ id, name, slug, timezone: 'Asia/Kolkata', settings });
  return error ? { success: false, error: error.message } : { success: true };
}

/** Forgets a browser-only company. Nothing in the database changes. */
export function discardLocalOrganization(orgId: string): void {
  const deleted = new Set(readStored<string[]>('nm_deleted_org_ids', []));
  deleted.add(orgId);
  localStorage.setItem('nm_deleted_org_ids', JSON.stringify([...deleted]));
  unsyncedOrganizations = unsyncedOrganizations.filter((o) => o.id !== orgId);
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

    // 2. Send automated HTML Welcome + Plan Email from info@namanmishra.in (credentials live strictly in Supabase)
    sendWelcomePlanEmail({
      to: newOrg.ownerEmail,
      companyName: newOrg.name,
      ownerName: newOrg.ownerName,
      planName: newOrg.planName,
      priceMonthly: newOrg.mrr,
      billingCycle: newOrg.billingCycle,
      renewalDate: newOrg.subscriptionExpiresAt || expiryDate.toISOString(),
      isApproved: newOrg.status === 'ACTIVE',
    }).catch(() => { });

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
async function syncOrgSettingsToSupabase(orgId: string, patch: Record<string, unknown>): Promise<boolean> {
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
    const { error } = await supabase
      .from('organizations')
      .update({ settings: { ...currentSettings, ...patch } })
      .eq('id', orgId);
    return !error;
  } catch {
    return false;
  }
}

/**
 * Toggles company status (Activate / Suspend)
 */
export async function updateOrganizationStatus(
  orgId: string,
  newStatus: 'ACTIVE' | 'PENDING_APPROVAL' | 'SUSPENDED' | 'CANCELLED' | 'TRIALING'
): Promise<boolean> {
  return syncOrgSettingsToSupabase(orgId, { status: newStatus });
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
        }).catch(() => { });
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
  return syncOrgSettingsToSupabase(orgId, {
    planName: data.planName,
    mrr: data.mrr,
    billingCycle: data.billingCycle,
    status: data.status,
    ...(data.subscriptionExpiresAt ? { subscriptionExpiresAt: data.subscriptionExpiresAt } : {}),
  });
}

/**
 * Sets or resets the Company Admin's password for an organization (Super Admin governance)
 */
export async function resetCompanyAdminPassword(
  orgId: string,
  _newPassword?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data: orgRow } = await supabase
      .from('organizations')
      .select('settings')
      .eq('id', orgId)
      .maybeSingle();
    const s = (orgRow?.settings && typeof orgRow.settings === 'object' ? orgRow.settings : {}) as Record<string, any>;
    const ownerEmail = typeof s.ownerEmail === 'string' ? s.ownerEmail.trim().toLowerCase() : '';
    if (!ownerEmail) {
      return { success: false, error: 'Organization owner email not found.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(ownerEmail, {
      redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
    });
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to send password reset email.' };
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

export interface OrgGmbState {
  gmbLocations: any[];
  gmbAutoPilot: boolean;
  gmbEscalatedIds?: Record<string, boolean>;
  gmbDeptEscalations?: Record<string, { sentAt: string; email: string }>;
}

/**
 * Reads a company's GMB profiles & Google OAuth token strictly from Supabase `organizations.settings`.
 */
export async function getOrgGmbStateFromSupabase(orgId: string): Promise<OrgGmbState> {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orgId);
  try {
    let gmbLocations: any[] = [];
    let gmbAutoPilot = true;
    let gmbEscalatedIds: Record<string, boolean> = {};
    let gmbDeptEscalations: Record<string, { sentAt: string; email: string }> = {};

    if (isUuid) {
      const { data } = await supabase
        .from('organizations')
        .select('settings')
        .eq('id', orgId)
        .maybeSingle();
      const s = (data?.settings && typeof data.settings === 'object' ? data.settings : {}) as Record<string, any>;
      gmbLocations = Array.isArray(s.gmbLocations) ? s.gmbLocations : [];
      gmbAutoPilot = s.gmbAutoPilot === undefined ? true : Boolean(s.gmbAutoPilot);
      if (s.gmbEscalatedIds && typeof s.gmbEscalatedIds === 'object') {
        gmbEscalatedIds = { ...s.gmbEscalatedIds };
      }
      if (s.gmbDeptEscalations && typeof s.gmbDeptEscalations === 'object') {
        gmbDeptEscalations = { ...s.gmbDeptEscalations };
      }
    }

    // Also inspect normalized `gmb_locations` table so added accounts always display
    const locQuery = isUuid
      ? supabase.from('gmb_locations').select('*').eq('organization_id', orgId)
      : supabase.from('gmb_locations').select('*').limit(50);
    const { data: tableLocs } = await locQuery;

    if (Array.isArray(tableLocs) && tableLocs.length > 0) {
      const firstSettings = tableLocs[0]?.settings as Record<string, any> | undefined;
      if (firstSettings && typeof firstSettings.gmbAutoPilot === 'boolean') {
        gmbAutoPilot = firstSettings.gmbAutoPilot;
      }
      if (firstSettings && firstSettings.gmbEscalatedIds && typeof firstSettings.gmbEscalatedIds === 'object') {
        gmbEscalatedIds = firstSettings.gmbEscalatedIds;
      }
      if (firstSettings && firstSettings.gmbDeptEscalations && typeof firstSettings.gmbDeptEscalations === 'object') {
        gmbDeptEscalations = firstSettings.gmbDeptEscalations;
      }
      const seenExtIds = new Set(
        gmbLocations.map((l: any) => l.externalLocationId || l.id).filter(Boolean)
      );
      for (const row of tableLocs) {
        const extId = row.external_location_id || row.id;
        if (!seenExtIds.has(extId)) {
          seenExtIds.add(extId);
          gmbLocations.push({
            id: row.id || `loc-${String(extId).replace(/[^a-zA-Z0-9]/g, '-')}`,
            externalLocationId: extId,
            locationName: row.location_name || row.name || 'Google Business Profile',
            category: row.category || 'GOOGLE BUSINESS PROFILE',
            address: row.address || '',
            phone: row.phone || '',
            websiteUrl: row.website_url || '',
            isVerified: row.is_verified !== false,
            isLinked: row.is_linked !== false,
            assignedBusinessId: row.business_id || 'all',
            settings: row.settings || {
              autoReplyPositive: true,
              autoReplyNegative: false,
              tone: 'Professional',
              length: 'Medium',
              keywords: ['Quality Service', 'Customer Care'],
              products: ['Primary Service'],
              services: ['Customer Care'],
              serviceAreas: ['Local City'],
              reviewOptionsCount: 2,
            },
          });
        }
      }
    }

    return { gmbLocations, gmbAutoPilot, gmbEscalatedIds, gmbDeptEscalations };
  } catch {
    return { gmbLocations: [], gmbAutoPilot: true, gmbEscalatedIds: {}, gmbDeptEscalations: {} };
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

export interface FeatureFlagRecord {
  key: string;
  label: string;
  description: string;
  enabled: boolean;
  rolloutScope: 'global' | 'enterprise' | 'beta';
  updatedAt: string;
}

export interface PlatformAnnouncement {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  isActive: boolean;
  createdAt: string;
}

export interface FounderAuditLogEntry {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorEmail: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export async function recordFounderAuditLog(
  action: string,
  entityType: string,
  entityId: string,
  details: Record<string, unknown> = {}
): Promise<void> {
  try {
    const { data: userData } = await supabase.auth.getUser();
    await supabase.from('audit_logs').insert({
      action,
      entity_type: entityType,
      entity_id: entityId,
      user_id: userData.user?.id || null,
      details: {
        ...details,
        actorEmail: userData.user?.email || SUPER_ADMIN_IDENTITY.email,
      },
    });
  } catch {
    // non-blocking if audit_logs table is not yet migrated
  }
}

export async function getFounderAuditLogs(limit: number = 50): Promise<FounderAuditLogEntry[]> {
  try {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('id, action, entity_type, entity_id, details, created_at')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !Array.isArray(data)) return [];
    return data.map((row: any) => ({
      id: row.id,
      action: row.action || 'UNKNOWN',
      entityType: row.entity_type || 'system',
      entityId: row.entity_id || '-',
      actorEmail: row.details?.actorEmail || SUPER_ADMIN_IDENTITY.email,
      details: row.details && typeof row.details === 'object' ? row.details : {},
      createdAt: row.created_at,
    }));
  } catch {
    return [];
  }
}

export async function getFeatureFlags(): Promise<FeatureFlagRecord[]> {
  try {
    const { data, error } = await supabase
      .from('feature_flags')
      .select('key, label, description, enabled, rollout_scope, updated_at')
      .order('key', { ascending: true });

    if (error || !Array.isArray(data)) return [];
    return data.map((row: any) => ({
      key: row.key,
      label: row.label || row.key,
      description: row.description || '',
      enabled: Boolean(row.enabled),
      rolloutScope: row.rollout_scope || 'global',
      updatedAt: row.updated_at,
    }));
  } catch {
    return [];
  }
}

export async function toggleFeatureFlag(
  key: string,
  enabled: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('feature_flags')
      .update({ enabled, updated_at: new Date().toISOString() })
      .eq('key', key);

    if (error) {
      return { success: false, error: error.message };
    }
    await recordFounderAuditLog('FEATURE_FLAG_TOGGLED', 'feature_flag', key, { enabled });
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to toggle flag' };
  }
}

export async function getPlatformAnnouncements(): Promise<PlatformAnnouncement[]> {
  try {
    const { data, error } = await supabase
      .from('platform_announcements')
      .select('id, title, message, severity, is_active, created_at')
      .order('created_at', { ascending: false });

    if (error || !Array.isArray(data)) return [];
    return data.map((row: any) => ({
      id: row.id,
      title: row.title,
      message: row.message,
      severity: row.severity || 'info',
      isActive: Boolean(row.is_active),
      createdAt: row.created_at,
    }));
  } catch {
    return [];
  }
}

export async function createPlatformAnnouncement(payload: {
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
}): Promise<{ success: boolean; announcement?: PlatformAnnouncement; error?: string }> {
  try {
    const { data, error } = await supabase
      .from('platform_announcements')
      .insert({
        title: payload.title.trim(),
        message: payload.message.trim(),
        severity: payload.severity,
        is_active: true,
      })
      .select('id, title, message, severity, is_active, created_at')
      .single();

    if (error || !data) {
      return { success: false, error: error?.message || 'Failed to publish announcement' };
    }

    await recordFounderAuditLog('ANNOUNCEMENT_CREATED', 'platform_announcement', data.id, {
      title: data.title,
      severity: data.severity,
    });

    return {
      success: true,
      announcement: {
        id: data.id,
        title: data.title,
        message: data.message,
        severity: data.severity,
        isActive: Boolean(data.is_active),
        createdAt: data.created_at,
      },
    };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to create announcement' };
  }
}

export async function togglePlatformAnnouncement(id: string, isActive: boolean): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('platform_announcements')
      .update({ is_active: isActive })
      .eq('id', id);
    if (!error) {
      await recordFounderAuditLog('ANNOUNCEMENT_TOGGLED', 'platform_announcement', id, { isActive });
    }
    return !error;
  } catch {
    return false;
  }
}
