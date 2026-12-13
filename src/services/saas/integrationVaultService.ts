import { supabase } from '@/services/supabase/client';

export type OAuthProviderKey = 'meta' | 'google' | 'linkedin' | 'ga4' | 'search_console';

export interface DiscoveredAssetRecord {
  id: string;
  organizationId: string;
  provider: string;
  externalAssetId: string;
  assetName: string;
  assetType: string;
  assignedBusinessId: string | null;
  status: 'ACTIVE' | 'PAUSED' | 'UNASSIGNED';
  lastSyncedAt: string | null;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function startServerOAuth(
  provider: OAuthProviderKey,
  organizationId: string
): Promise<{ success: boolean; authUrl?: string; state?: string; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('oauth-start', {
      body: {
        provider,
        organizationId,
        redirectUri: `${window.location.origin}/oauth/callback`,
      },
    });
    if (error || !data?.authUrl) {
      return {
        success: false,
        error: error?.message || data?.error || `OAuth Edge Function not configured for ${provider}.`,
      };
    }
    if (data.state) {
      sessionStorage.setItem('nm_oauth_state', data.state);
    }
    return { success: true, authUrl: data.authUrl, state: data.state };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to start server OAuth flow.',
    };
  }
}

export async function listDiscoveredAssets(
  organizationId?: string,
  provider?: string
): Promise<DiscoveredAssetRecord[]> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) return [];
  try {
    let query = supabase
      .from('discovered_assets')
      .select('id, organization_id, provider, external_asset_id, asset_name, asset_type, assigned_business_id, status, last_synced_at')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });

    if (provider) {
      query = query.eq('provider', provider);
    }

    const { data, error } = await query;
    if (error || !Array.isArray(data)) return [];
    return data.map((row: any) => ({
      id: row.id,
      organizationId: row.organization_id,
      provider: row.provider,
      externalAssetId: row.external_asset_id,
      assetName: row.asset_name,
      assetType: row.asset_type,
      assignedBusinessId: row.assigned_business_id || null,
      status: row.status || 'UNASSIGNED',
      lastSyncedAt: row.last_synced_at || null,
    }));
  } catch {
    return [];
  }
}

export async function syncIntegrationAssets(
  organizationId: string,
  provider: OAuthProviderKey
): Promise<{ success: boolean; syncedCount?: number; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('integration-sync', {
      body: { organizationId, provider },
    });
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true, syncedCount: data?.syncedCount ?? 0 };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Sync failed' };
  }
}
