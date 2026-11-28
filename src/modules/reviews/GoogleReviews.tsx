import React, { useState, useEffect, useCallback } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/hooks/useBusiness';
import {
  Star,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Send,
  X,
  MessageSquare,
} from 'lucide-react';
import {
  fetchReviews,
  createReview,
  submitReviewReply,
  GoogleReviewRecord,
} from '@/services/api/reviews';

export const GoogleReviews: React.FC = () => {
  const { selectedBusinessId, isAllBusinesses, businesses } = useBusiness();
  const [reviews, setReviews] = useState<GoogleReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState('all');

  // Add Review Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reviewerName, setReviewerName] = useState('');
  const [businessId, setBusinessId] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [saving, setSaving] = useState(false);

  // Reply Draft State
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const data = await fetchReviews(selectedBusinessId);
    setReviews(data);
    setLoading(false);
  }, [selectedBusinessId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (businesses.length > 0 && !businessId) {
      setBusinessId(businesses[0].id);
    }
  }, [businesses, businessId]);

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewText.trim()) return;

    setSaving(true);
    const targetBiz = businessId || (isAllBusinesses ? businesses[0]?.id : selectedBusinessId);
    const created = await createReview({
      businessId: targetBiz,
      reviewerName,
      rating: Number(rating),
      reviewText,
    });

    if (created) {
      setIsModalOpen(false);
      setReviewerName('');
      setReviewText('');
      loadData();
    }
    setSaving(false);
  };

  const handlePublishReply = async (id: string, customText?: string) => {
    const textToPublish = customText || replyText;
    if (!textToPublish.trim()) return;

    setSubmittingReply(true);
    const ok = await submitReviewReply(id, textToPublish);
    if (ok) {
      setReviews((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, status: 'published', replyText: textToPublish } : r
        )
      );
      setActiveReplyId(null);
      setReplyText('');
    }
    setSubmittingReply(false);
  };

  const filteredReviews = reviews.filter((r) => {
    const matchesBusiness = isAllBusinesses || r.businessId === selectedBusinessId;
    const matchesRating = filterRating === 'all' || r.rating === Number(filterRating);
    return matchesBusiness && matchesRating;
  });

  const avgRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  const unansweredCount = reviews.filter((r) => r.status === 'unanswered').length;

  return (
    <PageContainer
      title="Google Business Reviews & Reputation"
      subtitle="Multi-Profile Reputation Engine, Sentiment Triage & Verified Reply Approval"
      actions={
        <Button variant="primary" size="md" onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1.5" />
          Add Patient Review
        </Button>
      }
    >
      {/* STATS BANNER */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl border border-[#f0f1f8] bg-white flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Average Rating
            </span>
            <div className="text-2xl font-black text-slate-900 font-mono mt-0.5 flex items-center gap-1.5">
              <span>{avgRating}</span>
              <span className="text-xs text-amber-500">★ ★ ★ ★ ★</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
            <Star className="w-5 h-5 fill-amber-500" />
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-[#f0f1f8] bg-white flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Unanswered Feedback
            </span>
            <div className="text-2xl font-black text-rose-600 font-mono mt-0.5">
              {unansweredCount}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-[#f0f1f8] bg-white flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Verified Response Rate
            </span>
            <div className="text-2xl font-black text-[#7065f0] font-mono mt-0.5">
              {reviews.length > 0 ? `${Math.round(((reviews.length - unansweredCount) / reviews.length) * 100)}%` : '100%'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#eff0fe] text-[#7065f0] flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="p-3 bg-white rounded-2xl border border-[#f0f1f8] flex items-center justify-between">
        <span className="text-xs font-black text-slate-900">
          Showing {filteredReviews.length} Verified Reviews
        </span>
        <select
          value={filterRating}
          onChange={(e) => setFilterRating(e.target.value)}
          className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none"
        >
          <option value="all">All Star Ratings</option>
          <option value="5">5 Star Reviews Only</option>
          <option value="4">4 Star Reviews Only</option>
          <option value="1">1 Star Negative Reviews Only</option>
        </select>
      </div>

      {/* LOADING */}
      {loading ? (
        <div className="p-12 text-center text-xs font-bold text-slate-400">
          Loading Google Business reviews...
        </div>
      ) : filteredReviews.length === 0 ? (
        /* CLEAN EMPTY STATE */
        <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-3xl bg-white/60">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#7065f0] flex items-center justify-center mx-auto mb-3">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-black text-slate-800">No Patient Reviews Yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Your reviews list is completely fresh. When patients submit feedback or when Google Business Profile is synced, reviews will appear here.
          </p>
          <Button variant="primary" size="sm" className="mt-4" onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1.5" />
            Add First Review
          </Button>
        </div>
      ) : (
        /* REVIEWS LIST */
        <div className="space-y-3.5">
          {filteredReviews.map((rev) => (
            <Card key={rev.id} hover className="p-4 space-y-3 border border-[#f0f1f8]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-700">
                    {rev.reviewerName.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900">{rev.reviewerName}</div>
                    <div className="text-[10px] text-slate-400 font-medium">
                      {rev.businessName} • {rev.date}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex text-amber-400 text-xs">
                    {'★'.repeat(rev.rating)}
                    {'☆'.repeat(5 - rev.rating)}
                  </div>
                  <Badge
                    variant={rev.status === 'published' ? 'success' : 'warning'}
                    size="sm"
                  >
                    {rev.status.toUpperCase()}
                  </Badge>
                </div>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed font-medium">
                "{rev.text}"
              </p>

              {/* Response Section */}
              {rev.replyText && (
                <div className="p-3 rounded-xl bg-[#eff0fe]/50 border border-indigo-100 space-y-1">
                  <div className="text-[10px] font-black uppercase tracking-wider text-[#7065f0] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Official Response
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed">
                    {rev.replyText}
                  </p>
                </div>
              )}

              {rev.status === 'unanswered' && (
                <div className="pt-2 border-t border-[#f0f1f8] space-y-2">
                  {activeReplyId === rev.id ? (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write hospital's official response..."
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7065f0]"
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setActiveReplyId(null);
                            setReplyText('');
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={submittingReply}
                          onClick={() => handlePublishReply(rev.id)}
                        >
                          <Send className="w-3.5 h-3.5 mr-1" />
                          {submittingReply ? 'Sending...' : 'Publish Response'}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-end">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setActiveReplyId(rev.id);
                          setReplyText(
                            `Dear ${rev.reviewerName}, thank you for your feedback. Our team at ${rev.businessName} is committed to the highest quality care.`
                          );
                        }}
                      >
                        Reply to Review
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* ADD REVIEW MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-slate-900 text-sm">Add Verified Patient Review</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateReview} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Patient / Reviewer Name</label>
                <input
                  type="text"
                  required
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Hospital / Clinic Unit</label>
                <select
                  value={businessId}
                  onChange={(e) => setBusinessId(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                >
                  {businesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Star Rating (1 to 5)</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-xl transition-transform hover:scale-110 ${
                        star <= rating ? 'text-amber-400' : 'text-slate-200'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Review Feedback</label>
                <textarea
                  rows={3}
                  required
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share the patient feedback or experience..."
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button variant="ghost" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={saving}>
                  {saving ? 'Adding...' : 'Save Review'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
