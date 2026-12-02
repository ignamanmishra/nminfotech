import {
  IntegrationConnectionRecord,
  ConnectionStatusType,
  IntegrationProvider,
} from '@/types/connectionStatus';
import { supabase } from '@/services/supabase/client';

const CONNECTIONS_STORAGE_KEY = 'sbh_integration_connections';

/**
 * Loads all active integration connection records for an organization/workspace
 */
export async function getIntegrationConnections(
  organizationId: string = 'org-sbh-group',
  workspaceId?: string
): Promise<IntegrationConnectionRecord[]> {
  // 1. Try querying Supabase oauth_connections table
  try {
    let query = supabase
      .from('oauth_connections')
      .select('*')
      .eq('organization_id', organizationId);

    if (workspaceId && workspaceId !== 'all') {
      query = query.eq('workspace_id', workspaceId);
    }

    const { data, error } = await query;
    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((d) => ({
        id: d.id,
        organizationId: d.organization_id,
        workspaceId: d.workspace_id,
        provider: d.provider,
        providerIdentity: {
          userId: d.provider_user_id,
          userName: d.provider_user_name || 'Operator',
          email: d.provider_email,
        },
        status: (d.status as ConnectionStatusType) || 'ACTIVE',
        statusMessage: d.status_message,
        authorizedScopes: d.scopes || [],
        selectedAssets: d.selected_assets || [],
        tokenExpiry: d.token_expiry,
        lastSuccessfulSync: d.last_synced_at,
        lastSyncError: d.last_sync_error,
        lastVerifiedAt: d.last_verified_at,
        createdAt: d.created_at,
        updatedAt: d.updated_at,
      }));
    }
  } catch {
    // ignore
  }

  // 2. Fallback to localStorage persistence
  try {
    const saved = localStorage.getItem(CONNECTIONS_STORAGE_KEY);
    if (saved) {
      const parsed: IntegrationConnectionRecord[] = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (c) =>
            c.organizationId === organizationId &&
            (!workspaceId || workspaceId === 'all' || c.workspaceId === workspaceId)
        );
      }
    }
  } catch {
    // ignore
  }

  return [];
}

/**
 * Saves or updates an integration connection with selected assets
 */
export async function saveIntegrationConnection(
  connection: Omit<IntegrationConnectionRecord, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<IntegrationConnectionRecord> {
  const now = new Date().toISOString();
  const id = connection.id || `conn-${connection.provider}-${Date.now()}`;

  const fullRecord: IntegrationConnectionRecord = {
    ...connection,
    id,
    createdAt: now,
    updatedAt: now,
  };

  // 1. Persist to Supabase if available
  try {
    await supabase.from('oauth_connections').upsert({
      id: fullRecord.id,
      organization_id: fullRecord.organizationId,
      workspace_id: fullRecord.workspaceId,
      provider: fullRecord.provider,
      provider_user_id: fullRecord.providerIdentity.userId,
      provider_user_name: fullRecord.providerIdentity.userName,
      provider_email: fullRecord.providerIdentity.email,
      status: fullRecord.status,
      status_message: fullRecord.statusMessage,
      scopes: fullRecord.authorizedScopes,
      selected_assets: fullRecord.selectedAssets,
      last_synced_at: fullRecord.lastSuccessfulSync,
      last_verified_at: now,
      updated_at: now,
    });
  } catch {
    // ignore
  }

  // 2. Persist to localStorage
  try {
    const existing = await getIntegrationConnections(fullRecord.organizationId);
    const updated = [
      fullRecord,
      ...existing.filter((e) => e.provider !== fullRecord.provider || e.workspaceId !== fullRecord.workspaceId),
    ];
    localStorage.setItem(CONNECTIONS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }

  return fullRecord;
}

/**
 * Disconnects an integration and revokes active status without deleting historical data
 */
export async function disconnectIntegration(
  connectionId: string,
  provider: IntegrationProvider
): Promise<boolean> {
  try {
    await supabase
      .from('oauth_connections')
      .update({ status: 'DISCONNECTED', status_message: 'Disconnected by operator', updated_at: new Date().toISOString() })
      .eq('id', connectionId);
  } catch {
    // ignore
  }

  try {
    const saved = localStorage.getItem(CONNECTIONS_STORAGE_KEY);
    if (saved) {
      const parsed: IntegrationConnectionRecord[] = JSON.parse(saved);
      const updated = parsed.map((c) =>
        c.id === connectionId ? { ...c, status: 'DISCONNECTED' as ConnectionStatusType } : c
      );
      localStorage.setItem(CONNECTIONS_STORAGE_KEY, JSON.stringify(updated));
    }
    if (provider === 'facebook' || provider === 'meta_ads' || provider === 'instagram') {
      localStorage.removeItem('sbh_meta_user_token');
      localStorage.setItem('sbh_meta_logged_in', 'false');
    }
    return true;
  } catch {
    return false;
  }
}
