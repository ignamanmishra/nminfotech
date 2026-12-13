import React, { useEffect, useState } from 'react';
import { Search, RefreshCw, AlertCircle, Link2 } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { useAuth } from '@/contexts/AuthContext';
import {
  DiscoveredAssetRecord,
  listDiscoveredAssets,
  startServerOAuth,
  syncIntegrationAssets,
} from '@/services/saas/integrationVaultService';

export const SearchConsolePage: React.FC = () => {
  const { user } = useAuth();
  const orgId = user?.organizationId || '';
  const [assets, setAssets] = useState<DiscoveredAssetRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  const loadAssets = async () => {
    setLoading(true);
    const rows = await listDiscoveredAssets(orgId, 'search_console');
    setAssets(rows);
    setLoading(false);
  };

  useEffect(() => {
    void loadAssets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgId]);

  const handleConnect = async () => {
    setStatusMsg('');
    const res = await startServerOAuth('search_console', orgId);
    if (!res.success || !res.authUrl) {
      setStatusMsg(res.error || 'Google Search Console OAuth endpoint not configured yet.');
      return;
    }
    window.location.href = res.authUrl;
  };

  const handleSync = async () => {
    setStatusMsg('');
    const res = await syncIntegrationAssets(orgId, 'search_console');
    setStatusMsg(res.success ? `Synced ${res.syncedCount || 0} verified sites.` : res.error || 'Sync failed.');
    void loadAssets();
  };

  return (
    <PageContainer
      title="Google Search Console"
      subtitle="Verified domain properties, organic impressions, clicks, and keyword rankings"
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSync}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#5B5BF6]" /> Sync Sites
          </button>
          <button
            type="button"
            onClick={handleConnect}
            className="px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Link2 className="w-3.5 h-3.5" /> Connect Search Console
          </button>
        </div>
      }
    >
      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="p-8 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500">
          Loading Search Console properties...
        </div>
      ) : assets.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-dashed border-slate-300 text-center space-y-2">
          <Search className="w-9 h-9 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">No Verified Domains Connected</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Connect Google Search Console via server-side OAuth to track organic search queries and CTR.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assets.map((asset) => (
            <div key={asset.id} className="rounded-2xl bg-white border border-slate-200 p-5 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900">{asset.assetName}</h4>
                <p className="text-[11px] font-mono text-slate-400">{asset.externalAssetId}</p>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EEF0FF] text-[#5B5BF6]">
                {asset.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </PageContainer>
  );
};
