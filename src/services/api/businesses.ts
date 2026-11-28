import { supabase } from '@/services/supabase/client';
import { Business } from '@/types';
import { INITIAL_BUSINESSES } from '@/constants/businesses';

export async function fetchBusinesses(): Promise<Business[]> {
  try {
    const { data, error } = await supabase
      .from('businesses')
      .select('id, name, slug, code, description, color, badge_bg, badge_text, is_active')
      .eq('is_active', true)
      .order('name');

    if (error || !data || data.length === 0) {
      // Graceful fallback to initial seeds if database migration hasn't been executed yet
      return INITIAL_BUSINESSES;
    }

    return data.map((b) => ({
      id: b.slug || b.id,
      name: b.name,
      code: b.code || b.slug.toUpperCase(),
      description: b.description || '',
      color: b.color || '#7065f0',
      badgeBg: b.badge_bg || 'bg-[#eff0fe]',
      badgeText: b.badge_text || 'text-[#7065f0]',
      isActive: b.is_active,
    }));
  } catch (err) {
    console.warn('Unable to query Supabase businesses, using local master cache:', err);
    return INITIAL_BUSINESSES;
  }
}
