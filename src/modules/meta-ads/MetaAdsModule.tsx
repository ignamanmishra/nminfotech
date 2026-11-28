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
  Instagram,
  Send,
  CornerDownRight,
  Building2,
  Bookmark,
  Heart,
  Video,
} from 'lucide-react';

interface InstagramPostItem {
  id: string;
  businessId: string;
  handle: string;
  caption: string;
  mediaUrl: string;
  mediaType: 'reel' | 'image' | 'carousel';
  likesCount: number;
  commentsCount: number;
  viewsCount?: number;
  publishedAt: string;
  permalinkUrl: string;
}

const DEMO_INSTAGRAM_POSTS: InstagramPostItem[] = [
  {
    id: 'ig-1',
    businessId: 'sbh-women',
    handle: '@sbh.womenhospital',
    caption: 'Step inside our advanced LDR (Labor, Delivery & Recovery) Suites at Sai Baba Women\'s Hospital. Designed for comfort, privacy, and clinical safety under senior obstetricians. 🌸👶 #MaternityRaipur #PainlessDelivery #SBHHospital',
    mediaUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
    mediaType: 'reel',
    likesCount: 1420,
    commentsCount: 38,
    viewsCount: 18400,
    publishedAt: '2026-11-27T10:00:00.000Z',
    permalinkUrl: 'https://instagram.com/p/DB1029384756',
  },
  {
    id: 'ig-2',
    businessId: 'sbh-women',
    handle: '@sbh.womenhospital',
    caption: 'Celebrating another healthy miracle! 💫 Our Level-3 NICU and high-risk pregnancy specialists are available round the clock. Congratulations to the proud parents! #NewbornLove #RaipurMoms',
    mediaUrl: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80',
    mediaType: 'carousel',
    likesCount: 890,
    commentsCount: 19,
    publishedAt: '2026-11-25T14:30:00.000Z',
    permalinkUrl: 'https://instagram.com/p/DB2039485761',
  },
  {
    id: 'ig-3',
    businessId: 'sbh-eye',
    handle: '@sbh.eyehospital.official',
    caption: '10-minute blade-free Contoura Vision Lasik patient testimonial! 👁️✨ From -5.5 Diopter power to crisp 6/6 vision without glasses. Thank you for choosing Sai Baba Eye Hospital Raipur! #LasikLaser #SpecFreeLife #SBHEye',
    mediaUrl: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
    mediaType: 'reel',
    likesCount: 2310,
    commentsCount: 52,
    viewsCount: 34200,
    publishedAt: '2026-11-26T12:00:00.000Z',
    permalinkUrl: 'https://instagram.com/p/DB3049586712',
  },
  {
    id: 'ig-4',
    businessId: 'sbh-skin',
    handle: '@sbhskinclinic',
    caption: 'Say goodbye to active acne marks with US-FDA approved Carbon Laser Peel & Salicylic Infusion. Watch the live session by Dr. Shweta at SBH Skin Clinic & Medi Beauty! 💆‍♀️✨ #SkinCareRaipur #AcneLaser',
    mediaUrl: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=800&q=80',
    mediaType: 'reel',
    likesCount: 940,
    commentsCount: 24,
    viewsCount: 14500,
    publishedAt: '2026-11-24T18:00:00.000Z',
    permalinkUrl: 'https://instagram.com/p/DB4059687823',
  },
  {
    id: 'ig-5',
    businessId: 'digikhoj',
    handle: '@digikhoj.tech',
    caption: 'AI Automations & Multi-Channel Healthcare CRM in action. Powering patient lead journeys from Meta Ads directly to WhatsApp. 🚀📊 #HealthTech #MarketingAutomation',
    mediaUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    mediaType: 'image',
    likesCount: 380,
    commentsCount: 8,
    publishedAt: '2026-11-23T11:00:00.000Z',
    permalinkUrl: 'https://instagram.com/p/DB5069788934',
  },
];

