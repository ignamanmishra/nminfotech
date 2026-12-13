import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { z } from 'zod';
import { supabase } from '@/services/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { GmbLocation, GmbSettings } from '@/types/saas';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STARS: Record<string, number> = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
const REFRESH_MS = 20_000;

export const DEFAULT_GMB_SETTINGS: GmbSettings = {
  autoReplyPositive: true,
  autoReplyNegative: false,
  tone: 'Professional',
  length: 'Medium',
  keywords: [],
  products: [],
  services: [],
  serviceAreas: [],
  reviewOptionsCount: 2,
};

export type GmbProfile = GmbLocation & {
  assignedBusinessId: string | null;
  connectionId: string | null;
  lastSyncedAt: string | null;
  syncError: string | null;
};

export interface GmbReviewItem {
  id: string;
  locationId: string;
  reviewerName: string;
  rating: number;
  text: string;
  createdAt: string;
  replyText?: string;
  repliedAt?: string;
}

export interface DiscoveredProfile {
  externalLocationId: string;
  locationName: string;
  category: string;
  address: string;
  phone: string;
  websiteUrl: string;
}

const locationSchema = z.object({
  id: z.string(),
  external_location_id: z.string(),
  location_name: z.string(),
  category: z.string().nullable(),
  address: z.string().nullable(),
  phone: z.string().nullable(),
  website_url: z.string().nullable(),
  is_verified: z.boolean().nullable(),
  is_linked: z.boolean().nullable(),
  settings: z.record(z.unknown()).nullable(),
  business_id: z.string().nullable(),
  google_connection_id: z.string().nullable(),
  last_reviews_synced_at: z.string().nullable(),
  review_sync_error: z.string().nullable(),
});

const reviewSchema = z.object({
  id: z.string(),
  location_id: z.string(),
  reviewer_name: z.string().nullable(),
  star_rating: z.string(),
  comment: z.string().nullable(),
  review_create_time: z.string().nullable(),
  review_update_time: z.string().nullable(),
  reply_update_time: z.string().nullable().optional(),
  reply_comment: z.string().nullable(),
});

const stateSchema = z.object({
  locations: z.array(locationSchema),
  reviews: z.array(reviewSchema),
  autoPilot: z.boolean(),
  escalatedIds: z.record(z.boolean()),
  deptEscalations: z.record(z.object({ sentAt: z.string(), email: z.string() })),
  connections: z.array(z.object({ id: z.string(), connection_status: z.string() })),
  replyRefusedIds: z.array(z.string()).default([]),
});

export interface GmbState {
  locations: GmbProfile[];
  reviews: GmbReviewItem[];
  autoPilot: boolean;
  escalatedIds: Record<string, boolean>;
  deptEscalations: Record<string, { sentAt: string; email: string }>;
  isConnected: boolean;
  needsReconnect: boolean;
  /** Reviews Google has refused a reply for in the last day. */
  replyRefusedIds: string[];
}

async function invoke<T>(fn: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke(fn, { body });
  if (error) {
    // Edge Functions return the reason in the JSON body of a non-2xx response.
    const context = (error as { context?: Response }).context;
    const detail = context ? await context.json().catch(() => null) : null;
    throw new Error(detail?.error || error.message);
  }
  return data as T;
}

const manage = <T>(organizationId: string, action: string, params: Record<string, unknown> = {}) =>
  invoke<T>('gmb-manage', { ...params, action, organizationId });

export function parseGmbState(raw: unknown): GmbState {
  const data = stateSchema.parse(raw);
  const locations: GmbProfile[] = data.locations.map((l) => ({
    id: l.id,
    externalLocationId: l.external_location_id,
    locationName: l.location_name,
    category: l.category || 'GOOGLE BUSINESS PROFILE',
    address: l.address || '',
    phone: l.phone || '',
    websiteUrl: l.website_url || '',
    isVerified: l.is_verified !== false,
    isLinked: l.is_linked !== false,
    settings: { ...DEFAULT_GMB_SETTINGS, ...(l.settings as Partial<GmbSettings> | null) },
    assignedBusinessId: l.business_id,
    connectionId: l.google_connection_id,
    lastSyncedAt: l.last_reviews_synced_at,
    syncError: l.review_sync_error,
  }));
  const reviews: GmbReviewItem[] = data.reviews.map((r) => ({
    id: r.id,
    locationId: r.location_id,
    reviewerName: r.reviewer_name || 'Google User',
    rating: STARS[r.star_rating] || 5,
    text: r.comment || '',
    createdAt: r.review_create_time || r.review_update_time || '',
    replyText: r.reply_comment || undefined,
    repliedAt: r.reply_update_time || undefined,
  }));
  const isConnected = data.connections.some((c) => c.connection_status === 'connected');
  return {
    locations,
    reviews,
    autoPilot: data.autoPilot,
    escalatedIds: data.escalatedIds,
    deptEscalations: data.deptEscalations,
    isConnected,
    needsReconnect: !isConnected && locations.length > 0,
    replyRefusedIds: data.replyRefusedIds,
  };
}

