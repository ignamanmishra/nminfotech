import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useBusiness } from '@/contexts/BusinessContext';
import { useAuth } from '@/hooks/useAuth';
import { useNavigationLoading } from '@/contexts/NavigationLoadingContext';
import { MetaAd } from '@/types/meta';
import {
  startFacebookOAuthPopup,
  fetchMetaAdAccounts,
  DiscoveredMetaAdAccount,
} from '@/services/integrations/facebookOAuthService';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Megaphone,
  TrendingUp,
  Users,
  Plus,
  RefreshCw,
  ExternalLink,
  Search,
  Trash2,
  Play,
  Pause,
  BarChart3,
  Image as ImageIcon,
} from 'lucide-react';

interface ConnectedAdAccount {
  id: string;
  adAccountId: string;
  accountName: string;
  businessId: string;
  unitName: string;
  currency?: string;
}

export const MetaAdsModule: React.FC = () => {
  const { businesses, selectedBusinessId } = useBusiness();
  const { user } = useAuth();

  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    'default';

  const accountsStorageKey = `nm_meta_ad_accounts_${effectiveOrgId}`;
  const tokenStorageKey = `nm_meta_ads_token_${effectiveOrgId}`;

  const [unitFilter, setUnitFilter] = useState<string>(selectedBusinessId || 'all');
  const [activeTab, setActiveTab] = useState<'ads' | 'accounts'>('ads');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'PAUSED'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const [adAccounts, setAdAccounts] = useState<ConnectedAdAccount[]>(() => {
    try {
      const saved = localStorage.getItem(accountsStorageKey);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [ads, setAds] = useState<MetaAd[]>([]);
  const [dailyAdInsights, setDailyAdInsights] = useState<
    Array<{ date: string; label: string; spend: number; leads: number }>
  >([]);
  const [adsChartRange, setAdsChartRange] = useState<'today' | 'yesterday' | '7d' | '30d'>('30d');
  const [isSyncing, setIsSyncing] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const { setPageDataLoading } = useNavigationLoading();

  useEffect(() => {
    setPageDataLoading(isSyncing);
    return () => setPageDataLoading(false);
  }, [isSyncing, setPageDataLoading]);

  // Ad Account Discovery & Unit Assignment Modal
  const [isAdPickerOpen, setIsAdPickerOpen] = useState(false);
  const [discoveredAdAccounts, setDiscoveredAdAccounts] = useState<DiscoveredMetaAdAccount[]>([]);
  const [selectedAdAccountIds, setSelectedAdAccountIds] = useState<string[]>([]);
  const [adAccountUnitMap, setAdAccountUnitMap] = useState<Record<string, string>>({});
  const [pendingAdsToken, setPendingAdsToken] = useState<string>('');
  const [adDiscoveryError, setAdDiscoveryError] = useState<string | null>(null);

  useEffect(() => {
    setUnitFilter(selectedBusinessId || 'all');
  }, [selectedBusinessId]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(accountsStorageKey);
      const parsed = saved ? JSON.parse(saved) : [];
      setAdAccounts(Array.isArray(parsed) ? parsed : []);
    } catch {
      setAdAccounts([]);
    }
  }, [accountsStorageKey]);

  const syncLiveAds = useCallback(
    async (accountsToSync?: ConnectedAdAccount[], tokenOverride?: string) => {
      const list = accountsToSync || adAccounts;
      const token = tokenOverride || localStorage.getItem(tokenStorageKey) || '';

      if (!token || list.length === 0) {
        setAds([]);
        return;
      }

      setIsSyncing(true);
      const fetchedAds: MetaAd[] = [];

      try {
        for (const acc of list) {
          const cleanId = acc.adAccountId.startsWith('act_')
            ? acc.adAccountId
            : `act_${acc.adAccountId}`;
          const res = await fetch(
            `https://graph.facebook.com/v21.0/${cleanId}/ads?fields=id,name,status,campaign{name,objective},creative{name,title,body,image_url,effective_object_story_id},insights{spend,impressions,clicks,actions}&limit=25&access_token=${encodeURIComponent(
              token
            )}`
          );
          const json = await res.json();
          if (Array.isArray(json?.data)) {
            for (const a of json.data) {
              const insight = a.insights?.data?.[0];
              const spend = insight ? Math.round(Number(insight.spend) || 0) : 0;
              const clicks = insight ? Number(insight.clicks) || 0 : 0;
              const impressions = insight ? Number(insight.impressions) || 0 : 0;
              const leads =
                insight?.actions?.find(
                  (act: any) =>
                    act.action_type?.includes('lead') || act.action_type?.includes('messaging')
                )?.value || 0;
              const leadsCount = Number(leads) || 0;
              const cpl = leadsCount > 0 ? Math.round(spend / leadsCount) : 0;
              const ctr = impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0;

              fetchedAds.push({
                id: `ad-${a.id}`,
                businessId: acc.businessId,
                adAccountId: cleanId,
                metaAdId: a.id,
                campaignName: a.campaign?.name || a.name || 'Meta Campaign',
                adName: a.name || 'Ad Creative',
                status: a.status === 'ACTIVE' ? 'ACTIVE' : 'PAUSED',
                objective: a.campaign?.objective || 'OUTCOME_LEADS',
                dailyBudget: 0,
                amountSpent: spend,
                impressions,
                clicks,
                leadsCount,
                cpl,
                ctr,
                creativeImageUrl: a.creative?.image_url || '',
                creativeBody: a.creative?.body || '',
                headline: a.creative?.title || a.name || 'Sponsored Post',
                facebookAdUrl: a.creative?.effective_object_story_id
                  ? `https://www.facebook.com/${a.creative.effective_object_story_id}`
                  : `https://www.facebook.com/ads/library/?id=${a.id}`,
                dateStarted: new Date().toISOString(),
                lastSyncedAt: new Date().toISOString(),
              });
            }
          }
        }
        setAds(fetchedAds);

        // Fetch Daily Ad Account Spend & Leads Insights (last 30 days)
        const dailyMap = new Map<string, { spend: number; leads: number }>();
        for (const acc of list) {
          const cleanId = acc.adAccountId.startsWith('act_')
            ? acc.adAccountId
            : `act_${acc.adAccountId}`;
          try {
            const insRes = await fetch(
              `https://graph.facebook.com/v21.0/${cleanId}/insights?fields=spend,actions,date_start&time_increment=1&date_preset=last_30d&limit=35&access_token=${encodeURIComponent(
                token
              )}`
            );
            const insJson = await insRes.json();
            if (Array.isArray(insJson?.data)) {
              for (const row of insJson.data) {
                const dk = row.date_start;
                if (!dk) continue;
                const spend = Math.round(Number(row.spend || 0));
                const leadsVal =
                  row.actions?.find(
                    (act: any) =>
                      act.action_type?.includes('lead') || act.action_type?.includes('messaging')
                  )?.value || 0;
                const prev = dailyMap.get(dk) || { spend: 0, leads: 0 };
                dailyMap.set(dk, {
                  spend: prev.spend + spend,
                  leads: prev.leads + Number(leadsVal || 0),
                });
              }
            }
          } catch {
            // ignore per-account insight error
          }
        }
        const dailyArr = Array.from(dailyMap.entries())
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([date, val]) => ({
            date,
            label: new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
            spend: val.spend,
            leads: val.leads,
          }));
        setDailyAdInsights(dailyArr);
      } catch {
        // ignore transient network error
      } finally {
        setIsSyncing(false);
      }
    },
    [adAccounts, tokenStorageKey]
  );

  useEffect(() => {
    syncLiveAds();
  }, [syncLiveAds]);

  const processMetaAdsToken = useCallback(
    async (token: string) => {
      setIsSyncing(true);
      setAdDiscoveryError(null);
      try {
        const res = await fetchMetaAdAccounts(token);
        setPendingAdsToken(token);
        const defaultUnit = unitFilter !== 'all' ? unitFilter : businesses[0]?.id || 'all';

        if (res.success && res.adAccounts.length > 0) {
          setDiscoveredAdAccounts(res.adAccounts);
          setSelectedAdAccountIds(res.adAccounts.map((a) => a.id));
          const initialMap: Record<string, string> = {};
          res.adAccounts.forEach((a) => {
            const existing = adAccounts.find((ex) => ex.adAccountId === a.id);
            initialMap[a.id] = existing?.businessId || defaultUnit;
          });
          setAdAccountUnitMap(initialMap);
          setIsAdPickerOpen(true);
        } else {
          setDiscoveredAdAccounts([]);
          setSelectedAdAccountIds([]);
          setAdDiscoveryError(
            res.error ||
              'Facebook login successful, lekin 0 Meta Ad Accounts mile. Check karein ki aapke Facebook account ke paas Ad Account access hai aur Meta App me ads_read permission enabled hai.'
          );
          setIsAdPickerOpen(true);
        }
      } finally {
        setIsSyncing(false);
      }
    },
    [adAccounts, businesses, unitFilter]
  );

  // Fallback: handle OAuth full-page redirect hash (#access_token=...) if popup was blocked
  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes('access_token=')) {
      const params = new URLSearchParams(hash.substring(1));
      const token = params.get('access_token');
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      if (token) {
        processMetaAdsToken(token);
      }
    }
  }, [processMetaAdsToken]);

  const handleConnectMetaAdAccount = async () => {
    setIsSyncing(true);
    try {
      const res = await startFacebookOAuthPopup();
      if (res.success && res.accessToken) {
        await processMetaAdsToken(res.accessToken);
      } else if (res.error && res.error !== 'POPUP_BLOCKED_REDIRECTING') {
        setToast(`Facebook Auth: ${res.error}`);
        setTimeout(() => setToast(null), 5000);
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleConfirmAdAccounts = async () => {
    const selected = discoveredAdAccounts.filter((a) => selectedAdAccountIds.includes(a.id));
    if (selected.length === 0) {
      setToast('Kam se kam 1 Meta Ad Account select karein.');
      setTimeout(() => setToast(null), 4000);
      return;
    }

    if (pendingAdsToken) {
      localStorage.setItem(tokenStorageKey, pendingAdsToken);
    }

    const mapped: ConnectedAdAccount[] = selected.map((a) => {
      const assignedUnitId = adAccountUnitMap[a.id] || businesses[0]?.id || 'all';
      const targetBiz = businesses.find((b) => b.id === assignedUnitId);
      return {
        id: `acc-${a.id}`,
        adAccountId: a.id,
        accountName: a.name || a.id,
        businessId: assignedUnitId,
        unitName: targetBiz?.name || 'All Units',
        currency: a.currency || 'INR',
      };
    });

    const newIds = new Set(mapped.map((m) => m.adAccountId));
    const merged = [...mapped, ...adAccounts.filter((ex) => !newIds.has(ex.adAccountId))];
    setAdAccounts(merged);
    localStorage.setItem(accountsStorageKey, JSON.stringify(merged));
    setIsAdPickerOpen(false);
    setToast(`Connected ${mapped.length} Meta Ad Account(s)!`);
    setTimeout(() => setToast(null), 5000);
    await syncLiveAds(merged, pendingAdsToken || undefined);
  };

  const dailyChartSeries = useMemo(() => {
    const slice =
      adsChartRange === 'today'
        ? dailyAdInsights.slice(-1)
        : adsChartRange === 'yesterday'
        ? dailyAdInsights.slice(-2)
        : adsChartRange === '7d'
        ? dailyAdInsights.slice(-7)
        : dailyAdInsights;
    return slice.map((d, idx) => ({
      ...d,
      isUp: idx === 0 ? true : d.leads >= slice[idx - 1].leads,
    }));
  }, [dailyAdInsights, adsChartRange]);

  const handleDisconnectAdAccount = (adAccountId: string) => {
    if (!confirm(`Remove Ad Account ${adAccountId} from this workspace?`)) return;
    const remaining = adAccounts.filter((a) => a.adAccountId !== adAccountId);
    setAdAccounts(remaining);
    localStorage.setItem(accountsStorageKey, JSON.stringify(remaining));
    if (remaining.length === 0) {
      localStorage.removeItem(tokenStorageKey);
      setAds([]);
    } else {
      syncLiveAds(remaining);
    }
  };

  // Strictly scoped by selected Unit
  const unitAccounts = adAccounts.filter(
    (a) => unitFilter === 'all' || a.businessId === unitFilter
  );
  const unitAds = ads.filter(
    (a) => unitFilter === 'all' || a.businessId === unitFilter
  );

  const filteredAds = unitAds.filter((a) => {
    const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
    const matchesSearch =
      !searchTerm.trim() ||
      a.campaignName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.adName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (a.headline || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const totalSpend = unitAds.reduce((s, a) => s + a.amountSpent, 0);
  const totalLeads = unitAds.reduce((s, a) => s + a.leadsCount, 0);
  const activeAdsCount = unitAds.filter((a) => a.status === 'ACTIVE').length;
  const pausedAdsCount = unitAds.filter((a) => a.status !== 'ACTIVE').length;
  const avgCpl = totalLeads > 0 ? Math.round(totalSpend / totalLeads) : 0;

  const campaignChartData = unitAds.slice(0, 8).map((a) => ({
    name: a.campaignName.length > 14 ? `${a.campaignName.slice(0, 14)}…` : a.campaignName,
    Spend: a.amountSpent,
    Leads: a.leadsCount,
  }));

  const statusPieData = [
    { name: 'Active Ads', value: activeAdsCount || 0, color: '#10b981' },
    { name: 'Paused Ads', value: pausedAdsCount || 0, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-4 pb-8">
      {/* Compact Header */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900 tracking-tight">
                Meta Ads &amp; Spend Analytics
              </h1>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  unitAccounts.length > 0
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {unitAccounts.length > 0 ? `${unitAccounts.length} Connected` : 'Not Connected'}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Live ad spend, verified leads, CPL, active campaigns &amp; linked ad posts
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
            aria-label="Filter Meta Ads by Business Unit"
            className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none"
          >
            <option value="all">All Business Units</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleConnectMetaAdAccount}
            disabled={isSyncing}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-orange-500 hover:from-emerald-500 hover:to-orange-400 text-white text-xs font-bold shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Connect Meta Ad Account</span>
          </button>

          <button
            type="button"
            onClick={() => syncLiveAds()}
            disabled={isSyncing}
            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Live'}</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} className="cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* 4 Compact Colourful Matrix KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-indigo-100">
            <span>Total Ad Spend</span>
            <TrendingUp className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold tracking-tight">₹{totalSpend.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-indigo-100/90">Across {unitAds.length} ad(s)</div>
        </div>

        <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-emerald-50">
            <span>Total Leads</span>
            <Users className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold tracking-tight">{totalLeads.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-emerald-50/90">Avg CPL: ₹{avgCpl}</div>
        </div>

        <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-orange-50">
            <span>Running Ads</span>
            <Play className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold tracking-tight">{activeAdsCount}</div>
          <div className="text-[11px] text-orange-50/90">{pausedAdsCount} Paused</div>
        </div>

        <div className="p-4 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/20 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-sky-50">
            <span>Connected Ad Accounts</span>
            <BarChart3 className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold tracking-tight">{unitAccounts.length}</div>
          <div className="text-[11px] text-sky-50/90">Strictly company-isolated</div>
        </div>
      </div>

      {/* Graphical Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Campaign Spend (₹) vs Leads Graph
            </h3>
            <span className="text-[11px] text-slate-400">Live Meta Marketing API</span>
          </div>
          {campaignChartData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-xs text-slate-400">
              Connect a Meta Ad Account to view spend &amp; leads graph.
            </div>
          ) : (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={campaignChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                  <Tooltip />
                  <Bar dataKey="Spend" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Leads" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Active vs Paused Ads
          </h3>
          {unitAds.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-xs text-slate-400">
              No ads running yet.
            </div>
          ) : (
            <div className="h-52 w-full flex flex-col items-center justify-center">
              <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                  <Pie
                    data={statusPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={68}
                    paddingAngle={4}
                  >
                    {statusPieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex items-center gap-4 text-[11px] font-bold text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Active ({activeAdsCount})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Paused ({pausedAdsCount})
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Daily Spend & Leads Up-Down Graph */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Daily Meta Ads Spend (₹) &amp; Leads Up-Down Trend
            </h3>
            <p className="text-[11px] text-slate-500">
              Live day-by-day ad spend &amp; lead velocity (Green = Up/Equal Leads, Red = Down)
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {[
              { id: 'today', label: 'Today' },
              { id: 'yesterday', label: 'Yesterday' },
              { id: '7d', label: '7 Days' },
              { id: '30d', label: 'Last 30 Days' },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setAdsChartRange(r.id as any)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                  adsChartRange === r.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        {dailyChartSeries.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-xs text-slate-400">
            Connect a Meta Ad Account and sync live ads to view daily spend &amp; leads trends.
          </div>
        ) : (
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyChartSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value: any, _name: any, props: any) => [
                    `₹${Number(value).toLocaleString('en-IN')} (Leads: ${props?.payload?.leads || 0})`,
                    'Daily Spend',
                  ]}
                />
                <Bar dataKey="spend" radius={[5, 5, 0, 0]}>
                  {dailyChartSeries.map((entry, idx) => (
                    <Cell key={`ad-day-${idx}`} fill={entry.isUp ? '#10b981' : '#f43f5e'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('ads')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              activeTab === 'ads'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            Running &amp; Paused Ads ({unitAds.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('accounts')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              activeTab === 'accounts'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            Connected Ad Accounts ({unitAccounts.length})
          </button>
        </div>

        {activeTab === 'ads' && (
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search campaigns or ad posts..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none"
              />
            </div>
            {(['ALL', 'ACTIVE', 'PAUSED'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                  statusFilter === st
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fixed-Height Scrollable Body for Ads or Accounts */}
      <div className="h-[440px] overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-4">
        {activeTab === 'accounts' ? (
          unitAccounts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-2">
              <Megaphone className="w-8 h-8 text-slate-300" />
              <div className="text-sm font-bold text-slate-800">No Meta Ad Accounts Connected</div>
              <p className="text-xs text-slate-500 max-w-sm">
                Click <b>Connect Meta Ad Account</b> above to authorize via Facebook Auth.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {unitAccounts.map((acc) => (
                <div key={acc.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{acc.accountName}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {acc.adAccountId} • Unit: {acc.unitName}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDisconnectAdAccount(acc.adAccountId)}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              ))}
            </div>
          )
        ) : filteredAds.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-2">
            <ImageIcon className="w-8 h-8 text-slate-300" />
            <div className="text-sm font-bold text-slate-800">No Meta Ads Loaded</div>
            <p className="text-xs text-slate-500 max-w-md">
              Connect your Meta Ad Account via Facebook Auth to view live ad spend, leads, and the exact post/creative running in each ad.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredAds.map((ad) => (
              <div
                key={ad.id}
                className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/40 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        ad.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {ad.status === 'ACTIVE' ? <Play className="w-2.5 h-2.5" /> : <Pause className="w-2.5 h-2.5" />}
                      {ad.status}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-1">{ad.campaignName}</h4>
                    <p className="text-[11px] text-slate-500">{ad.adName}</p>
                  </div>
                  <a
                    href={ad.facebookAdUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-bold text-blue-600 hover:underline inline-flex items-center gap-1 shrink-0"
                  >
                    <span>Ad Post</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {/* Linked Post / Creative Preview */}
                {(ad.creativeImageUrl || ad.creativeBody || ad.headline) && (
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200/70 flex items-start gap-3">
                    {ad.creativeImageUrl && (
                      <img
                        src={ad.creativeImageUrl}
                        alt={ad.headline || ad.adName}
                        className="w-16 h-16 rounded-lg object-cover border border-slate-100 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 truncate">
                        {ad.headline || 'Sponsored Post'}
                      </div>
                      {ad.creativeBody && (
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                          {ad.creativeBody}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-4 gap-2 pt-1 text-center bg-white rounded-xl p-2.5 border border-slate-100">
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold">SPENT</div>
                    <div className="text-xs font-bold text-slate-900">₹{ad.amountSpent}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold">LEADS</div>
                    <div className="text-xs font-bold text-emerald-700">{ad.leadsCount}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold">CPL</div>
                    <div className="text-xs font-bold text-indigo-700">₹{ad.cpl}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold">CTR</div>
                    <div className="text-xs font-bold text-slate-700">{ad.ctr}%</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Meta Ad Account Discovery & Unit Assignment Modal */}
      {isAdPickerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Select Meta Ad Accounts & Assign Business Units
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sirf aapke dwara select kiye gaye Meta Ad Accounts hi is workspace me add aur sync honge.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAdPickerOpen(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 px-2.5 py-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="p-6 space-y-4">
              {adDiscoveryError ? (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
                  <div className="font-bold">Meta Ad Accounts Fetch Nahi Ho Paye</div>
                  <p>{adDiscoveryError}</p>
                  <div className="text-[11px] text-amber-800 bg-white/70 p-2.5 rounded-lg border border-amber-200/80 space-y-1">
                    <div className="font-bold">Check karein (Meta Developer & Business Settings):</div>
                    <div>1. Facebook OAuth popup me sirf Pages & Instagram checkboxes aate hain — Ad Accounts <b>ads_read</b> permission se automatically fetch hote hain.</div>
                    <div>2. Meta App Dashboard (App ID: <code>{import.meta.env.VITE_META_APP_ID || '1734699647553879'}</code>) me <b>Marketing API / ads_read</b> enabled hona chahiye aur aapka FB account App Admin/Developer/Tester hona chahiye.</div>
                    <div>3. Business Manager me aapke Facebook user ko Ad Account ka <b>Admin / Analyst</b> access hona chahiye.</div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">
                      Found {discoveredAdAccounts.length} Meta Ad Account(s) • {selectedAdAccountIds.length} Selected
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedAdAccountIds(
                          selectedAdAccountIds.length === discoveredAdAccounts.length
                            ? []
                            : discoveredAdAccounts.map((a) => a.id)
                        )
                      }
                      className="text-blue-600 font-bold hover:underline cursor-pointer"
                    >
                      {selectedAdAccountIds.length === discoveredAdAccounts.length
                        ? 'Deselect All'
                        : 'Select All'}
                    </button>
                  </div>

                  <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1">
                    {discoveredAdAccounts.map((acc) => {
                      const isChecked = selectedAdAccountIds.includes(acc.id);
                      return (
                        <div
                          key={acc.id}
                          className={`p-3 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            isChecked ? 'border-blue-300 bg-blue-50/40' : 'border-slate-200 bg-white'
                          }`}
                        >
                          <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-0">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() =>
                                setSelectedAdAccountIds((prev) =>
                                  prev.includes(acc.id)
                                    ? prev.filter((id) => id !== acc.id)
                                    : [...prev, acc.id]
                                )
                              }
                              className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-600"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-slate-900 truncate">
                                {acc.name}
                              </div>
                              <div className="text-[11px] text-slate-500 font-mono">
                                {acc.id} • {acc.currency}
                                {acc.businessName ? ` • ${acc.businessName}` : ''}
                              </div>
                            </div>
                          </label>

                          <select
                            value={adAccountUnitMap[acc.id] || ''}
                            onChange={(e) =>
                              setAdAccountUnitMap((prev) => ({ ...prev, [acc.id]: e.target.value }))
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700"
                          >
                            {businesses.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAdPickerOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              {!adDiscoveryError && (
                <button
                  type="button"
                  onClick={handleConfirmAdAccounts}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  Confirm & Connect ({selectedAdAccountIds.length})
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
