import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { readOrgSettings, updateOrgSettings } from './gmb-http.ts';
import { getGmailSender, sendViaGmail } from './gmail-sender.ts';
import { findMobile } from './phone.ts';

export const STAR_VALUE: Record<string, number> = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
const SENDER_ADDRESS = 'info@namanmishra.in';
const AUTO_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
const AUTO_BATCH = 10;

export type EscalationKind = 'department' | 'director' | 'phone';

export interface ReviewRow {
  id: string;
  location_id: string | null;
  reviewer_name: string | null;
  star_rating: string;
  comment: string | null;
  review_create_time: string | null;
  review_update_time: string | null;
  reply_comment: string | null;
}

export type EscalationResult =
  | { sent: true; recipients: string[]; at: string; from?: string; alreadySent?: boolean }
  | { sent: false; error: string };

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDate(iso: string | null): string {
  return new Date(iso || Date.now()).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  });
}

function buildHtml(businessName: string, review: ReviewRow): string {
  const rating = STAR_VALUE[review.star_rating] || 1;
  const mobile = findMobile(review.comment);
  const callBack = mobile
    ? `<p style="margin:16px 0 0;font-size:15px;font-weight:800;color:#B91C1C;">Customer shared a mobile number: <a href="tel:+91${mobile}" style="color:#B91C1C;">${mobile}</a></p>`
    : '';
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:24px 12px;background:#F1F5F9;font-family:'Segoe UI',Arial,sans-serif;">
<table role="presentation" width="600" align="center" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;">
<tr><td style="background:#BE123C;padding:22px 24px;color:#FFFFFF;">
<div style="font-size:11px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;">Urgent review escalation</div>
<div style="font-size:20px;font-weight:800;margin-top:6px;">${escapeHtml(businessName)}</div>
</td></tr>
<tr><td style="padding:24px;">
<div style="font-size:13px;color:#475569;"><strong style="color:#0F172A;">${escapeHtml(review.reviewer_name || 'Google User')}</strong> &middot; ${formatDate(review.review_create_time)}</div>
<div style="margin-top:8px;"><span style="color:#F59E0B;font-size:18px;letter-spacing:2px;">${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}</span>
<span style="display:inline-block;margin-left:8px;background:#FEF2F2;color:#B91C1C;border:1px solid #FECACA;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;">${rating} / 5 Stars</span></div>
<blockquote style="margin:16px 0 0;padding:16px;background:#FFF1F2;border-left:4px solid #E11D48;border-radius:10px;font-size:14px;line-height:1.6;color:#1E293B;font-style:italic;">&ldquo;${escapeHtml(review.comment || '(No written comment)')}&rdquo;</blockquote>${callBack}
<p style="font-size:13px;color:#334155;">Please contact this customer for resolution.</p>
</td></tr>
<tr><td style="background:#F8FAFC;border-top:1px solid #E2E8F0;padding:14px 24px;text-align:center;font-size:11px;color:#64748B;font-weight:600;">This is an automated reminder by NM Infotech</td></tr>
</table></body></html>`;
}

/**
 * Sends one escalation email per review and kind. The unique idempotency key in gmb_sync_jobs
 * is the claim, so several browsers or concurrent syncs cannot send the same alert twice.
 */
export async function escalateReview(
  admin: SupabaseClient,
  params: {
    organizationId: string;
    review: ReviewRow;
    businessName: string;
    kind: EscalationKind;
    fallbackEmail?: string;
  }
): Promise<EscalationResult> {
  const { organizationId, review, businessName, kind, fallbackEmail } = params;
  const settings = await readOrgSettings(admin, organizationId);
  const configured: string[] = Array.isArray(settings.escalationConfig?.recipientEmails)
    ? settings.escalationConfig.recipientEmails
    : [];
  const recipients = configured.length > 0 ? configured : fallbackEmail ? [fallbackEmail] : [];
  if (recipients.length === 0) return { sent: false, error: 'No escalation recipient is configured in Settings' };

  const apiKey = Deno.env.get('RESEND_API_KEY');
  if (!apiKey) return { sent: false, error: 'Email provider is not configured on the server' };

  const key = `escalation:${kind}:${review.id}`;
  const { data: claim, error: claimErr } = await admin
    .from('gmb_sync_jobs')
    .insert({
      organization_id: organizationId,
      location_id: review.location_id,
      job_type: 'escalation_email',
      status: 'running',
      idempotency_key: key,
      started_at: new Date().toISOString(),
    })
    .select('id')
    .single();

  if (claimErr || !claim) {
    const { data: existing } = await admin
      .from('gmb_sync_jobs')
      .select('status, completed_at')
      .eq('idempotency_key', key)
      .maybeSingle();
    if (existing?.status === 'completed') {
      return { sent: true, alreadySent: true, recipients, at: existing.completed_at };
    }
    return { sent: false, error: existing ? 'This alert is already being sent' : 'Could not queue the alert' };
  }

  const rating = STAR_VALUE[review.star_rating] || 1;
  const displayName = businessName.replace(/[<>",]/g, '').trim() || 'Business Alerts';
  const mobile = findMobile(review.comment);
  const subject = `[${rating}★ Escalation${mobile ? ` · Call ${mobile}` : ''}] ${review.reviewer_name || 'Google User'} — ${businessName}`.slice(0, 200);
  const html = buildHtml(businessName, review);

  // Sent from the company's verified Gmail; the platform address is only the fallback.
  const sender = await getGmailSender(admin, organizationId);
  let usedFrom = SENDER_ADDRESS;

  const delivered: string[] = [];
  let lastError = '';
  let gmailError = '';
  for (const to of recipients) {
    try {
      let provider = 'gmail';
      let messageId: string | null = null;
      let ok = false;
      if (sender) {
        const result = await sendViaGmail(sender, { to, subject, html, fromName: displayName });
        if (result.ok) {
          ok = true;
          messageId = result.id;
          usedFrom = sender.email;
        } else {
          lastError = result.error;
          gmailError = result.error;
        }
      }
      if (!ok) {
        provider = 'resend';
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: `"${displayName}" <${SENDER_ADDRESS}>`,
            to: [to],
            ...(sender ? { reply_to: sender.email } : {}),
            subject,
            html,
          }),
        });
        const body = await res.json().catch(() => ({}));
        ok = res.ok;
        if (ok) messageId = body?.id || null;
        else lastError = body?.message || `Email provider returned ${res.status}`;
      }
      if (ok) delivered.push(to);
      await admin.from('email_delivery_logs').insert({
        organization_id: organizationId,
        template_id: 'escalation_alert',
        recipient_email: to,
        subject,
        provider,
        provider_message_id: messageId,
        status: ok ? 'SENT' : 'FAILED',
        // Keeps the reason visible when the platform address had to stand in for the verified Gmail.
        error_message: ok ? (provider === 'resend' && gmailError ? `Gmail failed: ${gmailError}` : null) : lastError,
      });
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Email delivery failed';
    }
  }

  if (delivered.length === 0) {
    await admin.from('gmb_sync_jobs').delete().eq('id', claim.id);
    return { sent: false, error: lastError || 'Email delivery failed' };
  }

  const at = new Date().toISOString();
  await admin.from('gmb_sync_jobs').update({ status: 'completed', completed_at: at }).eq('id', claim.id);
  await updateOrgSettings(admin, organizationId, (s) => {
    s.gmbEscalatedIds = { ...(s.gmbEscalatedIds || {}), [review.id]: true };
    if (kind === 'department') {
      const sentAt = new Date(at).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata',
      });
      s.gmbDeptEscalations = {
        ...(s.gmbDeptEscalations || {}),
        [review.id]: { sentAt, email: delivered.join(', ') },
      };
    }
  });
  return { sent: true, recipients: delivered, at, from: usedFrom };
}

/** Auto-Pilot: alerts for recent, unanswered 1-3 star reviews. Replies are never published here. */
export async function escalateNewLowStarReviews(admin: SupabaseClient, organizationId: string): Promise<number> {
  const settings = await readOrgSettings(admin, organizationId);
  const config = settings.escalationConfig || {};
  if (config.escalateLowStarGmb === false || !config.recipientEmails?.length) return 0;

  const { data: reviews } = await admin
    .from('google_reviews')
    .select('id, location_id, reviewer_name, star_rating, comment, review_create_time, review_update_time, reply_comment')
    .eq('organization_id', organizationId)
    .in('star_rating', ['ONE', 'TWO', 'THREE'])
    .is('reply_comment', null)
    .gte('review_create_time', new Date(Date.now() - AUTO_WINDOW_MS).toISOString())
    .order('review_create_time', { ascending: false })
    .limit(100);

  const pending = (reviews || []).filter((r) => !settings.gmbDeptEscalations?.[r.id]).slice(0, AUTO_BATCH);

  const { data: locations } = await admin
    .from('gmb_locations')
    .select('id, location_name')
    .eq('organization_id', organizationId);
  const names = new Map((locations || []).map((l) => [l.id, l.location_name]));

  const send = async (review: ReviewRow, kind: EscalationKind) => {
    const result = await escalateReview(admin, {
      organizationId,
      review,
      businessName: names.get(review.location_id as string) || 'Google Business Profile',
      kind,
    });
    return result.sent && !result.alreadySent ? 1 : 0;
  };

  let sent = 0;
  for (const review of pending) sent += await send(review, 'department');
  return sent + (await escalateSharedNumbers(admin, organizationId, send));
}

/**
 * A customer can only answer a reply by editing their review. When an edited low-star review now
 * carries a mobile number, the team gets one more alert, even if the review was already answered.
 */
async function escalateSharedNumbers(
  admin: SupabaseClient,
  organizationId: string,
  send: (review: ReviewRow, kind: EscalationKind) => Promise<number>
): Promise<number> {
  const { data: edited } = await admin
    .from('google_reviews')
    .select('id, location_id, reviewer_name, star_rating, comment, review_create_time, review_update_time, reply_comment')
    .eq('organization_id', organizationId)
    .in('star_rating', ['ONE', 'TWO', 'THREE'])
    .gte('review_update_time', new Date(Date.now() - AUTO_WINDOW_MS).toISOString())
    .order('review_update_time', { ascending: false })
    .limit(100);

  let sent = 0;
  for (const review of ((edited || []) as ReviewRow[]).filter((r) => findMobile(r.comment))) {
    if (sent >= AUTO_BATCH) break;
    const { data: earlier } = await admin
      .from('gmb_sync_jobs')
      .select('completed_at')
      .in('idempotency_key', [`escalation:department:${review.id}`, `escalation:director:${review.id}`])
      .eq('status', 'completed');
    // An alert sent after this version of the review already showed the number.
    const updated = Date.parse(review.review_update_time || '');
    if ((earlier || []).some((job) => Date.parse(job.completed_at) >= updated)) continue;
    sent += await send(review, 'phone');
  }
  return sent;
}
