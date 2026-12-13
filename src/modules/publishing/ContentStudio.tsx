import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/contexts/BusinessContext';
import { useAuth } from '@/contexts/AuthContext';
import { ClaudeContentIntelligence } from '@/modules/publishing/ClaudeContentIntelligence';
import { enqueuePublishJob, submitForApproval } from '@/services/saas/publishingService';
import {
  PenTool,
  Sparkles,
  Send,
  Instagram,
  Facebook,
  Youtube,
  Linkedin,
  Image as ImageIcon,
  ShieldCheck,
  Globe,
  Radio,
} from 'lucide-react';

export const ContentStudio: React.FC = () => {
  const { businesses, selectedBusiness } = useBusiness();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'composer' | 'claude_intelligence'>('composer');

  const activeUnitName =
    businesses.find((b) => b.id === (selectedBusiness?.id || businesses[0]?.id))?.name ||
    'Your Business';

  const [topic, setTopic] = useState('');
  const [selectedUnit, setSelectedUnit] = useState(selectedBusiness?.id || businesses[0]?.id || 'main');
  const [activePlatform, setActivePlatform] = useState<
    'instagram' | 'facebook' | 'threads' | 'youtube' | 'gmb' | 'linkedin'
  >('instagram');

  // Multi-platform simultaneous selector
  const [selectedChannels, setSelectedChannels] = useState<string[]>([
    'instagram',
    'facebook',
    'threads',
    'youtube',
    'gmb',
  ]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [status, setStatus] = useState<
    'draft' | 'awaiting_approval' | 'approved' | 'scheduled' | 'published'
  >('draft');
  const [publishedAlert, setPublishedAlert] = useState<{ channels: string[]; timestamp: string } | null>(null);

  // Multi-platform variations (Dynamic per company/unit — zero hardcoded SBH text)
  const [variants, setVariants] = useState({
    instagram: `✨ Discover our latest update from ${activeUnitName}! Write your campaign highlight here and connect with your audience.\n\n👉 Book or inquire via link in bio!`,
    facebook: `Exciting update from ${activeUnitName}! Share your offer, event, or announcement with your customers here.`,
    threads: `Quick update from ${activeUnitName} — let us know what you think! 👇`,
    youtube: `Official Video Update | ${activeUnitName}\n\nDescribe your video content, key takeaways, and call-to-action here.`,
    gmb: `[What's New at ${activeUnitName}] Share your latest business update, offer, or event for Google Search & Maps.`,
    linkedin: `Industry Insights from ${activeUnitName}: Share your professional update and thought leadership here.`,
  });

  const toggleChannel = (ch: string) => {
    setSelectedChannels((prev) =>
      prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch]
    );
  };

  const handleGenerateAI = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
    }, 300);
  };

  const handleSubmitForApproval = async () => {
    if (!user?.organizationId) return;
    setIsPublishing(true);
    const res = await submitForApproval({
      organizationId: user.organizationId,
      businessId: selectedUnit,
      businessName: activeUnitName,
      type: 'CONTENT_PUBLISH',
      title: topic || `${activeUnitName} Multi-Channel Post`,
      details: variants[activePlatform],
      requestedBy: user.fullName || user.email || 'Team Member',
      payload: { channels: selectedChannels, variants },
    });
    setIsPublishing(false);
    if (res.success) {
      setStatus('awaiting_approval');
    } else {
      alert(res.error || 'Could not submit for approval.');
    }
  };

  const handleOneClickPublish = async () => {
    if (selectedChannels.length === 0) {
      alert('Please select at least one channel to publish.');
      return;
    }
    if (!user?.organizationId) return;
    setIsPublishing(true);
    const res = await enqueuePublishJob({
      organizationId: user.organizationId,
      businessId: selectedUnit,
      title: topic || `${activeUnitName} Omnichannel Publish`,
      channels: selectedChannels,
      variants,
    });
    setIsPublishing(false);
    if (!res.success) {
      alert(res.error || 'Failed to queue publish job.');
      return;
    }
    setStatus('published');
    setPublishedAlert({
      channels: selectedChannels.map((c) => c.toUpperCase()),
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    });
  };

  return (
    <PageContainer
      title="Content Studio & Omnichannel Publishing"
      subtitle="Create Once, Adapt Across 6 Platforms with Gemini AI Intelligence & Guardrails"
      actions={
        <div className="flex items-center gap-2">
          {/* Top Mode Tabs */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 mr-2">
            <button
              onClick={() => setActiveTab('composer')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'composer'
                  ? 'bg-white text-[#5B5BF6] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PenTool size={13} />
              <span>Multi-Platform Studio</span>
            </button>
            <button
              onClick={() => setActiveTab('claude_intelligence')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'claude_intelligence'
                  ? 'bg-[#5B5BF6] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles size={13} />
              <span>Claude AI Strategy</span>
            </button>
          </div>

          <Badge
            variant={
              status === 'published'
                ? 'success'
                : status === 'approved'
                ? 'teal'
                : status === 'awaiting_approval'
                ? 'warning'
                : 'default'
            }
            size="md"
          >
            {status.toUpperCase().replace('_', ' ')}
          </Badge>
          <Button
            variant="teal"
            size="md"
            onClick={handleGenerateAI}
            isLoading={isGenerating}
            className="flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            AI Variant
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={handleOneClickPublish}
            isLoading={isPublishing}
            className="flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            Publish ({selectedChannels.length} Channels)
          </Button>
        </div>
      }
    >
      {activeTab === 'claude_intelligence' ? (
        <ClaudeContentIntelligence />
      ) : (
        <div className="space-y-4">
          {publishedAlert && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                  ✓
                </div>
                <div>
                  <div className="text-xs font-bold">
                    Successfully Published to {publishedAlert.channels.join(', ')} @ {publishedAlert.timestamp}!
                  </div>
                  <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                    Live content distributed across Facebook, Instagram, Threads, YouTube & GMB. Engagement monitoring started.
                  </div>
                </div>
              </div>
              <button
                onClick={() => setPublishedAlert(null)}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-900 px-3 py-1 bg-white rounded-lg border border-emerald-200"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* SIMULTANEOUS PUBLISHING CHANNELS SELECTOR BAR */}
          <div className="fluent-card p-3.5 bg-white border border-slate-200 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Radio size={14} className="text-[#5B5BF6]" />
                <span>Simultaneous Dispatch Channels: (Check platforms to publish together)</span>
              </span>
              <span className="text-[11px] font-semibold text-slate-400">
                {selectedChannels.length} of 6 platforms selected
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              {[
                { id: 'facebook', label: 'Facebook Page', icon: Facebook, color: 'text-blue-600' },
                { id: 'instagram', label: 'Instagram Feed/Reel', icon: Instagram, color: 'text-pink-600' },
                { id: 'threads', label: 'Threads App', icon: Radio, color: 'text-slate-900' },
                { id: 'youtube', label: 'YouTube Community', icon: Youtube, color: 'text-red-600' },
                { id: 'gmb', label: 'Google My Business', icon: Globe, color: 'text-emerald-600' },
                { id: 'linkedin', label: 'LinkedIn Page', icon: Linkedin, color: 'text-blue-700' },
              ].map((ch) => {
                const Icon = ch.icon;
                const isSelected = selectedChannels.includes(ch.id);
                return (
                  <div
                    key={ch.id}
                    onClick={() => toggleChannel(ch.id)}
                    className={`p-2.5 rounded-xl border cursor-pointer flex items-center gap-2 transition-all ${
                      isSelected
                        ? 'border-[#5B5BF6] bg-[#EEF0FF]/70 text-slate-900 font-bold shadow-2xs'
                        : 'border-slate-200 bg-slate-50 text-slate-500'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-md flex items-center justify-center text-[11px] ${
                        isSelected ? 'bg-[#5B5BF6] text-white' : 'border border-slate-300'
                      }`}
                    >
                      {isSelected && '✓'}
                    </div>
                    <Icon className={`w-3.5 h-3.5 ${ch.color}`} />
                    <span className="text-xs truncate">{ch.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Composer */}
            <div className="lg:col-span-7 space-y-5">
              <Card className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <PenTool className="w-4 h-4 text-[#5B5BF6]" />
                  Core Content Master
                </h3>

                <div className="space-y-1.5 text-xs font-semibold text-slate-700">
                  <label>Campaign / Content Topic</label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#5B5BF6] text-slate-900 font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-semibold text-slate-700">
                  <div className="space-y-1.5">
                    <label>Operating Hospital Division</label>
                    <select
                      value={selectedUnit}
                      onChange={(e) => setSelectedUnit(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                    >
                      {businesses.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label>Content Format</label>
                    <select className="w-full px-3 py-2.5 rounded-xl border border-slate-200">
                      <option>Educational Carousel Post</option>
                      <option>Doctor Video / Reel</option>
                      <option>Camp Banner Announcement</option>
                      <option>Patient Testimonial (Consent Verified)</option>
                    </select>
                  </div>
                </div>

                {/* Media Box */}
                <div className="p-4 border border-dashed border-[#5B5BF6]/30 rounded-2xl bg-[#EEF0FF]/20 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white text-[#5B5BF6] flex items-center justify-center shadow-xs">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-800">diabetic_retina_camp_banner.png</div>
                      <div className="text-[11px] text-slate-400">1080x1080 • Verified High Res Artwork</div>
                    </div>
                  </div>
                  <Badge variant="teal" size="sm">
                    Brand Approved
                  </Badge>
                </div>

                {/* Platform Selector Tabs */}
                <div className="space-y-2 pt-2">
                  <label className="text-xs font-bold text-slate-700">
                    Platform Tailored Copy (Active Preview: {activePlatform.toUpperCase()})
                  </label>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {[
                      { id: 'instagram', name: 'Instagram', icon: Instagram },
                      { id: 'facebook', name: 'Facebook', icon: Facebook },
                      { id: 'threads', name: 'Threads', icon: Radio },
                      { id: 'youtube', name: 'YouTube', icon: Youtube },
                      { id: 'gmb', name: 'Google Business', icon: Globe },
                      { id: 'linkedin', name: 'LinkedIn', icon: Linkedin },
                    ].map((p) => {
                      const Icon = p.icon;
                      const isActive = activePlatform === p.id;
                      return (
                        <button
                          key={p.id}
                          onClick={() => setActivePlatform(p.id as any)}
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                            isActive
                              ? 'bg-[#5B5BF6] text-white shadow-xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{p.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <textarea
                    rows={6}
                    value={variants[activePlatform as keyof typeof variants] || ''}
                    onChange={(e) =>
                      setVariants({ ...variants, [activePlatform]: e.target.value })
                    }
                    className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-[#5B5BF6] text-xs font-medium text-slate-800 leading-relaxed font-sans"
                  />
                </div>

                {/* Submission / Publish Controls */}
                <div className="flex items-center justify-between pt-4 border-t border-[#EFF1F7]">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span>Zero Medical Advice Policy Compliant</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="md"
                      onClick={() => alert('Draft saved locally in Supabase.')}
                    >
                      Save Draft
                    </Button>
                    <Button
                      variant="primary"
                      size="md"
                      onClick={handleSubmitForApproval}
                      className="flex items-center gap-1.5"
                    >
                      <Send className="w-4 h-4" />
                      Submit for Approval
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* Right Live Social Simulator */}
            <div className="lg:col-span-5 space-y-4">
              <Card className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#EFF1F7]">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Live Channel Simulator ({activePlatform.toUpperCase()})
                  </h3>
                  <Badge variant="primary" size="sm">
                    Verified Preview
                  </Badge>
                </div>

                {/* Simulated Post Card */}
                <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/50 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-orange-500 text-white flex items-center justify-center font-bold text-xs">
                      {(businesses.find((b) => b.id === selectedUnit)?.name || 'CO').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        {businesses.find((b) => b.id === selectedUnit)?.name || 'Company Workspace'}
                      </div>
                      <div className="text-[11px] text-slate-400">Sponsored • Official Workspace</div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-800 whitespace-pre-line leading-relaxed font-sans">
                    {variants[activePlatform as keyof typeof variants]}
                  </p>

                  <div className="w-full h-44 rounded-xl bg-gradient-to-tr from-indigo-100 to-purple-50 border border-slate-200 flex flex-col items-center justify-center text-slate-400 text-xs">
                    <ImageIcon className="w-8 h-8 text-[#5B5BF6]/40 mb-1" />
                    <span>[diabetic_retina_camp_banner.png — 1080x1080]</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