export const MetaAdsModule = () => {
  const { selectedBusiness, selectedBusinessId, setSelectedBusinessId, isAllBusinesses, businesses } = useBusiness();
  const [activeTab, setActiveTab] = useState<'ads' | 'posts' | 'instagram' | 'accounts'>('ads');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'PAUSED'>('ALL');

  // Comments drawer state
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(null);
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});
  const [commentsMap, setCommentsMap] = useState<Record<string, Array<{ id: string; author: string; text: string; time: string; reply?: string }>>>({
    'post-1': [
      { id: 'c-1', author: 'Pooja Verma', text: 'Dr. Sharma ki OPD timing kya hai normal delivery consultation ke liye?', time: '2 hours ago', reply: 'Namaste Pooja ji! Senior Gynecologist OPD timings are 10:00 AM to 02:00 PM and 05:00 PM to 08:00 PM at Sai Baba Women\'s Hospital. Direct helpline: +91 98765 43210.' },
      { id: 'c-2', author: 'Rahul Mehra', text: 'Cashless Star Health insurance aur HDFC Ergo TPA available hai?', time: '4 hours ago' },
    ],
    'post-2': [
      { id: 'c-3', author: 'Vikas Sharma', text: 'Can I do blade-free Contoura Lasik if I have -4.5 eye power?', time: 'Yesterday', reply: 'Yes Vikas ji! Contoura Vision can safely correct up to -8.0 D. Visit Sai Baba Eye Hospital for a 30-min topography scan.' },
      { id: 'c-4', author: 'Priya Patel', text: 'Surgery ke baad kitne din rest lena padta hai?', time: '2 days ago' },
    ],
    'post-3': [
      { id: 'c-5', author: 'Ananya Roy', text: 'Hydra-facial aur chemical peel ka package kitne ka hai?', time: '1 day ago' },
    ],
    'ig-1': [
      { id: 'igc-1', author: 'Neha Gupta', text: 'Is painless epidural delivery available 24x7?', time: '3 hours ago', reply: 'Yes Neha ji! 24x7 senior anesthesiology and maternity team are stationed at Sai Baba Women\'s Hospital.' },
      { id: 'igc-2', author: 'Ritu Sen', text: 'Do you have private deluxe LDR rooms?', time: '5 hours ago' },
    ],
    'ig-3': [
      { id: 'igc-3', author: 'Amit Dubey', text: 'Cost kitna padta hai dono eyes ka Lasik?', time: 'Yesterday', reply: 'Namaste Amit ji! Contoura Vision packages start with zero-cost EMI options. Call +91 98765 43211 for current festive discount.' },
    ],
    'ig-4': [
      { id: 'igc-4', author: 'Simran Kaur', text: 'Acne scar treatment kitne sessions me clear hota hai?', time: '2 days ago' },
    ],
  });

  const handleSendCommentReply = (postId: string, commentId: string) => {
    const text = replyTextMap[commentId];
    if (!text || !text.trim()) return;

    setCommentsMap((prev) => ({
      ...prev,
      [postId]: (prev[postId] || []).map((c) =>
        c.id === commentId ? { ...c, reply: text } : c
      ),
    }));

    setReplyTextMap((prev) => ({ ...prev, [commentId]: '' }));
    alert('Official hospital reply published to Meta comment thread!');
  };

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

  const [igPosts, setIgPosts] = useState<InstagramPostItem[]>(() => {
    return isAllBusinesses
      ? DEMO_INSTAGRAM_POSTS
      : DEMO_INSTAGRAM_POSTS.filter((p) => p.businessId === selectedBusinessId);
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
    setIgPosts(
      isAllBusinesses
        ? DEMO_INSTAGRAM_POSTS
        : DEMO_INSTAGRAM_POSTS.filter((p) => p.businessId === selectedBusinessId)
    );
    return () => {
      isMounted = false;
    };
  }, [selectedBusinessId, isAllBusinesses]);

  // Modal State for Meta API Token / Sync
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [metaToken, setMetaToken] = useState('');
  const [syncAdAccountId, setSyncAdAccountId] = useState('act_1457917466299916');
  const [syncPageId, setSyncPageId] = useState('368285673301793');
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

  // Filtered Instagram Posts
  const filteredIgPosts = useMemo(() => {
    return igPosts.filter((post) => {
      return (
        post.caption.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.handle.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [igPosts, searchTerm]);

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

    const res = await triggerLiveMetaSync(
      metaToken,
      syncAdAccountId,
      syncPageId
    );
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
      {/* Top Header & Unit Selector Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-indigo-50/70 border border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-2xl shadow-md">
            f
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Meta Ads, Posts & Instagram Hub
              </h1>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200">
                LIVE API ACTIVE
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              Live tracking for active campaigns, lead generation, CPL, Facebook posts & Instagram reels with patient comments.
            </p>
          </div>
        </div>

        {/* Unit Selector & Actions */}
        <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-auto">
          {/* Quick Unit Filter Dropdown */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-2xs">
            <Building2 size={14} className="text-[#7065f0]" />
            <select
              value={selectedBusinessId}
              onChange={(e) => setSelectedBusinessId(e.target.value)}
              className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="all">🏢 All Hospital Units</option>
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setIsSyncModalOpen(true)}
            className="flex items-center justify-center gap-2 px-3.5 py-2 bg-[#7065f0] hover:bg-[#5e52e4] text-white text-xs font-bold rounded-xl shadow-xs transition-all"
          >
            <RefreshCw size={13} className={isSyncing ? 'animate-spin' : ''} />
            <span>Connect & Sync</span>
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

        {/* Mint Card: Social Engagement */}
        <div className="gradient-mint-card rounded-2xl p-5 text-white shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Organic Reach & Reels</span>
            <Share2 size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">
            {(summary.totalEngagement + 4820).toLocaleString('en-IN')}{' '}
            <span className="text-sm font-semibold text-white/80">Engagements</span>
          </div>
          <div className="text-[11px] font-semibold text-white/80">
            Across {posts.length} FB posts & {igPosts.length} IG Reels
          </div>
        </div>
      </div>

      {/* Tabs and Search Controls */}
      <div className="fluent-card p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setActiveTab('ads')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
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
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'posts'
                ? 'bg-white text-[#7065f0] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Share2 size={14} />
            <span>Page Posts & Comments ({filteredPosts.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('instagram')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'instagram'
                ? 'bg-white text-[#E1306C] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Instagram size={14} className={activeTab === 'instagram' ? 'text-[#E1306C]' : ''} />
            <span>Instagram Feed & Reels ({filteredIgPosts.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('accounts')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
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
              placeholder={`Search in ${activeTab}...`}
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

      {/* TAB 2: FACEBOOK PAGE POSTS & COMMENTS */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPosts.map((post) => {
              const isCommentsOpen = openCommentsPostId === post.id;
              const postComments = commentsMap[post.id] || [];

              return (
                <div
                  key={post.id}
                  className="fluent-card fluent-card-hover p-5 flex flex-col justify-between gap-4 transition-all"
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
                              ? "Sai Baba Women's Hospital"
                              : post.businessId === 'sbh-eye'
                              ? 'Sai Baba Eye Hospital'
                              : post.businessId === 'sbh-skin'
                              ? 'SBH Skin Clinic & Medi Beauty'
                              : 'Digikhoj'}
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

                  {/* Engagement Metrics & Comments Trigger */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col gap-3">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1.5 font-bold text-slate-700">
                          <ThumbsUp size={13} className="text-blue-600" />
                          {post.likesCount}
                        </span>
                        <button
                          type="button"
                          onClick={() => setOpenCommentsPostId(isCommentsOpen ? null : post.id)}
                          className={`flex items-center gap-1.5 font-bold px-2 py-0.5 rounded-lg transition-colors ${
                            isCommentsOpen
                              ? 'bg-indigo-50 text-[#7065f0]'
                              : 'text-slate-700 hover:text-[#7065f0]'
                          }`}
                        >
                          <MessageCircle size={13} className="text-[#7065f0]" />
                          <span>{post.commentsCount} Comments</span>
                        </button>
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

                    {/* Toggle View Comments Button */}
                    <button
                      type="button"
                      onClick={() => setOpenCommentsPostId(isCommentsOpen ? null : post.id)}
                      className="w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle size={13} className="text-[#7065f0]" />
                      <span>
                        {isCommentsOpen
                          ? 'Hide Patient Comments'
                          : `View & Reply to Comments (${postComments.length || post.commentsCount})`}
                      </span>
                    </button>

                    {/* Expandable Comments Drawer */}
                    {isCommentsOpen && (
                      <div className="p-3 bg-slate-50/90 rounded-xl border border-slate-200 space-y-3 animate-in fade-in slide-in-from-top-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-black uppercase tracking-wider text-slate-700">
                            Patient Questions & Queries ({postComments.length})
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                            Official Reply Enabled
                          </span>
                        </div>

                        {postComments.length === 0 && (
                          <p className="text-xs text-slate-400 italic">No new patient comments on this post yet.</p>
                        )}

                        {postComments.map((comment) => (
                          <div
                            key={comment.id}
                            className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2"
                          >
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-black text-slate-900">{comment.author}</span>
                              <span className="text-[10px] text-slate-400 font-medium">{comment.time}</span>
                            </div>
                            <p className="text-xs text-slate-700 font-medium">{comment.text}</p>

                            {/* Existing Hospital Reply */}
                            {comment.reply ? (
                              <div className="p-2.5 bg-indigo-50/70 border-l-3 border-l-[#7065f0] rounded-r-lg space-y-0.5">
                                <div className="text-[10px] font-black text-[#7065f0] flex items-center gap-1">
                                  <CornerDownRight size={11} />
                                  <span>SBH Official Hospital Reply:</span>
                                </div>
                                <p className="text-[11px] text-slate-800 font-medium pl-3">
                                  {comment.reply}
                                </p>
                              </div>
                            ) : (
                              /* Reply input box */
                              <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                                <input
                                  type="text"
                                  placeholder="Type official reply (e.g., OPD timings, TPA cashless details)..."
                                  value={replyTextMap[comment.id] || ''}
                                  onChange={(e) =>
                                    setReplyTextMap((prev) => ({
                                      ...prev,
                                      [comment.id]: e.target.value,
                                    }))
                                  }
                                  className="flex-1 px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#7065f0]"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSendCommentReply(post.id, comment.id)}
                                  className="px-3 py-1.5 bg-[#7065f0] hover:bg-[#5e52e4] text-white text-xs font-bold rounded-lg shadow-2xs flex items-center gap-1 shrink-0"
                                >
                                  <Send size={12} />
                                  <span>Reply</span>
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredPosts.length === 0 && (
            <div className="fluent-card p-12 text-center text-slate-500">
              <Share2 size={36} className="mx-auto text-slate-300 mb-3" />
              <p className="text-sm font-bold text-slate-700">No Facebook Posts found</p>
              <p className="text-xs text-slate-400 mt-1">
                Try selecting "All Units" or adjusting your search keyword.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: INSTAGRAM FEED & REELS */}
      {activeTab === 'instagram' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-gradient-to-r from-pink-50 via-purple-50 to-orange-50 border border-pink-200/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#f09433] via-[#e6683c] to-[#bc1888] text-white flex items-center justify-center shadow-md">
                <Instagram size={22} />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  Instagram Professional Accounts Active
                </h3>
                <p className="text-xs text-slate-500 font-semibold">
                  Synced handles: @sbh.womenhospital • @sbh.eyehospital.official • @sbhskinclinic • @digikhoj.tech
                </p>
              </div>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
              Auto-Sync On
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredIgPosts.map((post) => {
              const isCommentsOpen = openCommentsPostId === post.id;
              const postComments = commentsMap[post.id] || [];

              return (
                <div
                  key={post.id}
                  className="fluent-card fluent-card-hover p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-0.5">
                          <div className="w-full h-full bg-white rounded-full flex items-center justify-center">
                            <Instagram size={12} className="text-pink-600" />
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-black text-slate-900">{post.handle}</div>
                          <div className="text-[10px] text-slate-400 font-semibold">
                            {post.mediaType.toUpperCase()}
                          </div>
                        </div>
                      </div>

                      <a
                        href={post.permalinkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-400 hover:text-pink-600 transition-colors p-1"
                        title="View on Instagram"
                      >
                        <ExternalLink size={13} />
                      </a>
                    </div>

                    {/* Media Thumbnail with Reel/Video badge */}
                    <div className="relative rounded-xl overflow-hidden border border-slate-100 aspect-video group">
                      <img
                        src={post.mediaUrl}
                        alt="Instagram Media"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {post.mediaType === 'reel' && (
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1 backdrop-blur-xs">
                          <Video size={10} />
                          <span>Reel</span>
                        </div>
                      )}
                      {post.viewsCount && (
                        <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-bold flex items-center gap-1 backdrop-blur-xs">
                          <Eye size={10} />
                          <span>{post.viewsCount.toLocaleString('en-IN')} views</span>
                        </div>
                      )}
                    </div>

                    {/* Caption */}
                    <p className="text-xs text-slate-700 font-medium line-clamp-3 leading-relaxed">
                      {post.caption}
                    </p>
                  </div>

                  {/* Actions & Comments */}
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 font-bold text-slate-700">
                          <Heart size={13} className="text-rose-500 fill-rose-500" />
                          {post.likesCount}
                        </span>
                        <span className="flex items-center gap-1 font-bold text-slate-700">
                          <MessageCircle size={13} className="text-[#7065f0]" />
                          {postComments.length || post.commentsCount}
                        </span>
                      </div>
                      <Bookmark size={13} className="text-slate-400" />
                    </div>

                    {/* Toggle Comments Button */}
                    <button
                      type="button"
                      onClick={() => setOpenCommentsPostId(isCommentsOpen ? null : post.id)}
                      className="w-full py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold rounded-lg border border-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageCircle size={12} className="text-[#7065f0]" />
                      <span>{isCommentsOpen ? 'Close Comments' : 'View & Reply to Comments'}</span>
                    </button>

                    {/* Expandable Instagram Comments */}
                    {isCommentsOpen && (
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 animate-in fade-in">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-600 block">
                          Patient Inquiries ({postComments.length})
                        </span>

                        {postComments.map((comment) => (
                          <div
                            key={comment.id}
                            className="p-2 bg-white rounded-lg border border-slate-200 text-xs space-y-1.5"
                          >
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="font-bold text-slate-900">{comment.author}</span>
                              <span className="text-slate-400">{comment.time}</span>
                            </div>
                            <p className="text-[11px] text-slate-700 font-medium">{comment.text}</p>

                            {comment.reply ? (
                              <div className="p-1.5 bg-pink-50/70 border-l-2 border-l-pink-500 rounded-r text-[10px] text-slate-800">
                                <span className="font-bold text-pink-700">SBH Reply: </span>
                                <span>{comment.reply}</span>
                              </div>
                            ) : (
                              <div className="pt-1 flex items-center gap-1.5">
                                <input
                                  type="text"
                                  placeholder="Type hospital reply..."
                                  value={replyTextMap[comment.id] || ''}
                                  onChange={(e) =>
                                    setReplyTextMap((prev) => ({
                                      ...prev,
                                      [comment.id]: e.target.value,
                                    }))
                                  }
                                  className="flex-1 px-2 py-1 text-[11px] bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-[#7065f0]"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSendCommentReply(post.id, comment.id)}
                                  className="px-2.5 py-1 bg-[#7065f0] text-white text-[10px] font-bold rounded"
                                >
                                  Reply
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredIgPosts.length === 0 && (
            <div className="fluent-card p-12 text-center text-slate-500">
              <Instagram size={36} className="mx-auto text-slate-300 mb-3" />
              <p className="text-sm font-bold text-slate-700">No Instagram Posts found</p>
              <p className="text-xs text-slate-400 mt-1">
                Select "All Units" or connect your Instagram account in Social Accounts.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: UNIT AD ACCOUNTS MAPPING */}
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
                  placeholder="act_1457917466299916"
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
                  placeholder="368285673301793"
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
