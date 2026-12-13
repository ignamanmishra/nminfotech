import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AlertTriangle, Bot, CheckCircle2, MessageSquare, Search, Send } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DataTable, ColumnDef } from '@/components/ui/DataTable';
import { Drawer } from '@/components/ui/Drawer';
import { Pagination } from '@/components/ui/Pagination';
import { useAuth } from '@/hooks/useAuth';
import {
  SocialPlatform,
  SocialCommentRow,
  fetchSocialComments,
  generateAiCommentReplySuggestion,
  submitSocialCommentReply,
} from '@/services/saas/socialCenterService';

export const SocialCommentInbox: React.FC<{ defaultPlatform?: SocialPlatform | 'all' }> = ({
  defaultPlatform = 'all',
}) => {
  const { user } = useAuth();
  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    '';

  const [platformFilter, setPlatformFilter] = useState<SocialPlatform | 'all'>(defaultPlatform);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [comments, setComments] = useState<SocialCommentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Reply Drawer & AI Assistant state
  const [activeComment, setActiveComment] = useState<SocialCommentRow | null>(null);
  const [replyMode, setReplyMode] = useState<'AI_DRAFT' | 'MANUAL'>('AI_DRAFT');
  const [language, setLanguage] = useState<'English' | 'Hindi' | 'Hinglish'>('English');
  const [draftText, setDraftText] = useState('');
  const [generatingAi, setGeneratingAi] = useState(false);
  const [sending, setSending] = useState(false);
  const [drawerNotice, setDrawerNotice] = useState<string | null>(null);

  useEffect(() => {
    setPlatformFilter(defaultPlatform);
  }, [defaultPlatform]);

  const loadComments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setComments(await fetchSocialComments(effectiveOrgId, platformFilter));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load comments.');
    } finally {
      setLoading(false);
    }
  }, [effectiveOrgId, platformFilter]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const filteredComments = useMemo(() => {
    return comments.filter((c) => {
      if (statusFilter !== 'ALL' && c.replyStatus !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          c.commentText.toLowerCase().includes(q) ||
          c.authorName.toLowerCase().includes(q) ||
          c.postExcerpt.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [comments, statusFilter, searchQuery]);

  const paginated = filteredComments.slice((page - 1) * pageSize, page * pageSize);

  const handleGenerateSuggestion = async () => {
    if (!activeComment) return;
    setGeneratingAi(true);
    setDrawerNotice(null);
    try {
      const res = await generateAiCommentReplySuggestion({
        organizationId: effectiveOrgId,
        platform: activeComment.platform,
        postExcerpt: activeComment.postExcerpt,
        commentText: activeComment.commentText,
        language,
      });
      if (res.escalated) {
        setDrawerNotice(res.error || 'Sensitive comment escalated for human review.');
        return;
      }
      if (res.error) {
        setDrawerNotice(res.error);
        return;
      }
      setDraftText(res.suggestion);
    } finally {
      setGeneratingAi(false);
    }
  };

  const handlePublishReply = async () => {
    if (!activeComment || !draftText.trim()) return;
    setSending(true);
    setDrawerNotice(null);
    try {
      const res = await submitSocialCommentReply({
        organizationId: effectiveOrgId,
        commentId: activeComment.id,
        platform: activeComment.platform,
        replyText: draftText.trim(),
        replyMode,
        language,
        actorUserId: user?.id,
      });
      if (!res.success) {
        setDrawerNotice(res.error || 'Failed to publish reply.');
        return;
      }
      setActiveComment(null);
      setDraftText('');
      await loadComments();
    } finally {
      setSending(false);
    }
  };

  const columns: ColumnDef<SocialCommentRow>[] = [
    {
      key: 'platform',
      header: 'Platform',
      render: (r) => <Badge variant="primary" className="uppercase">{r.platform}</Badge>,
    },
    {
      key: 'comment',
      header: 'Author & Comment',
      render: (r) => (
        <div className="max-w-md">
          <div className="font-bold text-[#0F172A]">{r.authorName}</div>
          <div className="text-[13px] text-[#5B647A] line-clamp-2">{r.commentText}</div>
        </div>
      ),
    },
    {
      key: 'post',
      header: 'Post Context',
      render: (r) => <span className="text-[12px] text-[#5B647A] line-clamp-1">{r.postExcerpt || '—'}</span>,
    },
    {
      key: 'status',
      header: 'Reply Status',
      render: (r) => (
        <Badge
          variant={
            r.replyStatus === 'REPLIED'
              ? 'success'
              : r.replyStatus === 'ESCALATED'
                ? 'danger'
                : 'warning'
          }
        >
          {r.replyStatus}
        </Badge>
      ),
    },
    {
      key: 'received',
      header: 'Received',
      render: (r) => new Date(r.receivedAt).toLocaleDateString('en-IN'),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (r) => (
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            setActiveComment(r);
            setDraftText(r.aiSuggestion || r.replyText || '');
            setDrawerNotice(null);
          }}
        >
          <MessageSquare className="w-3.5 h-3.5" /> Reply
        </Button>
      ),
    },
  ];

  return (
    <PageContainer
      title="Social Comment Inbox & AI Reply Assistant"
      subtitle="Default mode: Approval Required. Supports Hindi, English, and Hinglish replies with sensitive-comment escalation."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Social Media', href: '/social' },
        { label: 'Comments & AI Replies' },
      ]}
    >
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value as SocialPlatform | 'all')}
            className="min-h-[38px] px-3 rounded-xl border border-[#E6E8F0] bg-white text-[13px] font-semibold"
          >
            <option value="all">All Platforms</option>
            <option value="facebook">Facebook</option>
            <option value="instagram">Instagram</option>
            <option value="youtube">YouTube</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[38px] px-3 rounded-xl border border-[#E6E8F0] bg-white text-[13px] font-semibold"
          >
            <option value="ALL">All Statuses</option>
            <option value="UNREPLIED">Unreplied</option>
            <option value="PENDING_APPROVAL">Pending Approval</option>
            <option value="REPLIED">Replied</option>
            <option value="ESCALATED">Escalated</option>
          </select>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#5B647A] absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search comments or authors..."
            className="w-full min-h-[38px] pl-9 pr-3 rounded-xl border border-[#E6E8F0] text-[13px]"
          />
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={paginated}
        rowKey={(r) => r.id}
        loading={loading}
        error={error}
        onRetry={loadComments}
        emptyTitle="No Comments Synced Yet"
        emptyDescription="Comments from connected Facebook Pages, Instagram accounts, and YouTube channels will appear here."
      />

      <Pagination
        page={page}
        pageSize={pageSize}
        total={filteredComments.length}
        onPageChange={setPage}
      />

      <Drawer
        isOpen={Boolean(activeComment)}
        onClose={() => setActiveComment(null)}
        title={`Reply to ${activeComment?.authorName || 'Comment'}`}
        subtitle={`Mode: Approval Required • Platform: ${activeComment?.platform?.toUpperCase() || ''}`}
      >
        {activeComment && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0] space-y-1">
              <div className="text-[12px] font-bold text-[#5B647A]">Original Comment</div>
              <p className="text-[14px] text-[#0F172A]">{activeComment.commentText}</p>
            </div>

            {activeComment.isSensitive && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px] flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Sensitive complaint/legal risk detected — human review required.
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-bold text-[#0F172A] mb-1">Reply Mode</label>
                <select
                  value={replyMode}
                  onChange={(e) => setReplyMode(e.target.value as 'AI_DRAFT' | 'MANUAL')}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-[#E6E8F0] text-[13px]"
                >
                  <option value="AI_DRAFT">AI Draft (Approval Required)</option>
                  <option value="MANUAL">Manual Reply</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#0F172A] mb-1">Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as 'English' | 'Hindi' | 'Hinglish')}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-[#E6E8F0] text-[13px]"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Hinglish">Hinglish</option>
                </select>
              </div>
            </div>

            {replyMode === 'AI_DRAFT' && (
              <Button variant="outline" onClick={handleGenerateSuggestion} isLoading={generatingAi} className="w-full">
                <Bot className="w-4 h-4 text-[#5B5BF6]" /> Generate AI Reply Suggestion ({language})
              </Button>
            )}

            {drawerNotice && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[12px] font-semibold">
                {drawerNotice}
              </div>
            )}

            <textarea
              rows={4}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder="Write or edit your reply before publishing..."
              className="w-full p-3.5 rounded-xl border border-[#E6E8F0] text-[14px] text-[#0F172A]"
            />

            <Button onClick={handlePublishReply} isLoading={sending} disabled={!draftText.trim()} className="w-full">
              <Send className="w-4 h-4" />
              <CheckCircle2 className="w-4 h-4" /> Approve &amp; Publish Reply
            </Button>
          </div>
        )}
      </Drawer>
    </PageContainer>
  );
};
