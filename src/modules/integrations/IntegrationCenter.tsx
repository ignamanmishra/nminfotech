import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '@/layouts/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { getIntegrationConnections } from '@/services/saas/connectionStatusService';
import type { IntegrationConnectionRecord } from '@/types/connectionStatus';
import { fetchGmbState } from '@/services/api/gmb';
import {
  Plug,
  Search,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  CreditCard,
  Share2,
  BarChart2,
  MessageSquare,
} from 'lucide-react';

type CategoryFilter = 'all' | 'social' | 'advertising' | 'google' | 'messaging' | 'ai' | 'payments';

interface ProviderCatalogItem {
  id: string;
  name: string;
  category: Exclude<CategoryFilter, 'all'>;
  description: string;
  route: string;
  scopes: string[];
  approvalNote?: string;
}

const PROVIDER_CATALOG: ProviderCatalogItem[] = [
  {
    id: 'facebook',
    name: 'Facebook Pages',
    category: 'social',
    description: 'Discover authorized Facebook Pages, fetch posts & reels, and track page reach.',
    route: '/accounts/facebook',
    scopes: ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts'],
  },
  {
    id: 'instagram',
    name: 'Instagram Professional',
    category: 'social',
    description: 'Connect Instagram Business & Creator accounts linked to Pages for media & follower insights.',
    route: '/accounts/instagram',
    scopes: ['instagram_basic', 'instagram_manage_insights', 'instagram_content_publish'],
  },
  {
    id: 'youtube',
    name: 'YouTube Channels',
    category: 'social',
    description: 'Connect owned & manager-access YouTube channels for videos, Shorts & subscriber metrics.',
    route: '/accounts/youtube',
    scopes: ['youtube.readonly'],
  },
  {
    id: 'linkedin',
    name: 'LinkedIn Company Pages',
    category: 'social',
    description: 'Organization page discovery, posts & analytics (requires LinkedIn Community/Marketing API approval).',
    route: '/social',
    scopes: ['r_organization_social', 'w_organization_social'],
    approvalNote: 'Requires LinkedIn Product Approval',
  },
  {
    id: 'meta_ads',
    name: 'Meta Ads & Spend',
    category: 'advertising',
    description: 'Authorize Meta Ad Accounts for live campaign spend, leads, CPL & daily insights.',
    route: '/meta-ads',
    scopes: ['ads_read', 'leads_retrieval'],
  },
  {
    id: 'google_business',
    name: 'Google Business Profile',
    category: 'google',
    description: 'Connect verified business locations, sync reviews and manage AI-assisted replies.',
    route: '/accounts/gmb',
    scopes: ['business.manage'],
  },
  {
    id: 'ga4',
    name: 'Google Analytics 4',
    category: 'google',
    description: 'Property discovery, traffic sources, sessions and conversion reports (Phase 6/7).',
    route: '/analytics',
    scopes: ['analytics.readonly'],
    approvalNote: 'Server OAuth Vault in Phase 7',
  },
  {
    id: 'gsc',
    name: 'Google Search Console',
    category: 'google',
    description: 'Verified site clicks, impressions, CTR, average position & top queries (Phase 6/7).',
    route: '/analytics',
    scopes: ['webmasters.readonly'],
    approvalNote: 'Server OAuth Vault in Phase 7',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Cloud API',
    category: 'messaging',
    description: 'Official Meta Cloud API approved template messaging, opt-ins & delivery webhooks.',
    route: '/whatsapp',
    scopes: ['whatsapp_business_management', 'whatsapp_business_messaging'],
  },
  {
    id: 'gemini',
    name: 'Google Gemini AI',
    category: 'ai',
    description: 'Primary platform AI provider for AI Studio, Review Intelligence & Content Studio.',
    route: '/ai-assistant',
    scopes: ['Server Edge Function Secret'],
  },
  {
    id: 'razorpay',
    name: 'Razorpay Billing',
    category: 'payments',
    description: 'India SaaS checkout, GST invoices, and signed webhook subscription activation.',
    route: '/pricing',
    scopes: ['Server Webhook Secret'],
  },
];

