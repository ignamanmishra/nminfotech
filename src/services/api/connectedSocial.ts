import { useEffect } from 'react';
import { supabase } from '@/services/supabase/client';

/**
 * Which Facebook Pages and Instagram accounts a company added, and to which unit.
 * Saved in the database so every user of that company (and only that company) sees the same list.
 * Access tokens are never written here.
 */
export type SocialPlatform = 'facebook' | 'instagram';

export interface SavedSocialAccount {
  externalId: string;
  name: string;
  businessId: string;
  pictureUrl?: string;
}

const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(value);

export async function saveSocialAccounts(orgId: string, platform: SocialPlatform, accounts: SavedSocialAccount[]) {
  if (!isUuid(orgId) || accounts.length === 0) return;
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

/** Replaces the page's list with the saved one, keeping details this browser already holds. */
export function useSavedSocialAccounts<T extends { id: string; assignedBusinessId: string }>(params: {
  orgId: string;
  platform: SocialPlatform;
  localKey: string;
  setItems: (items: T[]) => void;
  toSaved: (item: T) => SavedSocialAccount;
  fromSaved: (saved: SavedSocialAccount) => T;
}) {
  const { orgId, platform, localKey, setItems, toSaved, fromSaved } = params;

  useEffect(() => {
    if (!isUuid(orgId)) return;
    let active = true;
    (async () => {
      const { data, error } = await supabase
        .from('connected_accounts')
        .select('external_id, account_name, business_id, profile_picture_url')
        .eq('organization_id', orgId)
        .eq('platform', platform);
      if (error || !data || !active) return;

      const local: T[] = JSON.parse(localStorage.getItem(localKey) || '[]');
      const uploadedKey = `${localKey}_saved`;
      // Accounts added before the list moved to the database are uploaded once.
      if (data.length === 0 && local.length > 0 && !localStorage.getItem(uploadedKey)) {
        await saveSocialAccounts(orgId, platform, local.map(toSaved));
        localStorage.setItem(uploadedKey, '1');
        return;
      }
      localStorage.setItem(uploadedKey, '1');
      setItems(
        data.map((row) => {
          const saved: SavedSocialAccount = {
            externalId: row.external_id,
            name: row.account_name,
            businessId: row.business_id || '',
            pictureUrl: row.profile_picture_url || undefined,
          };
          const known = local.find((item) => item.id === saved.externalId);
          return known ? { ...known, assignedBusinessId: saved.businessId } : fromSaved(saved);
        })
      );
    })().catch(() => undefined);
    return () => {
      active = false;
    };
  }, [orgId, platform, localKey]);
}
