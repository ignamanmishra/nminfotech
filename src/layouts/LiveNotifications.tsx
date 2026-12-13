import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Star, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GmbReviewItem, useGmbOrgId, useGmbState } from '@/services/api/gmb';

const WEEK_MS = 7 * 86_400_000;

const ago = (iso: string) => {
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 24 * 60) return `${Math.round(minutes / 60)} h ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** Google reviews as they arrive: bell list plus a popup for anything new while the app is open. */
export const LiveNotifications: React.FC = () => {
  const navigate = useNavigate();
  const organizationId = useGmbOrgId();
  const { data } = useGmbState(organizationId);
  const [open, setOpen] = useState(false);
  const [popup, setPopup] = useState<GmbReviewItem | null>(null);
  const [seenAt, setSeenAt] = useState(0);
  const known = useRef<{ org: string; ids: Set<string> } | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const seenKey = `riavra_reviews_seen_${organizationId}`;

  const latest = useMemo(
    () =>
      [...(data?.reviews ?? [])]
        .filter((r) => r.createdAt)
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .slice(0, 8),
    [data?.reviews]
  );
  const names = useMemo(() => new Map((data?.locations ?? []).map((l) => [l.id, l.locationName])), [data?.locations]);
  const unread = latest.filter((r) => Date.parse(r.createdAt) > (seenAt || Date.now() - WEEK_MS)).length;

  useEffect(() => setSeenAt(Number(localStorage.getItem(seenKey)) || 0), [seenKey]);

  useEffect(() => {
    if (!data) return;
    const ids = new Set(data.reviews.map((r) => r.id));
    if (known.current?.org === organizationId) {
      const fresh = latest.find((r) => !known.current?.ids.has(r.id));
      if (fresh) setPopup(fresh);
    }
    known.current = { org: organizationId, ids };
  }, [data, latest, organizationId]);

  useEffect(() => {
    if (!popup) return;
    const timer = setTimeout(() => setPopup(null), 12_000);
    return () => clearTimeout(timer);
  }, [popup]);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const toggle = () => {
    if (!open) {
      localStorage.setItem(seenKey, String(Date.now()));
      setSeenAt(Date.now());
    }
    setOpen(!open);
  };

  const view = (review: GmbReviewItem) => {
    setOpen(false);
    setPopup(null);
    navigate(`/reviews?q=${encodeURIComponent(review.reviewerName)}`);
  };

  const row = (review: GmbReviewItem) => (
    <button
      key={review.id}
      type="button"
      onClick={() => view(review)}
      className="w-full text-left flex gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 cursor-pointer"
    >
      <span
        className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center gap-0.5 text-xs font-black text-white ${
          review.rating >= 4 ? 'bg-emerald-500' : 'bg-rose-500'
        }`}
      >
        {review.rating}
        <Star className="w-3 h-3 fill-current" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-bold text-slate-900 truncate">{review.reviewerName}</span>
          <span className="text-[11px] text-slate-400 shrink-0">{ago(review.createdAt)}</span>
        </span>
        <span className="block text-xs text-slate-600 line-clamp-2">{review.text || 'Rating without a comment'}</span>
        <span className="block text-[11px] text-slate-400 truncate">
          {names.get(review.locationId)} · {review.replyText ? 'Replied' : 'Awaiting reply'}
        </span>
      </span>
    </button>
  );

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        onClick={toggle}
        aria-label={unread ? `Notifications, ${unread} new` : 'Notifications'}
        className="relative h-10 w-10 flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-[#5B5BF6] hover:text-[#5B5BF6] cursor-pointer"
      >
        <Bell className="w-[18px] h-[18px]" />
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-[360px] max-w-[90vw] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50">
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100">
            <span className="text-sm font-bold text-slate-900">Latest reviews</span>
            <span className="text-[11px] font-bold text-emerald-600">● Live</span>
          </div>
          <div className="max-h-[60vh] overflow-y-auto py-1">
            {latest.length ? latest.map(row) : <p className="py-6 text-center text-xs text-slate-500">No reviews yet.</p>}
          </div>
        </div>
      )}

      {popup && !open && (
        <div role="status" className="fixed right-4 top-[76px] z-[60] w-[340px] max-w-[90vw] rounded-2xl border-2 border-[#5B5BF6] bg-white p-2 shadow-2xl">
          <div className="flex items-center justify-between px-3 pt-1">
            <span className="text-xs font-black text-[#5B5BF6]">New Google review</span>
            <button type="button" onClick={() => setPopup(null)} aria-label="Close" className="p-1 text-slate-400 hover:text-slate-700">
              <X className="w-4 h-4" />
            </button>
          </div>
          {row(popup)}
        </div>
      )}
    </div>
  );
};