export const fetchGmbState = async (organizationId: string): Promise<GmbState> =>
  parseGmbState(await manage<unknown>(organizationId, 'state'));

/** Profiles of one business unit. Profiles not yet assigned to a unit show under the first unit. */
export function profilesForUnit(
  profiles: GmbProfile[],
  unitId: string,
  units: Array<{ id: string }>
): GmbProfile[] {
  if (units.length === 0) return profiles;
  const known = new Set(units.map((u) => u.id));
  return profiles.filter((p) => {
    const unit = p.assignedBusinessId && known.has(p.assignedBusinessId) ? p.assignedBusinessId : units[0].id;
    return unit === unitId;
  });
}

/** The company being worked on: a super admin's open client desk, otherwise the user's own. */
export function useGmbOrgId(): string {
  const { user } = useAuth();
  const desk = user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null;
  const id = desk && desk !== 'all' ? desk : user?.organizationId || '';
  return UUID_RE.test(id) ? id : '';
}

/** Shared server state. Refetches on an interval and on focus so every open browser converges. */
export function useGmbState(organizationId: string) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['gmb-state', organizationId],
    queryFn: () => fetchGmbState(organizationId),
    enabled: Boolean(organizationId),
    refetchInterval: REFRESH_MS,
    refetchOnWindowFocus: true,
  });
  const refresh = useCallback(
    () => queryClient.invalidateQueries({ queryKey: ['gmb-state', organizationId] }),
    [queryClient, organizationId]
  );
  return { ...query, refresh };
}

export const gmbApi = {
  startSenderVerification: (organizationId: string, redirectUri: string) =>
    invoke<{ authUrl: string }>('google-oauth-start', { organizationId, redirectUri, purpose: 'gmail' }),
  reviewLink: (organizationId: string, id: string) => manage<{ url: string | null }>(organizationId, 'review_link', { id }),
  saveAlerts: (
    organizationId: string,
    alerts: { recipientEmails: string[]; escalateLowStarGmb: boolean; escalateNegativeComments: boolean; escalateInactivity2Days: boolean }
  ) => manage<{ recipientEmails: string[] }>(organizationId, 'save_alerts', alerts),
  emailSender: (organizationId: string) => manage<{ email: string | null }>(organizationId, 'email_sender'),
  startGoogleConnect: (organizationId: string, redirectUri: string) =>
    invoke<{ authUrl: string }>('google-oauth-start', { organizationId, redirectUri }),
  completeGoogleConnect: (organizationId: string, code: string, state: string, redirectUri: string) =>
    invoke<{ connectionId: string; email: string | null }>('google-oauth-callback', {
      organizationId,
      code,
      state,
      redirectUri,
    }),
  discover: (organizationId: string, connectionId: string) =>
    manage<{ profiles: DiscoveredProfile[] }>(organizationId, 'discover', { connectionId }),
  link: (organizationId: string, connectionId: string, locations: Array<Record<string, unknown>>) =>
    manage<{ linked: number }>(organizationId, 'link', { connectionId, locations }),
  updateLocation: (
    organizationId: string,
    id: string,
    patch: { businessId?: string; isLinked?: boolean; settings?: GmbSettings }
  ) => manage<{ ok: boolean }>(organizationId, 'update_location', { id, ...patch }),
  deleteLocation: (organizationId: string, id: string) =>
    manage<{ deleted: number }>(organizationId, 'delete_location', { id }),
  disconnectAll: (organizationId: string) => manage<{ deleted: number }>(organizationId, 'disconnect_all'),
  setAutoPilot: (organizationId: string, value: boolean) =>
    manage<{ ok: boolean }>(organizationId, 'set_autopilot', { value }),
  escalate: (organizationId: string, reviewId: string, kind: 'department' | 'director') =>
    manage<{ sent: boolean; recipients?: string[]; from?: string; error?: string }>(organizationId, 'escalate', { reviewId, kind }),
  syncReviews: (organizationId: string, force = false) =>
    invoke<{ synced: number; escalated: number }>('gbp-sync-reviews', { organizationId, force }),
  publishReply: (organizationId: string, reviewId: string, replyComment: string) =>
    invoke<{ success: boolean }>('gbp-publish-reply', { organizationId, reviewId, replyComment }),
};
