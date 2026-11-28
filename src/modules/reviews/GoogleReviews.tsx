import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/hooks/useBusiness';
import {
  Star,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface GoogleReviewItem {
  id: string;
  businessId: string;
  businessName: string;
  reviewerName: string;
  rating: number;
  text: string;
  date: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  status: 'unanswered' | 'approved' | 'published';
  replyText?: string;
}

const INITIAL_REVIEWS: GoogleReviewItem[] = [
  {
    id: 'rev-1',
    businessId: 'sbh-women',
    businessName: 'SBH Women Hospital',
    reviewerName: 'Priya Mehra',
    rating: 5,
    text: 'Dr. Sharma and the maternity nursing staff were exceptionally caring during my delivery last week. Clean NICU and excellent facilities.',
    date: 'Yesterday',
    sentiment: 'positive',
    status: 'published',
    replyText: 'Thank you Priya Ji for your heartfelt words. We are honored to have been part of this blessed journey for your family. Wishing the newborn abundant health!',
  },
  {
    id: 'rev-2',
    businessId: 'sbh-eye',
    businessName: 'SBH Eye Hospital',
    reviewerName: 'Vikas Agarwal',
    rating: 1,
    text: 'Billing desk took 1 hour just to process cashless TPA insurance. Need faster queue handling.',
    date: '2 days ago',
    sentiment: 'negative',
    status: 'unanswered',
    replyText: 'Dear Vikas Ji, we sincerely regret the TPA authorization delay during your discharge. We have reviewed this with our insurance desk to optimize response times. Our administrator will contact you directly.',
  },
  {
    id: 'rev-3',
    businessId: 'sbh-skin',
    businessName: 'SBH Skin Clinic',
    reviewerName: 'Ananya Roy',
    rating: 5,
    text: 'Hydra-facial and scar laser treatment showed visible results in 2 sessions. Very hygienic clinic.',
    date: '4 days ago',
    sentiment: 'positive',
    status: 'published',
    replyText: 'Thank you Ananya Ji! Delighted to see your skin glow and recover. Looking forward to your next maintenance session.',
  },
  {
    id: 'rev-4',
    businessId: 'sbh-eye',
    businessName: 'SBH Eye Hospital',
    reviewerName: 'Mohit Saxena',
    rating: 4,
    text: 'Doctors are very experienced. Parking can be crowded during morning peak hours.',
    date: '5 days ago',
    sentiment: 'neutral',
    status: 'unanswered',
    replyText: 'Thank you Mohit Ji for your valuable feedback. We have arranged dedicated valet parking assistance to alleviate morning rush hours.',
  },
];

export const GoogleReviews: React.FC = () => {
  const { selectedBusinessId, isAllBusinesses } = useBusiness();
  const [reviews, setReviews] = useState<GoogleReviewItem[]>(INITIAL_REVIEWS);
  const [filterRating, setFilterRating] = useState('all');

  const filteredReviews = reviews.filter((r) => {
    const matchesBusiness = isAllBusinesses || r.businessId === selectedBusinessId;
    const matchesRating = filterRating === 'all' || r.rating === Number(filterRating);
    return matchesBusiness && matchesRating;
  });

  const avgRating = (
    filteredReviews.reduce((acc, r) => acc + r.rating, 0) / (filteredReviews.length || 1)
  ).toFixed(1);

  const handlePublishReply = (id: string, text: string) => {
    setReviews(
      reviews.map((r) =>
        r.id === id ? { ...r, status: 'published', replyText: text } : r
      )
    );
    alert('Official reply published to Google Business Profile!');
  };

  return (
    <PageContainer
      title="Google Business Reviews & Reputation"
      subtitle="Multi-Profile Reputation Engine, Sentiment Triage & Verified Reply Approval"
    >
      {/* STATS BANNER */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="fluent-card p-5 border border-[#f0f1f8] bg-white flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Average Google Rating
            </span>
            <div className="text-3xl font-black text-slate-900 font-mono mt-1 flex items-center gap-2">
              <span>{avgRating}</span>
              <span className="text-sm text-amber-500">★ ★ ★ ★ ★</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center">
            <Star className="w-6 h-6 fill-amber-500" />
          </div>
        </div>

        <div className="fluent-card p-5 border border-[#f0f1f8] bg-white flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Unanswered Feedback
            </span>
            <div className="text-3xl font-black text-rose-600 font-mono mt-1">
              {filteredReviews.filter((r) => r.status === 'unanswered').length}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="fluent-card p-5 border border-[#f0f1f8] bg-white flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Verified Response Rate
            </span>
            <div className="text-3xl font-black text-[#7065f0] font-mono mt-1">
              92.4%
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#eff0fe] text-[#7065f0] flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="fluent-card p-4 flex items-center justify-between">
        <span className="text-xs font-black text-slate-900">
          Showing {filteredReviews.length} Verified Patient Reviews
        </span>
        <select
          value={filterRating}
          onChange={(e) => setFilterRating(e.target.value)}
          className="text-xs font-bold text-slate-700 bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-1.5"
        >
          <option value="all">All Star Ratings</option>
          <option value="5">5 Star Reviews Only</option>
          <option value="1">1 Star Negative Reviews Only</option>
        </select>
      </div>

      {/* REVIEWS LIST */}
      <div className="space-y-4">
        {filteredReviews.map((rev) => (
          <Card key={rev.id} hover className="space-y-4 border border-[#f0f1f8]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-700">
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
                <div className="flex text-amber-400 text-sm">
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
              <div className="p-3.5 rounded-2xl bg-[#eff0fe]/50 border border-indigo-100 space-y-1.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-[#7065f0] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Official Hospital Reply
                </div>
                <p className="text-xs text-slate-800 leading-relaxed">
                  {rev.replyText}
                </p>
              </div>
            )}

            {rev.status === 'unanswered' && (
              <div className="flex justify-end pt-2 border-t border-[#f0f1f8]">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    handlePublishReply(
                      rev.id,
                      `Dear ${rev.reviewerName}, thank you for your feedback. Our patient care team at ${rev.businessName} is addressing this.`
                    )
                  }
                >
                  Publish Verified Response
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </PageContainer>
  );
};
