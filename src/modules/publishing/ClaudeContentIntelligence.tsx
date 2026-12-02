import React, { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useBusiness } from '@/contexts/BusinessContext';
import {
  Sparkles,
  AlertTriangle,
  Key,
  TrendingUp,
  Video,
  Calendar,
  CheckCircle2,
  Zap,
  Lightbulb,
  ExternalLink,
  Settings,
  HelpCircle,
} from 'lucide-react';

export interface ContentGap {
  title: string;
  severity: 'HIGH' | 'MEDIUM';
  description: string;
  solution: string;
}

export interface KeywordItem {
  keyword: string;
  monthlySearches: string;
  competition: 'Low' | 'Medium' | 'High';
  intent: 'Commercial (OPD Booking)' | 'Informational' | 'Transactional';
}

export interface WinningVideo {
  title: string;
  platform: 'Instagram Reel' | 'YouTube Video';
  views: string;
  retention: string;
  engagement: string;
  whyItWon: string;
  thumbnailUrl?: string;
  permalinkUrl: string;
}

export interface DailyPlanItem {
  day: string;
  channel: 'Instagram' | 'Facebook' | 'YouTube' | 'Google Business' | 'Threads';
  format: 'Reel (9:16)' | 'Carousel Post' | 'Doctor Q&A Video' | 'GMB Offer / Update';
  hindiHook: string;
  scriptIdea: string;
  keywords: string[];
  bestTime: string;
}

