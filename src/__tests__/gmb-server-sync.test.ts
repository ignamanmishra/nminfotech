import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseGmbState, profilesForUnit } from '@/services/api/gmb';

const read = (path: string) => readFileSync(resolve(__dirname, '..', path), 'utf8');

const row = (id: string, businessId: string | null) => ({
  id,
  external_location_id: `accounts/1/locations/${id}`,
  location_name: id,
  category: null,
  address: null,
  phone: null,
  website_url: null,
  is_verified: true,
  is_linked: true,
  settings: null,
  business_id: businessId,
  google_connection_id: null,
  last_reviews_synced_at: null,
  review_sync_error: null,
});

describe('GMB server sync', () => {
  it('maps server rows and asks to reconnect when saved profiles have no Google connection', () => {
    const state = parseGmbState({
      locations: [row('a', null)],
      reviews: [
        {
          id: 'r1',
          location_id: 'a',
          reviewer_name: null,
          star_rating: 'TWO',
          comment: null,
          review_create_time: null,
          review_update_time: null,
          reply_comment: null,
        },
      ],
      autoPilot: true,
      escalatedIds: {},
      deptEscalations: {},
      connections: [],
    });
    expect(state.reviews[0].rating).toBe(2);
    expect(state.needsReconnect).toBe(true);
  });

  it('shows each profile in exactly one business unit', () => {
    const { locations } = parseGmbState({
      locations: [row('unassigned', null), row('second', 'u2')],
      reviews: [],
      autoPilot: true,
      escalatedIds: {},
      deptEscalations: {},
      connections: [],
    });
    const units = [{ id: 'u1' }, { id: 'u2' }];
    expect(profilesForUnit(locations, 'u1', units).map((l) => l.id)).toEqual(['unassigned']);
    expect(profilesForUnit(locations, 'u2', units).map((l) => l.id)).toEqual(['second']);
  });

  it('keeps GMB screens off browser storage for data and off the v4 API', () => {
    const screens = read('modules/accounts/GmbAccountsPage.tsx') + read('modules/reviews/GoogleReviews.tsx');
    expect(screens).not.toContain('localStorage');
    expect(screens + read('services/integrations/googleAuth.ts')).not.toContain('mybusiness.googleapis.com/v4');
  });
});
