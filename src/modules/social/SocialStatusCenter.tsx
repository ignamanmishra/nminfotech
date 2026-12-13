import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Plug, RefreshCw, ShieldCheck } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/services/supabase/client';
import { SocialPlatform } from '@/services/saas/socialCenterService';

interface ConnectedAccountStatusRow {
  id: string;
  platform: string;
  accountName: string;
  externalAccountId: string;
  status: string;
  lastSyncedAt: string | null;
  tokenExpiresAt: string | null;
  lastError: string | null;
}

const REQUIRED_SCOPES: Record<SocialPlatform, string[]> = {
  facebook: ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts', 'read_insights'],
  instagram: ['instagram_basic', 'instagram_manage_insights', 'instagram_manage_comments', 'pages_show_list'],
  youtube: ['youtube.readonly', 'youtube.force-ssl', 'yt-analytics.readonly'],
};

const CONNECT_ROUTE: Record<SocialPlatform, string> = {
  facebook: '/accounts/facebook',
  instagram: '/accounts/instagram',
  youtube: '/accounts/youtube',
};

export const SocialStatusCenter: React.FC<{ platform: SocialPlatform }> = ({ platform }) => {
  const { user } = useAuth();
  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    '';

  const [accounts, setAccounts] = useState<ConnectedAccountStatusRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(effectiveOrgId);
      if (!isUuid) {
        setAccounts([]);
        return;
      }
      const { data, error: dbErr } = await supabase
        .from('connected_accounts')
        .select('id, platform, account_name, external_account_id, status, last_synced_at, token_expires_at, last_error')
        .eq('organization_id', effectiveOrgId)
        .ilike('platform', `%${platform}%`);

      if (dbErr) {
        setError(dbErr.message);
        return;
      }

      setAccounts(
        (data || []).map((r) => ({
          id: r.id,
          platform: r.platform,
          accountName: r.account_name || r.external_account_id || 'Account',
          externalAccountId: r.external_account_id || '',
          status: r.status || 'PENDING_CONFIGURATION',
          lastSyncedAt: r.last_synced_at || null,
          tokenExpiresAt: r.token_expires_at || null,
          lastError: r.last_error || null,
        }))
      );
    } finally {
      setLoading(false);
    }
  }, [effectiveOrgId, platform]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const title = `${platform.charAt(0).toUpperCase() + platform.slice(1)} Connection Status`;

  return (
    <PageContainer
      title={title}
      subtitle="Verified OAuth status, token expiry, required permissions, and sync health."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Social Media', href: '/social' },
        { label: title },
      ]}
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadStatus} isLoading={loading}>
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Status
          </Button>
          <Link to={CONNECT_ROUTE[platform]}>
            <Button size="sm">
              <Plug className="w-3.5 h-3.5" /> Manage Accounts
            </Button>
          </Link>
        </div>
      }
    >
      {error && <ErrorState message={error} onRetry={loadStatus} />}

      <Card className="space-y-3">
        <div className="flex items-center gap-2 font-bold text-[15px] text-[#0F172A]">
          <ShieldCheck className="w-4 h-4 text-[#5B5BF6]" />
          <span>Required Official OAuth Permissions</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {REQUIRED_SCOPES[platform].map((scope) => (
            <Badge key={scope} variant="primary" className="font-mono">
              {scope}
            </Badge>
          ))}
        </div>
      </Card>

      {loading ? (
        <div className="h-40 rounded-[18px] bg-white border border-[#E6E8F0] animate-pulse" />
      ) : accounts.length === 0 ? (
        <EmptyState
          title={`No Verified ${platform.toUpperCase()} Connection`}
          description="Status is marked Pending Configuration until an official OAuth account is connected and verified."
          action={
            <Link to={CONNECT_ROUTE[platform]}>
              <Button>Connect {platform.toUpperCase()} Account</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {accounts.map((acc) => {
            const isHealthy = acc.status === 'CONNECTED' || acc.status === 'ACTIVE';
            return (
              <Card key={acc.id} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-[16px] text-[#0F172A]">{acc.accountName}</div>
                    <div className="text-[12px] font-mono text-[#5B647A]">{acc.externalAccountId}</div>
                  </div>
                  <Badge variant={isHealthy ? 'success' : 'danger'}>
                    {isHealthy ? (
                      <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> {acc.status}</span>
                    ) : (
                      <span className="inline-flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> {acc.status}</span>
                    )}
                  </Badge>
                </div>
                <div className="text-[13px] text-[#5B647A] space-y-1">
                  <div>Last Synced: <strong>{acc.lastSyncedAt ? new Date(acc.lastSyncedAt).toLocaleString('en-IN') : 'Never'}</strong></div>
                  <div>Token Expiry: <strong>{acc.tokenExpiresAt ? new Date(acc.tokenExpiresAt).toLocaleString('en-IN') : 'Not recorded'}</strong></div>
                  {acc.lastError && <div className="text-[#EF4444] font-medium">API Error: {acc.lastError}</div>}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
};
