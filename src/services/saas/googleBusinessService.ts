import { GmbLocation, GmbReview, GmbSettings } from '@/types/saas';

export const INITIAL_GMB_LOCATIONS: GmbLocation[] = [];

export const INITIAL_GMB_REVIEWS: GmbReview[] = [];

const STORAGE_KEY_LOCS = 'sbh_saas_gmb_locations';
const STORAGE_KEY_REVS = 'sbh_saas_gmb_reviews';

export function getGmbLocations(): GmbLocation[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_LOCS);
    if (saved) return JSON.parse(saved);
  } catch {
    // fallback
  }
  return INITIAL_GMB_LOCATIONS;
}

export function saveGmbLocations(locs: GmbLocation[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_LOCS, JSON.stringify(locs));
  } catch {
    // ignore
  }
}

export function toggleLinkGmbLocation(locationId: string): GmbLocation[] {
  const current = getGmbLocations();
  const updated = current.map((loc) =>
    loc.id === locationId ? { ...loc, isLinked: !loc.isLinked } : loc
  );
  saveGmbLocations(updated);
  return updated;
}

export function updateGmbLocationSettings(locationId: string, settings: Partial<GmbSettings>): GmbLocation[] {
  const current = getGmbLocations();
  const updated = current.map((loc) =>
    loc.id === locationId ? { ...loc, settings: { ...loc.settings, ...settings } } : loc
  );
  saveGmbLocations(updated);
  return updated;
}

export function getGmbReviews(): GmbReview[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_REVS);
    if (saved) return JSON.parse(saved);
  } catch {
    // fallback
  }
  return INITIAL_GMB_REVIEWS;
}

export function saveGmbReviews(revs: GmbReview[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_REVS, JSON.stringify(revs));
  } catch {
    // ignore
  }
}

export function submitReviewReply(reviewId: string, replyText: string): GmbReview[] {
  const current = getGmbReviews();
  const updated = current.map((rev) =>
    rev.id === reviewId
      ? {
          ...rev,
          replyText,
          replyStatus: 'PUBLISHED' as const,
          repliedAt: new Date().toISOString(),
        }
      : rev
  );
  saveGmbReviews(updated);
  return updated;
}
