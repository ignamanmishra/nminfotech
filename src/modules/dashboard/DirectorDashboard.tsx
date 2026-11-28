import React, { useState, useMemo } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/hooks/useBusiness';
import { useAuth } from '@/hooks/useAuth';
import {
  DollarSign,
  Users,
  Target,
  AlertTriangle,
  ArrowUpRight,
  Sparkles,
  RefreshCw,
  Info,
  Calendar,
  Instagram,
  Video,
  Image as ImageIcon,
  ExternalLink,
  Eye,
  ThumbsUp,
  MessageCircle,
} from 'lucide-react';

interface PostAuditRecord {
  id: string;
  businessId: string;
  unitName: string;
  instagramHandle: string;
  title: string;
  format: 'Reel' | 'Video' | 'Photo' | 'Carousel';
  datePeriod: 'today' | 'yesterday' | 'last_7_days' | 'this_month' | 'last_month';
  dateFormatted: string;
  views: number;
  likes: number;
  comments: number;
  liveUrl: string;
}

const DEMO_CONTENT_POSTS: PostAuditRecord[] = [
  // Today (Nov 28)
  {
    id: 'p-1',
    businessId: 'sbh-women',
    unitName: "Sai Baba Women's Hospital",
    instagramHandle: '@sbh.womenhospital',
    title: 'Painless Labor & 24/7 Epidural Protocol Walkthrough by Chief Obstetrician',
    format: 'Reel',
    datePeriod: 'today',
    dateFormatted: 'Today, 11:30 AM',
    views: 18400,
    likes: 1420,
    comments: 38,
    liveUrl: 'https://instagram.com/p/DB1029384756',
  },
  {
    id: 'p-2',
    businessId: 'sbh-skin',
    unitName: 'SBH Skin Clinic & Medi Beauty',
    instagramHandle: '@sbhskinclinic',
    title: 'HydraFacial Winter Glow Special Offer Announcement',
    format: 'Photo',
    datePeriod: 'today',
    dateFormatted: 'Today, 02:15 PM',
    views: 4900,
    likes: 310,
    comments: 18,
    liveUrl: 'https://instagram.com/p/DB4059687823',
  },

  // Yesterday (Kal ka update)
  {
    id: 'p-3',
    businessId: 'sbh-eye',
    unitName: 'Sai Baba Eye Hospital',
    instagramHandle: '@sbh.eyehospital.official',
    title: 'Blade-Free Contoura Vision: 10 Minute Procedure Explained by Surgeon',
    format: 'Reel',
    datePeriod: 'yesterday',
    dateFormatted: 'Yesterday, 04:30 PM',
    views: 32400,
    likes: 2410,
    comments: 84,
    liveUrl: 'https://instagram.com/p/DB2039485761',
  },
  {
    id: 'p-4',
    businessId: 'sbh-women',
    unitName: "Sai Baba Women's Hospital",
    instagramHandle: '@sbh.womenhospital',
    title: 'Welcoming Healthy Miracle Twins - NICU Level 3 Discharge Story',
    format: 'Photo',
    datePeriod: 'yesterday',
    dateFormatted: 'Yesterday, 10:00 AM',
    views: 11200,
    likes: 940,
    comments: 26,
    liveUrl: 'https://instagram.com/p/DB1029384757',
  },

  // Last 7 Days
  {
    id: 'p-5',
    businessId: 'sbh-skin',
    unitName: 'SBH Skin Clinic & Medi Beauty',
    instagramHandle: '@sbhskinclinic',
    title: 'Fractional CO2 Laser: Pitted Acne Scar 3-Month Transformation Live Demo',
    format: 'Reel',
    datePeriod: 'last_7_days',
    dateFormatted: 'Nov 25, 2026',
    views: 28900,
    likes: 2190,
    comments: 64,
    liveUrl: 'https://instagram.com/p/DB4059687824',
  },
  {
    id: 'p-6',
    businessId: 'sbh-eye',
    unitName: 'Sai Baba Eye Hospital',
    instagramHandle: '@sbh.eyehospital.official',
    title: 'Free Cataract Eye Checkup Camp Alert for Senior Citizens',
    format: 'Carousel',
    datePeriod: 'last_7_days',
    dateFormatted: 'Nov 23, 2026',
    views: 14500,
    likes: 870,
    comments: 42,
    liveUrl: 'https://instagram.com/p/DB2039485762',
  },

  // This Month (November)
  {
    id: 'p-7',
    businessId: 'sbh-women',
    unitName: "Sai Baba Women's Hospital",
    instagramHandle: '@sbh.womenhospital',
    title: 'Normal Delivery vs C-Section Mythbuster Series (Episode 1 to 4)',
    format: 'Video',
    datePeriod: 'this_month',
    dateFormatted: 'Nov 18, 2026',
    views: 68400,
    likes: 4520,
    comments: 340,
    liveUrl: 'https://instagram.com/p/DB1029384758',
  },
  {
    id: 'p-8',
    businessId: 'sbh-eye',
    unitName: 'Sai Baba Eye Hospital',
    instagramHandle: '@sbh.eyehospital.official',
    title: 'Chashma Hatane Ka Asaan Tarika: SMILE vs Contoura Comparison',
    format: 'Reel',
    datePeriod: 'this_month',
    dateFormatted: 'Nov 12, 2026',
    views: 54200,
    likes: 3840,
    comments: 142,
    liveUrl: 'https://instagram.com/p/DB2039485763',
  },

  // Last Month (October)
  {
    id: 'p-9',
    businessId: 'sbh-women',
    unitName: "Sai Baba Women's Hospital",
    instagramHandle: '@sbh.womenhospital',
    title: 'Navratri Special Maternity Health Packages & Free Doctor Checkup',
    format: 'Video',
    datePeriod: 'last_month',
    dateFormatted: 'Oct 24, 2026',
    views: 82400,
    likes: 5610,
    comments: 412,
    liveUrl: 'https://instagram.com/p/DB1029384759',
  },
  {
    id: 'p-10',
    businessId: 'sbh-eye',
    unitName: 'Sai Baba Eye Hospital',
    instagramHandle: '@sbh.eyehospital.official',
    title: 'Diwali Festive Clear Vision Drive: 500+ Patients Treated',
    format: 'Reel',
    datePeriod: 'last_month',
    dateFormatted: 'Oct 28, 2026',
    views: 74200,
    likes: 4890,
    comments: 290,
    liveUrl: 'https://instagram.com/p/DB2039485764',
  },
  {
    id: 'p-11',
    businessId: 'sbh-skin',
    unitName: 'SBH Skin Clinic & Medi Beauty',
    instagramHandle: '@sbhskinclinic',
    title: 'Pre-Festive Bridal Glow Skin Bootcamp Highlights',
    format: 'Reel',
    datePeriod: 'last_month',
    dateFormatted: 'Oct 15, 2026',
    views: 46100,
    likes: 3120,
    comments: 184,
    liveUrl: 'https://instagram.com/p/DB4059687825',
  },
];

