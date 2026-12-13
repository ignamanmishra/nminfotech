import React, { useState, useEffect, useCallback } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Facebook,
  Instagram,
  Plus,
  RefreshCw,
  Send,
  Youtube,
} from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { DataTable, ColumnDef } from '@/components/ui/DataTable';
import { Input, Select } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/services/supabase/client';
import {
  CampaignRequestRecord,
  fetchCampaignRequests,
  createCampaignRequest,
} from '@/services/saas/directorApprovalService';

const CONTENT_TYPES_BY_PLATFORM: Record<'facebook' | 'instagram' | 'youtube', string[]> = {
  facebook: ['Facebook Post', 'Facebook Reel'],
  instagram: ['Instagram Feed Post', 'Instagram Reel', 'Instagram Story'],
  youtube: ['YouTube Video', 'YouTube Short'],
};

export const SocialPublishingStudio: React.FC = () => {
  const { user } = useAuth();
  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    '';

  const [activeTab, setActiveTab] = useState<'studio' | 'queue'>('studio');
  const [requests, setRequests] = useState<CampaignRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Studio Form
  const [platform, setPlatform] = useState<'facebook' | 'instagram' | 'youtube'>('facebook');
  const [contentType, setContentType] = useState('Facebook Post');
  const [campaignName, setCampaignName] = useState('');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [cta, setCta] = useState('Learn More');
  const [objective, setObjective] = useState('Brand Awareness');
  const [audience, setAudience] = useState('General Audience');
  const [proposedDate, setProposedDate] = useState('');
  const [proposedTime, setProposedTime] = useState('10:00');
  const [instructions, setInstructions] = useState('');

  useEffect(() => {
    setContentType(CONTENT_TYPES_BY_PLATFORM[platform][0]);
  }, [platform]);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const all = await fetchCampaignRequests(effectiveOrgId);
      setRequests(all.filter((r) => ['facebook', 'instagram', 'youtube'].includes(r.platform)));
    } finally {
      setLoading(false);
    }
  }, [effectiveOrgId]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const handleSubmit = async (submitImmediately: boolean) => {
    if (!campaignName.trim() || !title.trim()) {
      setNotice('Campaign Name and Content Title are required.');
      return;
    }
    setSubmitting(true);
    setNotice(null);
    try {
      const res = await createCampaignRequest(effectiveOrgId, {
        department: 'social',
        platform,
        campaignName: campaignName.trim(),
        title: title.trim(),
        contentBody: caption.trim(),
        hashtags: hashtags.trim(),
        mediaUrls: mediaUrl.trim() ? [mediaUrl.trim()] : [],
        thumbnailUrl: thumbnailUrl.trim(),
        contentType,
        proposedDate: proposedDate || null,
        proposedTime,
        creatorUserId: user?.id,
        creatorName: user?.fullName || 'Creator',
        submitImmediately,
        metadata: { cta, objective, audience, instructions },
      });
      if (!res.success) {
        setNotice(res.error || 'Could not save social content.');
        return;
      }
      setNotice(
        submitImmediately
          ? 'Submitted to Director Approval Panel (/approvals/director).'
          : 'Saved as draft.'
      );
      setCampaignName('');
      setTitle('');
      setCaption('');
      setHashtags('');
      setMediaUrl('');
      setThumbnailUrl('');
      await loadQueue();
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublishOrRetry = async (req: CampaignRequestRecord) => {
    setPublishingId(req.id);
    setNotice(null);
    try {
      const { data, error } = await supabase.functions.invoke('social-publish', {
        body: { organizationId: effectiveOrgId, requestId: req.id },
      });
      if (error) {
        setNotice(`Publish error: ${error.message}`);
        return;
      }
      setNotice(data?.message || `Publish status: ${data?.status || 'QUEUED'}`);
      await loadQueue();
    } finally {
      setPublishingId(null);
    }
  };

  const queueCols: ColumnDef<CampaignRequestRecord>[] = [
    {
      key: 'platform',
      header: 'Platform',
      render: (r) => <Badge variant="primary" className="uppercase">{r.platform}</Badge>,
    },
    {
      key: 'title',
      header: 'Content',
      render: (r) => (
        <div>
          <div className="font-bold text-[#0F172A]">{r.title}</div>
          <div className="text-[12px] text-[#5B647A]">{r.contentType} • v{r.currentVersion}</div>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Scheduled',
      render: (r) => (r.proposedDate ? `${r.proposedDate} ${r.proposedTime}` : 'Unscheduled'),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge
          variant={
            r.status === 'PUBLISHED' || r.status === 'APPROVED' || r.status === 'SCHEDULED'
              ? 'success'
              : r.status === 'REJECTED' || r.status === 'FAILED'
                ? 'danger'
                : 'warning'
          }
        >
          {r.status}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: 'Publishing',
      align: 'right',
      render: (r) =>
        r.status === 'APPROVED' || r.status === 'SCHEDULED' || r.status === 'FAILED' ? (
          <Button
            size="sm"
            variant="outline"
            isLoading={publishingId === r.id}
            onClick={() => handlePublishOrRetry(r)}
          >
            <RefreshCw className="w-3.5 h-3.5" /> {r.status === 'FAILED' ? 'Retry' : 'Publish'}
          </Button>
        ) : (
          <span className="text-[12px] text-[#5B647A]">Awaiting Approval</span>
        ),
    },
  ];

  const isVideoType = contentType.includes('Reel') || contentType.includes('Video') || contentType.includes('Short');

  return (
    <PageContainer
      title="Social Content Studio & Publishing Queue"
      subtitle="Create Facebook, Instagram & YouTube content, preview formats, submit for Director approval, and publish."
      breadcrumbs={[
        { label: 'Social Media', href: '/social' },
        { label: 'Content Studio & Queue' },
      ]}
    >
      <Tabs
        items={[
          { id: 'studio', label: 'Content Creation Studio' },
          { id: 'queue', label: 'Publishing Queue', badge: requests.length },
        ]}
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as 'studio' | 'queue')}
      />

      {notice && (
        <div className="p-3.5 rounded-2xl bg-[#EEF0FF] border border-[#5B5BF6]/30 text-[#0F172A] text-[13px] font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#5B5BF6] shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {activeTab === 'studio' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select
                label="Platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as 'facebook' | 'instagram' | 'youtube')}
              >
                <option value="facebook">Facebook Page</option>
                <option value="instagram">Instagram Business</option>
                <option value="youtube">YouTube Channel</option>
              </Select>
              <Select
                label="Content Type"
                value={contentType}
                onChange={(e) => setContentType(e.target.value)}
              >
                {CONTENT_TYPES_BY_PLATFORM[platform].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input label="Campaign Name" required value={campaignName} onChange={(e) => setCampaignName(e.target.value)} placeholder="Winter Health Drive" />
              <Input label="Content Title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Post or Video Title" />
            </div>

            <textarea
              rows={4}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write your caption or video description..."
              className="w-full p-3.5 rounded-xl border border-[#E6E8F0] text-[14px] text-[#0F172A]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input label="Hashtags" value={hashtags} onChange={(e) => setHashtags(e.target.value)} placeholder="#riavra #marketing" />
              <Input label="Call-to-Action" value={cta} onChange={(e) => setCta(e.target.value)} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input label="Media URL (Image / Video)" value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} placeholder="https://..." />
              <Input label="Thumbnail URL" value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} placeholder="https://..." />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Input label="Publish Date" type="date" value={proposedDate} onChange={(e) => setProposedDate(e.target.value)} />
              <Input label="Publish Time" type="time" value={proposedTime} onChange={(e) => setProposedTime(e.target.value)} />
              <Input label="Objective" value={objective} onChange={(e) => setObjective(e.target.value)} />
              <Input label="Target Audience" value={audience} onChange={(e) => setAudience(e.target.value)} />
            </div>

            <Input label="Additional Instructions for Director" value={instructions} onChange={(e) => setInstructions(e.target.value)} />

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <Button variant="outline" isLoading={submitting} onClick={() => handleSubmit(false)}>
                <Plus className="w-4 h-4" /> Save Draft
              </Button>
              <Button isLoading={submitting} onClick={() => handleSubmit(true)}>
                <Send className="w-4 h-4" /> Submit for Director Approval
              </Button>
            </div>
          </Card>

          {/* Live Platform-Specific Preview */}
          <Card className="lg:col-span-5 space-y-4 h-fit">
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-bold text-[#0F172A] flex items-center gap-2">
                {platform === 'facebook' && <Facebook className="w-4 h-4 text-[#168BFA]" />}
                {platform === 'instagram' && <Instagram className="w-4 h-4 text-[#E83EBC]" />}
                {platform === 'youtube' && <Youtube className="w-4 h-4 text-[#EF4444]" />}
                {contentType} Preview
              </span>
              <Badge variant="primary">Live Preview</Badge>
            </div>

            {isVideoType && !mediaUrl.trim() && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[12px] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Video/Reel/Short requires a valid video media URL before publishing.
              </div>
            )}

            <div className="rounded-2xl border border-[#E6E8F0] bg-[#F6F7FB] p-4 space-y-3">
              <div className="font-bold text-[14px] text-[#0F172A]">{title || 'Untitled Content'}</div>
              {(thumbnailUrl || mediaUrl) && (
                <img
                  src={thumbnailUrl || mediaUrl}
                  alt="Preview"
                  className="w-full h-44 object-cover rounded-xl border border-[#E6E8F0]"
                />
              )}
              <p className="text-[13px] text-[#0F172A] whitespace-pre-line">
                {caption || 'Your caption or description will appear here...'}
              </p>
              {hashtags && <div className="text-[12px] font-semibold text-[#5B5BF6]">{hashtags}</div>}
              <div className="text-[12px] text-[#5B647A] pt-2 border-t border-[#E6E8F0]">
                Schedule: {proposedDate || 'TBD'} {proposedTime} • CTA: {cta}
              </div>
            </div>
          </Card>
        </div>
      ) : (
        <DataTable
          columns={queueCols}
          data={requests}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="Publishing Queue Empty"
          emptyDescription="Submit content in the studio and approve it in /approvals/director to queue publishing."
        />
      )}
    </PageContainer>
  );
};