export const IntegrationCenter: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const orgId = user?.organizationId || '';

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [search, setSearch] = useState('');
  const [connections, setConnections] = useState<IntegrationConnectionRecord[]>([]);
  const [gmbCount, setGmbCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadConnections = useCallback(async () => {
    setLoading(true);
    try {
      const [oauthRows, gmbState] = await Promise.all([
        orgId ? getIntegrationConnections(orgId) : Promise.resolve([]),
        orgId ? fetchGmbState(orgId).catch(() => ({ locations: [] })) : Promise.resolve({ locations: [] }),
      ]);
      setConnections(oauthRows);
      setGmbCount(gmbState.locations.filter((l) => l.isLinked).length);
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    loadConnections();
  }, [loadConnections]);

  const getProviderStatus = (providerId: string): { connected: boolean; label: string } => {
    if (providerId === 'google_business' && gmbCount > 0) {
      return { connected: true, label: `${gmbCount} Location(s)` };
    }
    const match = connections.find(
      (c) => c.provider === providerId && (c.status === 'CONNECTED' || c.status === 'ACTIVE')
    );
    if (match) {
      return { connected: true, label: match.providerIdentity?.userName || 'Connected' };
    }
    return { connected: false, label: 'Not Connected' };
  };

  const filtered = PROVIDER_CATALOG.filter((p) => {
    const matchCat = category === 'all' || p.category === category;
    const matchQ =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchQ;
  });

  const categoryIcon = (cat: ProviderCatalogItem['category']) => {
    switch (cat) {
      case 'social':
        return <Share2 className="w-4 h-4 text-[#5B5BF6]" />;
      case 'advertising':
        return <BarChart2 className="w-4 h-4 text-[#5B5BF6]" />;
      case 'google':
        return <ShieldCheck className="w-4 h-4 text-[#5B5BF6]" />;
      case 'messaging':
        return <MessageSquare className="w-4 h-4 text-[#5B5BF6]" />;
      case 'ai':
        return <Sparkles className="w-4 h-4 text-[#5B5BF6]" />;
      case 'payments':
        return <CreditCard className="w-4 h-4 text-[#5B5BF6]" />;
    }
  };

  return (
    <PageContainer
      title="Integration Center"
      subtitle="Centralized OAuth providers, connected assets, permissions & health status"
      actions={
        <Button variant="outline" size="sm" onClick={loadConnections} isLoading={loading}>
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Status</span>
        </Button>
      }
    >
      {/* Filters */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: 'all', label: 'All Providers' },
              { id: 'social', label: 'Social' },
              { id: 'advertising', label: 'Advertising' },
              { id: 'google', label: 'Google' },
              { id: 'messaging', label: 'Messaging' },
              { id: 'ai', label: 'AI (Gemini)' },
              { id: 'payments', label: 'Payments (Razorpay)' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCategory(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                category === t.id
                  ? 'bg-[#5B5BF6] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search integrations..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-[#5B5BF6] focus:bg-white"
          />
        </div>
      </div>

      {/* Provider Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => {
          const st = getProviderStatus(item.id);
          return (
            <div
              key={item.id}
              className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-2xs hover:border-[#5B5BF6]/40 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#EEF0FF] flex items-center justify-center shrink-0">
                      {categoryIcon(item.category)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{item.name}</h3>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <Badge variant={st.connected ? 'success' : 'default'} className="text-[11px]">
                    {st.connected ? (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> {st.label}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {st.label}
                      </span>
                    )}
                  </Badge>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>

                <div className="flex flex-wrap gap-1">
                  {item.scopes.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-mono text-slate-600"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                {item.approvalNote && (
                  <div className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">
                    {item.approvalNote}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400 inline-flex items-center gap-1">
                  <Plug className="w-3 h-3" /> Official OAuth / API
                </span>
                <Button variant="primary" size="sm" onClick={() => navigate(item.route)}>
                  <span>{st.connected ? 'Manage' : 'Configure'}</span>
                  <ExternalLink className="w-3 h-3" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </PageContainer>
  );
};
