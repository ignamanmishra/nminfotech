/**
 * Centralized Connection Status Model for NM Infotech Automation Cloud
 * Distinguishes authentication, permission grants, synchronization, and error states.
 */

export type IntegrationProvider =
  | 'facebook'
  | 'instagram'
  | 'meta_ads'
  | 'google_business'
  | 'google_analytics'
  | 'youtube'
  | 'linkedin'
  | 'whatsapp';

export type ConnectionStatusType =
  | 'NOT_CONNECTED'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'SYNCING'
  | 'ACTIVE'
  | 'TOKEN_EXPIRED'
  | 'REAUTH_REQUIRED'
  | 'PERMISSION_REVOKED'
  | 'PARTIALLY_CONNECTED'
  | 'SYNC_FAILED'
  | 'DISCONNECTED'
  | 'ERROR';

export interface SelectedAssetMetadata {
  id: string;
  externalId: string;
  name: string;
  type: 'facebook_page' | 'meta_ad_account' | 'instagram_business' | 'youtube_channel' | 'google_location';
  assignedBusinessId: string;
  assignedWorkspaceId?: string;
  status: 'ACTIVE' | 'PAUSED' | 'UNASSIGNED';
  permissions: string[];
  lastSyncedAt?: string;
  syncError?: string;
}

export interface IntegrationConnectionRecord {
  id: string;
  organizationId: string;
  workspaceId: string;
  provider: IntegrationProvider;
  providerIdentity: {
    userId: string;
    userName: string;
    email?: string;
    avatarUrl?: string;
  };
  status: ConnectionStatusType;
  statusMessage?: string;
  authorizedScopes: string[];
  selectedAssets: SelectedAssetMetadata[];
  tokenExpiry?: string;
  lastSuccessfulSync?: string;
  lastSyncError?: string;
  lastVerifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}