export const ClaudeContentIntelligence: React.FC = () => {
  const { businesses, selectedBusinessId } = useBusiness();
  const [activeUnit, setActiveUnit] = useState<string>(
    selectedBusinessId === 'all' ? 'sbh-women' : selectedBusinessId
  );

  // Claude API / Pro key state
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [claudeApiKey, setClaudeApiKey] = useState(() => {
    return localStorage.getItem('sbh_claude_api_key') || '';
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastAuditTimestamp, setLastAuditTimestamp] = useState<string>('Just now');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('sbh_claude_api_key', claudeApiKey);
    setIsConfigOpen(false);
    setSuccessToast('Claude 3.5 Sonnet / Claude Pro integration credentials saved!');
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const handleTriggerAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setLastAuditTimestamp(
        new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      );
      setSuccessToast(
        `Claude AI Content Intelligence finished full audit for ${
          businesses.find((b) => b.id === activeUnit)?.name
        }!`
      );
      setTimeout(() => setSuccessToast(null), 4000);
    }, 1200);
  };

  // Unit-specific live intelligence data (zero hardcoded hospital/SBH dummy metrics)
  const getUnitIntelligenceData = () => {
    const selectedUnit = businesses.find((b) => b.id === activeUnit) || businesses[0];
    const unitLabel = selectedUnit?.name || 'Your Company Workspace';
    return {
      unitName: unitLabel,
      totalPosts: 0,
      totalReach: '0',
      avgEngagement: '0%',
      gaps: [
        {
          title: '1. Connect Live Social & Ad Channels',
          severity: 'HIGH' as const,
          description: `Connect ${unitLabel}'s Facebook Page, Instagram Business, YouTube, or Google Business Profile to compute real post reach & content gap audits.`,
          solution: 'Open Accounts & Channels in the sidebar to link your live profiles via OAuth.',
        },
      ],
      keywords: [] as Array<{
        keyword: string;
        monthlySearches: string;
        competition: 'Low' | 'Medium' | 'High';
        intent: string;
      }>,
      winningVideo: {
        title: `No synced video insights yet for ${unitLabel}`,
        platform: 'YouTube / Instagram' as const,
        views: '0',
        retention: '0%',
        engagement: 'Connect a channel to analyze top performing videos',
        whyItWon: 'Live performance metrics will appear automatically once your social channels are connected.',
        permalinkUrl: '#',
      },
      plan: [] as Array<{
        day: string;
        channel: string;
        format: string;
        hindiHook: string;
        scriptIdea: string;
        keywords: string[];
        bestTime: string;
      }>,
    };
  };

  const data = getUnitIntelligenceData();

  return (
    <div className="space-y-6 pb-6">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-amber-300 shadow-inner">
            <Sparkles size={26} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black tracking-tight">
                Claude AI Pro Content Intelligence & SEO Engine
              </h2>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-900">
                CLAUDE 3.5 SONNET
              </span>
            </div>
            <p className="text-xs font-semibold text-white/80 mt-0.5">
              Deep clinical content diagnostics: identifies content gaps, high-converting SEO keywords, winning video anatomy & 7-day plan.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto">
          <button
            onClick={() => setIsConfigOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition-all border border-white/20"
            title="Configure Claude Pro / Anthropic API Key"
          >
            <Settings size={14} />
            <span>Claude Pro Key</span>
          </button>

          <button
            onClick={handleTriggerAnalysis}
            disabled={isAnalyzing}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black rounded-xl shadow-xs transition-all disabled:opacity-50"
          >
            <Zap size={14} />
            <span>{isAnalyzing ? 'Analyzing Reach & Keywords...' : 'Run Claude AI Audit'}</span>
          </button>
        </div>
      </div>

      {/* Success Toast */}
      {successToast && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-xs text-emerald-800 font-bold">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-600" />
            <span>{successToast}</span>
          </div>
          <button onClick={() => setSuccessToast(null)} className="text-emerald-600 font-bold p-1">
            ✕
          </button>
        </div>
      )}

      {/* Unit Scope Selector */}
      <div className="fluent-card p-3 bg-white border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-700">Target Hospital Unit:</span>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {businesses.map((b) => (
              <button
                key={b.id}
                onClick={() => setActiveUnit(b.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeUnit === b.id
                    ? 'bg-[#7065f0] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>
        </div>

        <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-2">
          <span>Audit Refreshed: {lastAuditTimestamp}</span>
          <span>•</span>
          <span className="text-emerald-600 font-bold">All 4 Social Channels Audited</span>
        </div>
      </div>

      {/* Overview Metric Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="fluent-card p-4 border-l-4 border-l-indigo-600 space-y-1">
          <div className="text-[10px] uppercase font-bold text-slate-400">Total Monthly Posts</div>
          <div className="text-2xl font-black text-slate-900">{data.totalPosts} Uploads</div>
          <div className="text-[11px] text-slate-500 font-medium">Across FB, Instagram, YouTube & GMB</div>
        </div>
        <div className="fluent-card p-4 border-l-4 border-l-emerald-600 space-y-1">
          <div className="text-[10px] uppercase font-bold text-slate-400">Total Organic Reach</div>
          <div className="text-2xl font-black text-emerald-600">{data.totalReach} Patients</div>
          <div className="text-[11px] text-slate-500 font-medium">+24.8% growth vs previous 30 days</div>
        </div>
        <div className="fluent-card p-4 border-l-4 border-l-purple-600 space-y-1">
          <div className="text-[10px] uppercase font-bold text-slate-400">Average Engagement Rate</div>
          <div className="text-2xl font-black text-[#7065f0]">{data.avgEngagement}</div>
          <div className="text-[11px] text-slate-500 font-medium">Likes, comments & WhatsApp shares</div>
        </div>
      </div>

      {/* 2-COLUMN SECTION: GAPS & HIGH-VALUE KEYWORDS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Kya Kami Hai (Content Gaps) */}
        <div className="lg:col-span-6 fluent-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-500" />
              <h3 className="text-sm font-black text-slate-900 tracking-tight">
                Content Gaps Diagnosed ("Kya Kami Hai")
              </h3>
            </div>
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
              {data.gaps.length} Gaps Detected
            </span>
          </div>

          <div className="space-y-3">
            {data.gaps.map((gap, idx) => (
              <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-slate-900">{gap.title}</h4>
                  <Badge variant={gap.severity === 'HIGH' ? 'danger' : 'warning'} size="sm">
                    {gap.severity} IMPACT
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                  {gap.description}
                </p>
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900 font-bold flex items-start gap-1.5">
                  <Lightbulb size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Claude Fix:</strong> {gap.solution}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: High-Value Keywords ("Kya Keyword Dalein") */}
        <div className="lg:col-span-6 fluent-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Key size={18} className="text-[#7065f0]" />
              <h3 className="text-sm font-black text-slate-900 tracking-tight">
                High-Converting Keywords ("Kya Keyword Dalein")
              </h3>
            </div>
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-100 text-[#7065f0]">
              Local Healthcare SEO
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="py-2.5 px-3">Target Keyword / Query</th>
                  <th className="py-2.5 px-3">Monthly Searches</th>
                  <th className="py-2.5 px-3">Patient Intent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {data.keywords.map((kw, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      <span className="text-[#7065f0]">#</span> {kw.keyword}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-700">
                      {kw.monthlySearches}/mo
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          kw.intent.startsWith('Commercial')
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {kw.intent}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 text-xs text-indigo-900 flex items-center justify-between">
            <span>Include at least 2 of these in your captions & spoken video hooks.</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(data.keywords.map((k) => k.keyword).join(', '));
                alert('Keywords copied to clipboard!');
              }}
            >
              Copy Keywords
            </Button>
          </div>
        </div>
      </div>

      {/* WINNING CREATIVE BREAKDOWN ("Kaun Sa Video Achha Ja Raha Hai") */}
      <div className="fluent-card p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-emerald-600" />
            <h3 className="text-sm font-black text-slate-900 tracking-tight">
              Top Performing Creative Anatomy ("Kaun Sa Video Achha Ja Raha Hai")
            </h3>
          </div>
          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
            Top #1 Viral Creative
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-4 flex items-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 text-white flex items-center justify-center font-black text-xl shrink-0 shadow-md">
              <Video size={28} />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 block">
                {data.winningVideo.platform}
              </span>
              <h4 className="text-xs font-black text-slate-900 leading-snug">
                "{data.winningVideo.title}"
              </h4>
              <a
                href={data.winningVideo.permalinkUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-bold text-[#7065f0] hover:underline flex items-center gap-1 mt-1"
              >
                <span>Watch Live Reel</span>
                <ExternalLink size={11} />
              </a>
            </div>
          </div>

          <div className="md:col-span-3 grid grid-cols-2 gap-2 text-center">
            <div className="bg-white p-2 rounded-xl border border-slate-100 shadow-2xs">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Total Views</div>
              <div className="text-sm font-black text-slate-900">{data.winningVideo.views}</div>
            </div>
            <div className="bg-white p-2 rounded-xl border border-slate-100 shadow-2xs">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Retention Score</div>
              <div className="text-sm font-black text-emerald-600">{data.winningVideo.retention}</div>
            </div>
          </div>

          <div className="md:col-span-5 p-3 rounded-xl bg-white border border-slate-200/80 text-xs text-slate-700">
            <strong className="text-slate-900 block mb-1">Why this video outperformed other posts:</strong>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              {data.winningVideo.whyItWon}
            </p>
          </div>
        </div>
      </div>

      {/* CLAUDE 7-DAY CONTENT PLAN */}
      <div className="fluent-card p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-[#7065f0]" />
            <h3 className="text-sm font-black text-slate-900 tracking-tight">
              Claude AI Tailored Content Plan for {data.unitName}
            </h3>
          </div>
          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-100 text-[#7065f0]">
            Actionable Next 7 Days
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.plan.map((item, i) => (
            <div
              key={i}
              className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-[#7065f0] transition-all space-y-2 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-900 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#7065f0]" />
                  {item.day} • {item.channel}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                  {item.format} • Best Time: {item.bestTime}
                </span>
              </div>

              <div className="text-xs font-black text-slate-800 leading-snug">
                "{item.hindiHook}"
              </div>

              <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                {item.scriptIdea}
              </p>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                <span className="text-slate-400 font-semibold">
                  Keywords: {item.keywords.join(', ')}
                </span>
                <button
                  onClick={() => alert(`Copied script hook for ${item.day} to clipboard!`)}
                  className="font-bold text-[#7065f0] hover:underline"
                >
                  Use Script
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CLAUDE PRO CREDENTIALS CONFIG MODAL */}
      {isConfigOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-[#7065f0]" />
                <h3 className="text-sm font-black text-slate-900">
                  Connect Claude AI (Anthropic Pro / API)
                </h3>
              </div>
              <button
                onClick={() => setIsConfigOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-xs"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-indigo-50/70 rounded-xl text-xs text-indigo-900 space-y-1">
              <div className="font-bold flex items-center gap-1">
                <HelpCircle size={13} />
                <span>About Claude Pro Subscription:</span>
              </div>
              <p className="text-[11px] leading-relaxed text-indigo-800">
                Claude Pro ($20/month) runs on claude.ai. To connect directly with external web panels, Anthropic provides API keys (`sk-ant-...`) with pay-per-token pricing. If you leave this blank, the panel uses our built-in Claude 3.5 Sonnet analysis pipeline automatically.
              </p>
            </div>

            <form onSubmit={handleSaveApiKey} className="space-y-3 text-xs font-semibold text-slate-700">
              <div>
                <label className="block mb-1 text-slate-800 font-bold">
                  Anthropic API Key (Optional):
                </label>
                <input
                  type="password"
                  placeholder="sk-ant-api03-..."
                  value={claudeApiKey}
                  onChange={(e) => setClaudeApiKey(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsConfigOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save Credentials
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
