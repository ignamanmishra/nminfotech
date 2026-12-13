import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Copy, ExternalLink, Loader2, Printer } from 'lucide-react';
import { gmbApi } from '@/services/api/gmb';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const qrImage = (url: string, size: number) =>
  `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=8&data=${encodeURIComponent(url)}`;

/** An A4 standee the browser can print or save as PDF. */
function printStandee(businessName: string, url: string) {
  const page = window.open('', '_blank', 'width=720,height=900');
  if (!page) return false;
  page.document.write(`<!doctype html><title>${escapeHtml(businessName)} review standee</title>
<style>@page{size:A4;margin:0}body{margin:0;font-family:Arial,sans-serif;text-align:center;color:#0f172a}
header{background:linear-gradient(120deg,#0b1026,#3730a3,#8b5cf6);color:#fff;padding:60px 30px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1{margin:0;font-size:40px}p{font-size:22px}.stars{color:#f59e0b;font-size:52px;margin:30px 0 10px;letter-spacing:8px}img{width:360px;height:360px}</style>
<header><h1>${escapeHtml(businessName)}</h1><p>Your feedback helps us serve you better</p></header>
<div class="stars">★★★★★</div><p><b>Scan to review us on Google</b></p>
<img src="${qrImage(url, 720)}" alt="QR code" onload="setTimeout(function(){window.print()},200)">
<p>Open your phone camera and point it at the code.</p>`);
  page.document.close();
  return true;
}

/** The review link comes from Google itself, so the QR code opens the right listing. */
export const GmbReviewQr: React.FC<{
  organizationId: string;
  profileId: string;
  businessName: string;
  notify: (message: string, type?: 'success' | 'error') => void;
}> = ({ organizationId, profileId, businessName, notify }) => {
  const link = useQuery({
    queryKey: ['gmb-review-link', organizationId, profileId],
    queryFn: () => gmbApi.reviewLink(organizationId, profileId),
    staleTime: 60 * 60_000,
    retry: 1,
  });

  if (link.isLoading) {
    return (
      <p role="status" className="py-16 flex items-center justify-center gap-2 text-sm font-semibold text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin" /> Getting your review link from Google…
      </p>
    );
  }
  if (!link.data?.url) {
    return (
      <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 flex gap-3">
        <AlertTriangle className="w-5 h-5 shrink-0" />
        <div>
          <p className="font-bold">No review link yet</p>
          <p className="mt-1">{link.error instanceof Error ? link.error.message : 'Google gave no review link for this profile. It appears once the listing is verified.'}</p>
          <button type="button" onClick={() => void link.refetch()} className="mt-3 min-h-[40px] px-4 rounded-xl bg-amber-900 text-white font-bold cursor-pointer">
            Try again
          </button>
        </div>
      </div>
    );
  }

  const url = link.data.url;
  const action = 'min-h-[46px] rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer';
  return (
    <div className="grid gap-6 sm:grid-cols-[240px_1fr] items-center">
      <div className="rounded-3xl p-1 bg-gradient-to-br from-[#5B5BF6] via-[#22D3EE] to-[#EC4899]">
        <div className="rounded-[20px] bg-white p-3">
          <img src={qrImage(url, 440)} alt={`QR code to review ${businessName} on Google`} className="w-full aspect-square" />
          <p className="text-center text-xs font-bold text-slate-700 mt-1">Scan to review on Google</p>
        </div>
      </div>
      <div className="space-y-3">
        <h4 className="text-lg font-bold text-slate-900">Put this at your reception</h4>
        <p className="text-sm text-slate-500">
          Every customer gets the same Google review page. Google does not allow asking only happy customers or offering rewards.
        </p>
        <p className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-mono text-slate-600 break-all">{url}</p>
        <div className="grid gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => !printStandee(businessName, url) && notify('Allow popups to print the standee.', 'error')}
            className={`${action} bg-gradient-to-r from-[#5B5BF6] to-[#8B5CF6] text-white`}
          >
            <Printer className="w-4 h-4" /> Print / PDF
          </button>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(url).then(() => notify('Review link copied.'), () => notify('Could not copy the link.', 'error'))}
            className={`${action} border border-slate-200 text-slate-700`}
          >
            <Copy className="w-4 h-4" /> Copy link
          </button>
          <a href={url} target="_blank" rel="noopener noreferrer" className={`${action} border border-slate-200 text-slate-700`}>
            <ExternalLink className="w-4 h-4" /> Open
          </a>
        </div>
      </div>
    </div>
  );
};