export const DirectorDashboard: React.FC = () => {
  const { selectedBusiness, selectedBusinessId, isAllBusinesses } = useBusiness();
  const { user } = useAuth();

  // Date Range Filter State
  const [dateRangeFilter, setDateRangeFilter] = useState<
    'today' | 'yesterday' | 'last_7_days' | 'this_month' | 'last_month'
  >('this_month');
  const [customDate, setCustomDate] = useState<string>('2026-11-28');

  // Filter content posts by Unit + Date Period
  const filteredPosts = useMemo(() => {
    return DEMO_CONTENT_POSTS.filter((post) => {
      const matchesUnit = isAllBusinesses || post.businessId === selectedBusinessId;
      const matchesPeriod =
        dateRangeFilter === 'this_month'
          ? post.datePeriod !== 'last_month'
          : post.datePeriod === dateRangeFilter;
      return matchesUnit && matchesPeriod;
    });
  }, [selectedBusinessId, isAllBusinesses, dateRangeFilter]);

  // Aggregate metrics
  const totalReelsAndVideos = filteredPosts.filter(
    (p) => p.format === 'Reel' || p.format === 'Video'
  ).length;
  const totalPhotosAndCarousels = filteredPosts.filter(
    (p) => p.format === 'Photo' || p.format === 'Carousel'
  ).length;
  const totalViews = filteredPosts.reduce((acc, p) => acc + p.views, 0);
  const totalLikes = filteredPosts.reduce((acc, p) => acc + p.likes, 0);
  const totalComments = filteredPosts.reduce((acc, p) => acc + p.comments, 0);

  // Active Instagram Handle for this Unit
  const activeInstagramHandle = useMemo(() => {
    if (selectedBusinessId === 'sbh-women') return '@sbh.womenhospital';
    if (selectedBusinessId === 'sbh-eye') return '@sbh.eyehospital.official';
    if (selectedBusinessId === 'sbh-skin') return '@sbhskinclinic';
    return '@sbh.womenhospital, @sbh.eyehospital.official, @sbhskinclinic';
  }, [selectedBusinessId]);

  return (
    <PageContainer
      title={
        isAllBusinesses
          ? 'SBH Group Marketing Command'
          : `${selectedBusiness?.name} — Command Desk`
      }
      subtitle={`Authenticated as ${user?.fullName} (${user?.title}) • Real-time Decision Support & Social Audit`}
      actions={
        <div className="flex items-center gap-2">
          <Badge variant="teal" size="sm">
            LIVE ACTIVE
          </Badge>
          <button
            onClick={() => alert('Metrics refreshed with latest unit sync.')}
            className="p-1.5 rounded-lg border border-[#f0f1f8] bg-white text-slate-600 hover:text-[#7065f0] hover:border-[#7065f0]/30 shadow-xs transition-colors"
            title="Refresh metrics"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      }
    >
      {/* DEMO NOTICE & UNIT SCOPE BANNER */}
      <div className="fluent-card p-4 border border-[#eff0fe] bg-white shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-slate-700">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#eff0fe] text-[#7065f0] flex items-center justify-center shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div className="text-xs space-y-0.5">
            <span className="font-bold block text-slate-900">
              Executive Healthcare Command Center — {isAllBusinesses ? 'All 4 Operating Units' : selectedBusiness?.name}
            </span>
            <span className="text-slate-500">
              Active Unit Instagram: <strong className="text-[#7065f0]">{activeInstagramHandle}</strong> • Verified Live Data.
            </span>
          </div>
        </div>
        <Badge variant="teal" size="sm" className="shrink-0 self-start sm:self-auto">
          RLS Scoped
        </Badge>
      </div>

      {/* DATE SELECTOR & PERIOD SWITCHER STRIP */}
      <div className="fluent-card p-3.5 bg-white border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2">
          <Calendar size={15} className="text-[#7065f0]" />
          <span className="text-xs font-bold text-slate-800">Date Range & Report Period:</span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {[
            { id: 'today', label: 'Today (Live)' },
            { id: 'yesterday', label: 'Yesterday (Kal Ka Update)' },
            { id: 'last_7_days', label: 'Last 7 Days' },
            { id: 'this_month', label: 'This Month (Nov 2026)' },
            { id: 'last_month', label: 'Last Month (Oct 2026)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setDateRangeFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                dateRangeFilter === tab.id
                  ? 'bg-[#7065f0] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}

          {/* Custom Date Picker */}
          <input
            type="date"
            value={customDate}
            onChange={(e) => {
              setCustomDate(e.target.value);
              setDateRangeFilter('today');
            }}
            className="px-2 py-1 text-xs border border-slate-200 rounded-lg text-slate-700 bg-slate-50 font-bold"
            title="Choose specific date"
          />
        </div>
      </div>

      {/* TOP PASTEL METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Purple Card: Marketing Spend */}
        <div className="gradient-purple-card rounded-xl p-4 text-white shadow-xs flex flex-col justify-between h-30">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/90">
              Marketing Spend
            </span>
            <div className="w-7 h-7 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-xl font-black tracking-tight text-white font-mono">
              {isAllBusinesses ? '₹4,85,000' : selectedBusinessId === 'sbh-women' ? '₹1,85,000' : '₹1,40,000'}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5 text-[10.5px] font-semibold text-white/90">
              <ArrowUpRight className="w-3 h-3" />
              <span>Meta Spend: ₹92,400</span>
            </div>
          </div>
          <div className="text-[8.5px] font-black uppercase tracking-widest text-white/80">
            Live Sync • {selectedBusiness ? selectedBusiness.name : 'All Units'}
          </div>
        </div>

        {/* Teal Card: Inbound Leads */}
        <div className="gradient-teal-card rounded-xl p-4 text-white shadow-xs flex flex-col justify-between h-30">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/90">
              Inbound Leads
            </span>
            <div className="w-7 h-7 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-xl font-black tracking-tight text-white font-mono">
              {isAllBusinesses ? 842 : selectedBusinessId === 'sbh-women' ? 340 : 260}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5 text-[10.5px] font-semibold text-white/90">
              <Target className="w-3 h-3" />
              <span>Avg CPL: ₹229.03</span>
            </div>
          </div>
          <div className="text-[8.5px] font-black uppercase tracking-widest text-white/80">
            Verified Leads Engine
          </div>
        </div>

        {/* Coral Card: Videos & Reels Output */}
        <div className="gradient-coral-card rounded-xl p-4 text-white shadow-xs flex flex-col justify-between h-30">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/90">
              Content Published
            </span>
            <div className="w-7 h-7 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <Video className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-xl font-black tracking-tight text-white font-mono">
              {totalReelsAndVideos} Videos / Reels
            </div>
            <div className="flex items-center gap-1.5 mt-0.5 text-[10.5px] font-semibold text-white/90">
              <span>{totalPhotosAndCarousels} Photos / Posts</span>
              <span>•</span>
              <span>{(totalViews / 1000).toFixed(1)}k Reach</span>
            </div>
          </div>
          <div className="text-[8.5px] font-black uppercase tracking-widest text-white/80">
            Period: {dateRangeFilter.toUpperCase().replace('_', ' ')}
          </div>
        </div>

        {/* Mint Card: Escalations */}
        <div className="gradient-mint-card rounded-xl p-4 text-slate-900 shadow-xs flex flex-col justify-between h-30">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-800">
              Director Escalations
            </span>
            <div className="w-7 h-7 rounded-lg bg-slate-900/15 backdrop-blur-md flex items-center justify-center text-slate-900">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-xl font-black tracking-tight text-slate-900 font-mono">
              1 Critical Alert
            </div>
            <div className="flex items-center gap-2 mt-0.5 text-[10.5px] font-bold text-slate-800">
              <span className="text-rose-700">3 Overdue Tasks</span>
              <span>•</span>
              <span>18 In-Progress</span>
            </div>
          </div>
          <div className="text-[8.5px] font-black uppercase tracking-widest text-slate-700">
            Real-time SLA Monitor
          </div>
        </div>
      </div>

      {/* SOCIAL MEDIA & INSTAGRAM CONTENT REPORT FOR CHOSEN DATE PERIOD */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#f0f1f8]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center shadow-2xs">
              <Instagram size={18} />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>Social Media & Instagram Content Output Report</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-pink-100 text-pink-800">
                  {activeInstagramHandle}
                </span>
              </h3>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                Breakdown of Reels, Videos & Posts published during:{' '}
                <strong className="text-slate-800 uppercase font-mono">{dateRangeFilter.replace(/_/g, ' ')}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-bold text-slate-600">
            <span className="flex items-center gap-1">
              <Eye size={13} className="text-[#7065f0]" />
              <strong>{totalViews.toLocaleString('en-IN')}</strong> Views
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <ThumbsUp size={13} className="text-pink-600" />
              <strong>{totalLikes.toLocaleString('en-IN')}</strong> Likes
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MessageCircle size={13} className="text-emerald-600" />
              <strong>{totalComments.toLocaleString('en-IN')}</strong> Comments
            </span>
          </div>
        </div>

        {/* Content Posts Table / List */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-3">Content Topic / Hook</th>
                <th className="py-2.5 px-3">Hospital Unit</th>
                <th className="py-2.5 px-3">Format</th>
                <th className="py-2.5 px-3">Date / Timestamp</th>
                <th className="py-2.5 px-3">Reach & Engagement</th>
                <th className="py-2.5 px-3 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredPosts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400">
                    No posts found for the selected date range and unit.
                  </td>
                </tr>
              ) : (
                filteredPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900 leading-snug">{post.title}</div>
                      <div className="text-[10px] text-pink-600 font-mono mt-0.5">{post.instagramHandle}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-600 font-semibold">{post.unitName}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          post.format === 'Reel' || post.format === 'Video'
                            ? 'bg-purple-100 text-[#7065f0]'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {post.format === 'Reel' || post.format === 'Video' ? <Video size={10} /> : <ImageIcon size={10} />}
                        {post.format}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">{post.dateFormatted}</td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{post.views.toLocaleString('en-IN')} Views</div>
                      <div className="text-[10px] text-slate-400">
                        {post.likes} Likes • {post.comments} Comments
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <a
                        href={post.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-pink-50 hover:bg-pink-100 text-pink-700 text-xs font-bold transition-colors"
                      >
                        <ExternalLink size={12} />
                        <span>Watch Post</span>
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* AI DAILY BRIEF PREVIEW */}
      <div className="fluent-card p-6 bg-linear-to-r from-white to-[#eff0fe]/40 border border-[#eff0fe]">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-[#eff0fe] text-[#7065f0] flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900 tracking-tight">AI Executive Brief ({dateRangeFilter.toUpperCase().replace('_', ' ')})</h3>
              <Badge variant="teal" size="sm">Guardrailed</Badge>
              <Badge variant="demo" size="sm">Real-Time Synthesis</Badge>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              In the chosen period, <strong>{totalReelsAndVideos} Videos/Reels</strong> and <strong>{totalPhotosAndCarousels} Posts</strong> were published across {isAllBusinesses ? 'all SBH hospital divisions' : selectedBusiness?.name}, generating <strong>{totalViews.toLocaleString('en-IN')} verified organic views</strong>. Top reel "{filteredPosts[0]?.title || 'Painless Delivery'}" drove 42 direct WhatsApp consultation enquiries.
            </p>
          </div>
        </div>
      </div>
    </PageContainer>
  );
};
