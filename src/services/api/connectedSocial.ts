import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { supabase } from '@/services/supabase/client';

/**
 * Which Facebook Pages and Instagram accounts a company added, and to which unit.
 * Saved only in the database, so every user of that company (and only that company) sees the same list.
 * Access tokens are never written here.
 */
export type SocialPlatform = 'facebook' | 'instagram' | 'youtube';

export interface SavedSocialAccount {
  externalId: string;
  name: string;
  businessId: string;
  pictureUrl?: string;
}

const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(value);

const rowSchema = z.object({
  external_id: z.string(),
  account_name: z.string(),
  business_id: z.string().nullable(),
  profile_picture_url: z.string().nullable(),
});

export async function saveSocialAccounts(orgId: string, platform: SocialPlatform, accounts: SavedSocialAccount[]) {
  if (!isUuid(orgId)) throw new Error('Choose a company first.');
  if (accounts.length === 0) return;
  const { error } = await supabase.from('connected_accounts').upsert(
    accounts.map((a) => ({
      organization_id: orgId,
      platform,
      external_id: a.externalId,
      account_name: a.name,
      business_id: a.businessId,
      profile_picture_url: a.pictureUrl ?? null,
      status: 'connected',
      updated_at: new Date().toISOString(),
    })),
    { onConflict: 'organization_id,platform,external_id' }
  );
  if (error) throw new Error(error.message);
}

export async function removeSocialAccount(orgId: string, platform: SocialPlatform, externalId: string) {
  if (!isUuid(orgId)) return;
  const { error } = await supabase
    .from('connected_accounts')
    .delete()
    .eq('organization_id', orgId)
    .eq('platform', platform)
    .eq('external_id', externalId);
  if (error) throw new Error(error.message);
}

export async function fetchSocialAccounts(orgId: string, platform: SocialPlatform): Promise<SavedSocialAccount[]> {
  if (!isUuid(orgId)) return [];
  const { data, error } = await supabase
    .from('connected_accounts')
    .select('external_id, account_name, business_id, profile_picture_url')
    .eq('organization_id', orgId)
    .eq('platform', platform)
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return z
    .array(rowSchema)
    .parse(data)
    .map((row) => ({
      externalId: row.external_id,
      name: row.account_name,
      businessId: row.business_id || '',
      pictureUrl: row.profile_picture_url || undefined,
    }));
}

export function useSocialAccounts(orgId: string, platform: SocialPlatform) {
  return useQuery({
    queryKey: ['social-accounts', orgId, platform],
    enabled: isUuid(orgId),
    refetchInterval: 30_000,
    queryFn: () => fetchSocialAccounts(orgId, platform),
  });
}
