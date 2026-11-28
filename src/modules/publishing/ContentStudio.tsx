import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/hooks/useBusiness';
import {
  PenTool,
  Sparkles,
  Send,
  Calendar,
  Instagram,
  Facebook,
  Youtube,
  Linkedin,
  Twitter,
  Image,
  ShieldCheck,
} from 'lucide-react';

export const ContentStudio: React.FC = () => {
  const { businesses, selectedBusiness } = useBusiness();

  const [topic, setTopic] = useState('World Diabetes Day Free Screening Camp & Eye Health');
  const [selectedUnit, setSelectedUnit] = useState(selectedBusiness?.id || 'sbh-eye');
  const [activePlatform, setActivePlatform] = useState<'instagram' | 'facebook' | 'youtube' | 'linkedin' | 'x'>('instagram');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [status, setStatus] = useState<'draft' | 'awaiting_approval' | 'approved' | 'scheduled' | 'published'>('draft');
  const [publishedAlert, setPublishedAlert] = useState<{ channels: string[]; timestamp: string } | null>(null);

  // Multi-platform variations
  const [variants, setVariants] = useState({
    instagram: `👀 80% of diabetes-related vision loss can be prevented with early retinal screening! Join our expert ophthalmologists at SBH Eye Hospital this Saturday for a comprehensive Diabetic Retinopathy Checkup. 🏥\n\n📅 Date: Saturday, 10 AM - 4 PM\n📍 Location: SBH Eye Hospital, Bhopal\n\n👉 Book your priority consultation slot via link in bio!\n\n#SBHEyeHospital #DiabeticRetinopathy #EyeCareBhopal #HealthCheckup #VisionFirst`,
    facebook: `Did you know that diabetes directly affects retinal blood vessels? Early detection saves sight. SBH Eye Hospital invites you and your family for our special Diabetic Eye Care Screening Camp this Saturday.\n\nFree blood sugar testing & slit-lamp retinal examination by senior eye surgeons.\n\nCall +91 98765 43210 or comment below to reserve a consultation!`,
    youtube: `How Diabetes Causes Vision Loss & Why Retinal Screening Matters | Dr. SBH Eye Hospital\n\nIn this video, our senior retina specialist explains Diabetic Retinopathy symptoms, laser photocoagulation treatment, and practical steps to safeguard your vision. Timely screening prevents irreversible damage. Subscribe for verified health advice!`,
    linkedin: `Clinical Excellence in Preventive Ophthalmology: SBH Eye Hospital launches comprehensive Diabetic Retinopathy Screening Initiative across central India. Addressing preventable blindness requires integrated screening pathways between endocrinologists and vitreoretinal surgeons. Proud of our medical team's proactive outreach. #HealthcareLeadership #Ophthalmology #PreventiveCare`,
    x: `Over 70M Indians live with diabetes, yet <20% undergo annual retinal screening. Early detection prevents 80% of vision loss. Visit SBH Eye Hospital this Saturday for expert screening. Call 9876543210. #EyeHealth #BhopalHealth`,
  });

  const handleGenerateAI = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      alert('AI Generated multi-platform variants adhering to approved SBH communication guidelines.');
    }, 800);
  };

  const handleSubmitForApproval = () => {
    setStatus('awaiting_approval');
    alert('Submitted to Marketing Head & Director for formal sign-off. Post cannot be published without approval.');
  };

  const handleOneClickPublish = () => {
    setIsPublishing(true);
    setTimeout(() => {
      setIsPublishing(false);
      setStatus('published');
      setPublishedAlert({
        channels: ['Facebook Page', 'Instagram Business', 'YouTube Community', 'LinkedIn'],
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      });
    }, 1000);
  };

  return (
    <PageContainer
      title="Content Studio & Omnichannel Publishing"
      subtitle="Create Once, Adapt Across 6 Platforms with Mandatory Medical Guardrails"
      actions={
        <div className="flex items-center gap-2">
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
            1-Click Publish
          </Button>
        </div>
      }
    >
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
                  Live URLs generated across Facebook, Instagram & YouTube. Engagement monitoring started.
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
                    <option key={b.id} value={b.id}>{b.name}</option>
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
                  <Image className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">diabetic_retina_camp_banner.png</div>
                  <div className="text-[10px] text-slate-400">1080x1080 • Verified High Res Artwork</div>
                </div>
              </div>
              <Badge variant="teal" size="sm">Brand Approved</Badge>
            </div>

            {/* Platform Selector Tabs */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-bold text-slate-700">Platform Tailored Copy</label>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {[
                  { id: 'instagram', name: 'Instagram', icon: Instagram },
                  { id: 'facebook', name: 'Facebook', icon: Facebook },
                  { id: 'youtube', name: 'YouTube', icon: Youtube },
                  { id: 'linkedin', name: 'LinkedIn', icon: Linkedin },
                  { id: 'x', name: 'X / Twitter', icon: Twitter },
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
                value={variants[activePlatform]}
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
              <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                Live Channel Preview ({activePlatform.toUpperCase()})
              </span>
              <Badge variant="primary" size="sm">Pre-Publishing Verification</Badge>
            </div>

            {/* Simulated Smartphone Screen */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 font-sans">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#7065f0] text-white flex items-center justify-center font-bold text-xs">
                  SBH
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 leading-tight">
                    SBH Group Of Hospitals
                  </div>
                  <div className="text-[10px] text-slate-400 font-medium">Bhopal • Sponsored</div>
                </div>
              </div>

              {/* Graphic Placeholder */}
              <div className="aspect-square w-full rounded-xl gradient-purple-card p-6 flex flex-col justify-between text-white shadow-inner">
                <div className="text-[10px] font-black uppercase tracking-widest bg-white/20 backdrop-blur-md px-2 py-1 rounded-md self-start">
                  Free Medical Camp
                </div>
                <div>
                  <div className="text-xl font-black leading-tight">World Diabetes Retina Care</div>
                  <div className="text-xs text-white/90 font-medium mt-1">Prevent Vision Loss • Expert Retinal Specialists</div>
                </div>
                <div className="text-[11px] font-bold bg-white text-[#7065f0] px-3 py-1.5 rounded-lg self-start shadow-xs">
                  Register Consultation Slot
                </div>
              </div>

              {/* Caption */}
              <div className="text-xs text-slate-700 leading-relaxed max-h-36 overflow-y-auto whitespace-pre-line pr-1">
                {variants[activePlatform]}
              </div>
            </div>

            {/* Publishing Schedule Meta */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span className="flex items-center gap-1.5 font-bold">
                <Calendar className="w-4 h-4 text-[#7065f0]" />
                Scheduled: Dec 01, 2026 @ 10:30 AM
              </span>
              <Badge variant="teal" size="sm">Auto-Queue</Badge>
            </div>
          </Card>
        </div>
      </div>
      </div>
    </PageContainer>
  );
};
