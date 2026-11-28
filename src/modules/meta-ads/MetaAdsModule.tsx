import { useState, useMemo, useEffect } from 'react';
import { useBusiness } from '@/contexts/BusinessContext';
import {
  fetchMetaAds,
  fetchMetaPosts,
  calculateMetaSummary,
  DEMO_META_ADS,
  DEMO_META_POSTS,
  DEMO_META_ACCOUNTS,
  triggerLiveMetaSync,
} from '@/services/integrations/meta';
import { MetaAd, MetaPost } from '@/types/meta';
import {
  Megaphone,
  Share2,
  RefreshCw,
  ExternalLink,
  SlidersHorizontal,
  ThumbsUp,
  MessageCircle,
  Eye,
  CheckCircle2,
  Sparkles,
  Search,
  Filter,
  Play,
  Pause,
  KeyRound,
  ShieldCheck,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';

export const MetaAdsModule = () => {
  const { selectedBusiness, selectedBusinessId, isAllBusinesses } = useBusiness();
  const [activeTab, setActiveTab] = useState<'ads' | 'posts' | 'accounts'>('ads');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'PAUSED'>('ALL');

  // Local state for interactive toggles with safe array defaults
  const [ads, setAds] = useState<MetaAd[]>(() => {
    return isAllBusinesses
      ? DEMO_META_ADS
      : DEMO_META_ADS.filter((a) => a.businessId === selectedBusinessId);
  });

  const [posts, setPosts] = useState<MetaPost[]>(() => {
    return isAllBusinesses
      ? DEMO_META_POSTS
      : DEMO_META_POSTS.filter((p) => p.businessId === selectedBusinessId);
  });

  // Re-fetch when business changes
  useEffect(() => {
    let isMounted = true;
    fetchMetaAds(isAllBusinesses ? undefined : selectedBusinessId).then((data) => {
      if (isMounted && Array.isArray(data)) {
        setAds(data);
      }
    });
    fetchMetaPosts(isAllBusinesses ? undefined : selectedBusinessId).then((data) => {
      if (isMounted && Array.isArray(data)) {
        setPosts(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [selectedBusinessId, isAllBusinesses]);

  // Modal State for Meta API Token / Sync
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [metaToken, setMetaToken] = useState('');
  const [syncAdAccountId, setSyncAdAccountId] = useState('act_49201928374');
  const [syncPageId, setSyncPageId] = useState('109283746501928');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{ success: boolean; message: string } | null>(null);

  // Metrics
  const summary = useMemo(() => calculateMetaSummary(ads, posts), [ads, posts]);

  // Filtered Ads
  const filteredAds = useMemo(() => {
    return ads.filter((ad) => {
      const matchesSearch =
        ad.campaignName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ad.adName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (ad.headline && ad.headline.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesStatus = statusFilter === 'ALL' || ad.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [ads, searchTerm, statusFilter]);

  // Filtered Posts
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      return post.message.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [posts, searchTerm]);

  // Toggle Ad Status
  const handleToggleAdStatus = (adId: string) => {
    setAds((prev) =>
      prev.map((ad) => {
        if (ad.id === adId) {
          const nextStatus = ad.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
          return { ...ad, status: nextStatus };
        }
        return ad;
      })
    );
  };

  // Run Meta Sync
  const handleRunSync = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSyncing(true);
    setSyncResult(null);

    const res = await triggerLiveMetaSync(metaToken, syncAdAccountId, syncPageId);
    setIsSyncing(false);
    setSyncResult(res);

    if (res.success) {
      setTimeout(() => {
        setIsSyncModalOpen(false);
      }, 1500);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner with Demo Data Warning */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-indigo-50/80 border border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#7065f0] text-white flex items-center justify-center shadow-xs">
            <Megaphone size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Meta Ads & Facebook Command Center
              </h1>
              <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg bg-[#eff0fe] text-[#7065f0] border border-indigo-200">
                MULTI-UNIT ACTIVE
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              Live tracking for active campaigns, lead generation, CPL, and organic Facebook posts across all SBH Hospital units.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto">
          <button
            onClick={() => setIsSyncModalOpen(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-[#7065f0] hover:bg-[#5e52e4] text-white text-xs font-bold tracking-wide rounded-xl shadow-xs transition-all"
          >
            <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
            <span>Connect & Sync Meta API</span>
          </button>
          <a
            href="https://adsmanager.facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-colors shadow-2xs"
          >
            <span>Ads Manager</span>
            <ExternalLink size={12} className="text-slate-400" />
          </a>
        </div>
      </div>

      {/* Pastel Gradient Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Purple Card: Spend & Budget */}
        <div className="gradient-purple-card rounded-2xl p-5 text-white shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Ad Spend</span>
            <TrendingUp size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">
            ₹{summary.totalSpend.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] font-semibold text-white/80">
            Across {ads.length} campaigns in{' '}
            {isAllBusinesses ? 'All Units' : selectedBusiness?.name || 'Selected Unit'}
          </div>
        </div>

        {/* Teal Card: Leads & CPL */}
        <div className="gradient-teal-card rounded-2xl p-5 text-white shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Leads Generated</span>
            <Sparkles size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">
            {summary.totalLeads.toLocaleString('en-IN')}{' '}
            <span className="text-sm font-bold text-white/90">Patient Enquiries</span>
          </div>
          <div className="text-[11px] font-bold text-white/95">
            Avg CPL: ₹{summary.averageCpl.toFixed(2)} per verified lead
          </div>
        </div>

        {/* Coral Card: Active Campaigns */}
        <div className="gradient-coral-card rounded-2xl p-5 text-white shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Running Ad Sets</span>
            <Megaphone size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">
            {summary.activeAdsCount}{' '}
            <span className="text-sm font-semibold text-white/80">Active</span>
          </div>
          <div className="text-[11px] font-semibold text-white/80">
            CTR: {summary.averageCtr.toFixed(2)}% • Clicks: {summary.totalClicks.toLocaleString('en-IN')}
          </div>
        </div>

        {/* Mint Card: Facebook Organic Engagement */}
        <div className="gradient-mint-card rounded-2xl p-5 text-white shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Facebook Organic Reach</span>
            <Share2 size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">
            {summary.totalEngagement.toLocaleString('en-IN')}{' '}
            <span className="text-sm font-semibold text-white/80">Engagements</span>
          </div>
          <div className="text-[11px] font-semibold text-white/80">
            Across {posts.length} published Page posts
          </div>
        </div>
      </div>

      {/* Tabs and Search Controls */}
      <div className="fluent-card p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setActiveTab('ads')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'ads'
                ? 'bg-white text-[#7065f0] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Megaphone size={14} />
            <span>Facebook Ads ({filteredAds.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('posts')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'posts'
                ? 'bg-white text-[#7065f0] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Share2 size={14} />
            <span>Page Posts ({filteredPosts.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('accounts')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'accounts'
                ? 'bg-white text-[#7065f0] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <SlidersHorizontal size={14} />
            <span>Unit Ad Accounts ({DEMO_META_ACCOUNTS.length})</span>
          </button>
        </div>

        {/* Search & Filter */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={`Search ${activeTab === 'ads' ? 'campaigns or ads...' : 'posts...'}`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
            />
          </div>

          {activeTab === 'ads' && (
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-0.5">
              <Filter size={12} className="text-slate-400 ml-2" />
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors ${
                  statusFilter === 'ALL'
                    ? 'bg-[#eff0fe] text-[#7065f0]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setStatusFilter('ACTIVE')}
                className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors ${
                  statusFilter === 'ACTIVE'
                    ? 'bg-emerald-50 text-emerald-700 font-black'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Active
              </button>
              <button
                onClick={() => setStatusFilter('PAUSED')}
                className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors ${
                  statusFilter === 'PAUSED'
                    ? 'bg-amber-50 text-amber-700 font-black'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Paused
              </button>
            </div>
          )}
        </div>
      </div>

      {/* TAB 1: META ADS MANAGER */}
      {activeTab === 'ads' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAds.map((ad) => (
              <div
                key={ad.id}
                className="fluent-card fluent-card-hover p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  {/* Top Ad Meta Bar */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full flex items-center gap-1.5 ${
                          ad.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            ad.status === 'ACTIVE' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                          }`}
                        />
                        {ad.status}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {ad.objective.replace('OUTCOME_', '')}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleToggleAdStatus(ad.id)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
                        title={ad.status === 'ACTIVE' ? 'Pause Ad' : 'Activate Ad'}
                      >
                        {ad.status === 'ACTIVE' ? (
                          <Pause size={14} className="text-amber-600" />
                        ) : (
                          <Play size={14} className="text-emerald-600" />
                        )}
                      </button>
                      {ad.facebookAdUrl && (
                        <a
                          href={ad.facebookAdUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
                          title="Open Ad in Facebook Library"
                        >
                          <ExternalLink size={14} />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Ad Title & Creative Snippet */}
                  <div className="flex gap-4">
                    {ad.creativeImageUrl && (
                      <img
                        src={ad.creativeImageUrl}
                        alt={ad.headline || 'Ad Creative'}
                        className="w-20 h-20 rounded-xl object-cover shrink-0 border border-slate-200 shadow-2xs"
                      />
                    )}
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-slate-900 leading-tight">
                        {ad.campaignName}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium line-clamp-2">
                        {ad.headline || ad.creativeBody}
                      </p>
                      <div className="text-[10px] text-slate-400 font-semibold">
                        Daily Budget: ₹{ad.dailyBudget.toLocaleString('en-IN')}/day
                      </div>
                    </div>
                  </div>
                </div>

                {/* Metrics Footer */}
                <div className="pt-3 border-t border-slate-100 grid grid-cols-4 gap-2 text-center bg-slate-50/70 p-2.5 rounded-xl">
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">Spent</div>
                    <div className="text-xs font-black text-slate-800">
                      ₹{ad.amountSpent.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">Leads</div>
                    <div className="text-xs font-black text-[#7065f0]">{ad.leadsCount}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">CPL</div>
                    <div className="text-xs font-black text-emerald-600">
                      ₹{ad.cpl.toFixed(0)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">CTR</div>
                    <div className="text-xs font-black text-slate-800">{ad.ctr}%</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredAds.length === 0 && (
            <div className="fluent-card p-12 text-center text-slate-500">
              <Megaphone size={36} className="mx-auto text-slate-300 mb-3" />
              <p className="text-sm font-bold text-slate-700">No Meta Ads found</p>
              <p className="text-xs text-slate-400 mt-1">
                Try adjusting your search query or unit filter.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FACEBOOK PAGE POSTS */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="fluent-card fluent-card-hover p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Post Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-black text-xs shadow-xs">
                        f
                      </div>
                      <div>
                        <div className="text-xs font-black text-slate-900">
                          {post.businessId === 'sbh-women'
                            ? 'SBH Women Hospital'
                            : post.businessId === 'sbh-eye'
                            ? 'SBH Eye Hospital'
                            : post.businessId === 'sbh-skin'
                            ? 'SBH Skin Clinic'
                            : 'SBH Medibeauty'}
                        </div>
                        <div className="text-[10px] text-slate-400 font-semibold">
                          {new Date(post.publishedAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    </div>

                    <a
                      href={post.permalinkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-blue-600 transition-colors p-1"
                      title="View Post on Facebook"
                    >
                      <ExternalLink size={14} />
                    </a>
                  </div>

                  {/* Post Message */}
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {post.message}
                  </p>

                  {/* Post Media */}
                  {post.mediaUrl && (
                    <img
                      src={post.mediaUrl}
                      alt="Post Media"
                      className="w-full h-48 rounded-xl object-cover border border-slate-100"
                    />
                  )}
                </div>

                {/* Engagement Metrics */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5 font-bold text-slate-700">
                      <ThumbsUp size={13} className="text-blue-600" />
                      {post.likesCount}
                    </span>
                    <span className="flex items-center gap-1.5 font-bold text-slate-700">
                      <MessageCircle size={13} className="text-[#7065f0]" />
                      {post.commentsCount}
                    </span>
                    <span className="flex items-center gap-1.5 font-bold text-slate-700">
                      <Share2 size={13} className="text-emerald-600" />
                      {post.sharesCount}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-slate-500 font-semibold text-[11px]">
                    <Eye size={13} />
                    <span>{post.reachCount.toLocaleString('en-IN')} Reach</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: UNIT AD ACCOUNTS MAPPING */}
      {activeTab === 'accounts' && (
        <div className="fluent-card p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-black text-slate-900 tracking-tight">
                Connected Hospital Unit Ad Accounts & Facebook Pages
              </h2>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                Each hospital unit has its dedicated Meta Ad Account and Facebook Page mapped.
              </p>
            </div>
            <button
              onClick={() => setIsSyncModalOpen(true)}
              className="px-3 py-1.5 bg-[#eff0fe] hover:bg-[#7065f0] text-[#7065f0] hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <KeyRound size={13} />
              <span>Configure Access Token</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DEMO_META_ACCOUNTS.map((acc) => (
              <div
                key={acc.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-900">{acc.accountName}</span>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Connected
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 font-semibold">{acc.pageName}</div>
                </div>

                <div className="text-[11px] font-mono text-slate-500 space-y-0.5 bg-white p-2.5 rounded-lg border border-slate-200">
                  <div>
                    <span className="text-slate-400 font-sans">Ad Account ID:</span>{' '}
                    <span className="font-bold text-slate-800">{acc.adAccountId}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-sans">Page ID:</span>{' '}
                    <span className="font-bold text-slate-800">{acc.facebookPageId}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SYNC / TOKEN CONFIGURATION MODAL */}
      {isSyncModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-[#7065f0]" />
                <h3 className="text-sm font-black text-slate-900">
                  Connect Live Meta Marketing API
                </h3>
              </div>
              <button
                onClick={() => setIsSyncModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRunSync} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Meta System User / Page Access Token
                </label>
                <input
                  type="password"
                  placeholder="EAABwz..."
                  value={metaToken}
                  onChange={(e) => setMetaToken(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Generate from Meta Business Manager ➔ System Users with `ads_read` and `pages_read_engagement` scope.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Meta Ad Account ID
                </label>
                <input
                  type="text"
                  placeholder="act_1029384756"
                  value={syncAdAccountId}
                  onChange={(e) => setSyncAdAccountId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Facebook Page ID
                </label>
                <input
                  type="text"
                  placeholder="109283746501928"
                  value={syncPageId}
                  onChange={(e) => setSyncPageId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              {syncResult && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                    syncResult.success
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {syncResult.success ? (
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle size={16} className="text-rose-600 shrink-0" />
                  )}
                  <span>{syncResult.message}</span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsSyncModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSyncing}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#7065f0] hover:bg-[#5e52e4] rounded-xl transition-all shadow-xs flex items-center gap-1.5"
                >
                  {isSyncing ? (
                    <RefreshCw size={13} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={13} />
                  )}
                  <span>{isSyncing ? 'Connecting...' : 'Test & Sync Now'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
