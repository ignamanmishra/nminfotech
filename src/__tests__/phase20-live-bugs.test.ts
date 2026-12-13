import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const { mockFrom } = vi.hoisted(() => ({
  mockFrom: vi.fn(),
}));

vi.mock('@/services/supabase/client', () => ({
  supabase: {
    from: mockFrom,
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
  },
}));

import { resolveAuthenticatedUser } from '@/contexts/AuthContext';
import { getOrgGmbStateFromSupabase } from '@/services/saas/superAdminService';

function readProjectFile(relPath: string): string {
  return readFileSync(resolve(process.cwd(), relPath), 'utf8');
}

describe('Phase 20 Live Bug Fixes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('resolves Super Admin on refresh via platform_admins even when profiles and app_metadata are missing', async () => {
    mockFrom.mockImplementation((table: string) => {
      if (table === 'platform_admins') {
        return {
          select: () => ({
            or: () => ({
              maybeSingle: vi.fn().mockResolvedValue({
                data: { id: 'pa-1', email: 'founder@example.com', full_name: 'Founder Admin' },
              }),
            }),
          }),
        };
      }
      return {
        select: () => ({
          or: () => ({ maybeSingle: vi.fn().mockResolvedValue({ data: null }) }),
          eq: () => ({
            eq: () => ({
              limit: () => ({ maybeSingle: vi.fn().mockResolvedValue({ data: null }) }),
            }),
          }),
        }),
      };
    });

    const profile = await resolveAuthenticatedUser({
      id: 'auth-super-1',
      email: 'founder@example.com',
      app_metadata: {},
    });

    expect(profile).not.toBeNull();
    expect(profile?.isSuperAdmin).toBe(true);
    expect(profile?.organizationId).toBe('master-nm-infotech');
  });

  it('resolves Company Owner from organizations.settings on refresh when profiles row is absent', async () => {
    mockFrom.mockImplementation((table: string) => {
      if (table === 'profiles' || table === 'platform_admins') {
        return {
          select: () => ({
            or: () => ({ maybeSingle: vi.fn().mockResolvedValue({ data: null }) }),
          }),
        };
      }
      if (table === 'organization_members') {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                limit: () => ({ maybeSingle: vi.fn().mockResolvedValue({ data: null }) }),
              }),
            }),
          }),
        };
      }
      if (table === 'organizations') {
        return {
          select: vi.fn().mockResolvedValue({
            data: [
              {
                id: '11111111-1111-4111-8111-111111111111',
                name: 'SBH Hospital',
                settings: {
                  ownerEmail: 'director@sbhhospital.com',
                  ownerName: 'Dr. SBH Director',
                  status: 'ACTIVE',
                },
              },
            ],
          }),
        };
      }
      return { select: vi.fn().mockResolvedValue({ data: null }) };
    });

    const profile = await resolveAuthenticatedUser({
      id: 'auth-owner-1',
      email: 'director@sbhhospital.com',
      app_metadata: {},
    });

    expect(profile).not.toBeNull();
    expect(profile?.role).toBe('director');
    expect(profile?.isCompanyAdmin).toBe(true);
    expect(profile?.organizationId).toBe('11111111-1111-4111-8111-111111111111');
  });

  it('merges gmb_locations table rows in getOrgGmbStateFromSupabase when settings.gmbLocations is empty', async () => {
    mockFrom.mockImplementation((table: string) => {
      if (table === 'organizations') {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: vi.fn().mockResolvedValue({
                data: { settings: { gmbLocations: [], googleAccessToken: null } },
              }),
            }),
          }),
        };
      }
      if (table === 'gmb_locations') {
        return {
          select: () => ({
            eq: vi.fn().mockResolvedValue({
              data: [
                {
                  id: 'gmb-loc-1',
                  external_location_id: 'accounts/123/locations/456',
                  location_name: 'SBH Hospital',
                  category: 'HOSPITAL',
                  address: 'Main Road',
                  is_verified: true,
                  is_linked: true,
                },
              ],
            }),
          }),
        };
      }
      return { select: vi.fn().mockResolvedValue({ data: null }) };
    });

    const state = await getOrgGmbStateFromSupabase('11111111-1111-4111-8111-111111111111');
    expect(state.gmbLocations).toHaveLength(1);
    expect(state.gmbLocations[0].locationName).toBe('SBH Hospital');
  });

  it('keeps graphs hidden on Facebook and YouTube while keeping Instagram candle graph and live post sync', () => {
    const fb = readProjectFile('src/modules/accounts/FacebookAccountsPage.tsx');
    const yt = readProjectFile('src/modules/accounts/YouTubeAccountsPage.tsx');
    const ig = readProjectFile('src/modules/accounts/InstagramAccountsPage.tsx');
    const reviews = readProjectFile('src/modules/reviews/GoogleReviews.tsx');

    expect(fb).toContain('syncFacebookPagePosts');
    expect(fb).not.toContain('BarChart');
    expect(fb).not.toContain('ResponsiveContainer');

    expect(yt).toContain('effectiveOrgId');
    expect(yt).not.toContain('BarChart');
    expect(yt).not.toContain('ResponsiveContainer');

    expect(ig).toContain('BarChart');
    // Posts are read live from Meta and never kept in the browser.
    expect(ig).not.toContain('localStorage');
    expect(ig).toContain('/media?fields=');

    expect(reviews).toContain('isGoogleAuthCredentialError');
    expect(reviews).toContain('Reconnect Google Business');
  });
});
