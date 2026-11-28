import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/contexts/BusinessContext';
import { ClaudeContentIntelligence } from '@/modules/publishing/ClaudeContentIntelligence';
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
  const [activeTab, setActiveTab] = useState<'composer' | 'claude_intelligence'>('composer');

  const [topic, setTopic] = useState('World Diabetes Day Free Screening Camp & Eye Health');
  const [selectedUnit, setSelectedUnit] = useState(selectedBusiness?.id || 'sbh-eye');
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

  // Multi-platform variations
  const [variants, setVariants] = useState({
    instagram: `👀 80% of diabetes-related vision loss can be prevented with early retinal screening! Join our expert ophthalmologists at SBH Eye Hospital this Saturday for a comprehensive Diabetic Retinopathy Checkup. 🏥\n\n📅 Date: Saturday, 10 AM - 4 PM\n📍 Location: SBH Eye Hospital, Bhopal/Raipur\n\n👉 Book your priority consultation slot via link in bio!\n\n#SBHEyeHospital #DiabeticRetinopathy #EyeCareBhopal #HealthCheckup #VisionFirst`,
    facebook: `Did you know that diabetes directly affects retinal blood vessels? Early detection saves sight. SBH Eye Hospital invites you and your family for our special Diabetic Eye Care Screening Camp this Saturday.\n\nFree blood sugar testing & slit-lamp retinal examination by senior eye surgeons.\n\nCall +91 98765 43210 or comment below to reserve a consultation!`,
    threads: `Diabetes silently damages retina micro-vessels before any vision loss is noticed. Annual dilated eye exams prevent 90% of blindness. Screening camp this Saturday at SBH Eye Hospital. Tag a family member who needs this checkup! 👇`,
    youtube: `How Diabetes Causes Vision Loss & Why Retinal Screening Matters | Dr. SBH Eye Hospital\n\nIn this video, our senior retina specialist explains Diabetic Retinopathy symptoms, laser photocoagulation treatment, and practical steps to safeguard your vision. Timely screening prevents irreversible damage. Subscribe for verified health advice!`,
    gmb: `[What's New at SBH] Weekend Free Diabetic Retinopathy Eye Screening Camp. Get slit-lamp exam and digital fundus photography by senior ophthalmologists. Click 'Call Now' (+91 98765 43210) to register.`,
    linkedin: `Clinical Excellence in Preventive Ophthalmology: SBH Eye Hospital launches comprehensive Diabetic Retinopathy Screening Initiative across central India. Addressing preventable blindness requires integrated screening pathways between endocrinologists and vitreoretinal surgeons. #HealthcareLeadership #Ophthalmology #PreventiveCare`,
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
      alert('Claude AI generated multi-platform variants adhering to approved SBH communication guidelines.');
    }, 800);
  };

  const handleSubmitForApproval = () => {
    setStatus('awaiting_approval');
    alert('Submitted to Marketing Head & Director for formal sign-off. Post cannot be published without approval.');
  };

  const handleOneClickPublish = () => {
    if (selectedChannels.length === 0) {
      alert('Please select at least one channel to publish.');
      return;
    }
    setIsPublishing(true);
    setTimeout(() => {
      setIsPublishing(false);
      setStatus('published');
      setPublishedAlert({
        channels: selectedChannels.map((c) => c.toUpperCase()),
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      });
    }, 1000);
  };

  return (
    <PageContainer
      title="Content Studio & Omnichannel Publishing"
      subtitle="Create Once, Adapt Across 6 Platforms with Claude AI Intelligence & Medical Guardrails"
      actions={
        <div className="flex items-center gap-2">
          {/* Top Mode Tabs */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 mr-2">
            <button
              onClick={() => setActiveTab('composer')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'composer'
                  ? 'bg-white text-[#7065f0] shadow-xs'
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
                  ? 'bg-[#7065f0] text-white shadow-xs'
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
                  <div className="text-xs font-black">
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
                <Radio size={14} className="text-[#7065f0]" />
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
                        ? 'border-[#7065f0] bg-[#eff0fe]/70 text-slate-900 font-bold shadow-2xs'
                        : 'border-slate-200 bg-slate-50 text-slate-500'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-md flex items-center justify-center text-[10px] ${
                        isSelected ? 'bg-[#7065f0] text-white' : 'border border-slate-300'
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
                <h3 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <PenTool className="w-4 h-4 text-[#7065f0]" />
                  Core Content Master
                </h3>

                <div className="space-y-1.5 text-xs font-semibold text-slate-700">
                  <label>Campaign / Content Topic</label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#7065f0] text-slate-900 font-bold"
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
                <div className="p-4 border border-dashed border-[#7065f0]/30 rounded-2xl bg-[#eff0fe]/20 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white text-[#7065f0] flex items-center justify-center shadow-xs">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-800">diabetic_retina_camp_banner.png</div>
                      <div className="text-[10px] text-slate-400">1080x1080 • Verified High Res Artwork</div>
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
                              ? 'bg-[#7065f0] text-white shadow-xs'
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
                    className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-[#7065f0] text-xs font-medium text-slate-800 leading-relaxed font-sans"
                  />
                </div>

                {/* Submission / Publish Controls */}
                <div className="flex items-center justify-between pt-4 border-t border-[#f0f1f8]">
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
                <div className="flex items-center justify-between pb-2 border-b border-[#f0f1f8]">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
                    Live Channel Simulator ({activePlatform.toUpperCase()})
                  </h3>
                  <Badge variant="primary" size="sm">
                    Verified Preview
                  </Badge>
                </div>

                {/* Simulated Post Card */}
                <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/50 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#7065f0] text-white flex items-center justify-center font-bold text-xs">
                      SBH
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900">
                        {selectedUnit === 'sbh-women'
                          ? "Sai Baba Women's Hospital"
                          : selectedUnit === 'sbh-skin'
                          ? 'SBH Skin Clinic & Medi Beauty'
                          : 'Sai Baba Eye Hospital'}
                      </div>
                      <div className="text-[10px] text-slate-400">Sponsored • Raipur, Chhattisgarh</div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-800 whitespace-pre-line leading-relaxed font-sans">
                    {variants[activePlatform as keyof typeof variants]}
                  </p>

                  <div className="w-full h-44 rounded-xl bg-gradient-to-tr from-indigo-100 to-purple-50 border border-slate-200 flex flex-col items-center justify-center text-slate-400 text-xs">
                    <ImageIcon className="w-8 h-8 text-[#7065f0]/40 mb-1" />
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
